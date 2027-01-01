import type {
  CopiDimensionScore,
  CopiIndexResult,
  CopiWeights,
  MatrixThresholds,
  RiskLevel,
} from '../types/domain';

export const DEFAULT_MATRIX_THRESHOLDS: MatrixThresholds = {
  moderateMin: 5,
  highMin: 10,
  criticalMin: 17,
};

/**
 * Cap. 2 (2.1): Criticidade Ponderada de Ativos
 * Ca = 0.30*I + 0.25*D + 0.20*O + 0.15*L + 0.10*R
 * where I = business impact, D = availability (disponibilidade),
 * O = operational dependence, L = legal/regulatory, R = recovery complexity.
 */
export function calculateAssetCriticality(params: {
  businessImpact: number;
  availability: number;
  operationalDependence: number;
  legalRequirement: number;
  recoveryComplexity: number;
}): number {
  const clamp = (v: number) => Math.max(1, Math.min(5, Number.isFinite(v) ? v : 1));
  const score =
    0.30 * clamp(params.businessImpact) +
    0.25 * clamp(params.availability) +
    0.20 * clamp(params.operationalDependence) +
    0.15 * clamp(params.legalRequirement) +
    0.10 * clamp(params.recoveryComplexity);
  return Number(score.toFixed(2));
}

/**
 * Cap. 2 (2.10) & Cap. 12: Deterministic 5x5 Matrix Risk Score
 * R = P x I
 */
export function calculateRiskScore(probability: number, impact: number): number {
  const p = Math.max(1, Math.min(5, Math.round(probability)));
  const i = Math.max(1, Math.min(5, Math.round(impact)));
  return p * i;
}

export function classifyRiskLevel(
  score: number,
  thresholds: MatrixThresholds = DEFAULT_MATRIX_THRESHOLDS,
): RiskLevel {
  if (score >= thresholds.criticalMin) return 'CRITICAL';
  if (score >= thresholds.highMin) return 'HIGH';
  if (score >= thresholds.moderateMin) return 'MODERATE';
  return 'LOW';
}

export function validateMatrixThresholds(input: Partial<MatrixThresholds> = {}): MatrixThresholds {
  const safeInt = (v: unknown, fb: number) =>
    typeof v === 'number' && Number.isFinite(v) ? Math.round(v) : fb;
  const moderateMin = Math.max(2, Math.min(12, safeInt(input.moderateMin, DEFAULT_MATRIX_THRESHOLDS.moderateMin)));
  const highMin = Math.max(moderateMin + 1, Math.min(20, safeInt(input.highMin, DEFAULT_MATRIX_THRESHOLDS.highMin)));
  const criticalMin = Math.max(highMin + 1, Math.min(25, safeInt(input.criticalMin, DEFAULT_MATRIX_THRESHOLDS.criticalMin)));
  return { moderateMin, highMin, criticalMin };
}

/**
 * Cap. 2 (2.8) & Cap. 12: Quantitative Financial Risk (SLE / ALE / ROI)
 * SLE = AV * EF
 * ALE = SLE * ARO
 * ROI = ((ALE_before - ALE_after) - ControlCost) / ControlCost * 100
 */
export function calculateQuantitativeRisk(params: {
  assetValue: number;
  exposureFactor: number; // 0..1
  aro: number; // Annual Rate of Occurrence
  residualAle?: number;
  controlCost?: number;
}) {
  const av = Math.max(0, Number.isFinite(params.assetValue) ? params.assetValue : 0);
  const ef = Math.max(0, Math.min(1, Number.isFinite(params.exposureFactor) ? params.exposureFactor : 0));
  const aro = Math.max(0, Number.isFinite(params.aro) ? params.aro : 0);
  const sle = Number((av * ef).toFixed(2));
  const ale = Number((sle * aro).toFixed(2));
  const cost = Math.max(0, Number.isFinite(params.controlCost) ? (params.controlCost as number) : 0);
  const aleAfter =
    params.residualAle !== undefined && Number.isFinite(params.residualAle)
      ? Math.max(0, params.residualAle)
      : ale;
  const netBenefit = Number((ale - aleAfter - cost).toFixed(2));
  const roiAvailable = cost > 0;
  const roiPercent = roiAvailable ? Number(((netBenefit / cost) * 100).toFixed(1)) : 0;
  return { sle, ale, netBenefit, roiPercent, roiAvailable };
}

