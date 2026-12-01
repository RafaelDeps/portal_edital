# Research: Telegram — evitar enxurrada de mensagens (Issue #5)

## 1. Tratamento de editais com status `encerrado`

- **Decision**: Normalizar `content.status` via `normalizeStatus()` (de `../src/utils/status.js`). Editais cujo status normalizado seja `'encerrado'` são separados em `pendingClosed`, registrados silenciosamente no `downloads_registry.json` e nunca contam para envio individual nem para o resumo.
- **Rationale**: Evita anunciar oportunidades vencidas e impede que o mesmo arquivo encerrado seja reprocessado em execuções futuras.

## 2. Resumo em lote acima de `maxIndividual`

- **Decision**: Definir `DEFAULT_MAX_INDIVIDUAL = Number(process.env.TELEGRAM_MAX_INDIVIDUAL || 10)`. Quando `pendingEligible.length > maxIndividual`, chamar `buildSummaryMessage(pendingEligible)` (agrupando por `orgão_fomento`, escapando nomes via `escapeHtml`, ordenando decrescentemente por contagem) e enviar 1 única mensagem via `sendMessage(summaryMessage, null)`. Só gravar o lote no registry se `sendMessage` retornar `true`.
- **Rationale**: Protege o canal tanto na primeira sincronização quanto em grandes lotes semanais (ex.: Horizon Europe), sem perder a notificação se o envio falhar.

## 3. Modo `--seed`

- **Decision**: Detectar `process.argv.includes('--seed')` no entrypoint CLI e aceitar `{ seed = false, maxIndividual, delayMs }` em `run(dataDir, registryFile, options)`. Em modo `seed`, registra todos os arquivos novos sem chamar `sendMessage` nem `getOrCreateTopicId`.
- **Rationale**: Permite popular o registry antes de cadastrar os secrets do Telegram no CI, além de acelerar os testes unitários passando `delayMs: 0`.
