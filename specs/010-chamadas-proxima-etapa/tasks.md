---

description: "Task list for Issue #11: Exibição de Chamadas e Próxima Etapa dos Editais"
---

# Tasks: Exibição de Chamadas e Próxima Etapa dos Editais

**Input**: Design documents from `/specs/010-chamadas-proxima-etapa/`

**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/chamadas-contract.md, quickstart.md

**Tests**: Incluídos explicitamente conforme FR-008 e Princípio II da Constituição (cobrindo 1 chamada, várias chamadas, JSON antigo e validação de schema).

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Single project**: `src/`, `scripts/`, `docs/features/`, `tests/scripts/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Confirmar baseline de validação e testes antes das alterações.

- [X] T001 Confirmar baseline executando `node scripts/validate-data.js` e `npm run test:scripts`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Implementar o módulo puro de chamadas, próxima etapa e formatação de datas locais compartilhado pelas páginas, cards e testes.

- [X] T002 Implementar `parseLocalDate`, `formatDayMonth`, `formatShortDate`, `formatLongDate`, `classifyChamada` (`'encerrada' | 'aberta' | 'prevista'`), `analyzeChamadas` (identifica chamada ativa com `encerramento` mais próximo e gera `highlightText` como `"2ª chamada aberta até 15/12"`) e `formatProximaEtapa` em `src/utils/chamadas.js`

**Checkpoint**: Helper puro de chamadas e datas locais pronto para uso em US1, US2 e US3.

---

## Phase 3: User Story 1 - Contrato Retrocompatível para `chamadas` e `proxima_etapa` (Priority: P1) 🎯 MVP

**Goal**: Aceitar `chamadas` e `proxima_etapa` opcionais em `src/content/config.ts` e `scripts/validate-data.js` mantendo 100% de retrocompatibilidade com JSONs antigos.

**Independent Test**: Executar `node scripts/validate-data.js` sobre os 58 JSONs reais e rodar testes de schema para 1 chamada, várias chamadas, `proxima_etapa` preenchida/`null`, JSON antigo e estruturas malformadas.

### Implementation for User Story 1

- [X] T003 [P] [US1] Adicionar os campos opcionais `chamadas` (`z.array(z.object({ nome: z.string(), abertura: z.string().or(z.literal("")), encerramento: z.string().or(z.literal("")) })).optional().default([])`) e `proxima_etapa` (`z.object({ evento: z.string(), data: z.string() }).nullable().optional().default(null)`) em `src/content/config.ts`
- [X] T004 [P] [US1] Estender `validateEditalObject` em `scripts/validate-data.js` para validar os campos opcionais `chamadas` (array de objetos com `nome`, `abertura`, `encerramento` strings) e `proxima_etapa` (`null` ou objeto com `evento` e `data` strings), reportando arquivo e caminho exato do campo em caso de erro e aceitando JSONs antigos sem esses campos
- [X] T005 [US1] Adicionar testes de schema para `chamadas` (1 chamada, várias chamadas, malformado) e `proxima_etapa` (preenchida, `null`, ausente, malformada) em `tests/scripts/validate-data.test.js`

**Checkpoint**: Schema de build e validador CLI aceitam novos campos e mantêm retrocompatibilidade total.

---

## Phase 4: User Story 2 - Exibição de Chamadas e Cronograma Legível na Página do Edital (Priority: P2)

**Goal**: Exibir as chamadas em `src/pages/editais/[slug].astro` destacando a chamada aberta (ex.: `"2ª chamada aberta até 15/12"`) e manter o cronograma legível com eventos de início e encerramento separados e datas formatadas localmente.

**Independent Test**: Testar `analyzeChamadas` e `formatLongDate` em cenários de 1 chamada, várias chamadas (encerrada/aberta/prevista) e JSON antigo, além de compilar `src/pages/editais/[slug].astro` sem erros.

### Implementation for User Story 2

- [X] T006 [US2] Atualizar `src/pages/editais/[slug].astro` usando `analyzeChamadas` e `formatLongDate` de `../../utils/chamadas.js` para: (a) renderizar a seção `data-testid="edital-chamadas"` apenas quando `chamadas.length > 0`, com banner de destaque `data-testid="chamada-aberta-destaque"` quando houver chamada aberta e lista `data-testid="chamada-item"` com período e badge de estado (`Aberta`, `Prevista`, `Encerrada`); (b) formatar cada item do cronograma com `formatLongDate` mantendo eventos de início e encerramento separados e fallback amigável quando o cronograma for vazio

**Checkpoint**: Página de detalhes do edital exibe chamadas, destaque da chamada aberta e cronograma legível.

---

## Phase 5: User Story 3 - Exibição da Próxima Etapa no Card de Edital (Priority: P3)

**Goal**: Exibir `proxima_etapa` em `src/components/EditalCard.astro` quando existir, e cobrir todos os cenários (1 chamada, várias chamadas, JSON antigo) com BDD em Gherkin e testes unitários.

**Independent Test**: Verificar `formatProximaEtapa` e testes unitários em `tests/scripts/chamadas.test.js`, além do build completo renderizando todos os cards.

### Implementation for User Story 3

- [X] T007 [P] [US3] Atualizar `src/components/EditalCard.astro` usando `formatProximaEtapa` e `formatShortDate` de `../utils/chamadas.js` para exibir `data-testid="edital-proxima-etapa"` (evento e data formatada) somente quando `proxima_etapa` existir, além de corrigir a formatação de `data_encerramento` sem deslocamento de fuso horário
- [X] T008 [P] [US3] Criar especificação BDD em Gherkin em `docs/features/chamadas_edital.feature` cobrindo exibição de 1 chamada, várias chamadas com destaque da aberta, cronograma legível, próxima etapa no card e compatibilidade com JSON antigo
- [X] T009 [P] [US3] Criar suíte de testes unitários em `tests/scripts/chamadas.test.js` cobrindo explicitamente: (1) edital com 1 chamada aberta, (2) edital com várias chamadas (1ª encerrada, 2ª aberta até 15/12 -> `"2ª chamada aberta até 15/12"`, 3ª prevista), (3) todas as chamadas encerradas ou futuras, (4) JSON antigo sem `chamadas` nem `proxima_etapa`, e (5) formatação de datas locais sem deslocamento de fuso horário e `formatProximaEtapa`

**Checkpoint**: Card exibe próxima etapa, BDD documentado e suíte de testes completa para 1 chamada, várias chamadas e JSON antigo.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Validação final ponta a ponta conforme `quickstart.md` e Quality Gates da Constituição.

- [X] T010 Executar `node scripts/validate-data.js`, `npm run test:scripts` e `npm run build` confirmando 100% de aprovação
- [X] T011 Verificar `git status` garantindo que apenas arquivos pertinentes à Issue #11 sejam commitados (excluindo `.specify/`, `.agents/skills/speckit-*` e `specs/`)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)** → **Foundational (Phase 2: `src/utils/chamadas.js`)** → **US1 (Phase 3)**, **US2 (Phase 4)** e **US3 (Phase 5)** → **Polish (Phase 6)**.

### Parallel Opportunities

- `T003` (`src/content/config.ts`), `T004` (`scripts/validate-data.js`), `T006` (`src/pages/editais/[slug].astro`), `T007` (`src/components/EditalCard.astro`), `T008` (`docs/features/chamadas_edital.feature`) e `T009` (`tests/scripts/chamadas.test.js`) editam arquivos distintos e podem ser executadas em paralelo assim que `T002` estiver pronta.

---

## Implementation Strategy

### MVP First (User Story 1)

1. Criar `src/utils/chamadas.js` (`T002`).
2. Atualizar `src/content/config.ts` e `scripts/validate-data.js` (`T003`–`T005`).
3. Atualizar `[slug].astro` e `EditalCard.astro` (`T006`–`T007`).
4. Adicionar Gherkin e testes (`T008`–`T009`) e validar tudo em `T010`–`T011`.
