import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  ExternalLink,
  Globe,
  Printer,
  Search,
  ShieldAlert,
  ShieldCheck,
  Users,
  Wrench,
} from 'lucide-react';
import {
  ADDITIONAL_HIGHLIGHTS,
  CITIZEN_SCAMS,
  ENTERPRISE_THREAT_VECTORS,
  GLOBAL_CASE_STUDIES,
  PRIMARY_SOURCES,
  SME_SCAMS,
  type ScamExample,
} from '../data/realCases';
import { SYGMA_CONTACTS } from '../data/citizenCourse';
import { useApp } from '../context/AppContext';

type CasesTab = 'citizen' | 'sme' | 'global';

const ScamCard: React.FC<{ item: ScamExample }> = ({ item }) => (
  <article className="overflow-hidden rounded-2xl border border-[#1a2c4b] bg-[#0b1324] flex flex-col break-inside-avoid">
    <div className="relative aspect-video w-full overflow-hidden bg-[#070d19]">
      <img
        src={item.image}
        alt={item.imageAlt}
        className="h-full w-full object-cover transition-transform duration-300 hover:scale-[1.03]"
        loading="lazy"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0b1324] via-transparent to-black/30" />
      <div className="absolute top-3 left-3 flex items-center gap-2">
        <span className="rounded-md bg-[#070d19]/90 border border-cyan-500/40 px-2 py-0.5 font-mono text-[11px] font-bold text-cyan-300">
          #{String(item.number).padStart(2, '0')}
        </span>
        <span
          className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
            item.severity === 'CRÍTICO'
              ? 'bg-red-600/90 text-white'
              : 'bg-amber-500/90 text-slate-950'
          }`}
        >
          {item.severity}
        </span>
      </div>
      <div className="absolute bottom-3 left-4 right-4">
        <div className="text-[10px] font-semibold uppercase tracking-wider text-cyan-300">
          {item.category}
        </div>
        <h2 className="font-display text-lg font-bold text-white leading-snug">
          {item.title}
        </h2>
        <p className="text-xs text-slate-200">{item.subtitle}</p>
      </div>
    </div>

    <div className="flex-1 p-5 space-y-4 text-xs">
      {/* O Perigo */}
      <div className="rounded-xl border border-red-500/25 bg-red-950/15 p-3.5 space-y-1.5">
        <div className="flex items-center gap-1.5 font-semibold text-red-300">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
          O Perigo
        </div>
        <p className="text-slate-200 leading-relaxed">{item.danger}</p>
      </div>

      {/* Exemplo Real */}
      <div className="rounded-xl border border-[#1a2c4b] bg-[#080f1f] p-3.5 space-y-1">
        <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-amber-300">
          Situação do Dia a Dia
        </div>
        <p className="text-slate-300 leading-relaxed">{item.realWorldScenario}</p>
      </div>

      {/* Sinais de Alerta */}
      <div className="space-y-1.5">
        <div className="font-semibold text-white">Sinais de alerta para desconfiar:</div>
        <ul className="space-y-1 text-slate-300">
          {item.warningSignals.map((sig, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
              <span className="leading-snug">{sig}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Como Resolveram / Como se Proteger */}
      <div className="rounded-xl border border-emerald-500/25 bg-emerald-950/15 p-3.5 space-y-1.5">
        <div className="flex items-center gap-1.5 font-semibold text-emerald-300">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          Como Resolver / Como se Proteger
        </div>
        <ul className="space-y-1.5 text-slate-200">
          {item.howResolved.map((step, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <span className="font-mono text-[10px] font-bold text-emerald-400 mt-0.5">
                {idx + 1}.
              </span>
              <span className="leading-snug">{step}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Ferramenta Gratuita */}
      <div className="pt-1 mt-auto">
        <a
          href={item.freeTool.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between gap-2 rounded-lg border border-cyan-500/35 bg-cyan-500/10 px-3.5 py-2.5 text-cyan-200 transition hover:bg-cyan-500/20"
        >
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-cyan-200">
              <Wrench className="h-3.5 w-3.5 shrink-0 text-cyan-400" />
              <span className="truncate">{item.freeTool.name}</span>
            </div>
            <div className="text-[10.5px] text-slate-300 truncate">{item.freeTool.note}</div>
          </div>
          <ExternalLink className="h-3.5 w-3.5 shrink-0 text-cyan-400" />
        </a>
      </div>
    </div>
  </article>
);

export const RealCases: React.FC = () => {
  const { setActiveModule } = useApp();
  const [tab, setTab] = useState<CasesTab>('citizen');
  const [search, setSearch] = useState('');

  const normQuery = search.trim().toLowerCase();

  const filteredCitizen = useMemo(() => {
    if (!normQuery) return CITIZEN_SCAMS;
    return CITIZEN_SCAMS.filter((s) =>
      `${s.title} ${s.subtitle} ${s.danger} ${s.realWorldScenario}`.toLowerCase().includes(normQuery),
    );
  }, [normQuery]);

  const filteredSme = useMemo(() => {
    if (!normQuery) return SME_SCAMS;
    return SME_SCAMS.filter((s) =>
      `${s.title} ${s.subtitle} ${s.danger} ${s.realWorldScenario}`.toLowerCase().includes(normQuery),
    );
  }, [normQuery]);

  const filteredGlobal = useMemo(() => {
    if (!normQuery) return GLOBAL_CASE_STUDIES;
    return GLOBAL_CASE_STUDIES.filter((c) =>
      `${c.organization} ${c.sector} ${c.attackType} ${c.actorOrVector} ${c.summary}`.toLowerCase().includes(normQuery),
    );
  }, [normQuery]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-mono font-semibold uppercase tracking-wider text-cyan-400">
            <ShieldAlert className="h-3.5 w-3.5" />
            Exemplos Reais & Casos Documentados (2024–2026)
          </div>
          <h1 className="mt-1 font-display text-2xl font-bold text-white">
            Casos Reais, 10 Golpes Mais Comuns & Grandes Ciberataques
          </h1>
          <p className="mt-1 max-w-3xl text-xs text-slate-300 leading-relaxed">
            Entenda na prática os 5 golpes que mais atingem cidadãos comuns, os 5 ataques mais frequentes em pequenas e médias empresas (PMEs) e 7 grandes incidentes globais documentados com fontes oficiais.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0 no-print">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-3.5 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/20"
          >
            <Printer className="h-3.5 w-3.5" />
            Imprimir / PDF
          </button>
          <button
            type="button"
            onClick={() => setActiveModule('academy')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#1f3356] bg-[#0b1324] px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-cyan-400"
          >
            Ir para o Curso
          </button>
        </div>
      </div>

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <button
          type="button"
          onClick={() => setTab('citizen')}
          className={`rounded-xl border p-4 text-left transition ${
            tab === 'citizen'
              ? 'border-cyan-400 bg-blue-600/15'
              : 'border-[#162440] bg-[#0b1324] hover:border-cyan-500/40'
          }`}
        >
          <div className="flex items-center justify-between">
            <Users className="h-5 w-5 text-cyan-400" />
            <span className="font-mono text-xl font-bold text-white num">5</span>
          </div>
          <div className="mt-2 font-semibold text-sm text-white">Golpes — Cidadãos Comuns</div>
          <div className="text-[11px] text-slate-400">Phishing, cripto, suporte falso, impostor e compras</div>
        </button>

        <button
          type="button"
          onClick={() => setTab('sme')}
          className={`rounded-xl border p-4 text-left transition ${
            tab === 'sme'
              ? 'border-cyan-400 bg-blue-600/15'
              : 'border-[#162440] bg-[#0b1324] hover:border-cyan-500/40'
          }`}
        >
          <div className="flex items-center justify-between">
            <Building2 className="h-5 w-5 text-amber-400" />
            <span className="font-mono text-xl font-bold text-white num">5</span>
          </div>
          <div className="mt-2 font-semibold text-sm text-white">Ataques — PMEs / Empresas</div>
          <div className="text-[11px] text-slate-400">BEC, ransomware, credenciais, malware e terceiros</div>
        </button>

        <button
          type="button"
          onClick={() => setTab('global')}
          className={`rounded-xl border p-4 text-left transition ${
            tab === 'global'
              ? 'border-cyan-400 bg-blue-600/15'
              : 'border-[#162440] bg-[#0b1324] hover:border-cyan-500/40'
          }`}
        >
          <div className="flex items-center justify-between">
            <Globe className="h-5 w-5 text-emerald-400" />
            <span className="font-mono text-xl font-bold text-white num">7</span>
          </div>
          <div className="mt-2 font-semibold text-sm text-white">Casos Globais Documentados</div>
          <div className="text-[11px] text-slate-400">Bybit, JLR, Change Healthcare, Salesforce, Clop, Asahi e Coupang</div>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 no-print">
        <div className="inline-flex rounded-xl border border-[#1a2c4b] bg-[#0b1324] p-1 gap-1 flex-wrap">
          {(
            [
              { id: 'citizen', label: '5 Golpes — Cidadãos' },
              { id: 'sme', label: '5 Ataques — PMEs' },
              { id: 'global', label: 'Casos Globais (2024–2026)' },
            ] as { id: CasesTab; label: string }[]
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                tab === t.id
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filtrar golpes ou empresas..."
            className="w-full rounded-lg border border-[#1f3356] bg-[#0b1324] pl-9 pr-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
          />
        </div>
      </div>

      {/* Tab 1: 5 Citizen Scams */}
      {tab === 'citizen' && (
        <section className="space-y-4">
          <div className="rounded-xl border border-cyan-500/25 bg-cyan-950/20 px-4 py-3 text-xs text-cyan-100">
            <strong>Para cidadãos comuns (indivíduos e famílias):</strong> conheça os 5 golpes mais comuns com fotos ilustrativas, o que torna cada um perigoso, os sinais de alerta e exatamente como resolver e se proteger com ferramentas gratuitas.
          </div>
          {filteredCitizen.length === 0 ? (
            <div className="rounded-xl border border-[#162440] bg-[#0b1324] p-8 text-center text-xs text-slate-400">
              Nenhum exemplo encontrado para “{search}”.
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {filteredCitizen.map((item) => (
                <ScamCard key={item.id} item={item} />
              ))}
            </div>
          )}
        </section>
      )}

      {/* Tab 2: 5 SME Scams */}
      {tab === 'sme' && (
        <section className="space-y-4">
          <div className="rounded-xl border border-amber-500/25 bg-amber-950/15 px-4 py-3 text-xs text-amber-100">
            <strong>Para pequenas e médias empresas (SMEs / PMEs):</strong> os 5 ataques mais comuns que causam perdas financeiras, parada operacional ou vazamento de dados de clientes — e as medidas práticas para resolver cada um.
          </div>
          {filteredSme.length === 0 ? (
            <div className="rounded-xl border border-[#162440] bg-[#0b1324] p-8 text-center text-xs text-slate-400">
              Nenhum ataque encontrado para “{search}”.
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {filteredSme.map((item) => (
                <ScamCard key={item.id} item={item} />
              ))}
            </div>
          )}
        </section>
      )}

      {/* Tab 3: Global Enterprise Case Studies */}
      {tab === 'global' && (
        <section className="space-y-6">
          {/* 6 Main Enterprise Threat Vectors */}
          <div className="rounded-2xl border border-[#162440] bg-[#0b1324] p-5 space-y-4">
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                Principais Ameaças a Grandes Organizações
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Vetores dominantes registrados em relatórios globais de 2024 a 2026 (FBI IC3, Verizon DBIR, ENISA, Sophos e Kaspersky).
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {ENTERPRISE_THREAT_VECTORS.map((vec, i) => (
                <div
                  key={vec.title}
                  className="rounded-xl border border-[#1a2c4b] bg-[#080f1f] p-3.5 space-y-1.5"
                >
                  <div className="font-mono text-[10px] font-bold text-cyan-400">
                    VETOR 0{i + 1}
                  </div>
                  <div className="text-xs font-semibold text-white">{vec.title}</div>
                  <p className="text-[11.5px] leading-relaxed text-slate-300">
                    {vec.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* 7 Documented Global Cases */}
          <div className="space-y-4">
            <h2 className="font-display text-lg font-bold text-white">
              Casos Recentes Documentados (com Fontes e Links Oficiais)
            </h2>
            {filteredGlobal.length === 0 ? (
              <div className="rounded-xl border border-[#162440] bg-[#0b1324] p-8 text-center text-xs text-slate-400">
                Nenhum caso global encontrado para “{search}”.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5">
                {filteredGlobal.map((cs) => (
                  <article
                    key={cs.id}
                    className="overflow-hidden rounded-2xl border border-[#1a2c4b] bg-[#0b1324] grid grid-cols-1 lg:grid-cols-12 break-inside-avoid"
                  >
                    <div className="lg:col-span-4 relative min-h-[210px] bg-[#070d19]">
                      <img
                        src={cs.image}
                        alt={cs.imageAlt}
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0b1324] via-transparent to-black/25 lg:bg-gradient-to-r lg:from-transparent lg:to-[#0b1324]/70" />
                      <div className="absolute top-3 left-3 rounded-md bg-[#070d19]/90 border border-cyan-500/40 px-2.5 py-1 font-mono text-[10px] font-bold text-cyan-300">
                        {cs.period}
                      </div>
                    </div>

                    <div className="lg:col-span-8 p-5 space-y-3.5 text-xs">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="text-[10px] font-semibold uppercase tracking-wider text-cyan-400">
                            {cs.sector} · {cs.actorOrVector}
                          </div>
                          <h3 className="mt-0.5 font-display text-xl font-bold text-white">
                            {cs.organization}
                          </h3>
                          <div className="text-[11.5px] text-slate-300">{cs.attackType}</div>
                        </div>
                        <div className="rounded-lg border border-red-500/35 bg-red-950/25 px-3 py-1.5 text-[11px] font-semibold text-red-200 max-w-xs">
                          Impacto: {cs.impactMetric}
                        </div>
                      </div>

                      <p className="text-slate-200 leading-relaxed">{cs.summary}</p>

                      <div className="rounded-xl border border-emerald-500/25 bg-emerald-950/15 p-3 space-y-1">
                        <div className="flex items-center gap-1.5 font-semibold text-emerald-300">
                          <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                          Como foi contido / respondido
                        </div>
                        <p className="text-slate-200 leading-relaxed">{cs.howContained}</p>
                      </div>

                      <div className="space-y-1">
                        <div className="font-semibold text-white">Lições práticas para qualquer organização:</div>
                        <ul className="space-y-1 text-slate-300">
                          {cs.lessonsLearned.map((lesson, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
                              <span className="leading-snug">{lesson}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="flex flex-wrap gap-2 pt-1 border-t border-[#162440]">
                        {cs.sources.map((src) => (
                          <a
                            key={src.url}
                            href={src.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/35 bg-cyan-500/10 px-3 py-1.5 text-[11px] font-medium text-cyan-200 transition hover:bg-cyan-500/20"
                          >
                            <ExternalLink className="h-3 w-3 shrink-0 text-cyan-400" />
                            <span>{src.label}</span>
                          </a>
                        ))}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>

          {/* Additional Highlights & Primary Sources */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-5 rounded-2xl border border-[#162440] bg-[#0b1324] p-5 space-y-3">
              <h3 className="font-display text-base font-bold text-white">
                Outros Casos & Destaques Recentes
              </h3>
              <div className="space-y-2.5 text-xs">
                {ADDITIONAL_HIGHLIGHTS.map((hl) => (
                  <div
                    key={hl.title}
                    className="rounded-xl border border-[#1a2c4b] bg-[#080f1f] p-3.5 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-white">{hl.title}</span>
                      <span className="font-mono text-[10px] text-cyan-400 shrink-0">
                        {hl.period}
                      </span>
                    </div>
                    <p className="text-[11.5px] text-slate-300 leading-relaxed">{hl.summary}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7 rounded-2xl border border-[#162440] bg-[#0b1324] p-5 space-y-3">
              <h3 className="font-display text-base font-bold text-white">
                Fontes Principais & Relatórios de Referência
              </h3>
              <div className="divide-y divide-[#162440] text-xs">
                {PRIMARY_SOURCES.map((src) => (
                  <div key={src.name} className="py-2.5 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="font-semibold text-slate-100">{src.name}</div>
                      <p className="mt-0.5 text-[11px] text-slate-400">{src.focus}</p>
                    </div>
                    {src.url && (
                      <a
                        href={src.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-md border border-cyan-500/35 bg-cyan-500/10 px-2.5 py-1 text-[10.5px] font-medium text-cyan-200 hover:bg-cyan-500/20 shrink-0"
                      >
                        Abrir
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Footer Contacts */}
      <footer className="rounded-xl border border-[#162440] bg-[#080f1f] px-4 py-3 text-[11px] text-slate-400 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <strong className="text-cyan-300">{SYGMA_CONTACTS.company}</strong> — Material educativo para capacitação de cidadãos e pequenas empresas.
        </div>
        <div className="flex flex-wrap gap-3 font-mono text-[10.5px]">
          <a href={`mailto:${SYGMA_CONTACTS.email}`} className="hover:text-cyan-300">
            {SYGMA_CONTACTS.email}
          </a>
          <a href={SYGMA_CONTACTS.whatsappBrLink} target="_blank" rel="noopener noreferrer" className="hover:text-cyan-300">
            BR/LATAM: {SYGMA_CONTACTS.whatsappBr}
          </a>
          <a href={SYGMA_CONTACTS.whatsappEuLink} target="_blank" rel="noopener noreferrer" className="hover:text-cyan-300">
            EU/AF: {SYGMA_CONTACTS.whatsappEu}
          </a>
        </div>
      </footer>
    </div>
  );
};
