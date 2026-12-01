# Data Model: Controle de envio em lote no Telegram (Issue #5)

## Opções de `run(dataDir, registryFile, options)` em `scripts/notify-telegram.js`

| Campo | Tipo | Padrão | Descrição |
| :--- | :--- | :--- | :--- |
| `seed` | `boolean` | `false` (`true` com `--seed`) | Popula o registro sem chamar a API do Telegram. |
| `maxIndividual` | `number` | `Number(process.env.TELEGRAM_MAX_INDIVIDUAL \|\| 10)` | Acima deste limite de novos elegíveis, envia 1 mensagem de resumo. |
| `delayMs` | `number` | `2000` | Intervalo entre mensagens individuais (0 em testes). |

## Helper exportado `buildSummaryMessage(items)`

- Entrada: array de `{ file, content, category }` elegíveis (não-encerrados).
- Saída: string HTML formatada para `parse_mode: 'HTML'`, contendo total de novos editais, contagem agrupada por `orgão_fomento` (fallback `'Outros'`, escapado com `escapeHtml`) e link para `PORTAL_URL`.
