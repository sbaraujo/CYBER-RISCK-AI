# SYGMA CYBERRISK AI — Changelog

## Versionamento Independente
- **Software**: `3.0.0`
- **REST API**: `v1` (`/api/v1/*`, aliases retrocompatíveis em `/api/*`)
- **Metodologia COPI**: `COPI v2.0`
- **Threat Intelligence Connectors**: `CISA KEV`, `NVD v2.0`, `FIRST EPSS`

---

## [3.0.0] — 2027-01-01
### Segurança e Controle de Acesso
- Implementada máquina de estados explícita de autenticação (`LOADING | AUTHENTICATED | UNAUTHENTICATED | ACCESS_DENIED | SESSION_EXPIRED`) em `src/context/AppContext.tsx`.
- Eliminada qualquer elevação implícita para `org_admin`: usuários sem vínculo ativo em `members/{uid}` recebem `ACCESS_DENIED` e `effectiveRole = null`.
- Separado o papel confiável de servidor (`effectiveRole`) da pré-visualização visual de RBAC (`previewRole`), com aviso explícito na tela de Administração.
- Criada matriz formal de menor privilégio para os 12 papéis RBAC em `src/lib/rbac.ts`.
- Adicionada verificação obrigatória de `email_verified` no middleware server-side (`server.ts`).
- Adicionadas proteções contra prompt injection com delimitadores (`<user_query>`, `<reference_data untrusted="true">`) e sanitização de texto.
- Adicionados cabeçalhos HTTP de segurança (`X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`) sem `X-Frame-Options` para compatibilidade com iFrame.
- Aplicada neutralização contra injeção de fórmulas em exportações CSV (`neutralizeCsvCell`).
- Adicionado registro de auditoria estruturado no servidor (`POST /api/v1/audit/log`, `GET /api/v1/audit/recent`) com logs JSON no stdout.

### Arquitetura e API v1
- Rotas versionadas em `/api/v1/*` (`/health`, `/version`, `/agents`, `/openapi.json`, `/threat-intel/feed`, `/threat-intel/correlate`, `/audit/log`, `/audit/recent`, `/ai/chat`, `/ai/adaptive-plan`) mantendo aliases em `/api/*`.
- Criadas interfaces de abstração de provedores em `src/lib/providers.ts` (`AuthProvider`, `DatabaseProvider`, `StorageProvider`, `AIProvider`, `NotificationProvider`, `ThreatIntelligenceProvider`).
- Incluída migração SQL PostgreSQL 16 em `docs/migrations/001_initial_schema.sql` com gatilho append-only em `audit_logs`.

### Matemática de Riscos e COPI v2.0
- Eliminado o valor padrão presumido de `70%` na dimensão de Conhecimento quando não há avaliações concluídas; agora retorna `rawScore: null`, `assessed: false`, `unassessedDimensions`, `coveragePercent` e `calculatedAt`.
- Adicionada validação estrita de limiares da matriz 5×5 (`validateMatrixThresholds`).
- Indicador `roiAvailable` em `calculateQuantitativeRisk` para sinalizar quando o ROI não pode ser calculado sem custo de controle.
- Achados de auditoria passam a ser contabilizados no COPI apenas quando possuem status `verified`.

### Offline-First v2 e Threat Intelligence
- Banco local IndexedDB atualizado para versão `2` com contrato completo de operações (`CREATE | UPDATE | DELETE`), `operationId`, `tenantId`, `entityId`, `userId`, `baseVersion`, `retryCount`, `synchronizationStatus` e migração transparente de registros legados.
- Suporte offline a exclusões (`DELETE`) com replay controlado na reconexão.
- Novo módulo **Threat Intel** (`src/modules/ThreatIntel.tsx`) com conectores backend reais para CISA KEV, NVD v2.0 e FIRST EPSS (allowlist contra SSRF e cache de 1h), além de referências honestamente marcadas como `REFERENCE_ONLY` (MITRE ATT&CK, CERT.br, CERT.PT/CNCS).
- Correlação conservadora entre CVEs e ativos (`CONFIRMADO | PROVÁVEL | NÃO CORRELACIONADO | INFORMAÇÃO INSUFICIENTE`).

### Usabilidade e Navegação
- Adicionado botão fixo **Início** na barra superior de `AppShell.tsx` para retornar sempre à tela de abertura a partir de qualquer módulo.
- Adicionado seletor **Básico / Especialista** (`experienceMode`) na barra superior.

### Infraestrutura On-Premises
- `Dockerfile` endurecido (multi-stage, usuário não-root `node`, `HEALTHCHECK` em `/api/v1/health`).
- `docker-compose.yml` atualizado com rede interna, `no-new-privileges:true`, healthchecks e profile opcional `onprem` com PostgreSQL 16 e volume de backup.
