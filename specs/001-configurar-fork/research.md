# Research: Configurar o fork do Portal de Editais (Issue #2)

## 1. Centralização de `PORTAL_URL` com ES Modules e `.env`

- **Decision**: Criar `scripts/config.js` chamando `loadEnv()` antes de exportar `export const PORTAL_URL = process.env.PORTAL_URL || 'https://rafaeldeps.github.io/portal_edital';`, e importá-lo em `scripts/notify-telegram.js` e `scripts/schedule-reminders.js`.
- **Rationale**: Em Node.js ESM, declarações `import` são avaliadas antes do corpo do módulo importador. Se `scripts/config.js` não chamasse `loadEnv()`, uma variável `PORTAL_URL` definida em `.env` não estaria disponível no momento da avaliação do módulo. Centralizar em `scripts/config.js` também prepara o terreno para a Issue #4 (módulo compartilhado do Telegram) sem duplicação.
- **Alternatives considered**:
  - Manter `const PORTAL_URL` duplicada nos dois scripts — rejeitada por violar DRY e contrariar a sugestão explícita da Issue #2.
  - Ler `process.env.PORTAL_URL` em uma função getter em cada uso — desnecessariamente verboso dado que `loadEnv()` já é idempotente.

## 2. Isolamento de alterações para evitar conflitos com #3 e #4

- **Decision**: Alterar apenas a linha 28 (`git clone`) em `.github/workflows/daily-sync-deploy.yml` e apenas a origem de `PORTAL_URL` em `scripts/notify-telegram.js` e `scripts/schedule-reminders.js`.
- **Rationale**: A Issue #3 substituirá o passo de sync por `scripts/sync-data.js` e a Issue #4 refatorará o envio de mensagens do Telegram. Alterações cirúrgicas mantêm o diff mínimo e previsível.
- **Alternatives considered**: Combinar #2 e #3 em uma única branch — rejeitada pela Constituição (Princípio V: uma branch por issue).

## 3. Segurança do Telegram na ativação do fork

- **Decision**: Não cadastrar `TELEGRAM_BOT_TOKEN` nem `TELEGRAM_CHAT_ID` nos secrets do fork nesta etapa; confiar no fallback já existente nos scripts que apenas registra aviso e retorna `false` sem interromper o workflow.
- **Rationale**: Sem as travas das Issues #4 (escape HTML/retry) e #5 (resumo/seed), a primeira sincronização tentaria enviar 563 mensagens seguidas.
- **Alternatives considered**: Comentar a etapa do Telegram no workflow — rejeitada pois exigiria novo ajuste depois e já existe proteção nativa quando os secrets estão ausentes.
