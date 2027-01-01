import type { ModuleId, Role } from '../types/domain';

export type AuthState =
  | 'LOADING'
  | 'AUTHENTICATED'
  | 'UNAUTHENTICATED'
  | 'ACCESS_DENIED'
  | 'SESSION_EXPIRED';

export type PermissionAction =
  | 'read'
  | 'create'
  | 'update'
  | 'delete'
  | 'approve'
  | 'export'
  | 'admin';

export const ALL_ROLES: Role[] = [
  'super_admin',
  'org_admin',
  'risk_manager',
  'auditor',
  'compliance_officer',
  'incident_responder',
  'continuity_manager',
  'executive',
  'analyst',
  'instructor',
  'student',
  'readonly',
];

type RoleRule = Partial<Record<ModuleId | '*', PermissionAction[]>>;

/**
 * Least-privilege RBAC matrix enforced across all 12 roles and every module.
 * Unknown or missing roles ALWAYS resolve to zero permissions (no implicit org_admin).
 * Note: Client-side checks improve UX only; authoritative enforcement runs in
 * Firestore security rules and server-side API route middleware.
 */
const RBAC_MATRIX: Record<Role, RoleRule> = {
  super_admin: {
    '*': ['read', 'create', 'update', 'delete', 'approve', 'export', 'admin'],
  },
  org_admin: {
    '*': ['read', 'create', 'update', 'delete', 'approve', 'export', 'admin'],
  },
  executive: {
    '*': ['read', 'export'],
    executive: ['read', 'approve', 'export'],
    risks: ['read', 'approve', 'export'],
    audit: ['read', 'approve', 'export'],
    copi: ['read', 'export'],
    assistant: ['read', 'create'],
  },
  risk_manager: {
    executive: ['read', 'export'],
    copi: ['read', 'create', 'export'],
    academy: ['read', 'create'],
    cases: ['read', 'export'],
    manual: ['read', 'export'],
    risks: ['read', 'create', 'update', 'delete', 'approve', 'export'],
    audit: ['read', 'export'],
    simulator: ['read', 'create', 'export'],
    continuity: ['read', 'export'],
    twin: ['read', 'create', 'update', 'export'],
    vulnerabilities: ['read', 'create', 'update', 'export'],
    suppliers: ['read', 'create', 'update', 'export'],
    soc: ['read', 'export'],
    assistant: ['read', 'create'],
    intel: ['read', 'create', 'export'],
  },
  auditor: {
    executive: ['read', 'export'],
    copi: ['read', 'create', 'export'],
    academy: ['read'],
    cases: ['read'],
    manual: ['read', 'export'],
    risks: ['read', 'export'],
    audit: ['read', 'create', 'update', 'approve', 'export'],
    continuity: ['read', 'export'],
    vulnerabilities: ['read', 'export'],
    suppliers: ['read', 'create', 'update', 'export'],
    soc: ['read', 'export'],
    assistant: ['read', 'create'],
    intel: ['read', 'export'],
  },
  compliance_officer: {
    executive: ['read', 'export'],
    copi: ['read', 'export'],
    academy: ['read'],
    cases: ['read'],
    manual: ['read', 'export'],
    risks: ['read', 'update', 'export'],
    audit: ['read', 'create', 'update', 'approve', 'export'],
    suppliers: ['read', 'create', 'update', 'export'],
    continuity: ['read', 'export'],
    assistant: ['read', 'create'],
    intel: ['read', 'export'],
  },
  incident_responder: {
    executive: ['read'],
    academy: ['read'],
    cases: ['read', 'export'],
    manual: ['read', 'export'],
    risks: ['read'],
    simulator: ['read', 'create', 'update', 'export'],
    continuity: ['read', 'update', 'export'],
    twin: ['read'],
    vulnerabilities: ['read', 'create', 'update', 'export'],
    soc: ['read', 'create', 'update', 'export'],
    assistant: ['read', 'create'],
    intel: ['read', 'create', 'export'],
  },
  continuity_manager: {
    executive: ['read', 'export'],
    copi: ['read', 'export'],
    academy: ['read'],
    cases: ['read'],
    manual: ['read', 'export'],
    risks: ['read'],
    simulator: ['read', 'create', 'export'],
    continuity: ['read', 'create', 'update', 'delete', 'approve', 'export'],
    twin: ['read', 'create', 'update', 'export'],
    suppliers: ['read', 'export'],
    assistant: ['read', 'create'],
    intel: ['read'],
  },
  analyst: {
    executive: ['read'],
    copi: ['read'],
    academy: ['read', 'create'],
    cases: ['read'],
    manual: ['read'],
    risks: ['read', 'create', 'update'],
    audit: ['read', 'create'],
    simulator: ['read', 'create'],
    continuity: ['read'],
    twin: ['read', 'create', 'update'],
    vulnerabilities: ['read', 'create', 'update'],
    suppliers: ['read', 'create'],
    soc: ['read', 'create', 'update'],
    assistant: ['read', 'create'],
    intel: ['read', 'create'],
  },
  instructor: {
    executive: ['read'],
    academy: ['read', 'create', 'update', 'export'],
    cases: ['read', 'export'],
    manual: ['read', 'export'],
    simulator: ['read', 'create', 'export'],
    assistant: ['read', 'create'],
    intel: ['read'],
  },
  student: {
    academy: ['read', 'create'],
    cases: ['read'],
    manual: ['read'],
    simulator: ['read', 'create'],
    assistant: ['read', 'create'],
    intel: ['read'],
  },
  readonly: {
    executive: ['read'],
    copi: ['read'],
    academy: ['read'],
    cases: ['read'],
    manual: ['read'],
    risks: ['read'],
    audit: ['read'],
    continuity: ['read'],
    twin: ['read'],
    vulnerabilities: ['read'],
    suppliers: ['read'],
    soc: ['read'],
    intel: ['read'],
  },
};

