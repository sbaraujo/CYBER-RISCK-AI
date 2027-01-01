import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowRight,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Gauge,
  Plus,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { calculateCopiIndex, calculateMaturityAverage, classifyRiskLevel, formatCurrency } from '../lib/riskMath';
import { exportRiskReportPdf, exportCsv } from '../lib/pdfExport';
import type { ExecutiveApproval, RiskLevel } from '../types/domain';

const LEVEL_BG: Record<RiskLevel, string> = {
  LOW: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  MODERATE: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
  HIGH: 'bg-orange-500/20 text-orange-300 border-orange-500/30',
  CRITICAL: 'bg-red-500/25 text-red-300 border-red-500/40',
};

export const ExecutiveDashboard: React.FC = () => {
  const {
    organization,
    locale,
    assets,
    risks,
    vulnerabilities,
    audits,
    maturity,
    kris,
    approvals,
    completedChapters,
    quizScores,
    findings,
    bias,
    continuityPlans,
    copiWeights,
    copiSnapshots,
    simulationResults,
    matrixThresholds,
    upsertDocItem,
    seedDemoIntoOrg,
    setActiveModule,
    user,
  } = useApp();

  const [deptFilter, setDeptFilter] = useState<string>('ALL');

  const departments = useMemo(() => {
    const s = new Set<string>();
    risks.forEach((r) => r.department && s.add(r.department));
    assets.forEach((a) => a.department && s.add(a.department));
    return ['ALL', ...Array.from(s)];
  }, [assets, risks]);

  const filteredRisks = useMemo(
    () => (deptFilter === 'ALL' ? risks : risks.filter((r) => r.department === deptFilter)),
    [deptFilter, risks],
  );

  const totalAle = useMemo(() => filteredRisks.reduce((sum, r) => sum + (r.ale || 0), 0), [filteredRisks]);
  const criticalInherent = filteredRisks.filter((r) => r.inherentLevel === 'CRITICAL').length;
  const criticalResidual = filteredRisks.filter((r) => r.residualLevel === 'CRITICAL').length;
  const openVulnsCritical = vulnerabilities.filter((v) => v.severity === 'CRITICAL' && v.status !== 'verified').length;

  const compliantCount = audits.filter((a) => a.status === 'compliant').length;
  const compliancePct = audits.length ? Math.round((compliantCount / audits.length) * 100) : 0;
  const maturitySummary = useMemo(
    () => calculateMaturityAverage(maturity.map((m) => m.currentLevel)),
    [maturity],
  );

  const copiSummary = useMemo(() => {
    const krisOnTarget = kris.filter((k) =>
      k.direction === 'lower_better'
        ? k.currentValue < k.thresholdWarning
        : k.currentValue > k.thresholdWarning,
    ).length;
    return calculateCopiIndex({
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
      weights: copiWeights,
    });
  }, [audits, bias.length, completedChapters.length, continuityPlans, copiWeights, findings, kris, maturity, quizScores, risks, simulationResults]);
  const copiDelta = copiSnapshots.length
    ? Number((copiSummary.overallScore - copiSnapshots[0].overallScore).toFixed(1))
    : null;

  // 5x5 Heatmap grid counts (Inherent vs Residual toggle)
  const [matrixMode, setMatrixMode] = useState<'inherent' | 'residual'>('inherent');
  const getCellCount = (prob: number, impact: number) =>
    filteredRisks.filter((r) =>
      matrixMode === 'inherent'
        ? r.inherentProb === prob && r.inherentImpact === impact
        : r.residualProb === prob && r.residualImpact === impact,
    ).length;

  const riskComparisonData = useMemo(
    () =>
      filteredRisks.slice(0, 6).map((r) => ({
        name: r.code,
        Inerente: r.inherentScore,
        Residual: r.residualScore,
      })),
    [filteredRisks],
  );

  const handleDecision = async (apr: ExecutiveApproval, status: 'approved' | 'rejected') => {
    const updated: ExecutiveApproval = {
      ...apr,
      status,
      decisionBy: user?.email || 'Diretoria (Demo)',
      decisionAt: new Date().toISOString(),
      decisionNote: status === 'approved' ? 'Aprovado no Centro de Decisão Executivo.' : 'Rejeitado — requer revisão de escopo.',
    };
    await upsertDocItem('approvals', updated);
  };

  if (!assets.length && !risks.length) {
    return (
      <div className="mx-auto max-w-2xl rounded-xl border border-[#162440] bg-[#0c162b] p-10 text-center">
        <h2 className="font-display text-xl font-bold text-white">Sua organização está pronta para começar</h2>
        <p className="mt-2 text-sm text-slate-400">
          Carregue os estudos de caso baseados em <strong className="text-slate-200">Fundamentos de Cybersegurança Prática (2026)</strong> ou cadastre seus próprios ativos e riscos.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={seedDemoIntoOrg}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500"
          >
            <Plus className="h-4 w-4" />
            Carregar Caso Demo (Hospital / BMS / ERP)
          </button>
          <button
            type="button"
            onClick={() => setActiveModule('risks')}
            className="rounded-lg border border-[#1f3356] px-5 py-2.5 text-sm font-medium text-slate-200 hover:bg-[#13223d]"
          >
            Ir para Riscos & Ativos
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Inteligência Executiva</h1>
          <p className="mt-0.5 text-xs text-slate-400">
            Exposição financeira estimada, matriz determinística 5×5, conformidade e maturidade organizacional.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Departamento"
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="rounded-lg border border-[#1f3356] bg-[#0c162b] px-3 py-1.5 text-xs text-slate-200 outline-none focus:border-cyan-400"
          >
            {departments.map((d) => (
              <option key={d} value={d}>
                {d === 'ALL' ? 'Todos os departamentos' : d}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => exportRiskReportPdf(organization.name, filteredRisks, assets, locale)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#1f3356] bg-[#0c162b] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-cyan-400/60"
          >
            <Download className="h-3.5 w-3.5 text-cyan-400" />
            PDF Executivo
          </button>
          <button
            type="button"
            onClick={() =>
              exportCsv(
                'sygma-riscos.csv',
                ['Codigo', 'Titulo', 'Depto', 'Inerente', 'Residual', 'SLE', 'ALE', 'Status'],
                filteredRisks.map((r) => [r.code, r.title, r.department, r.inherentScore, r.residualScore, r.sle, r.ale, r.status]),
              )
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#1f3356] bg-[#0c162b] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-cyan-400/60"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-400" />
            CSV
          </button>
        </div>
      </div>

      {/* KPI Strip (Single-elevation bordered panels) */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="rounded-xl border border-[#162440] bg-[#0b1324] p-4">
          <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400">ALE Total Anual</div>
          <div className="mt-2 font-mono text-xl font-bold text-white num">{formatCurrency(totalAle, locale)}</div>
          <div className="mt-1 text-[11px] text-slate-400">SLE × ARO acumulado</div>
        </div>
        <div className="rounded-xl border border-[#162440] bg-[#0b1324] p-4">
          <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Riscos Críticos</div>
          <div className="mt-2 flex items-baseline gap-2 font-mono">
            <span className="text-xl font-bold text-red-400 num">{criticalInherent}</span>
            <span className="text-xs text-slate-400">iner. →</span>
            <span className="text-base font-semibold text-emerald-400 num">{criticalResidual}</span>
            <span className="text-[10px] text-slate-500">res.</span>
          </div>
          <div className="mt-1 text-[11px] text-slate-400">{filteredRisks.length} riscos monitorados</div>
        </div>
        <div className="rounded-xl border border-[#162440] bg-[#0b1324] p-4">
          <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Conformidade</div>
          <div className="mt-2 font-mono text-xl font-bold text-cyan-400 num">{compliancePct}%</div>
          <div className="mt-1 text-[11px] text-slate-400">{compliantCount}/{audits.length} requisitos conformes</div>
        </div>
        <div className="rounded-xl border border-[#162440] bg-[#0b1324] p-4">
          <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Maturidade (1–5)</div>
          <div className="mt-2 font-mono text-xl font-bold text-blue-400 num">{maturitySummary.average.toFixed(2)}</div>
          <div className="mt-1 text-[11px] text-slate-400 truncate">{maturitySummary.label}</div>
        </div>
        <div className="rounded-xl border border-[#162440] bg-[#0b1324] p-4">
          <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Prontidão & Treino</div>
          <div className="mt-2 font-mono text-xl font-bold text-white num">{completedChapters.length}/24</div>
          <div className="mt-1 text-[11px] text-slate-400">
            {openVulnsCritical} CVEs críticas · {simulationResults.length} simul.
          </div>
        </div>
      </div>

      {/* COPI Strategic Executive Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-cyan-500/30 bg-[#0b172c] px-5 py-4">
        <div className="flex items-start sm:items-center gap-3.5">
          <div className="rounded-lg border border-cyan-500/30 bg-cyan-500/10 p-2.5 text-cyan-400 shrink-0">
            <Gauge className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-baseline gap-2.5">
              <span className="font-display text-sm font-bold text-white">
                Índice COPI — Desempenho Organizacional
              </span>
              <span className="font-mono text-lg font-extrabold text-cyan-300 num">
                {copiSummary.overallScore.toFixed(1)} / 100
              </span>
              {copiDelta !== null && (
                <span className={`font-mono text-xs font-semibold num ${copiDelta >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                  ({copiDelta >= 0 ? '+' : ''}{copiDelta.toFixed(1)} pts vs baseline)
                </span>
              )}
            </div>
            <p className="mt-0.5 text-[11px] text-slate-400">
              {copiSummary.bandLabel} · Consolida Conhecimento, Governança, Riscos, Resiliência e Melhoria Contínua (índice proprietário, não certificação oficial).
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setActiveModule('copi')}
          className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-4 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/20 whitespace-nowrap shrink-0"
        >
          Abrir Painel COPI
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Heatmap 5x5 + Inherent vs Residual Bar Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 rounded-xl border border-[#162440] bg-[#0b1324] p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display text-sm font-semibold text-white">Matriz de Riscos 5×5</h2>
              <p className="text-[11px] text-slate-400">
                Faixas: 1–{matrixThresholds.moderateMin - 1} Baixo · {matrixThresholds.moderateMin}–{matrixThresholds.highMin - 1} Moderado · {matrixThresholds.highMin}–{matrixThresholds.criticalMin - 1} Alto · {matrixThresholds.criticalMin}–25 Crítico
              </p>
            </div>
            <div className="flex rounded-lg border border-[#1f3356] p-0.5 text-[11px]">
              <button
                type="button"
                onClick={() => setMatrixMode('inherent')}
                className={`rounded px-2.5 py-1 font-medium ${matrixMode === 'inherent' ? 'bg-blue-600 text-white' : 'text-slate-400'}`}
              >
                Inerente
              </button>
              <button
                type="button"
                onClick={() => setMatrixMode('residual')}
                className={`rounded px-2.5 py-1 font-medium ${matrixMode === 'residual' ? 'bg-cyan-600 text-white' : 'text-slate-400'}`}
              >
                Residual
              </button>
            </div>
          </div>

          <div className="grid grid-cols-6 gap-1.5 text-center font-mono text-xs">
            <div className="flex items-center justify-center text-[10px] text-slate-500">P \ I</div>
            {[1, 2, 3, 4, 5].map((imp) => (
              <div key={imp} className="text-[10px] text-slate-400 font-semibold pb-1">I{imp}</div>
            ))}
            {[5, 4, 3, 2, 1].map((prob) => (
              <React.Fragment key={prob}>
                <div className="flex items-center justify-center text-[10px] text-slate-400 font-semibold">P{prob}</div>
                {[1, 2, 3, 4, 5].map((imp) => {
                  const score = prob * imp;
                  const level = classifyRiskLevel(score, matrixThresholds);
                  const count = getCellCount(prob, imp);
                  return (
                    <div
                      key={`${prob}-${imp}`}
                      className={`flex flex-col items-center justify-center rounded-md border py-2.5 transition ${LEVEL_BG[level]}`}
                    >
                      <span className="text-[11px] font-bold num">{score}</span>
                      <span className="text-[10px] opacity-80 num">{count > 0 ? `${count}r` : '·'}</span>
                    </div>
                  );
                })}
              </React.Fragment>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 rounded-xl border border-[#162440] bg-[#0b1324] p-5">
          <div className="mb-4">
            <h2 className="font-display text-sm font-semibold text-white">Redução de Risco: Inerente vs Residual</h2>
            <p className="text-[11px] text-slate-400">Reavaliação documentada após implantação de controles (Cap. 2.9)</p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={riskComparisonData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#162440" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                <YAxis domain={[0, 25]} stroke="#94a3b8" fontSize={11} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0c162b', borderColor: '#1f3356', borderRadius: 8, fontSize: 12 }}
                />
                <Bar dataKey="Inerente" fill="#ef4444" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Residual" fill="#22d3ee" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* KRIs & Executive Decision Center */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 rounded-xl border border-[#162440] bg-[#0b1324] p-5">
          <h2 className="font-display text-sm font-semibold text-white mb-3">Indicadores KPI / KRI / KCI</h2>
          <div className="divide-y divide-[#162440]">
            {kris.map((k) => {
              const bad =
                k.direction === 'lower_better'
                  ? k.currentValue >= k.thresholdCritical
                  : k.currentValue <= k.thresholdCritical;
              const warn =
                !bad &&
                (k.direction === 'lower_better'
                  ? k.currentValue >= k.thresholdWarning
                  : k.currentValue <= k.thresholdWarning);
              return (
                <div key={k.id} className="flex items-center justify-between py-3 gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] font-semibold text-cyan-400">{k.metricType}</span>
                      <span className="text-xs font-medium text-slate-200 truncate">{k.name}</span>
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-400 num">
                      Meta: {k.targetValue} {k.unit} · Alerta: {k.thresholdWarning} {k.unit}
                    </div>
                  </div>
                  <div className={`font-mono text-sm font-bold num shrink-0 ${bad ? 'text-red-400' : warn ? 'text-amber-300' : 'text-emerald-400'}`}>
                    {k.currentValue} {k.unit}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-7 rounded-xl border border-[#162440] bg-[#0b1324] p-5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="font-display text-sm font-semibold text-white">Centro de Decisão Executiva</h2>
              <p className="text-[11px] text-slate-400">
                Aprovações humanas obrigatórias para aceitação de risco e investimentos (IA não decide).
              </p>
            </div>
          </div>
          <div className="space-y-3">
            {approvals.map((apr) => (
              <div key={apr.id} className="rounded-lg border border-[#1a2c4b] bg-[#0d182d] p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-wider text-cyan-400">
                      {apr.type.replace('_', ' ')} · {apr.relatedRef}
                    </div>
                    <div className="mt-1 text-sm font-semibold text-white">{apr.title}</div>
                    <p className="mt-1 text-xs text-slate-400">{apr.description}</p>
                  </div>
                  <div className="text-right font-mono">
                    <div className="text-xs font-bold text-slate-100 num">
                      {apr.financialImpact > 0 ? formatCurrency(apr.financialImpact, locale) : 'Sem custo direto'}
                    </div>
                    <div className={`mt-1 text-[10px] font-semibold uppercase ${apr.status === 'approved' ? 'text-emerald-400' : apr.status === 'rejected' ? 'text-red-400' : 'text-amber-300'}`}>
                      {apr.status}
                    </div>
                  </div>
                </div>
                {apr.status === 'pending' && (
                  <div className="mt-3 flex items-center gap-2 border-t border-[#162440] pt-3">
                    <button
                      type="button"
                      onClick={() => handleDecision(apr, 'approved')}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600/20 border border-emerald-500/40 px-3 py-1.5 text-xs font-medium text-emerald-300 hover:bg-emerald-600/30"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Aprovar Decisão
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDecision(apr, 'rejected')}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-red-600/15 border border-red-500/40 px-3 py-1.5 text-xs font-medium text-red-300 hover:bg-red-600/25"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Rejeitar
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
