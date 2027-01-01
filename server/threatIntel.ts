import type {
  CorrelationStatus,
  ThreatCorrelationResult,
  ThreatIntelEntry,
  ThreatSourceStatus,
} from '../src/lib/providers.ts';
import { isSafeExternalUrl } from '../src/lib/security.ts';

const ALLOWED_FEED_HOSTS = [
  'www.cisa.gov',
  'services.nvd.nist.gov',
  'api.first.org',
] as const;

const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour cache (supports daily refresh + manual sync)

interface FeedCache {
  fetchedAt: string;
  fetchedAtMs: number;
  sources: ThreatSourceStatus[];
  items: ThreatIntelEntry[];
}

let cachedFeed: FeedCache | null = null;

async function fetchJsonWithTimeout(url: string, timeoutMs = 6000): Promise<unknown> {
  if (!isSafeExternalUrl(url, ALLOWED_FEED_HOSTS)) {
    throw new Error(`Blocked host outside threat-intel allowlist: ${url}`);
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'SYGMA-CYBERRISK-AI/3.0',
        Accept: 'application/json',
      },
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

export async function getThreatIntelFeed(forceRefresh = false): Promise<{
  fetchedAt: string;
  sources: ThreatSourceStatus[];
  items: ThreatIntelEntry[];
  cached: boolean;
}> {
  if (!forceRefresh && cachedFeed && Date.now() - cachedFeed.fetchedAtMs < CACHE_TTL_MS) {
    return {
      fetchedAt: cachedFeed.fetchedAt,
      sources: cachedFeed.sources,
      items: cachedFeed.items,
      cached: true,
    };
  }

  const nowIso = new Date().toISOString();
  const itemMap = new Map<string, ThreatIntelEntry>();
  const sources: ThreatSourceStatus[] = [];

  // 1. CISA KEV (Known Exploited Vulnerabilities)
  const kevUrl = 'https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json';
  try {
    const raw = (await fetchJsonWithTimeout(kevUrl)) as {
      vulnerabilities?: Array<{
        cveID?: string;
        vendorProject?: string;
        product?: string;
        vulnerabilityName?: string;
        dateAdded?: string;
        shortDescription?: string;
        knownRansomwareCampaignUse?: string;
      }>;
    };
    const list = Array.isArray(raw.vulnerabilities) ? raw.vulnerabilities : [];
    const recent = [...list]
      .sort((a, b) => String(b.dateAdded || '').localeCompare(String(a.dateAdded || '')))
      .slice(0, 20);

    for (const v of recent) {
      const cveId = String(v.cveID || '').trim().toUpperCase();
      if (!cveId) continue;
      itemMap.set(cveId, {
        id: `kev-${cveId}`,
        cveId,
        title: String(v.vulnerabilityName || cveId).slice(0, 200),
        vendor: String(v.vendorProject || 'Unknown').slice(0, 80),
        product: String(v.product || 'Unknown').slice(0, 100),
        description: String(v.shortDescription || '').slice(0, 500),
        source: 'CISA KEV',
        sourceUrl: 'https://www.cisa.gov/known-exploited-vulnerabilities-catalog',
        publishedAt: v.dateAdded || null,
        fetchedAt: nowIso,
        cvss: null,
        epss: null,
        kev: true,
        ransomwareCampaign: String(v.knownRansomwareCampaignUse || '').toLowerCase() === 'known',
      });
    }

    sources.push({
      id: 'cisa_kev',
      name: 'CISA KEV (Catálogo Oficial)',
      status: 'OK',
      lastFetchedAt: nowIso,
      itemCount: recent.length,
      url: 'https://www.cisa.gov/known-exploited-vulnerabilities-catalog',
      note: `${list.length} entradas totais no feed oficial; exibindo as ${recent.length} mais recentes.`,
    });
  } catch (err) {
    sources.push({
      id: 'cisa_kev',
      name: 'CISA KEV (Catálogo Oficial)',
      status: 'OFFLINE',
      lastFetchedAt: cachedFeed?.fetchedAt || null,
      itemCount: 0,
      url: 'https://www.cisa.gov/known-exploited-vulnerabilities-catalog',
      note: `Falha temporária na consulta ao vivo (${err instanceof Error ? err.message : 'erro de rede'}).`,
    });
  }

  // 2. NVD CVE 2.0 (Recent published CVEs)
  const nvdUrl = 'https://services.nvd.nist.gov/rest/json/cves/2.0?resultsPerPage=12';
  try {
    const raw = (await fetchJsonWithTimeout(nvdUrl)) as {
      vulnerabilities?: Array<{
        cve?: {
          id?: string;
          published?: string;
          descriptions?: Array<{ lang?: string; value?: string }>;
          metrics?: {
            cvssMetricV40?: Array<{ cvssData?: { baseScore?: number } }>;
            cvssMetricV31?: Array<{ cvssData?: { baseScore?: number } }>;
          };
        };
      }>;
    };
    const list = Array.isArray(raw.vulnerabilities) ? raw.vulnerabilities : [];
    for (const row of list) {
      const cve = row.cve;
      const cveId = String(cve?.id || '').trim().toUpperCase();
      if (!cveId) continue;
      const desc =
        cve?.descriptions?.find((d) => d.lang === 'en')?.value ||
        cve?.descriptions?.[0]?.value ||
        '';
      const cvss =
        cve?.metrics?.cvssMetricV40?.[0]?.cvssData?.baseScore ??
        cve?.metrics?.cvssMetricV31?.[0]?.cvssData?.baseScore ??
        null;

      const existing = itemMap.get(cveId);
      if (existing) {
        existing.cvss = typeof cvss === 'number' ? cvss : existing.cvss;
        if (!existing.description && desc) existing.description = desc.slice(0, 500);
        existing.source = 'CISA KEV + NVD';
      } else {
        itemMap.set(cveId, {
          id: `nvd-${cveId}`,
          cveId,
          title: desc.slice(0, 120) || cveId,
          vendor: 'NVD',
          product: 'Ver descrição',
          description: desc.slice(0, 500),
          source: 'NVD (NIST)',
          sourceUrl: `https://nvd.nist.gov/vuln/detail/${encodeURIComponent(cveId)}`,
          publishedAt: cve?.published ? cve.published.slice(0, 10) : null,
          fetchedAt: nowIso,
          cvss: typeof cvss === 'number' ? cvss : null,
          epss: null,
          kev: false,
          ransomwareCampaign: false,
        });
      }
    }
    sources.push({
      id: 'nvd',
      name: 'NVD — National Vulnerability Database',
      status: 'OK',
      lastFetchedAt: nowIso,
      itemCount: list.length,
      url: 'https://nvd.nist.gov/',
      note: 'Sincronizado via API pública NVD v2.0.',
    });
  } catch (err) {
    sources.push({
      id: 'nvd',
      name: 'NVD — National Vulnerability Database',
      status: 'DEGRADED',
      lastFetchedAt: null,
      itemCount: 0,
      url: 'https://nvd.nist.gov/',
      note: `Consulta limitada/indisponível (${err instanceof Error ? err.message : 'timeout'}).`,
    });
  }

  // 3. FIRST EPSS enrichment for collected CVEs (up to 20 CVEs)
  const cveIds = Array.from(itemMap.keys()).slice(0, 20);
  if (cveIds.length > 0) {
    try {
      const epssUrl = `https://api.first.org/data/v1/epss?cve=${encodeURIComponent(cveIds.join(','))}`;
      const raw = (await fetchJsonWithTimeout(epssUrl)) as {
        data?: Array<{ cve?: string; epss?: string }>;
      };
      const rows = Array.isArray(raw.data) ? raw.data : [];
      for (const r of rows) {
        const key = String(r.cve || '').toUpperCase();
        const item = itemMap.get(key);
        const val = Number(r.epss);
        if (item && Number.isFinite(val)) {
          item.epss = Number(Math.max(0, Math.min(1, val)).toFixed(4));
        }
      }
      sources.push({
        id: 'first_epss',
        name: 'FIRST EPSS (Probabilidade de Exploração)',
        status: 'OK',
        lastFetchedAt: nowIso,
        itemCount: rows.length,
        url: 'https://www.first.org/epss/',
        note: 'Enriquecimento probabilístico separado do CVSS e do risco organizacional.',
      });
    } catch (err) {
      sources.push({
        id: 'first_epss',
        name: 'FIRST EPSS (Probabilidade de Exploração)',
        status: 'DEGRADED',
        lastFetchedAt: null,
        itemCount: 0,
        url: 'https://www.first.org/epss/',
        note: `Sem enriquecimento EPSS neste ciclo (${err instanceof Error ? err.message : 'erro'}).`,
      });
    }
  }

  // 4. Official reference portals (manual/reference links — never falsely claimed as polled APIs)
  sources.push(
    {
      id: 'mitre_attack',
      name: 'MITRE ATT&CK',
      status: 'REFERENCE_ONLY',
      lastFetchedAt: null,
      itemCount: 0,
      url: 'https://attack.mitre.org/',
      note: 'Portal oficial de referência para táticas e técnicas (conector STIX/TAXII pendente para implantação privada).',
    },
    {
      id: 'cert_br',
      name: 'CERT.br (Brasil)',
      status: 'REFERENCE_ONLY',
      lastFetchedAt: null,
      itemCount: 0,
      url: 'https://www.cert.br/',
      note: 'Alertas e cartilhas oficiais brasileiras (sem API JSON pública — link direto verificado).',
    },
    {
      id: 'cert_pt',
      name: 'CERT.PT / CNCS (Portugal)',
      status: 'REFERENCE_ONLY',
      lastFetchedAt: null,
      itemCount: 0,
      url: 'https://www.cncs.gov.pt/',
      note: 'Alertas e recomendações oficiais portuguesas (sem API JSON pública — link direto verificado).',
    },
  );

  const items = Array.from(itemMap.values()).sort((a, b) => {
    if (a.kev !== b.kev) return a.kev ? -1 : 1;
    return String(b.publishedAt || '').localeCompare(String(a.publishedAt || ''));
  });

  cachedFeed = {
    fetchedAt: nowIso,
    fetchedAtMs: Date.now(),
    sources,
    items,
  };

  return {
    fetchedAt: nowIso,
    sources,
    items,
    cached: false,
  };
}

/**
 * Deterministic asset-to-CVE correlation engine.
 * Explicitly distinguishes CONFIRMADO / PROVÁVEL / NÃO CORRELACIONADO / INFORMAÇÃO INSUFICIENTE.
 * Never falsely claims an asset is vulnerable without matched vendor/product evidence.
 */
export function correlateThreatWithAssets(
  threats: Pick<ThreatIntelEntry, 'cveId' | 'vendor' | 'product' | 'title' | 'description'>[],
  assets: { id: string; name: string; category?: string; environment?: string }[],
): ThreatCorrelationResult[] {
  const results: ThreatCorrelationResult[] = [];

  for (const threat of threats) {
    const vendor = threat.vendor.trim().toLowerCase();
    const product = threat.product.trim().toLowerCase();
    const hasSpecificVendorProduct =
      vendor.length >= 3 &&
      vendor !== 'nvd' &&
      vendor !== 'unknown' &&
      product.length >= 3 &&
      product !== 'unknown' &&
      product !== 'ver descrição';

    for (const asset of assets) {
      const assetText = `${asset.name} ${asset.category || ''} ${asset.environment || ''}`.toLowerCase();
      if (!asset.name || asset.name.trim().length < 3) {
        results.push({
          cveId: threat.cveId,
          assetId: asset.id,
          assetName: asset.name || 'Sem nome',
          status: 'INFORMAÇÃO INSUFICIENTE',
          confidencePercent: 0,
          matchedTokens: [],
          rationale: 'Cadastro de ativo sem fabricante, produto ou versão suficientes.',
        });
        continue;
      }

      if (!hasSpecificVendorProduct) {
        continue;
      }

      const matched: string[] = [];
      if (assetText.includes(vendor)) matched.push(threat.vendor);
      if (assetText.includes(product)) matched.push(threat.product);

      if (matched.length >= 2) {
        const status: CorrelationStatus = 'CONFIRMADO';
        results.push({
          cveId: threat.cveId,
          assetId: asset.id,
          assetName: asset.name,
          status,
          confidencePercent: 85,
          matchedTokens: matched,
          rationale: `Correspondência direta de fabricante e produto (${matched.join(' + ')}). Valide a versão exata instalada.`,
        });
      } else if (matched.length === 1) {
        const status: CorrelationStatus = 'PROVÁVEL';
        results.push({
          cveId: threat.cveId,
          assetId: asset.id,
          assetName: asset.name,
          status,
          confidencePercent: 45,
          matchedTokens: matched,
          rationale: `Correspondência parcial (${matched[0]}). Confirme versão e componente antes de tratar como vulnerável.`,
        });
      }
    }
  }

  return results;
}
