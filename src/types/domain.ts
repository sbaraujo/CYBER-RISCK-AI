export type Locale = 'pt-BR' | 'pt-PT' | 'en';

export type ModuleId =
  | 'executive'
  | 'copi'
  | 'academy'
  | 'cases'
  | 'manual'
  | 'risks'
  | 'audit'
  | 'simulator'
  | 'continuity'
  | 'twin'
  | 'vulnerabilities'
  | 'intel'
  | 'suppliers'
  | 'soc'
  | 'assistant'
  | 'admin';

export type Role =
  | 'super_admin'
  | 'org_admin'
  | 'instructor'
  | 'risk_manager'
  | 'auditor'
  | 'compliance_officer'
  | 'incident_responder'
  | 'continuity_manager'
  | 'executive'
  | 'analyst'
  | 'student'
  | 'readonly';

export type CommercialPlan = 'academy' | 'professional' | 'enterprise' | 'consultant' | 'private';

export type RiskLevel = 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';

export type RiskTreatment = 'mitigate' | 'transfer' | 'avoid' | 'accept';

export type RiskStatus = 'open' | 'in_treatment' | 'pending_approval' | 'accepted' | 'closed';

export type AuditStatus =
  | 'compliant'
  | 'partially_compliant'
  | 'non_compliant'
  | 'not_applicable'
  | 'not_assessed';

export interface MatrixThresholds {
  moderateMin: number; // default 5
  highMin: number; // default 10
  criticalMin: number; // default 17
}

export interface Organization {
  orgId: string;
  name: string;
  sector: string;
  country: 'BR' | 'PT' | 'US' | 'EU' | 'OTHER';
  plan: CommercialPlan;
  ownerId: string;
  demoMode: boolean;
  matrixThresholdModerate: number;
  matrixThresholdHigh: number;
  matrixThresholdCritical: number;
  enabledModules: ModuleId[];
  copiWeights?: CopiWeights;
  createdAt?: string;
  updatedAt?: string;
}

export type CopiDimensionKey =
  | 'knowledge'
  | 'governance'
  | 'risks'
  | 'resilience'
  | 'continuousImprovement';

export interface CopiWeights {
  knowledge: number;
  governance: number;
  risks: number;
  resilience: number;
  continuousImprovement: number;
}

export interface CopiDimensionScore {
  key: CopiDimensionKey;
  label: string;
  description: string;
  rawScore: number | null; // null when unassessed / insufficient data
  effectiveScore: number; // 0-100 used in weighted sum when assessed
  weightPercent: number; // normalized sum = 100
  weightedContribution: number;
  coveragePercent: number; // 0-100% of required evidence/data present
  assessed: boolean;
  criteria: string[];
  dataPoints: string;
}

export interface CopiIndexResult {
  overallScore: number; // 0-100
  coveragePercent: number; // 0-100% overall data coverage
  unassessedDimensions: CopiDimensionKey[];
  calculatedAt: string;
  bandLabel: string;
  bandColor: 'red' | 'amber' | 'cyan' | 'emerald';
  normalizedWeights: CopiWeights;
  dimensions: CopiDimensionScore[];
  methodologyVersion: string;
  limitations: string[];
}

export interface CopiSnapshot {
  id: string;
  orgId: string;
  label: string;
  periodTag: string;
  recordedAt: string;
  overallScore: number;
  bandLabel: string;
  weights: CopiWeights;
  dimensionScores: CopiWeights;
  notes?: string;
  recordedBy: string;
  isDemo?: boolean;
}

