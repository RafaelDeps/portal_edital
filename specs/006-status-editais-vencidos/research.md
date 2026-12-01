# Research: Status efetivo de editais vencidos e selo "fechando" (Issue #7)

## 1. Centralização do cálculo de status efetivo e parsing seguro de datas ISO

- **Decision**: Centralizar `STATUS_VALUES`, `FECHANDO_DAYS_THRESHOLD = 7`, `normalizeStatus(value)` (retornando `'indefinido'` para vazio/desconhecido) e `getEffectiveStatus(data, referenceDate, fechandoDays)` em `src/utils/status.js`, reexportando em `src/lib/editalStatus.ts`. Interpretar datas ISO (`AAAA-MM-DD`) com `new Date(year, month - 1, day)` em vez de `new Date(str)`.
- **Rationale**: `new Date("2026-11-25")` é interpretado como UTC 00:00, que vira dia 24 em UTC-3 (Brasil), gerando erro de 1 dia no vencimento. Centralizar em `src/utils/status.js` permite reutilização tanto no `transform` do Zod (`src/content/config.ts`) quanto em scripts Node.js e testes unitários.

## 2. Aplicação no build (Astro Content Collections) e no cliente (`BaseLayout.astro`)

- **Decision**: Aplicar `.transform((data) => ({ ...data, status: getEffectiveStatus(data) }))` no schema de `src/content/config.ts`; filtrar a home (`src/pages/index.astro`) por `status === 'aberto' || status === 'fechando'`; e atualizar `BaseLayout.astro` (`applyEffectiveStatus`) para marcar vencidos como `encerrado` e prazos `0..7` dias como `fechando` entre builds.
- **Rationale**: Como o workflow roda diariamente, o build já elimina todos os editais vencidos da home; e entre um build e outro, o script cliente garante que o selo nunca exiba "fechando" para um edital já expirado.
