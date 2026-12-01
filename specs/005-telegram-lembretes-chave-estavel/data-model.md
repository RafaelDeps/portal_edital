# Data Model: Registro estável e metadados de lembretes (Issue #6)

## Estrutura de `registry/downloads_registry.json`

| Chave | Tipo | Descrição |
| :--- | :--- | :--- |
| `_meta` | `{ last_reminders_run?: string }` | Data ISO (`AAAA-MM-DD`) da última execução bem-sucedida de `schedule-reminders.js`. |
| `<fonte_key>::<link>` ou `<link>` (fallback `<file>`) | `RegistryEntry` | Entrada indexada por chave estável do edital. |

## Campos de `RegistryEntry`

| Campo | Tipo | Obrigatório | Regra |
| :--- | :--- | :--- | :--- |
| `anunciado` | `boolean` | Não (legado = `true`) | `true` quando anunciado (ou `--seed` / encerrado); `false` quando criado apenas por `schedule-reminders.js`. |
| `data_entrada` | `string` (ISO) | Quando `anunciado: true` | Timestamp de entrada no registro. |
| `categoria` | `string` | Quando `anunciado: true` | Categoria normalizada do edital. |
| `cronograma` | `Array<{ evento, data }>` | Opcional | Cronograma capturado na entrada. |
| `notificacoes_enviadas` | `string[]` | Sempre array ao gravar | Lista de chaves `${eventName}_${eventDate}` já notificadas. |