export interface Asset {
  id: string;
  orgId: string;
  code: string;
  name: string;
  category: string;
  department: string;
  owner: string;
  classification: 'public' | 'internal' | 'confidential' | 'restricted';
  environment: 'on-prem' | 'cloud' | 'hybrid' | 'ot-ics' | 'iot';
  confidentiality: number; // 1-5
  integrity: number; // 1-5
  availability: number; // 1-5
  businessImpact: number; // I (1-5)
  operationalDependence: number; // D (1-5)
  legalRequirement: number; // L (1-5)
  recoveryComplexity: number; // R (1-5)
  criticalityScore: number; // Ca = 0.30I + 0.25D + 0.20O + 0.15L + 0.10R
  monetaryValue: number; // AV
  isDemo?: boolean;
  createdBy?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CyberRisk {
  id: string;
  orgId: string;
  code: string;
  title: string;
  assetId: string;
  threat: string;
  vulnerability: string;
  department: string;
  owner: string;
  inherentProb: number; // 1-5
  inherentImpact: number; // 1-5
  inherentScore: number; // P*I
  inherentLevel: RiskLevel;
  residualProb: number; // 1-5
  residualImpact: number; // 1-5
  residualScore: number; // P*I
  residualLevel: RiskLevel;
  treatment: RiskTreatment;
  status: RiskStatus;
  assetValue: number; // AV
  exposureFactor: number; // EF 0-1
  aro: number; // ARO
  sle: number; // AV * EF
  ale: number; // SLE * ARO
  controlCost: number;
  controlsApplied: string;
  justification: string;
  bookRef: string;
  isDemo?: boolean;
  createdBy?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Vulnerability {
  id: string;
  orgId: string;
  cveId: string;
  title: string;
  assetId: string;
  assetName: string;
  cvss: number; // 0-10
  epss: number; // 0-1
  kev: boolean;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  exposure: number; // 1-5
  criticality: number; // 1-5
  priorityScore: number; // Pv = S * E * C
  owner: string;
  dueDate: string;
  status: 'open' | 'in_progress' | 'verified' | 'deferred';
  isDemo?: boolean;
}

export interface AuditRecord {
  id: string;
  orgId: string;
  domain: string;
  controlRef: string;
  requirement: string;
  status: AuditStatus;
  evidenceSummary: string;
  auditor: string;
  dueDate: string;
  actionPlan: string;
  isDemo?: boolean;
}

export interface AuditFinding {
  id: string;
  orgId: string;
  code: string;
  domain: string;
  title: string;
  severity: 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';
  correctiveAction: string;
  owner: string;
  dueDate: string;
  status: 'open' | 'in_progress' | 'submitted' | 'verified' | 'overdue';
  isDemo?: boolean;
}

export interface MaturityDomain {
  id: string;
  orgId: string;
  domain: string;
  currentLevel: number; // 1-5
  targetLevel: number; // 1-5
  evidence: string;
  gapSummary: string;
  owner: string;
  updatedAt?: string;
  isDemo?: boolean;
}

export interface KRIItem {
  id: string;
  orgId: string;
  code: string;
  name: string;
  metricType: 'KRI' | 'KPI' | 'KCI';
  currentValue: number;
  targetValue: number;
  thresholdWarning: number;
  thresholdCritical: number;
  unit: string;
  direction: 'lower_better' | 'higher_better';
  history: number[];
  isDemo?: boolean;
}

export interface BIAProcess {
  id: string;
  orgId: string;
  code: string;
  processName: string;
  department: string;
  criticality: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  rtoHours: number;
  rpoHours: number;
  mtpdHours: number;
  wrtHours: number;
  hourlyLoss: number;
  dependencies: string;
  recoveryStrategy: string;
  isDemo?: boolean;
}

export interface ContinuityPlan {
  id: string;
  orgId: string;
  type: 'BCP' | 'DRP' | 'IRP';
  title: string;
  version: string;
  owner: string;
  lastTested: string;
  backupPolicy: string; // e.g. 3-2-1-1-0 WORM
  commsProtocol: string;
  steps: string[];
  status: 'active' | 'draft' | 'review';
  isDemo?: boolean;
}

export interface Supplier {
  id: string;
  orgId: string;
  name: string;
  category: string;
  criticality: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  dataAccess: string;
  contractualControls: string;
  lgpdDpaSigned: boolean;
  questionnaireScore: number; // 0-100
  status: 'approved' | 'conditional' | 'review_required' | 'blocked';
  owner: string;
  nextReview: string;
  correctiveAction: string;
  isDemo?: boolean;
}

export interface SOCEvent {
  id: string;
  orgId: string;
  code: string;
  title: string;
  source: string; // Always clearly manual registry or future integration placeholder
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  classification: string;
  affectedAsset: string;
  status: 'new' | 'triaging' | 'investigating' | 'contained' | 'resolved';
  analyst: string;
  timelineNotes: string;
  lessonsLearned: string;
  occurredAt: string;
  isDemo?: boolean;
}

export interface TwinNodeData {
  id: string;
  orgId: string;
  label: string;
  nodeType: 'endpoint' | 'server' | 'network' | 'cloud' | 'app' | 'database' | 'ot_ics' | 'iot' | 'supplier' | 'process';
  criticality: number; // 1-5
  exposure: number; // 1-5
  controls: string[];
  x: number;
  y: number;
  status?: 'normal' | 'degraded' | 'compromised' | 'isolated';
  isDemo?: boolean;
}

export interface TwinEdgeData {
  id: string;
  orgId: string;
  source: string;
  target: string;
  relation: string;
  strength: 'weak' | 'medium' | 'strong';
  isDemo?: boolean;
}

export interface ExecutiveApproval {
  id: string;
  orgId: string;
  type: 'risk_acceptance' | 'security_investment' | 'corrective_action' | 'policy_exception';
  title: string;
  description: string;
  financialImpact: number;
  relatedRef: string;
  requestedBy: string;
  status: 'pending' | 'approved' | 'rejected';
  decisionBy?: string;
  decisionNote?: string;
  decisionAt?: string;
  isDemo?: boolean;
}

export interface KnowledgeDoc {
  id: string;
  orgId: string;
  title: string;
  sourceType: 'book' | 'pdf_text' | 'policy' | 'standard' | 'note';
  version: string;
  tags: string[];
  chunkCount: number;
  chunks: { id: string; section: string; content: string }[];
  uploadedBy: string;
  uploadedAt: string;
  isDemo?: boolean;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  reference: string;
}

export interface BookChapter {
  number: number;
  part: 1 | 2 | 3 | 4 | 5;
  partTitle: string;
  title: string;
  pages: string;
  level: 'basic' | 'intermediate' | 'advanced';
  durationMin: number;
  summary: string;
  sections: string[];
  keyFormulas: { label: string; expr: string; example: string }[];
  standards: string[];
  caseStudy: string;
  practicalExercise: string;
  quiz: QuizQuestion[];
}

export interface SimulationStep {
  id: string;
  phase: string;
  inject: string;
  timestamp: string;
  options: {
    id: string;
    label: string;
    impact: string;
    points: number;
    timePenaltyMin: number;
    riskDelta: string;
    isBest: boolean;
  }[];
}

export interface SimulationScenario {
  id: string;
  title: string;
  sector: string;
  difficulty: 'basic' | 'intermediate' | 'advanced';
  bookRef: string;
  summary: string;
  objectives: string[];
  rolesInvolved: string[];
  steps: SimulationStep[];
}

export interface CertificateRecord {
  id: string;
  orgId: string;
  userId: string;
  userName: string;
  trackTitle: string;
  score: number;
  completedChapters: number;
  issuedAt: string;
  verificationCode: string;
}

export type SyncStatus =
  | 'pending'
  | 'syncing'
  | 'synced'
  | 'conflict'
  | 'failed'
  | 'action_required';

export interface OfflineSyncItem {
  id: string;
  operationId: string;
  orgId: string;
  tenantId: string;
  collection: string;
  docId: string;
  entityId: string;
  operation: 'create' | 'update' | 'delete';
  operationType: 'CREATE' | 'UPDATE' | 'DELETE';
  payload: Record<string, unknown>;
  createdAt: number;
  timestamp: string;
  userId?: string;
  baseVersion?: string;
  retries: number;
  retryCount: number;
  status: SyncStatus;
  synchronizationStatus: SyncStatus;
  error?: string;
  /** Last known server ISO timestamp at enqueue time (for conflict detection instead of silent last-write-wins). */
  baseUpdatedAt?: string;
  /** Detected server ISO timestamp when a conflict occurs. */
  serverUpdatedAt?: string;
  /** Server document snapshot captured when conflict is detected. */
  serverPayload?: Record<string, unknown>;
  /** Human-readable explanation of why human approval is required. */
  conflictReason?: string;
  /** Friendly record label shown in conflict resolution queue. */
  localLabel?: string;
}

export type AIAgentId =
  | 'cyber_tutor'
  | 'risk_engineer'
  | 'audit_expert'
  | 'incident_advisor'
  | 'continuity_expert'
  | 'compliance_advisor'
  | 'executive_advisor'
  | 'knowledge_assistant';
