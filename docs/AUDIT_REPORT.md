# SYGMA CYBERRISK AI v3.0 — Relatório de Auditoria Técnica e Prontidão

Data da auditoria: **2027-01-01**
Escopo: Código-fonte real, autenticação/RBAC, matemática de riscos e COPI v2.0, sincronização offline, conectores de inteligência de ameaças, API v1, exportações e empacotamento Docker.

---

## 1. Matriz de Status (Honestidade Técnica)

| Domínio | Status | Evidência Real no Código |
|---|---|---|
| Autenticação explícita (`AuthState`) e remoção de `org_admin` implícito | **IMPLEMENTADO** | `src/context/AppContext.tsx`, `src/lib/rbac.ts` |
| Separação entre `effectiveRole` e `previewRole` (UI-only) | **IMPLEMENTADO** | `src/context/AppContext.tsx`, `src/modules/PlatformAdmin.tsx` |
| Verificação `email_verified` nas rotas protegidas da API | **IMPLEMENTADO** | `server.ts` (`verifyAuth`) |
| Registro de auditoria server-side + stdout JSON estruturado | **IMPLEMENTADO** | `server.ts` (`/api/v1/audit/log`, `/api/v1/audit/recent`) |
| Fronteira contra prompt injection nos agentes de IA | **IMPLEMENTADO** | `server.ts`, `src/lib/security.ts` |
| Neutralização contra injeção de fórmulas em CSV | **IMPLEMENTADO** | `src/lib/security.ts`, `src/lib/pdfExport.ts` |
| API REST versionada `/api/v1/*` + OpenAPI v1 | **IMPLEMENTADO** | `server.ts` (`/api/v1/openapi.json`) |
| COPI v2.0 sem nota padrão presumida + cobertura + timestamp | **IMPLEMENTADO** | `src/lib/riskMath.ts`, `src/modules/CopiIndex.tsx`, `src/lib/pdfExport.ts` |
| Offline-first v2 (`CREATE / UPDATE / DELETE` + migração v1→v2) | **IMPLEMENTADO** | `src/lib/offlineDb.ts`, `src/context/AppContext.tsx` |
| Threat Intel ao vivo (CISA KEV, NVD v2.0, FIRST EPSS) | **IMPLEMENTADO** | `server/threatIntel.ts`, `src/modules/ThreatIntel.tsx` |
| Referências MITRE ATT&CK / CERT.br / CERT.PT/CNCS | **REFERÊNCIA (`REFERENCE_ONLY`)** | Rotuladas explicitamente sem simulação de feed ao vivo |
| Botão **Início** sempre visível + seletor **Básico / Especialista** | **IMPLEMENTADO** | `src/components/AppShell.tsx` |
| Dockerfile endurecido (non-root `node` + `HEALTHCHECK`) | **IMPLEMENTADO** | `Dockerfile`, `docker-compose.yml` |
| Schema PostgreSQL 16 + gatilho append-only | **PRONTO (MIGRAÇÃO SQL)** | `docs/migrations/001_initial_schema.sql` |
| Testes automatizados unitários | **IMPLEMENTADO** | `tests/sygma.test.ts` |

## 2. Itens Dependentes de Infraestrutura Externa (Não Simulados)

Os recursos abaixo exigem infraestrutura provisionada fora do runtime padrão da pré-visualização e permanecem explicitamente marcados como opcionais/pendentes:

1. **PostgreSQL em execução na nuvem**: A cota de Cloud SQL nesta conta retornou `QUOTA_EXCEEDED` em tentativa anterior. A aplicação opera hoje com **Firebase Firestore** ao vivo e disponibiliza `docker-compose --profile onprem up -d` + `docs/migrations/001_initial_schema.sql` para implantações privadas.
2. **Rate limiting distribuído (Redis)**: O limitador atual (`rateBucket`) opera em memória por instância; múltiplas réplicas exigem `REDIS_URL` com adaptador Redis.
3. **Armazenamento imutável de auditoria externa (SIEM / Cloud Logging sink)**: Os logs estruturados já são emitidos em JSON no stdout e armazenados em buffer circular de 500 itens por nó; retenção legal de longo prazo requer exportador SIEM externo.
4. **Parsers binários OCR / DOCX / XLSX / PPTX e STIX/TAXII**: Não integrados no container padrão; devem ser adicionados apenas quando houver necessidade de processamento em fila assíncrona dedicada.
5. **Mirror air-gapped para atualizações diárias de CVEs**: Ambientes sem saída à internet precisam de espelho interno configurado para CISA KEV / NVD / EPSS.

## 3. Auditoria de Dependências (`bun audit`)

Foram identificadas **5 vulnerabilidades transitivas de tempo de build/desenvolvimento** (nenhuma em rotas de execução do servidor Express):
- `glob@11.1.0` (moderada/baixa) via `vite-plugin-pwa > workbox-build`.
- `minimatch@11.0.33, 5.1.9, 10.2.6` (moderada) via `eslint`, `@firebase/eslint-plugin-security-rules` e `vite-plugin-pwa`.

**Ação recomendada**: Acompanhar atualizações upstream de `vite-plugin-pwa` e `eslint` para remover os transitivos sem quebrar o plugin PWA ou o linter de regras.
