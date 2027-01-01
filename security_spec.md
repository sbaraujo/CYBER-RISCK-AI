# Security Specification — SYGMA CYBERRISK AI Firestore Rules

## 1. Data Invariants
1. Default-deny catch-all at root: no read or write is allowed unless matched explicitly.
2. PII (`users/{uid}`) is isolated strictly to the owning verified user (`request.auth.uid == uid`) or platform super-admin.
3. Every tenant record under `/organizations/{orgId}/{subcollection}/{docId}` requires active membership verified synchronously via `get(/databases/$(database)/documents/organizations/$(orgId)/members/$(request.auth.uid))` (`status == 'active'`).
4. Creating an organization requires `ownerId == request.auth.uid` and an atomic member creation via `existsAfter` (`role == 'org_admin'`).
5. Document IDs match `^[a-zA-Z0-9_\-]+$` and length `<= 128`.
6. Every string field has an explicit `.size()` bound.
7. Immutable fields (`orgId`, `createdBy`, `createdAt`, `ownerId`) cannot change on update.
8. Audit logs (`auditLogs`) are append-only (no client update or delete).
9. Certificates (`certificates`) cannot be modified or deleted by students; creation requires authenticated membership and server timestamp.
10. Approvals (`approvals`) enforce role checks (`executive`, `org_admin`, `super_admin`, `risk_manager`).
11. Unverified emails (`email_verified != true`) are rejected on all write operations.
12. `list` rules always verify tenant membership or ownership without relying on client filtering.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated read** of `/organizations/org-1/risks` -> `PERMISSION_DENIED`.
2. **Cross-tenant read**: authenticated member of `org-A` reading `/organizations/org-B/assets/a1` -> `PERMISSION_DENIED`.
3. **PII scrape**: user `alice` calling `get` on `/users/bob` -> `PERMISSION_DENIED`.
4. **Role self-escalation**: member `student` updating `/organizations/org-1/members/student` with `{ role: "super_admin" }` -> `PERMISSION_DENIED`.
5. **Email spoof admin**: attacker with `email: "eaduniversygma@gmail.com"` and `email_verified: false` -> `PERMISSION_DENIED`.
6. **Shadow field injection**: create asset with extra ghost field `{ isVerified: true }` -> `PERMISSION_DENIED`.
7. **ID poisoning**: create asset at `/organizations/org-1/assets/` with 200-char ID or spaces -> `PERMISSION_DENIED`.
8. **Value poisoning**: update risk with `inherentScore: "CRITICAL"` (wrong type) or `title` > 200 chars -> `PERMISSION_DENIED`.
9. **Immutable field overwrite**: update risk changing `createdBy` or `orgId` -> `PERMISSION_DENIED`.
10. **Audit log tampering**: deleting or modifying `/organizations/org-1/auditLogs/log1` -> `PERMISSION_DENIED`.
11. **Fake timestamp injection**: create organization with client-forged `createdAt` instead of `request.time` -> `PERMISSION_DENIED`.
12. **Terminal state bypass**: non-admin updating an already `accepted` risk or `approved` decision -> `PERMISSION_DENIED`.