export function isValidRole(value: unknown): value is Role {
  return typeof value === 'string' && ALL_ROLES.includes(value as Role);
}

export function hasPermission(
  role: Role | null | undefined,
  moduleId: ModuleId,
  action: PermissionAction,
): boolean {
  if (!role || !isValidRole(role)) return false;
  const rules = RBAC_MATRIX[role];
  if (!rules) return false;
  const modulePerms = rules[moduleId];
  if (modulePerms && modulePerms.includes(action)) return true;
  const wildcardPerms = rules['*'];
  if (wildcardPerms && wildcardPerms.includes(action)) return true;
  return false;
}

export function getRolePermissions(role: Role | null | undefined, moduleId: ModuleId): PermissionAction[] {
  if (!role || !isValidRole(role)) return [];
  const rules = RBAC_MATRIX[role];
  const merged = new Set<PermissionAction>([
    ...(rules['*'] ?? []),
    ...(rules[moduleId] ?? []),
  ]);
  return Array.from(merged);
}

export function describeRole(role: Role): string {
  switch (role) {
    case 'super_admin': return 'Administrador Global da Plataforma';
    case 'org_admin': return 'Administrador da Organização';
    case 'risk_manager': return 'Gestor de Riscos Cibernéticos';
    case 'auditor': return 'Auditor Interno / Externo';
    case 'compliance_officer': return 'Encarregado de Conformidade (LGPD/RGPD)';
    case 'incident_responder': return 'Resposta a Incidentes / CSIRT';
    case 'continuity_manager': return 'Gestor de Continuidade (BCP/DRP)';
    case 'executive': return 'Diretoria / Executivo (Aprovações)';
    case 'analyst': return 'Analista de Segurança / TI';
    case 'instructor': return 'Instrutor / Professor';
    case 'student': return 'Aluno / Cidadão em Formação';
    case 'readonly': return 'Consulta (Somente Leitura)';
  }
}
