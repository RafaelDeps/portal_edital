# Data Model: Módulo compartilhado do Telegram (Issue #4)

## Interface pública de `scripts/telegram.js`

| Símbolo | Assinatura | Comportamento |
| :--- | :--- | :--- |
| `DEFAULT_MAX_RETRIES` | `number` (`3`) | Limite padrão de tentativas em erro 429. |
| `DEFAULT_TOPICS_REGISTRY` | `string` (`'registry/topics_registry.json'`) | Caminho padrão do cache de tópicos do fórum. |
| `sleep` | `(ms: number) => Promise<void>` | Pausa assíncrona padrão. |
| `escapeHtml` | `(value: unknown) => string` | Escapa `&`, `<`, `>`, `"`; retorna `""` para `null`/`undefined`. |
| `getOrCreateTopicId` | `(category, { topicsRegistryFile?, maxRetries?, sleepFn? }?) => Promise<number \| null>` | Busca ou cria tópico com retry limitado em 429. |
| `sendMessage` | `(text, topicId?, { maxRetries?, sleepFn?, successLog? }?) => Promise<boolean>` | Envia mensagem HTML com retry limitado em 429; retorna `false` ao desistir ou em erro. |