/**
 * Cap. 13: Vulnerability Prioritization
 * Pv = S (severity 0-10) * E (exposure 1-5) * C (asset criticality 1-5)
 */
export function calculateVulnerabilityPriority(cvss: number, exposure: number, criticality: number): number {
  const s = Math.max(0, Math.min(10, Number.isFinite(cvss) ? cvss : 0));
  const e = Math.max(1, Math.min(5, Number.isFinite(exposure) ? exposure : 1));
  const c = Math.max(1, Math.min(5, Number.isFinite(criticality) ? criticality : 1));
  return Number((s * e * c).toFixed(1));
}

export function classifyCvssSeverity(cvss: number): 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' {
  if (cvss >= 9.0) return 'CRITICAL';
  if (cvss >= 7.0) return 'HIGH';
  if (cvss >= 4.0) return 'MEDIUM';
  return 'LOW';
}

/**
 * Cap. 1 (1.3): Availability MTBF / MTTR & Parallel Redundancy
 */
export function calculateAvailability(mtbfHours: number, mttrHours: number) {
  const mtbf = Math.max(0, mtbfHours);
  const mttr = Math.max(0, mttrHours);
  const ratio = mtbf + mttr > 0 ? mtbf / (mtbf + mttr) : 0;
  const percentage = Number((ratio * 100).toFixed(4));
  const annualDowntimeHours = Number(((1 - ratio) * 8760).toFixed(2));
  const parallelTwoUnits = Number(((1 - Math.pow(1 - ratio, 2)) * 100).toFixed(5));
  return { ratio, percentage, annualDowntimeHours, parallelTwoUnits };
}

/**
 * Cap. 1 (1.7): Defense in Depth cumulative failure probability
 */
export function calculateDefenseInDepth(layerFailureProbs: number[]): number {
  const product = layerFailureProbs.reduce((acc, p) => acc * Math.max(0, Math.min(1, p)), 1);
  return Number((product * 100).toFixed(4));
}

/**
 * Cap. 3 (3.2): Password Entropy H = L * log2(N)
 */
export function calculatePasswordEntropy(length: number, charsetSize: number) {
  const l = Math.max(0, length);
  const n = Math.max(1, charsetSize);
  const bits = Number((l * Math.log2(n)).toFixed(2));
  let rating = 'Weak';
  if (bits >= 80) rating = 'Very Strong';
  else if (bits >= 60) rating = 'Strong';
  else if (bits >= 40) rating = 'Moderate';
  return { bits, rating };
}

/**
 * Cap. 7: IDS/IPS Classification Metrics
 */
export function calculateIdsMetrics(tp: number, fp: number, tn: number, fn: number) {
  const precision = tp + fp > 0 ? tp / (tp + fp) : 0;
  const recall = tp + fn > 0 ? tp / (tp + fn) : 0;
  const fpr = fp + tn > 0 ? fp / (fp + tn) : 0;
  const accuracy = tp + fp + tn + fn > 0 ? (tp + tn) / (tp + fp + tn + fn) : 0;
  return {
    precision: Number((precision * 100).toFixed(2)),
    recall: Number((recall * 100).toFixed(2)),
    fpr: Number((fpr * 100).toFixed(2)),
    accuracy: Number((accuracy * 100).toFixed(2)),
  };
}

/**
 * Cap. 15: Data Center Engineering (PUE, UPS, Thermal, CFTV)
 */
