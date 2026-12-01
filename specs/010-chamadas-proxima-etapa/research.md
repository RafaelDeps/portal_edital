# Research: Exibição de Chamadas e Próxima Etapa dos Editais

**Feature**: `specs/010-chamadas-proxima-etapa` | **Date**: 2026-11-25

## 1. Contrato de Schema (`src/content/config.ts` e `scripts/validate-data.js`)

- **Decision**: Adicionar dois campos opcionais retrocompatíveis em `src/content/config.ts` e `scripts/validate-data.js`:
  - `chamadas`: `z.array(z.object({ nome: z.string(), abertura: z.string().or(z.literal("")), encerramento: z.string().or(z.literal("")) })).optional().default([])`
  - `proxima_etapa`: `z.object({ evento: z.string(), data: z.string() }).nullable().optional().default(null)`
- **Rationale**:
  - JSONs antigos sem `chamadas` ou `proxima_etapa` continuam válidos e recebem `chamadas: []` e `proxima_etapa: null` no Content Collection, simplificando o código nos componentes Astro.
  - Em `scripts/validate-data.js`, se `chamadas !== undefined`, valida array de objetos com `nome`, `abertura`, `encerramento` string; se `proxima_etapa !== undefined && proxima_etapa !== null`, valida objeto com `evento` e `data` string. Qualquer erro reporta arquivo + caminho exato (`chamadas[0].encerramento`, `proxima_etapa.data`).
- **Alternatives considered**:
  - *Exigir `chamadas` em todos os JSONs*: rejeitado pois quebraria os 58 JSONs atuais do repositório e violaria retrocompatibilidade.

## 2. Helper Puro de Chamadas e Formatação de Datas Locais (`src/utils/chamadas.js`)

- **Decision**: Criar `src/utils/chamadas.js` com funções puras e testáveis:
  - `parseLocalDate(dateStr)`: parse de `YYYY-MM-DD` no fuso local (`new Date(year, month - 1, day)`) evitando o bug clássico de `new Date("2026-12-15")` em UTC-3 exibir dia 14.
  - `formatDayMonth(dateStr)`: formata `"2026-12-15"` → `"15/12"` (com fallback seguro ao texto original se não for data parseável).
  - `formatShortDate(dateStr)`: formata `"2026-12-15"` → `"15/12/2026"`.
  - `formatLongDate(dateStr)`: formata `"2026-12-15"` → `"15 de dezembro de 2026"`.
  - `classifyChamada(chamada, referenceDate)`: retorna `'encerrada' | 'aberta' | 'prevista'` comparando data local de hoje contra `abertura` e `encerramento`.
  - `analyzeChamadas(chamadas, referenceDate)`: retorna `{ items: [...com status e datas formatadas], activeChamada, highlightText }` onde `highlightText` é por exemplo `"2ª chamada aberta até 15/12"` (ou `"2ª chamada aberta"` quando `encerramento` estiver vazio). Quando mais de uma chamada está aberta simultaneamente, escolhe a de `encerramento` mais próximo.
  - `formatProximaEtapa(proximaEtapa)`: retorna `{ evento, dataFormatada, label }` ou `null` quando `proxima_etapa` for `null`/ausente/vazio.
- **Rationale**:
  - Isola toda a regra de negócio de chamadas, destaque e datas em módulo ESM puro, coberto exaustivamente por `tests/scripts/chamadas.test.js` (1 chamada, várias chamadas, todas encerradas, futuras, JSON antigo) e reutilizado diretamente em `src/pages/editais/[slug].astro` e `src/components/EditalCard.astro`.
- **Alternatives considered**:
  - *Inline nos arquivos `.astro`*: rejeitado por dificultar testes determinísticos com `referenceDate` fixa e duplicar parsing de datas.

## 3. UI na Página do Edital (`[slug].astro`) e no Card (`EditalCard.astro`)

- **Decision**:
  - Em `src/pages/editais/[slug].astro`:
    - Quando `chamadas.length > 0`, renderizar seção `<section data-testid="edital-chamadas">` logo abaixo da descrição (ou destaque no cabeçalho + lista de chamadas):
      - Banner de destaque `data-testid="chamada-aberta-destaque"` exibindo `highlightText` (ex.: `"2ª chamada aberta até 15/12"`) quando houver `activeChamada`.
      - Lista ordenada `data-testid="chamada-item"` com nome, período (`abertura` → `encerramento` formatados) e badge de estado (`Aberta`, `Prevista`, `Encerrada`), destacando visualmente a chamada ativa.
    - No bloco `Cronograma`, usar `formatLongDate(item.data)` para evitar off-by-one de fuso horário e manter cada evento (início, encerramento, etc.) claramente separado e legível; quando `data.cronograma.length === 0`, exibir mensagem amigável `"Cronograma não informado."`.
  - Em `src/components/EditalCard.astro`:
    - Usar `formatShortDate(data.data_encerramento)` para encerramento (também corrigindo o bug de UTC-3 no card) e, quando `proximaEtapa` existir, renderizar linha dedicada `data-testid="edital-proxima-etapa"` com `"Próxima etapa"` + `evento` + `dataFormatada`.
    - Quando `proxima_etapa` for `null` ou ausente, não renderizar o bloco (layout idêntico ao atual).
- **Rationale**:
  - Atende todos os requisitos visuais e de acessibilidade WCAG AA (hierarquia `h2`/`h3`, contraste claro/escuro, `data-testid`) com zero JS extra no cliente.
