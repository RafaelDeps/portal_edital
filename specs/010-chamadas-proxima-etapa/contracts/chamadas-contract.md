# Contract: `src/utils/chamadas.js` e Seletores de UI

## 1. `src/utils/chamadas.js`

- `parseLocalDate(dateStr)` → `Date | null`
- `formatDayMonth(dateStr)` → `string` (ex.: `"15/12"`)
- `formatShortDate(dateStr)` → `string` (ex.: `"15/12/2026"`)
- `formatLongDate(dateStr)` → `string` (ex.: `"15 de dezembro de 2026"`)
- `classifyChamada(chamada, referenceDate = new Date())` → `'aberta' | 'prevista' | 'encerrada'`
- `analyzeChamadas(chamadas = [], referenceDate = new Date())` → `{ items, activeChamada, highlightText }`
- `formatProximaEtapa(proximaEtapa)` → `{ evento, data, dataFormatada } | null`

## 2. Seletores `data-testid`

| Componente / Página | Elemento | `data-testid` |
|---|---|---|
| `src/pages/editais/[slug].astro` | Seção de chamadas | `edital-chamadas` |
| `src/pages/editais/[slug].astro` | Banner da chamada aberta | `chamada-aberta-destaque` |
| `src/pages/editais/[slug].astro` | Item individual de chamada | `chamada-item` |
| `src/pages/editais/[slug].astro` | Item de cronograma (já existente) | `cronograma-item` |
| `src/components/EditalCard.astro` | Bloco de próxima etapa | `edital-proxima-etapa` |
