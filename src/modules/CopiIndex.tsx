import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  BookmarkPlus,
  Download,
  Gauge,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { calculateCopiIndex, DEFAULT_COPI_WEIGHTS, normalizeCopiWeights } from '../lib/riskMath';
import { exportCopiReportPdf } from '../lib/pdfExport';
import type { CopiDimensionKey, CopiSnapshot, CopiWeights } from '../types/domain';

const DIM_LABELS: Record<CopiDimensionKey, string> = {
  knowledge: 'Conhecimento',
  governance: 'Governança',
  risks: 'Riscos',
  resilience: 'Resiliência',
  continuousImprovement: 'Melhoria Contínua',
};

const BAND_TEXT: Record<'red' | 'amber' | 'cyan' | 'emerald', string> = {
  red: 'text-red-400',
  amber: 'text-amber-300',
  cyan: 'text-cyan-400',
  emerald: 'text-emerald-400',
};

export const CopiIndex: React.FC = () => {
  const {
    organization,
    completedChapters,
    quizScores,
    audits,
    maturity,
    risks,
    simulationResults,
    bias,
    continuityPlans,
    findings,
    kris,
    copiWeights,
    updateCopiWeights,
    copiSnapshots,
    recordCopiSnapshot,
    user,
  } = useApp();

  const [draftWeights, setDraftWeights] = useState<CopiWeights>(copiWeights);
  const [showWeights, setShowWeights] = useState(false);
  const [snapLabel, setSnapLabel] = useState('');
  const [snapPeriod, setSnapPeriod] = useState('M6');
  const [snapNotes, setSnapNotes] = useState('');

  const activeWeights = showWeights ? normalizeCopiWeights(draftWeights) : copiWeights;

  const krisOnTarget = useMemo(
    () =>
      kris.filter((k) =>
        k.direction === 'lower_better'
          ? k.currentValue < k.thresholdWarning
          : k.currentValue > k.thresholdWarning,
      ).length,
    [kris],
  );

  const result = useMemo(
    () =>
      calculateCopiIndex({
        completedChapters: completedChapters.length,
        totalChapters: 24,
        quizScores: Object.values(quizScores),
        auditStatuses: audits.map((a) => a.status),
        maturityLevels: maturity.map((m) => m.currentLevel),
        risks: risks.map((r) => ({
          inherentScore: r.inherentScore,
          residualScore: r.residualScore,
          residualLevel: r.residualLevel,
          status: r.status,
        })),
        simulationScores: simulationResults.map((s) => s.score),
        biaCount: bias.length,
        activeContinuityPlans: continuityPlans.filter((p) => p.status === 'active').length,
        findingStatuses: findings.map((f) => f.status),
        krisOnTarget,
        totalKris: kris.length,
        weights: activeWeights,
      }),
    [
      activeWeights,
      audits,
      bias.length,
      completedChapters.length,
      continuityPlans,
      findings,
      kris.length,
      krisOnTarget,
      maturity,
      quizScores,
      risks,
      simulationResults,
    ],
  );

  const radarData = useMemo(
    () =>
      result.dimensions.map((d) => ({
        dimension: d.label.replace('Melhoria Contínua', 'Melhoria'),
        Atual: d.effectiveScore,
        Baseline: copiSnapshots[0]
          ? copiSnapshots[0].dimensionScores[d.key]
          : 0,
      })),
    [copiSnapshots, result.dimensions],
  );

  const historyData = useMemo(() => {
    const pts = copiSnapshots.map((s) => ({
      period: s.periodTag || s.label,
      label: s.label,
      COPI: s.overallScore,
      Conhecimento: s.dimensionScores.knowledge,
      Governança: s.dimensionScores.governance,
      Riscos: s.dimensionScores.risks,
      Resiliência: s.dimensionScores.resilience,
      Melhoria: s.dimensionScores.continuousImprovement,
    }));
    pts.push({
      period: 'Atual',
      label: 'Avaliação em Tempo Real',
      COPI: result.overallScore,
      Conhecimento: result.dimensions[0].effectiveScore,
      Governança: result.dimensions[1].effectiveScore,
      Riscos: result.dimensions[2].effectiveScore,
      Resiliência: result.dimensions[3].effectiveScore,
      Melhoria: result.dimensions[4].effectiveScore,
    });
    return pts;
  }, [copiSnapshots, result]);

  const firstSnapshot = copiSnapshots[0];
  const latestSnapshot = copiSnapshots[copiSnapshots.length - 1];
  const deltaVsFirst = firstSnapshot
    ? Number((result.overallScore - firstSnapshot.overallScore).toFixed(1))
    : null;
  const deltaVsLast = latestSnapshot
    ? Number((result.overallScore - latestSnapshot.overallScore).toFixed(1))
    : null;

  const handleSaveWeights = async () => {
    const normalized = normalizeCopiWeights(draftWeights);
    setDraftWeights(normalized);
    await updateCopiWeights(normalized);
    setShowWeights(false);
  };

  const handleRecordSnapshot = async (e: React.FormEvent) => {
    e.preventDefault();
    const label = snapLabel.trim() || `Avaliação ${new Date().toLocaleDateString()}`;
    const snap: CopiSnapshot = {
      id: `copi-${crypto.randomUUID().slice(0, 8)}`,
      orgId: organization.orgId,
      label,
      periodTag: snapPeriod.trim() || 'Ref',
      recordedAt: new Date().toISOString(),
      overallScore: result.overallScore,
      bandLabel: result.bandLabel,
      weights: result.normalizedWeights,
      dimensionScores: {
        knowledge: result.dimensions[0].effectiveScore,
        governance: result.dimensions[1].effectiveScore,
        risks: result.dimensions[2].effectiveScore,
        resilience: result.dimensions[3].effectiveScore,
        continuousImprovement: result.dimensions[4].effectiveScore,
      },
      notes: snapNotes.trim() || undefined,
      recordedBy: user?.email || 'Sandbox User',
    };
    await recordCopiSnapshot(snap);
    setSnapLabel('');
    setSnapNotes('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-white flex items-center gap-2">
            <Gauge className="h-6 w-6 text-cyan-400" />
            COPI — Índice de Desempenho Organizacional
          </h1>
          <p className="mt-0.5 text-xs text-slate-400">
            Cybersecurity Organizational Performance Index · {result.methodologyVersion} · Cobertura: <strong className="text-cyan-300">{result.coveragePercent}%</strong> · Calculado em {new Date(result.calculatedAt).toLocaleString()}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setDraftWeights(copiWeights);
              setShowWeights((v) => !v);
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
              showWeights
                ? 'border-cyan-400 bg-cyan-500/15 text-cyan-200'
                : 'border-[#1f3356] bg-[#0c162b] text-slate-200 hover:border-cyan-400/60'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-cyan-400" />
            Configurar Pesos
          </button>
          <button
            type="button"
            onClick={() => exportCopiReportPdf(organization.name, result, copiSnapshots)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#1f3356] bg-[#0c162b] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-cyan-400/60"
          >
            <Download className="h-3.5 w-3.5 text-cyan-400" />
            Exportar Relatório PDF
          </button>
        </div>
      </div>

      {/* Explicit Non-Certification Notice */}
      <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-950/20 px-4 py-3 text-xs text-amber-200/90">
        <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-amber-400" />
        <div>
          <strong className="text-amber-300">Transparência Metodológica:</strong> O COPI é um índice proprietário de acompanhamento contínuo e consultivo baseado em critérios verificáveis e pesos configuráveis.{' '}
          <strong>Não constitui certificação oficial</strong> (ISO, NIST, ANPD ou CNCS).
        </div>
      </div>

      {/* Configurable Weights Panel */}
      {showWeights && (
        <div className="rounded-xl border border-cyan-500/30 bg-[#0b1324] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-sm font-semibold text-white">Pesos das 5 Dimensões (Auto-normalização 100%)</h2>
              <p className="text-[11px] text-slate-400">
                Ajuste a ponderação conforme a estratégia da organização ou consultoria. A prévia atualiza imediatamente.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setDraftWeights({ ...DEFAULT_COPI_WEIGHTS })}
              className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-cyan-300"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Restaurar 20% cada
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {(Object.keys(DIM_LABELS) as CopiDimensionKey[]).map((key) => {
              const normalized = normalizeCopiWeights(draftWeights)[key];
              return (
                <div key={key} className="rounded-lg border border-[#1a2c4b] bg-[#080f1f] p-3">
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="font-medium text-slate-200">{DIM_LABELS[key]}</span>
                    <span className="font-mono font-bold text-cyan-400 num">{normalized.toFixed(1)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={50}
                    step={5}
                    value={draftWeights[key]}
                    onChange={(e) =>
                      setDraftWeights((prev) => ({ ...prev, [key]: Number(e.target.value) }))
                    }
                    className="w-full accent-cyan-400"
                  />
                </div>
              );
            })}
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowWeights(false)}
              className="rounded-lg border border-[#1f3356] px-4 py-1.5 text-xs text-slate-300"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleSaveWeights}
              className="rounded-lg bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-blue-500"
            >
              Salvar Pesos na Organização
            </button>
          </div>
        </div>
      )}

      {/* Top KPI Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-xl border border-[#162440] bg-[#0b1324] p-5">
          <div className="text-[11px] uppercase tracking-wider text-slate-400">COPI Atual (0–100)</div>
          <div className={`mt-2 font-mono text-3xl font-extrabold num ${BAND_TEXT[result.bandColor]}`}>
            {result.overallScore.toFixed(1)}
          </div>
          <div className="mt-1 text-xs text-slate-300">{result.bandLabel}</div>
        </div>

        <div className="rounded-xl border border-[#162440] bg-[#0b1324] p-5">
          <div className="text-[11px] uppercase tracking-wider text-slate-400">Evolução vs Baseline</div>
          <div className="mt-2 font-mono text-2xl font-bold text-white num">
            {deltaVsFirst !== null ? `${deltaVsFirst >= 0 ? '+' : ''}${deltaVsFirst.toFixed(1)} pts` : '—'}
          </div>
          <div className="mt-1 text-[11px] text-slate-400">
            {firstSnapshot ? `Desde ${firstSnapshot.label} (${firstSnapshot.overallScore.toFixed(1)})` : 'Registre o 1º snapshot'}
          </div>
        </div>

        <div className="rounded-xl border border-[#162440] bg-[#0b1324] p-5">
          <div className="text-[11px] uppercase tracking-wider text-slate-400">Variação Último Ciclo</div>
          <div className="mt-2 font-mono text-2xl font-bold text-cyan-300 num">
            {deltaVsLast !== null ? `${deltaVsLast >= 0 ? '+' : ''}${deltaVsLast.toFixed(1)} pts` : '—'}
          </div>
          <div className="mt-1 text-[11px] text-slate-400">
            {latestSnapshot ? `vs ${latestSnapshot.label}` : 'Sem snapshot anterior'}
          </div>
        </div>

        <div className="rounded-xl border border-[#162440] bg-[#0b1324] p-5">
          <div className="text-[11px] uppercase tracking-wider text-slate-400">Snapshots Registrados</div>
          <div className="mt-2 font-mono text-2xl font-bold text-white num">{copiSnapshots.length}</div>
          <div className="mt-1 text-[11px] text-slate-400">Série histórica para consultoria</div>
        </div>
      </div>

      {/* Charts: Evolution over Time + 5D Radar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-xl border border-[#162440] bg-[#0b1324] p-5">
          <div className="mb-4">
            <h2 className="font-display text-sm font-semibold text-white">Evolução Longitudinal do COPI</h2>
            <p className="text-[11px] text-slate-400">
              Comparação quantitativa ao longo do contrato (ex.: Baseline M0 → Ciclo M3 → Revisão M6 → Atual).
            </p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={historyData}>
                <defs>
                  <linearGradient id="copiGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#22d3ee" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#162440" />
                <XAxis dataKey="period" stroke="#94a3b8" fontSize={11} />
                <YAxis domain={[0, 100]} stroke="#94a3b8" fontSize={11} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0c162b', borderColor: '#1f3356', borderRadius: 8, fontSize: 12 }}
                />
                <Area
                  type="monotone"
                  dataKey="COPI"
                  stroke="#22d3ee"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#copiGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl border border-[#162440] bg-[#0b1324] p-5">
          <div className="mb-4">
            <h2 className="font-display text-sm font-semibold text-white">Equilíbrio das 5 Dimensões</h2>
            <p className="text-[11px] text-slate-400">
              {firstSnapshot ? `Atual (ciano) vs ${firstSnapshot.label} (cinza)` : 'Perfil atual normalizado (0–100)'}
            </p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="#1e3254" />
                <PolarAngleAxis dataKey="dimension" stroke="#94a3b8" fontSize={11} />
                <PolarRadiusAxis domain={[0, 100]} stroke="#475569" fontSize={10} />
                {firstSnapshot && (
                  <Radar name="Baseline" dataKey="Baseline" stroke="#64748b" fill="#64748b" fillOpacity={0.18} />
                )}
                <Radar name="Atual" dataKey="Atual" stroke="#22d3ee" fill="#22d3ee" fillOpacity={0.28} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0c162b', borderColor: '#1f3356', borderRadius: 8, fontSize: 12 }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 5 Dimensions Breakdown & Verifiable Criteria Table */}
      <div className="rounded-xl border border-[#162440] bg-[#0b1324] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#162440]">
          <h2 className="font-display text-sm font-semibold text-white">Critérios Verificáveis & Composição do Índice</h2>
          <p className="text-[11px] text-slate-400">
            Cada dimensão é calculada deterministicamente a partir dos registros operacionais da organização.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#162440] bg-[#080f1f] text-[10px] uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-4 py-3">Dimensão</th>
                <th className="px-4 py-3">Critérios Publicados</th>
                <th className="px-4 py-3">Base Verificada</th>
                <th className="px-4 py-3 text-right">Nota</th>
                <th className="px-4 py-3 text-right">Peso</th>
                <th className="px-4 py-3 text-right">Contrib.</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#162440]">
              {result.dimensions.map((d) => (
                <tr key={d.key} className="hover:bg-[#0e1a30]">
                  <td className="px-4 py-3 align-top min-w-[160px]">
                    <div className="font-semibold text-white">{d.label}</div>
                    <div className="mt-0.5 text-[11px] text-slate-400">{d.description}</div>
                  </td>
                  <td className="px-4 py-3 align-top text-[11px] text-slate-300 space-y-1 min-w-[260px]">
                    {d.criteria.map((c, idx) => (
                      <div key={idx}>{c}</div>
                    ))}
                  </td>
                  <td className="px-4 py-3 align-top font-mono text-[11px] text-slate-400 whitespace-nowrap">
                    <div>{d.dataPoints}</div>
                    <div className="text-[10px] text-cyan-400/80">Cobertura: {d.coveragePercent}%</div>
                  </td>
                  <td className="px-4 py-3 align-top text-right font-mono font-bold text-white num">
                    {d.rawScore !== null ? d.rawScore.toFixed(1) : <span className="text-[10px] font-sans font-normal text-amber-300">Não avaliado</span>}
                  </td>
                  <td className="px-4 py-3 align-top text-right font-mono text-cyan-400 num">
                    {d.weightPercent.toFixed(1)}%
                  </td>
                  <td className="px-4 py-3 align-top text-right font-mono text-emerald-400 font-semibold num">
                    +{d.weightedContribution.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record Snapshot Form + Explicit Limitations */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <form
          onSubmit={handleRecordSnapshot}
          className="lg:col-span-6 rounded-xl border border-[#162440] bg-[#0b1324] p-5 space-y-3 text-xs"
        >
          <div className="flex items-center gap-2 font-display text-sm font-semibold text-white">
            <BookmarkPlus className="h-4 w-4 text-cyan-400" />
            Registrar Novo Snapshot de Acompanhamento
          </div>
          <p className="text-[11px] text-slate-400">
            Salve a fotografia atual (escore, dimensões e pesos) para comprovar quantitativamente a evolução ao longo do tempo.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input
              value={snapLabel}
              onChange={(e) => setSnapLabel(e.target.value)}
              placeholder="Ex: Revisão Anual (M12)"
              className="sm:col-span-2 rounded-lg border border-[#1f3356] bg-[#080f1f] px-3 py-2 text-white outline-none focus:border-cyan-400"
            />
            <input
              value={snapPeriod}
              onChange={(e) => setSnapPeriod(e.target.value)}
              placeholder="Tag (ex: M12)"
              className="rounded-lg border border-[#1f3356] bg-[#080f1f] px-3 py-2 font-mono text-white outline-none focus:border-cyan-400"
            />
          </div>
          <textarea
            rows={2}
            value={snapNotes}
            onChange={(e) => setSnapNotes(e.target.value)}
            placeholder="Principais evidências/marcos do período (ex.: treinamento concluído, controles auditados)..."
            className="w-full rounded-lg border border-[#1f3356] bg-[#080f1f] px-3 py-2 text-white outline-none focus:border-cyan-400"
          />
          <button
            type="submit"
            className="w-full rounded-lg bg-blue-600 py-2 font-semibold text-white hover:bg-blue-500"
          >
            Gravar Snapshot ({result.overallScore.toFixed(1)} / 100)
          </button>
        </form>

        <div className="lg:col-span-6 rounded-xl border border-[#162440] bg-[#0b1324] p-5 space-y-3">
          <h3 className="font-display text-sm font-semibold text-white">Limitações Explícitas & Governança</h3>
          <ul className="space-y-2 text-xs text-slate-300 leading-relaxed list-disc pl-4">
            {result.limitations.map((lim, i) => (
              <li key={i}>{lim}</li>
            ))}
          </ul>
          {copiSnapshots.length > 0 && (
            <div className="border-t border-[#162440] pt-3">
              <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500 mb-2">
                Histórico Salvo ({copiSnapshots.length})
              </div>
              <div className="max-h-36 overflow-y-auto divide-y divide-[#162440] text-[11px]">
                {copiSnapshots.map((s) => (
                  <div key={s.id} className="flex items-center justify-between py-1.5 gap-2">
                    <span className="text-slate-200 truncate">{s.label}</span>
                    <span className="font-mono text-cyan-400 num shrink-0">
                      {s.overallScore.toFixed(1)} · {new Date(s.recordedAt).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
