---

description: "Task list for Issue #8: Validação Completa de Esquema e Ordem Segura do Fluxo Diário"
---

# Tasks: Validação Completa de Esquema e Ordem Segura do Fluxo Diário

**Input**: Design documents from `/specs/007-validacao-schema-ordem-workflow/`

**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/validate-data-contract.md, quickstart.md

**Tests**: Incluídos explicitamente conforme FR-008 e Princípio II da Constituição (`npm run test:scripts` via Node.js Test Runner).

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Single project**: `src/`, `scripts/`, `tests/scripts/`, `.github/workflows/` at repository root

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Confirmar a linha de base de testes e do contrato de `src/content/config.ts` antes das alterações.

- [X] T001 Verificar baseline dos testes atuais executando `npm run test:scripts` e revisar o contrato de campos em `src/content/config.ts`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Expor a validação centralizada de vocabulário de status em `src/utils/status.js` para uso compartilhado pelo validador de esquema.

**⚠️ CRITICAL**: User Story 1 depende diretamente desta função para validar o campo `status` sem duplicar `STATUS_ALIASES`.

- [X] T002 Implementar e exportar `isValidStatusInput(value)` em `src/utils/status.js` (aceita `typeof value === 'string'` com texto vazio `""` ou presente em `STATUS_ALIASES` após normalização sem acentos/case-insensitive; rejeita valores desconhecidos como `"xyz"` e tipos não-string)
- [X] T003 [P] Adicionar testes unitários para `isValidStatusInput` (status válidos, sinônimos com acento/maiúsculas, string vazia, desconhecidos e não-strings) em `tests/scripts/status-utils.test.js`

**Checkpoint**: Vocabulário de status centralizado e testado — implementação das User Stories pode prosseguir.

---

## Phase 3: User Story 1 - Validação Completa de Dados de Editais com Diagnóstico Preciso (Priority: P1) 🎯 MVP

**Goal**: Validar todos os arquivos JSON em `data/` contra o esquema completo equivalente a `src/content/config.ts`, informando exatamente arquivo, campo e motivo em caso de erro.

**Independent Test**: Executar `node --test tests/scripts/validate-data.test.js` cobrindo arquivos válidos e cada violação de contrato, e executar `node scripts/validate-data.js` sobre os 58 arquivos reais de `data/`.

### Tests for User Story 1 ⚠️

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [X] T004 [P] [US1] Criar suíte de testes unitários em `tests/scripts/validate-data.test.js` cobrindo `validateEditalObject`, `validateDataFile` e `validateDataDir`: arquivo válido completo e com opcionais omitidos, JSON malformado (`$json`), raiz não-objeto (`$root`), cada campo obrigatório ausente/vazio/tipo errado (`nome`, `descrição`, `orgão_fomento`, `categoria`, `data_abertura`, `data_encerramento`), `link` ausente/inválido/protocolo não-http(s), `status` vazio (válido) vs. desconhecido `"xyz"` (inválido), `cronograma` malformado (`cronograma[i].evento`/`data`) e `tags` malformado (`tags[i]`), verificando presença de `file` e `field` em todos os erros

### Implementation for User Story 1

- [X] T005 [US1] Refatorar `scripts/validate-data.js` para exportar `validateEditalObject`, `validateDataFile` e `validateDataDir` aplicando todas as regras de `data-model.md`: raiz objeto plano; obrigatórios `nome` (string não vazia), `descrição` (string), `orgão_fomento` (string não vazia), `categoria` (string), `data_abertura` (string, pode ser `""`), `data_encerramento` (string, pode ser `""`), `link` (string URL `http:` ou `https:`), `status` (string validada via `isValidStatusInput` de `../src/utils/status.js`); opcionais `cronograma` (array de `{ evento: string, data: string }`) e `tags` (array de `string`)
- [X] T006 [US1] Atualizar o ponto de entrada CLI em `scripts/validate-data.js` com guard de execução direta (`fileURLToPath(import.meta.url)`), relatório detalhado `❌ <file> [campo: <field>]: <message>` em `stderr`, agregação de todos os erros encontrados antes de encerrar com `process.exit(1)`, e suporte a diretório opcional via `process.argv[2]`

**Checkpoint**: User Story 1 completa e validável independentemente com `node scripts/validate-data.js` e `npm run test:scripts`.

---

## Phase 4: User Story 2 - Ordem Segura no Fluxo Diário de Sincronização e Publicação (Priority: P2)

**Goal**: Garantir que `.github/workflows/daily-sync-deploy.yml` execute `sync -> validar -> testes -> build (+ Pagefind) -> commit/push -> Telegram (+ commit registry) -> deploy`, bloqueando efeitos colaterais se qualquer etapa de qualidade falhar.

**Independent Test**: Inspecionar a ordem dos steps em `.github/workflows/daily-sync-deploy.yml` e validar automaticamente via teste em `tests/scripts/validate-data.test.js` que validação, testes e build precedem commit/push e Telegram.

### Tests for User Story 2 ⚠️

