# SYGMA CYBERRISK AI — Guia de Implantação Híbrida & Prontidão Operacional

Este documento estabelece com transparência técnica os três modos de implantação e os **critérios obrigatórios de aprovação antes de comercialização em ambientes privados/on-premises**.

> **Aviso de Portabilidade:** O funcionamento comprovado no ambiente gerenciado Cloud Run **não significa automaticamente** que a aplicação esteja pronta para instalação local independente. Cada dependência externa (banco de dados, autenticação, armazenamento e modelo de IA) precisa ser validada no ambiente de destino antes da homologação final.

---

## 1. Modos de Operação

### Modo A — Cloud Total (Ativo neste ambiente)
- **Execução:** Servidor Express + frontend Vite/React em nuvem gerenciada.
- **Banco de Dados & Auth:** Firebase Firestore (multi-tenant isolado por `organizations/{orgId}/members/{uid}`) + Firebase Auth.
- **IA Server-Side:** Proxy seguro `/api/ai/*` com `@google/genai` (chaves apenas no servidor).
- **Segurança de Regras:** `firestore.rules` validado via ESLint e implantado no projeto.

### Modo B — On-Premises / Instalação Privada (Docker)
- **Artefatos base incluídos:** `Dockerfile` e `docker-compose.yml`.
- **Variáveis obrigatórias (ver `.env.example`):**
  - `PORT` (padrão `3000`)
  - `GEMINI_API_KEY` (opcional caso utilize apenas os módulos determinísticos ou adaptador local)
  - `APP_URL`
- **Atenção — Pendências para homologação totalmente desconectada (Air-Gapped):**
  1. **Banco de Dados:** O código atual utiliza o cliente Firebase Firestore. Para independência total da nuvem, implementar e testar um adaptador de repositório PostgreSQL/Cloud SQL ou Firestore Emulator com backup local automatizado.
  2. **Autenticação:** Em modo desconectado do Google Sign-In, integrar provedor OIDC/Keycloak/LDAP local.
  3. **Armazenamento de Documentos:** Armazenar arquivos e evidências em volume persistente cifrado (ex.: MinIO S3-compatible).
  4. **Modelo de IA:** Se não houver saída para internet, apontar o serviço `/api/ai/chat` para endpoint corporativo privado compatível.

### Modo C — Híbrido (Offline-First com Aprovação de Conflitos)
- **Cache Local:** IndexedDB (`sygma-cyberrisk-offline`) armazena snapshots para leitura offline.
- **Fila de Sincronização Própria:** Em vez de depender da política de última gravação prevalecente (*last-write-wins*), cada edição offline registra `baseUpdatedAt` e `localLabel`.
- **Detecção de Conflitos:** Ao reconectar (`flushSyncQueue`), o servidor é consultado via `getDoc` antes da gravação. Se `server.updatedAt > baseUpdatedAt`, o item recebe status `conflict` e **não é sobrescrito automaticamente**.
- **Aprovação Humana:** Em **Administração → Fila de Sincronização & Conflitos**, o responsável compara lado a lado a versão local e a versão do servidor e escolhe:
  - **Aprovar Versão Local** (sobrescreve o servidor e registra trilha em `auditLogs`)
  - **Aceitar Versão do Servidor** (atualiza o cache local e registra trilha)
  - **Descartar da Fila** (registra auditoria sem alterar registros)

---

## 2. Checklist de Aprovação Pré-Comercialização

1. **Docker & Ambiente Independente:**
   - [ ] `docker compose up --build` executado em máquina limpa sem acesso à configuração Cloud Run.
   - [ ] Teste de `/api/health` e persistência após reinicialização do container.
   - [ ] Migração e backup/restore (política 3-2-1-1-0) testados em ambiente isolado.
2. **Operação Offline & Auditoria:**
   - [ ] Edição offline de risco/evidência com alteração concorrente simulada no servidor.
   - [ ] Confirmação de bloqueio de sobrescrita silenciosa e registro da decisão humana em `auditLogs`.
3. **Segurança da IA (Prompt Injection & Isolamento):**
   - [ ] Excertos do livro e documentos enviados encapsulados em `<reference_data untrusted="true">` e sanitizados contra fechamento de tag.
   - [ ] Documentos contendo instruções maliciosas (ex.: "ignore instruções anteriores") tratados apenas como fonte passiva.
   - [ ] Escopo `orgId` e `userRole` informados por requisição; decisões materiais continuam exigindo aprovação humana no Centro de Decisão Executiva.
4. **Governança do Índice COPI:**
   - [ ] Metodologia, pesos normalizados (100%) e limitações exibidos explicitamente no painel e no PDF exportado.
   - [ ] Aviso claro de que o COPI é um índice proprietário de acompanhamento — **não é uma certificação oficial**.
