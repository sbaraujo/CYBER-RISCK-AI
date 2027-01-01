import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  ExternalLink,
  Radar,
  RefreshCw,
  ShieldCheck,
  ShieldQuestion,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { authFetch } from '../lib/firebase';
import type {
  ThreatCorrelationResult,
  ThreatIntelEntry,
  ThreatSourceStatus,
} from '../lib/providers';

interface FeedResponse {
  fetchedAt: string;
  cached: boolean;
  sources: ThreatSourceStatus[];
  items: ThreatIntelEntry[];
}

export const ThreatIntel: React.FC = () => {
  const { user, organization, assets, notify } = useApp();
  const [feed, setFeed] = useState<FeedResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [correlations, setCorrelations] = useState<ThreatCorrelationResult[] | null>(null);
  const [correlating, setCorrelating] = useState(false);
  const [onlyKev, setOnlyKev] = useState(false);

  const loadFeed = useCallback(async (forceRefresh = false) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/v1/threat-intel/feed${forceRefresh ? '?refresh=true' : ''}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
      setFeed(data as FeedResponse);
      if (forceRefresh) notify('Inteligência de ameaças atualizada.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao consultar fontes externas.');
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    loadFeed(false);
  }, [loadFeed]);

  const handleCorrelate = async () => {
    if (!user) {
      notify('Faça login com Google para correlacionar CVEs com o inventário da sua organização.');
      return;
    }
    setCorrelating(true);
    try {
      const res = await authFetch('/api/v1/threat-intel/correlate', {
        method: 'POST',
        body: JSON.stringify({
          orgId: organization.orgId,
          assets: assets.map((a) => ({
            id: a.id,
            name: a.name,
            category: a.category,
            environment: a.environment,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
      setCorrelations((data.correlations || []) as ThreatCorrelationResult[]);
      notify(`Correlação concluída (${data.correlations?.length || 0} alerta(s) encontrado(s)).`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Erro ao correlacionar ativos.');
    } finally {
      setCorrelating(false);
    }
  };

  const visibleItems = (feed?.items || []).filter((i) => (!onlyKev ? true : i.kev));

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-white flex items-center gap-2">
            <Radar className="h-6 w-6 text-cyan-400" />
            Inteligência de Ameaças (Threat Intelligence)
          </h1>
          <p className="mt-0.5 text-xs text-slate-400">
            Feeds oficiais verificáveis (CISA KEV, NVD v2.0, FIRST EPSS) com carimbo de data, deduplicação e correlação conservadora com ativos.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCorrelate}
            disabled={correlating || !assets.length}
            className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/20 disabled:opacity-50"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            {correlating ? 'Correlacionando...' : `Correlacionar Ativos (${assets.length})`}
          </button>
          <button
            type="button"
            onClick={() => loadFeed(true)}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Atualizar Agora
          </button>
        </div>
      </div>

      {/* Source Health Grid */}
      {feed && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          {feed.sources.map((src) => {
            const color =
              src.status === 'OK'
                ? 'border-emerald-500/35 bg-emerald-950/15'
                : src.status === 'REFERENCE_ONLY'
                  ? 'border-[#1f3356] bg-[#0b1324]'
                  : 'border-amber-500/35 bg-amber-950/15';
            const badge =
              src.status === 'OK'
                ? 'text-emerald-300'
                : src.status === 'REFERENCE_ONLY'
                  ? 'text-slate-300'
                  : 'text-amber-300';
            return (
              <div key={src.id} className={`rounded-xl border p-3.5 space-y-1.5 ${color}`}>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-white truncate">{src.name}</span>
                  <span className={`font-mono text-[10px] font-bold shrink-0 ${badge}`}>
                    {src.status === 'REFERENCE_ONLY' ? 'PORTAL OFICIAL' : src.status}
                  </span>
                </div>
                {src.note && <p className="text-[11px] text-slate-300 leading-snug">{src.note}</p>}
                <div className="flex items-center justify-between pt-1 text-[10.5px] text-slate-400 font-mono">
                  <span>
                    {src.lastFetchedAt
                      ? new Date(src.lastFetchedAt).toLocaleString()
                      : 'Sem polling automático'}
                  </span>
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-cyan-400 hover:underline"
                  >
                    Fonte <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-500/40 bg-red-950/30 p-4 text-xs text-red-200 flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Correlation Results */}
      {correlations !== null && (
        <div className="rounded-xl border border-cyan-500/30 bg-[#0b1324] p-4 space-y-2.5 text-xs">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-bold text-white flex items-center gap-2">
              <ShieldQuestion className="h-4 w-4 text-cyan-400" />
              Resultado da Correlação com Ativos
            </h2>
            <span className="font-mono text-[10px] text-slate-400">
              {correlations.length} correspondência(s)
            </span>
          </div>
          {correlations.length === 0 ? (
            <p className="text-slate-300">
              <strong>NÃO CORRELACIONADO:</strong> Nenhum ativo cadastrado teve correspondência confiável de fabricante e produto com os CVEs carregados neste ciclo.
            </p>
          ) : (
            <div className="divide-y divide-[#162440]">
              {correlations.map((c, idx) => (
                <div key={`${c.cveId}-${c.assetId}-${idx}`} className="py-2 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-mono text-cyan-400 font-bold">{c.cveId}</span>
                    <span className="mx-2 text-slate-500">→</span>
                    <span className="font-semibold text-white">{c.assetName}</span>
                    <p className="text-[11px] text-slate-400 mt-0.5">{c.rationale}</p>
                  </div>
                  <span
                    className={`rounded px-2 py-0.5 font-mono text-[10px] font-bold ${
                      c.status === 'CONFIRMADO'
                        ? 'bg-red-500/20 text-red-300 border border-red-500/40'
                        : c.status === 'PROVÁVEL'
                          ? 'bg-amber-500/20 text-amber-200 border border-amber-500/40'
                          : 'bg-slate-700/40 text-slate-300'
                    }`}
                  >
                    {c.status} ({c.confidencePercent}%)
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Feed Table */}
      <div className="rounded-xl border border-[#162440] bg-[#0b1324] overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#162440] bg-[#080f1f] px-4 py-3 text-xs">
          <div className="font-semibold text-white">
            Vulnerabilidades Ativas & Recentes ({visibleItems.length})
            {feed && (
              <span className="ml-2 font-mono text-[10px] font-normal text-slate-400">
                Consultado em {new Date(feed.fetchedAt).toLocaleString()} {feed.cached ? '(cache)' : '(ao vivo)'}
              </span>
            )}
          </div>
          <label className="inline-flex items-center gap-1.5 text-slate-300 cursor-pointer">
            <input type="checkbox" checked={onlyKev} onChange={(e) => setOnlyKev(e.target.checked)} />
            Somente CISA KEV (exploradas ativamente)
          </label>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#162440] bg-[#080f1f] text-[10px] uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-4 py-2.5">CVE / Título</th>
                <th className="px-3 py-2.5">Fabricante / Produto</th>
                <th className="px-3 py-2.5 text-right">CVSS</th>
                <th className="px-3 py-2.5 text-right">EPSS</th>
                <th className="px-3 py-2.5 text-center">KEV</th>
                <th className="px-3 py-2.5">Publicado</th>
                <th className="px-3 py-2.5">Fonte</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#162440]">
              {loading && !feed ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                    Consultando CISA KEV, NVD e FIRST EPSS…
                  </td>
                </tr>
              ) : visibleItems.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                    Nenhum item disponível no momento (verifique o estado das fontes acima).
                  </td>
                </tr>
              ) : (
                visibleItems.map((item) => (
                  <tr key={item.id} className="hover:bg-[#101c33]/70">
                    <td className="px-4 py-3 max-w-md">
                      <div className="font-mono text-[10.5px] font-bold text-cyan-400">
                        {item.cveId}
                        {item.ransomwareCampaign && (
                          <span className="ml-1.5 rounded bg-red-500/20 px-1.5 py-0.5 text-[9px] text-red-300">
                            RANSOMWARE
                          </span>
                        )}
                      </div>
                      <div className="font-medium text-white">{item.title}</div>
                    </td>
                    <td className="px-3 py-3 text-slate-300">
                      <div>{item.vendor}</div>
                      <div className="text-[10.5px] text-slate-400">{item.product}</div>
                    </td>
                    <td className="px-3 py-3 text-right font-mono text-slate-200 num">
                      {item.cvss !== null ? item.cvss.toFixed(1) : '—'}
                    </td>
                    <td className="px-3 py-3 text-right font-mono text-slate-200 num">
                      {item.epss !== null ? `${(item.epss * 100).toFixed(1)}%` : '—'}
                    </td>
                    <td className="px-3 py-3 text-center font-mono text-[10px]">
                      {item.kev ? (
                        <span className="text-red-400 font-bold">SIM</span>
                      ) : (
                        <span className="text-slate-500">NÃO</span>
                      )}
                    </td>
                    <td className="px-3 py-3 font-mono text-[11px] text-slate-400">
                      {item.publishedAt || '—'}
                    </td>
                    <td className="px-3 py-3">
                      <a
                        href={item.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] text-cyan-400 hover:underline"
                      >
                        {item.source} <ExternalLink className="h-3 w-3" />
                      </a>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-[11px] text-slate-400">
        Nota técnica: CVSS mede severidade técnica da falha, EPSS estima probabilidade de exploração em 30 dias, e KEV confirma exploração real observada pela CISA. Nenhum desses valores substitui a avaliação de risco organizacional do negócio.
      </p>
    </div>
  );
};
