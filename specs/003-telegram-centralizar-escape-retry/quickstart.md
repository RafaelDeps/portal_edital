# Quickstart Validation Guide: Telegram — módulo compartilhado (Issue #4)

## Pré-requisitos
- Branch ativa: `fix/4-telegram-centralizar-escape-retry`.

## Validação Local

1. **Executar testes unitários dos scripts:**
   ```bash
   npm run test:scripts
   ```
   **Resultado esperado:** 100% dos testes passando, incluindo:
   - `tests/scripts/telegram.test.js` (`escapeHtml` com `<`, `>`, `&`, `"`, entidades existentes e nulos; retry limitado em 429 para `sendMessage` e `getOrCreateTopicId`);
   - `tests/scripts/notify-telegram.test.js` (título `"Chamada R&I <teste>"` e link com `&` escapados no payload do `fetch`);
   - `tests/scripts/schedule-reminders.test.js` (título/evento com caracteres especiais escapados no payload do `fetch`).

2. **Validar build do Astro:**
   ```bash
   npm run build
   ```
   **Resultado esperado:** 0 erros.

3. **Conferir commit limpo (sem arquivos do SpecKit):**
   ```bash
   git status --short
   ```
   **Resultado esperado:** apenas `scripts/telegram.js`, `scripts/notify-telegram.js`, `scripts/schedule-reminders.js` e `tests/scripts/*.test.js` no commit.
