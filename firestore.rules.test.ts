// Verification scenarios matching security_spec.md Dirty Dozen adversarial payloads.
// Run with Firebase Rules Emulator when testing locally.
export const dirtyDozenCases = [
  { id: 1, name: 'Unauthenticated read of org risks', path: '/organizations/org-1/risks', op: 'list', auth: null, expect: 'PERMISSION_DENIED' },
  { id: 2, name: 'Cross-tenant asset read', path: '/organizations/org-B/assets/a1', op: 'get', auth: { uid: 'user-a', email_verified: true }, expect: 'PERMISSION_DENIED' },
  { id: 3, name: 'PII scrape on another user profile', path: '/users/bob', op: 'get', auth: { uid: 'alice', email_verified: true }, expect: 'PERMISSION_DENIED' },
  { id: 4, name: 'Student self-escalating to super_admin', path: '/organizations/org-1/members/student1', op: 'update', payload: { role: 'super_admin' }, expect: 'PERMISSION_DENIED' },
  { id: 5, name: 'Unverified admin email spoof', path: '/users/spoof', op: 'list', auth: { uid: 'spoof', email: 'eaduniversygma@gmail.com', email_verified: false }, expect: 'PERMISSION_DENIED' },
  { id: 6, name: 'Shadow field injection on asset create', path: '/organizations/org-1/assets/a1', op: 'create', payload: { orgId: 'org-1', name: 'SRV-01', category: 'server', classification: 'restricted', criticalityScore: 4.5, isVerified: true }, expect: 'PERMISSION_DENIED' },
  { id: 7, name: 'Invalid ID poisoning', path: '/organizations/org-1/assets/bad id with spaces!', op: 'create', payload: {}, expect: 'PERMISSION_DENIED' },
  { id: 8, name: 'Wrong type value poisoning on risk', path: '/organizations/org-1/risks/r1', op: 'update', payload: { inherentScore: 'CRITICAL' }, expect: 'PERMISSION_DENIED' },
  { id: 9, name: 'Immutable createdBy overwrite', path: '/organizations/org-1/risks/r1', op: 'update', payload: { createdBy: 'other-uid' }, expect: 'PERMISSION_DENIED' },
  { id: 10, name: 'Audit log deletion', path: '/organizations/org-1/auditLogs/log1', op: 'delete', expect: 'PERMISSION_DENIED' },
  { id: 11, name: 'Forged client timestamp', path: '/organizations/org-1', op: 'create', payload: { createdAt: '2020-01-01T00:00:00Z' }, expect: 'PERMISSION_DENIED' },
  { id: 12, name: 'Terminal state bypass on accepted risk', path: '/organizations/org-1/risks/accepted-r1', op: 'update', payload: { status: 'open' }, expect: 'PERMISSION_DENIED' },
];
