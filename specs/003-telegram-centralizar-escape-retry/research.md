# Research: Telegram — módulo compartilhado, escape HTML e retry limitado (Issue #4)

## 1. Escape de HTML para `parse_mode: 'HTML'` da Telegram Bot API

- **Decision**: Implementar `escapeHtml(value)` em `scripts/telegram.js` substituindo `&` → `&amp;`, `<` → `&lt;`, `>` → `&gt;` e `"` → `&quot;` (nessa ordem, tratando `null`/`undefined` como `""`).
- **Rationale**: A API do Telegram exige escape de `<`, `>` e `&` fora de tags e `"` dentro de atributos `href="..."`. Escapar `&` primeiro evita dupla interpretação e garante comportamento determinístico mesmo quando o texto original já contém sequências como `&amp;`.
- **Alternatives considered**:
  - Usar `parse_mode: 'MarkdownV2'` — rejeitada pois exige escapar 18 caracteres especiais e quebraria o formato atual das mensagens.

## 2. Retry iterativo limitado em HTTP 429

- **Decision**: Substituir a recursão infinita em `sendTelegramMessage` e `getOrCreateTopicId` por um loop `for (let attempt = 1; attempt <= maxRetries; attempt++)` com `DEFAULT_MAX_RETRIES = 3`, aguardando `(result.parameters?.retry_after || 5) * 1000` via `sleepFn` injetável.
- **Rationale**: Elimina risco de stack overflow/loop infinito sob rate limit e permite testes unitários instantâneos injetando `sleepFn: async () => {}`.
- **Alternatives considered**: Backoff exponencial arbitrário — rejeitada pois o Telegram informa o tempo exato em `parameters.retry_after`.