- [X] T007 [P] [US2] Adicionar teste de verificação estrutural de `.github/workflows/daily-sync-deploy.yml` em `tests/scripts/validate-data.test.js` garantindo a ordem estrita dos comandos: `scripts/sync-data.js` < `scripts/validate-data.js` < `npm run test:scripts` < `npm run build` < `pagefind` < `git commit` (dados) < `scripts/notify-telegram.js` / `scripts/schedule-reminders.js` < `git commit` (registry) < `upload-pages-artifact`

### Implementation for User Story 2

- [X] T008 [US2] Reordenar as etapas do job `sync-and-build` em `.github/workflows/daily-sync-deploy.yml` para executar: checkout → setup Node → `npm install` → `node scripts/sync-data.js` → `node scripts/validate-data.js` → `npm run test:scripts` → `npm run build` (removendo chamada duplicada de `zip-data.js`) → `npx pagefind --site dist` → commit/push de `data/` (apenas se houver alterações) → `notify-telegram.js` e `schedule-reminders.js` → commit/push de `registry/` (apenas se houver alterações) → `upload-pages-artifact`, mantendo o job `deploy` com `needs: sync-and-build`

**Checkpoint**: User Story 2 completa — falhas em sync, validação, testes ou build interrompem o pipeline antes de commit/push, Telegram e deploy.

---

## Phase 5: User Story 3 - Nomes Claros e Fiéis para Etapas da Rotina Automatizada (Priority: P3)

**Goal**: Eliminar rótulos enganosos (como `"Sync data from FAPES"`) e alinhar os nomes de todos os passos em `.github/workflows/daily-sync-deploy.yml` às ações efetivamente executadas.

**Independent Test**: Verificar via leitura e teste automatizado que `"Sync data from FAPES"` não existe mais no workflow e que a etapa de validação e as demais etapas possuem nomes fiéis.

### Tests for User Story 3 ⚠️

- [X] T009 [P] [US3] Adicionar asserção em `tests/scripts/validate-data.test.js` garantindo que `.github/workflows/daily-sync-deploy.yml` não contenha `"Sync data from FAPES"` e que o passo de `node scripts/validate-data.js` tenha nome descritivo de validação

### Implementation for User Story 3

- [X] T010 [US3] Revisar e renomear os nomes dos steps em `.github/workflows/daily-sync-deploy.yml` substituindo `"Sync data from FAPES"` por `"Validate data schema"` e garantindo descrições claras e fiéis para todos os passos (`Sync data from retrieve_edital`, `Validate data schema`, `Run script tests`, `Build site with Astro`, `Index searches with Pagefind`, `Commit and push synced data`, `Notify Telegram (New Editals & Daily Reminders)`, `Commit and push updated registry`, `Upload artifact`, `Deploy to GitHub Pages`)

**Checkpoint**: Todas as 3 User Stories implementadas e cobertas por testes automatizados.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Validação final ponta a ponta conforme `quickstart.md` e Quality Gates da Constituição.

- [X] T011 Executar `node scripts/validate-data.js`, `npm run test:scripts` e `npm run build` confirmando 100% de aprovação em todos os 58 arquivos de `data/`, nos testes unitários e na compilação Astro
- [X] T012 Verificar `git status` e `git diff --stat` garantindo que apenas arquivos pertinentes à Issue #8 sejam preparados para commit (excluindo `.specify/`, `.agents/skills/speckit-*` e `specs/`)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: Sem dependências — inicia imediatamente.
- **Foundational (Phase 2)**: Depende da Phase 1 — bloqueia US1 (pois `validate-data.js` importa `isValidStatusInput`).
- **User Story 1 (Phase 3)**: Depende da Phase 2 — entrega o MVP (validação completa de schema + CLI + testes).
- **User Story 2 (Phase 4)** e **User Story 3 (Phase 5)**: Podem ser executadas após a Phase 3 (ambas atuam em `.github/workflows/daily-sync-deploy.yml` e `tests/scripts/validate-data.test.js`, sendo natural concluir US2 e US3 em sequência).
- **Polish (Phase 6)**: Depende da conclusão de todas as User Stories.

### Parallel Opportunities

- Na **Phase 2**: T002 (`src/utils/status.js`) e T003 (`tests/scripts/status-utils.test.js`) podem ser preparados em paralelo.
- Na **Phase 3**: T004 (`tests/scripts/validate-data.test.js`) é escrito antes de T005/T006 (`scripts/validate-data.js`).
- Entre **Phase 4 e Phase 5**: T007 e T009 adicionam testes no mesmo arquivo de testes, e T008 e T010 atualizam `.github/workflows/daily-sync-deploy.yml` de forma coordenada.

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Concluir Phase 1 (Setup) + Phase 2 (`isValidStatusInput` em `src/utils/status.js`).
2. Concluir Phase 3 (User Story 1 — `scripts/validate-data.js` + testes).
3. Validar com `node scripts/validate-data.js` e `npm run test:scripts`.

### Incremental Delivery

1. Entregar US1 (validação de schema) → testar isoladamente.
2. Entregar US2 (ordem segura do workflow diário) → validar ordem por teste automatizado.
3. Entregar US3 (nomes fiéis das etapas) → validar ausência de rótulos enganosos.
4. Executar Phase 6 (validação completa + build + conferência de `git status`).
