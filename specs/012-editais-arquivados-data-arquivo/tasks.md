---

description: "Task list for Issue #14: Suporte a Editais Arquivados (data/arquivo/) na Sincronização e no Portal"
---

# Tasks: Suporte a Editais Arquivados (`data/arquivo/`) na Sincronização e no Portal

**Input**: Design documents from `/specs/012-editais-arquivados-data-arquivo/`

**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/sync-archive-contract.md, quickstart.md

**Tests**: Incluídos explicitamente conforme FR-009 e Princípio II da Constituição (testes unitários em `tests/scripts/sync-data.test.js` + Gherkin em `docs/features/editais_encerrados.feature`).

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Single project**: `scripts/`, `src/components/`, `src/pages/`, `docs/features/`, `tests/scripts/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Confirmar baseline de testes e build antes das alterações.

- [X] T001 Confirmar baseline executando `npm run test:scripts`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Nenhuma infraestrutura bloqueante adicional — o contrato de status efetivo (`encerrado`) e `parseLocalDate` já existem em `src/utils/status.js` e `src/utils/chamadas.js`.

**Checkpoint**: Pronto para iniciar US1, US2 e US3.

---

## Phase 3: User Story 1 - Sincronização Unificada de `data/output/` e `data/arquivo/` Preservando Links (Priority: P1) 🎯 MVP

**Goal**: Espelhar `data/output/*.json` e `data/arquivo/*.json` de forma unificada em `data/` preservando os slugs `/editais/<slug>/`, dando precedência a `data/output/` em caso de colisão, mantendo a trava `minFiles` e garantindo 0 envios no Telegram para editais arquivados.

**Independent Test**: Executar `node --test tests/scripts/sync-data.test.js` cobrindo arquivamento, reabertura, precedência, ausência de `data/arquivo/`, remoção definitiva e integração com `notify-telegram.js`.

### Implementation for User Story 1

- [X] T002 [US1] Atualizar `scripts/sync-data.js` exportando `DEFAULT_ARCHIVE_SUBDIR = join('data', 'arquivo')`, estendendo `syncData({ sourceDir, archiveDir = null, targetDir, minFiles })` para mesclar `archiveDir` (opcional) + `sourceDir` (obrigatório e com precedência em colisões de nome) mantendo trava `minFiles` no total mesclado e retornando `{ total, activeCount, archivedCount, added, updated, removed }`, e atualizando `syncFromRepo` para passar `archiveSubdir = DEFAULT_ARCHIVE_SUBDIR`
- [X] T003 [US1] Adicionar testes unitários em `tests/scripts/sync-data.test.js` cobrindo: (a) edital movido de `data/output/` para `data/arquivo/` preservado no destino com o mesmo nome, (b) edital reaberto movido de `data/arquivo/` de volta para `data/output/` atualizado sem duplicata, (c) precedência de `data/output/` em colisão temporária, (d) funcionamento normal quando `data/arquivo/` não existe, (e) remoção apenas quando ausente de ambas as pastas, e (f) editais arquivados com `status: "encerrado"` não disparam mensagens em `notify-telegram.js`

**Checkpoint**: Sincronização multi-pasta completa, retrocompatível e testada.

---

## Phase 4: User Story 2 - Exibição do Histórico de Editais Encerrados no Portal (Priority: P2)

**Goal**: Criar a página dedicada **"Editais encerrados"** em `/encerrados/` acessível pelo menu de navegação (desktop e mobile), ordenada por data de encerramento mais recente e com busca client-side acessível (WCAG AA), mantendo a página inicial (`/`) restrita a abertos/fechando.

**Independent Test**: Executar `npm run build` confirmando geração de `dist/encerrados/index.html` e links `/encerrados/` no `Header.astro`, mantendo `dist/index.html` apenas com abertos/fechando.

### Implementation for User Story 2

- [X] T004 [P] [US2] Criar página dedicada `src/pages/encerrados/index.astro` listando editais com `data.status === 'encerrado'`, ordenados por `data_encerramento` decrescente (usando `parseLocalDate` de `../../utils/chamadas.js`), com campo de busca acessível (`<label>`, `data-testid="encerrados-search"`), contador (`data-testid="encerrados-count"`), grid de `<EditalCard />` (`data-testid="encerrados-grid"`) e estado vazio (`data-testid="encerrados-empty"`)
- [X] T005 [P] [US2] Adicionar link `"Encerrados"` apontando para `${import.meta.env.BASE_URL}/encerrados/` na navegação desktop e no menu mobile em `src/components/Header.astro`
- [X] T006 [P] [US2] Criar especificação BDD em Gherkin em `docs/features/editais_encerrados.feature` cobrindo sincronização de `data/arquivo/`, preservação de links, página `/encerrados/` com busca e inclusão do histórico no ZIP

**Checkpoint**: Página `/encerrados/` funcional, acessível e integrada à navegação.

---

## Phase 5: User Story 3 - Política de Inclusão do Histórico no Pacote `dados-editais.zip` (Priority: P3)

**Goal**: Garantir que `public/dados-editais.zip` inclua o histórico completo (ativos/recentes + arquivados) sem duplicação e informar isso claramente na página `/dados/`.

**Independent Test**: Executar `npm run build` verificando a contagem de arquivos no `dados-editais.zip` e a descrição atualizada em `dist/dados/index.html`.

### Implementation for User Story 3

- [X] T007 [P] [US3] Atualizar `src/pages/dados/index.astro` informando explicitamente que `dados-editais.zip` inclui o histórico completo de editais (ativos/fechando e encerrados/arquivados) com a contagem detalhada por grupo

**Checkpoint**: Download de dados abertos consistente e transparente.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Verificação final completa conforme `quickstart.md` e Quality Gates da Constituição.

- [X] T008 Executar `node scripts/validate-data.js`, `npm run test:scripts` e `npm run build` confirmando 100% de aprovação (incluindo geração de `dist/encerrados/index.html` e `public/dados-editais.zip`)
- [X] T009 Verificar `git status` garantindo que apenas arquivos pertinentes à Issue #14 sejam commitados (excluindo `.specify/`, `.agents/skills/speckit-*` e `specs/`)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)** → **US1 (Phase 3)**, **US2 (Phase 4)** e **US3 (Phase 5)** → **Polish (Phase 6)**.

### Parallel Opportunities

- `T002` (`scripts/sync-data.js`), `T004` (`src/pages/encerrados/index.astro`), `T005` (`src/components/Header.astro`), `T006` (`docs/features/editais_encerrados.feature`) e `T007` (`src/pages/dados/index.astro`) atuam em arquivos distintos e podem ser executadas em paralelo.

---

## Implementation Strategy

### MVP First (User Story 1)

1. Implementar sincronização multi-pasta em `scripts/sync-data.js` + testes em `tests/scripts/sync-data.test.js` (`T002`–`T003`).
2. Criar página `/encerrados/`, link no `Header.astro`, atualização em `/dados/` e Gherkin (`T004`–`T007`).
3. Validar tudo (`T008`–`T009`) e commitar limpo na branch `feat/14-editais-arquivados-data-arquivo`.