export function calculateDataCenterMetrics(params: {
  totalEnergyKw: number;
  itEnergyKw: number;
  powerFactor: number;
  autonomyHours: number;
  cameras: number;
  bitrateMbps: number;
  retentionDays: number;
}) {
  const pue = params.itEnergyKw > 0 ? Number((params.totalEnergyKw / params.itEnergyKw).toFixed(2)) : 0;
  const upsKva = params.powerFactor > 0 ? Number((params.itEnergyKw / params.powerFactor).toFixed(2)) : 0;
  const batteryKwh = Number((params.itEnergyKw * params.autonomyHours).toFixed(2));
  const thermalBtuH = Number((params.itEnergyKw * 3412.14).toFixed(0));
  const cftvStorageTb = Number(
    ((params.cameras * params.bitrateMbps * 86400 * params.retentionDays) / (8 * 1024 * 1024)).toFixed(2),
  );
  return { pue, upsKva, batteryKwh, thermalBtuH, cftvStorageTb };
}

/**
 * Cap. 18: Anomaly Detection Z-Score
 */
export function calculateZScore(observed: number, mean: number, stdDev: number) {
  const z = stdDev > 0 ? (observed - mean) / stdDev : 0;
  return {
    zScore: Number(z.toFixed(2)),
    isAnomaly: Math.abs(z) >= 3,
    status: Math.abs(z) >= 3 ? 'CRITICAL_ANOMALY' : Math.abs(z) >= 2 ? 'WARNING' : 'NORMAL',
  };
}

/**
 * Cap. 17: Maturity Average Level (strictly separated from Risk Score!)
 */
export function calculateMaturityAverage(levels: number[]): { average: number; label: string } {
  if (!levels.length) return { average: 0, label: 'Level 0 — Not Assessed' };
  const avg = Number((levels.reduce((a, b) => a + b, 0) / levels.length).toFixed(2));
  let label = 'Level 1 — Initial / Ad-hoc';
  if (avg >= 4.5) label = 'Level 5 — Optimizing';
  else if (avg >= 3.5) label = 'Level 4 — Managed';
  else if (avg >= 2.5) label = 'Level 3 — Defined';
  else if (avg >= 1.5) label = 'Level 2 — Repeatable';
  return { average: avg, label };
}

export function formatCurrency(value: number, locale: 'pt-BR' | 'pt-PT' | 'en' = 'pt-BR'): string {
  const currency = locale === 'pt-BR' ? 'BRL' : locale === 'pt-PT' ? 'EUR' : 'USD';
  return new Intl.NumberFormat(locale, { style: 'currency', currency, maximumFractionDigits: 0 }).format(
    Number.isFinite(value) ? value : 0,
  );
}

/**
 * Cybersecurity Organizational Performance Index (COPI) — Proprietary Tracking Index (v1.0)
 * Consolidates 5 dimensions with configurable, normalized weights summing to 100%.
 * NOT an official certification — designed strictly for internal benchmarking and longitudinal tracking.
 */
export const DEFAULT_COPI_WEIGHTS: CopiWeights = {
  knowledge: 20,
  governance: 20,
  risks: 20,
  resilience: 20,
  continuousImprovement: 20,
};

export function normalizeCopiWeights(weights: Partial<CopiWeights> = {}): CopiWeights {
  const clamp = (v: number | undefined, fallback: number) =>
    Number.isFinite(v) && (v as number) >= 0 ? (v as number) : fallback;
  const raw: CopiWeights = {
    knowledge: clamp(weights.knowledge, DEFAULT_COPI_WEIGHTS.knowledge),
    governance: clamp(weights.governance, DEFAULT_COPI_WEIGHTS.governance),
    risks: clamp(weights.risks, DEFAULT_COPI_WEIGHTS.risks),
    resilience: clamp(weights.resilience, DEFAULT_COPI_WEIGHTS.resilience),
    continuousImprovement: clamp(weights.continuousImprovement, DEFAULT_COPI_WEIGHTS.continuousImprovement),
  };
  const sum =
    raw.knowledge + raw.governance + raw.risks + raw.resilience + raw.continuousImprovement;
  if (sum <= 0) return { ...DEFAULT_COPI_WEIGHTS };
  const pct = (v: number) => Number(((v / sum) * 100).toFixed(1));
  const k = pct(raw.knowledge);
  const g = pct(raw.governance);
  const r = pct(raw.risks);
  const res = pct(raw.resilience);
  // Adjust rounding remainder onto continuousImprovement so total is strictly 100.0
  const ci = Number(Math.max(0, 100 - (k + g + r + res)).toFixed(1));
  return {
    knowledge: k,
    governance: g,
    risks: r,
    resilience: res,
    continuousImprovement: ci,
  };
}

