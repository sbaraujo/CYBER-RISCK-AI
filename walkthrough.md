# Security Summary

Durante a atualização **SYGMA CYBERRISK AI v3.0**, foram corrigidos pontos críticos de controle de acesso, isolamento de contexto em IA, integridade de exportações e higiene de container:

- **Zero privilégio implícito no cliente**: O estado de autenticação passou a seguir uma máquina explícita (`LOADING`, `AUTHENTICATED`, `UNAUTHENTICATED`, `ACCESS_DENIED`, `SESSION_EXPIRED`). Ausência ou inativação de vínculo em `members/{uid}` nega o acesso (`effectiveRole = null`), e a pré-visualização de papéis na administração (`previewRole`) atua apenas na interface sem alterar permissões reais.
- **Autenticação e validação no servidor**: Todas as rotas protegidas de `/api/v1/*` exigem token Firebase válido com `email_verified`, registram eventos em auditoria estruturada no servidor e não aceitam `userRole` vindo do cliente.
- **Fronteiras de dados em IA e conectores externos**: Consultas aos agentes de IA separam explicitamente perguntas e trechos de referência (`<user_query>` / `<reference_data untrusted="true">`), enquanto os conectores de ameaças (CISA KEV, NVD v2.0 e FIRST EPSS) utilizam lista fixa de hosts permitidos com cache.
- **Proteção contra fórmulas em planilhas**: As exportações CSV neutralizam células iniciadas por `=`, `+`, `-`, `@`, tab ou retorno de carro antes da gravação.
- **Container endurecido**: A imagem de produção executa como usuário não-root (`node`), aplica `no-new-privileges:true` no Compose e monitora `/api/v1/health`.

## PoC Verification

| Cenário Verificado | Comando / Evidência | Resultado Esperado |
|---|---|---|
| Acesso não autenticado ao log de auditoria do servidor | `curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:3000/api/v1/audit/recent` | `401` (bloqueado sem token) |
| Acesso público de leitura à saúde e versão da API | `curl -s http://127.0.0.1:3000/api/v1/version` | `200` JSON com `softwareVersion: "3.0.0"` |
| Cálculos de risco, COPI v2.0, RBAC, neutralização CSV e correlação de ameaças | `npx tsx --test tests/sygma.test.ts` | Todos os testes unitários passando (`0` falhas) |
| Integridade de tipos e build de produção | `compile_applet` + `lint_applet` | Compilação e checagem de tipos concluídas sem erros |
| Limitação de dependências de build | `bun audit` | 5 alertas transitivos apenas em ferramentas de build (`glob` / `minimatch`), sem impacto em runtime Express |