export interface CopiCalculationInput {
  completedChapters: number;
  totalChapters?: number;
  quizScores: number[];
  auditStatuses: string[];
  maturityLevels: number[];
  risks: { inherentScore: number; residualScore: number; residualLevel: RiskLevel; status: string }[];
  simulationScores: number[];
  biaCount: number;
  activeContinuityPlans: number;
  findingStatuses: string[];
  krisOnTarget: number;
  totalKris: number;
  weights?: Partial<CopiWeights>;
}

export function calculateCopiIndex(input: CopiCalculationInput): CopiIndexResult {
  const clamp100 = (v: number) => Number(Math.max(0, Math.min(100, Number.isFinite(v) ? v : 0)).toFixed(1));
  const weights = normalizeCopiWeights(input.weights);
  const totalChapters = Math.max(1, input.totalChapters ?? 24);
  const calculatedAt = new Date().toISOString();

  // 1. Conhecimento (Knowledge): NEVER presume a quiz score when none exist.
  const hasChapters = input.completedChapters > 0;
  const hasQuizzes = input.quizScores.length > 0;
  const chapterPct = Math.min(100, (Math.max(0, input.completedChapters) / totalChapters) * 100);
  const quizAvg = hasQuizzes
    ? input.quizScores.reduce((a, b) => a + Math.max(0, Math.min(100, Number.isFinite(b) ? b : 0)), 0) /
      input.quizScores.length
    : null;
  const knowledgeAssessed = hasChapters || hasQuizzes;
  const knowledgeRaw = !knowledgeAssessed
    ? null
    : hasQuizzes
      ? clamp100(chapterPct * 0.6 + (quizAvg as number) * 0.4)
      : clamp100(chapterPct);
  const knowledgeCoverage = Math.round(((hasChapters ? 50 : 0) + (hasQuizzes ? 50 : 0)));

  // 2. Governança (Governance): skip not_applicable AND not_assessed when calculating compliance
  const applicableAudits = input.auditStatuses.filter(
    (s) => s !== 'not_applicable' && s !== 'not_assessed',
  );
  const auditCredit = applicableAudits.reduce((sum, s) => {
    if (s === 'compliant') return sum + 1;
    if (s === 'partially_compliant') return sum + 0.5;
    return sum;
  }, 0);
  const hasAudits = applicableAudits.length > 0;
  const hasMaturity = input.maturityLevels.length > 0;
  const auditPct = hasAudits ? (auditCredit / applicableAudits.length) * 100 : 0;
  const matAvg = hasMaturity
    ? input.maturityLevels.reduce((a, b) => a + Math.max(0, Math.min(5, Number.isFinite(b) ? b : 0)), 0) /
      input.maturityLevels.length
    : 0;
  const matPct = (matAvg / 5) * 100;
  const govAssessed = hasAudits || hasMaturity;
  const governanceRaw = !govAssessed
    ? null
    : clamp100(
        hasAudits && hasMaturity
          ? auditPct * 0.55 + matPct * 0.45
          : hasAudits
            ? auditPct
            : matPct,
      );
  const govCoverage = Math.round((hasAudits ? 50 : 0) + (hasMaturity ? 50 : 0));

  // 3. Riscos (Risk Exposure & Residual Control)
  const hasRisks = input.risks.length > 0;
  let risksRaw: number | null = null;
  if (hasRisks) {
    const sumInherent = input.risks.reduce((s, r) => s + Math.max(1, r.inherentScore), 0);
    const sumResidual = input.risks.reduce((s, r) => s + Math.max(0, r.residualScore), 0);
    const reductionPct = Math.max(0, Math.min(100, ((sumInherent - sumResidual) / sumInherent) * 100));
    const scaledReduction = Math.min(100, reductionPct * 1.45);
    const nonCriticalPct =
      (input.risks.filter((r) => r.residualLevel !== 'CRITICAL').length / input.risks.length) * 100;
    const managedPct =
      (input.risks.filter((r) => r.status !== 'open').length / input.risks.length) * 100;
    risksRaw = clamp100(scaledReduction * 0.5 + nonCriticalPct * 0.3 + managedPct * 0.2);
  }
  const risksCoverage = hasRisks ? 100 : 0;

  // 4. Resiliência (Resilience): rewards verified simulation scores + plans/BIA coverage without inflating count alone
  const hasPlans = input.activeContinuityPlans > 0;
  const hasBia = input.biaCount > 0;
  const hasSims = input.simulationScores.length > 0;
  const resAssessed = hasPlans || hasBia || hasSims;
  const planScore = Math.min(100, input.activeContinuityPlans * 35);
  const biaScore = Math.min(100, input.biaCount * 25);
  const simAvg = hasSims
    ? input.simulationScores.reduce((a, b) => a + Math.max(0, Math.min(100, Number.isFinite(b) ? b : 0)), 0) /
      input.simulationScores.length
    : 0;
  const resilienceRaw = !resAssessed
    ? null
    : clamp100(planScore * 0.35 + biaScore * 0.25 + simAvg * 0.4);
  const resCoverage = Math.round((hasPlans ? 35 : 0) + (hasBia ? 25 : 0) + (hasSims ? 40 : 0));

  // 5. Melhoria Contínua (Continuous Improvement)
  const hasFindings = input.findingStatuses.length > 0;
  const hasKris = input.totalKris > 0;
  const ciAssessed = hasFindings || hasKris;
  const resolvedFindings = input.findingStatuses.filter((s) => s === 'verified').length;
  const findingsPct = hasFindings ? (resolvedFindings / input.findingStatuses.length) * 100 : 0;
  const kriPct = hasKris ? (input.krisOnTarget / input.totalKris) * 100 : 0;
  const ciRaw = !ciAssessed
    ? null
    : clamp100(
        hasFindings && hasKris
          ? findingsPct * 0.55 + kriPct * 0.45
          : hasFindings
            ? findingsPct
            : kriPct,
      );
  const ciCoverage = Math.round((hasFindings ? 50 : 0) + (hasKris ? 50 : 0));

  const contribute = (score: number, weight: number) => Number(((score * weight) / 100).toFixed(2));

  const dimensions: CopiDimensionScore[] = [
    {
      key: 'knowledge',
      label: 'Conhecimento',
      description: 'Capacitação técnica nos 24 capítulos e aproveitamento comprovado em avaliações.',
      rawScore: knowledgeRaw,
      effectiveScore: knowledgeRaw ?? 0,
      weightPercent: weights.knowledge,
      weightedContribution: contribute(knowledgeRaw ?? 0, weights.knowledge),
      coveragePercent: knowledgeCoverage,
      assessed: knowledgeAssessed,
      criteria: [
        '60%: Proporção de capítulos concluídos na Academia Cyber (base: 24 capítulos).',
        '40%: Média real das notas registradas em quizzes (nenhuma nota é presumida quando ausente).',
      ],
      dataPoints: `${input.completedChapters}/${totalChapters} capítulos · ${input.quizScores.length} avaliação(ões)`,
    },
    {
      key: 'governance',
      label: 'Governança',
      description: 'Conformidade documental, responsabilidades definidas, controles avaliados e maturidade.',
      rawScore: governanceRaw,
      effectiveScore: governanceRaw ?? 0,
      weightPercent: weights.governance,
      weightedContribution: contribute(governanceRaw ?? 0, weights.governance),
      coveragePercent: govCoverage,
      assessed: govAssessed,
      criteria: [
        '55%: Conformidade nos requisitos avaliados (exclui N/A e não avaliados).',
        '45%: Média da avaliação de maturidade (escala 1–5 normalizada para 0–100).',
      ],
      dataPoints: `${applicableAudits.length} requisito(s) avaliado(s) · ${input.maturityLevels.length} domínio(s)`,
    },
    {
      key: 'risks',
      label: 'Riscos',
      description: 'Exposição residual, eficácia dos controles mitigadores e tratamento formal dos riscos.',
      rawScore: risksRaw,
      effectiveScore: risksRaw ?? 0,
      weightPercent: weights.risks,
      weightedContribution: contribute(risksRaw ?? 0, weights.risks),
      coveragePercent: risksCoverage,
      assessed: hasRisks,
      criteria: [
        '50%: Redução percentual agregada entre escore inerente e residual.',
        '30%: Proporção de riscos sem nível residual crítico.',
        '20%: Proporção de riscos fora do estado "aberto".',
      ],
      dataPoints: `${input.risks.length} risco(s) avaliado(s)`,
    },
    {
      key: 'resilience',
      label: 'Resiliência',
      description: 'Capacidade de resposta a incidentes, exercícios gerenciais, BIA e continuidade.',
      rawScore: resilienceRaw,
      effectiveScore: resilienceRaw ?? 0,
      weightPercent: weights.resilience,
      weightedContribution: contribute(resilienceRaw ?? 0, weights.resilience),
      coveragePercent: resCoverage,
      assessed: resAssessed,
      criteria: [
        '35%: Planos de continuidade (BCP/DRP/IRP) ativos.',
        '25%: Processos críticos mapeados em Análise de Impacto (BIA).',
        '40%: Desempenho médio real nos simuladores de incidentes.',
      ],
      dataPoints: `${input.activeContinuityPlans} plano(s) · ${input.biaCount} BIA · ${input.simulationScores.length} simulação(ões)`,
    },
    {
      key: 'continuousImprovement',
      label: 'Melhoria Contínua',
      description: 'Fechamento verificado de achados de auditoria e saúde dos KRIs.',
      rawScore: ciRaw,
      effectiveScore: ciRaw ?? 0,
      weightPercent: weights.continuousImprovement,
      weightedContribution: contribute(ciRaw ?? 0, weights.continuousImprovement),
      coveragePercent: ciCoverage,
      assessed: ciAssessed,
      criteria: [
        '55%: Achados de auditoria com correção efetivamente VERIFICADA (exclui apenas submetidos).',
        '45%: Indicadores KPI/KRI/KCI dentro da faixa operacional esperada.',
      ],
      dataPoints: `${resolvedFindings}/${input.findingStatuses.length} verificado(s) · ${input.krisOnTarget}/${input.totalKris} KRI(s) no alvo`,
    },
  ];

  const overallScore = Number(
    Math.min(100, dimensions.reduce((sum, d) => sum + d.weightedContribution, 0)).toFixed(1),
  );
  const coveragePercent = Math.round(
    dimensions.reduce((sum, d) => sum + d.coveragePercent, 0) / dimensions.length,
  );
  const unassessedDimensions = dimensions.filter((d) => !d.assessed).map((d) => d.key);

  let bandLabel = 'Inicial / Exposto';
  let bandColor: 'red' | 'amber' | 'cyan' | 'emerald' = 'red';
  if (coveragePercent < 40) {
    bandLabel = 'Cobertura Insuficiente';
    bandColor = 'amber';
  } else if (overallScore >= 80) {
    bandLabel = 'Otimizado / Alta Prontidão';
    bandColor = 'emerald';
  } else if (overallScore >= 60) {
    bandLabel = 'Estruturado / Gerenciado';
    bandColor = 'cyan';
  } else if (overallScore >= 40) {
    bandLabel = 'Em Desenvolvimento';
    bandColor = 'amber';
  }

  return {
    overallScore,
    coveragePercent,
    unassessedDimensions,
    calculatedAt,
    bandLabel,
    bandColor,
    normalizedWeights: weights,
    dimensions,
    methodologyVersion: 'COPI v2.0 (Metodologia Proprietária — Sem Pontuações Presumidas)',
    limitations: [
      'Índice proprietário de acompanhamento longitudinal — NÃO constitui certificação oficial ISO, NIST, ANPD ou CNCS.',
      'Nenhuma nota é presumida quando faltam avaliações ou evidências; dimensões sem dados aparecem como "Não avaliado" e reduzem o índice de cobertura.',
      'Achados de auditoria contam como concluídos apenas quando estão no estado "verified" (verificado).',
      'Resultados em modo demonstração refletem exclusivamente o estudo de caso didático.',
    ],
  };
}
