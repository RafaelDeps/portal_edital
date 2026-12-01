---
description: "Task list for Issue #3 — Sincronização espelhada de editais"
---

# Tasks: Sincronização espelhada de editais (Issue #3)

**Input**: Design documents from `specs/002-sync-remove-apagados/`  
**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `quickstart.md`

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (`US1`, `US2`, `US3`)
- Exact file paths included in every task

---

## Phase 1: Setup

- [X] T001 Confirmar que a branch ativa é `fix/3-sync-remove-apagados` (baseada em `fix/2-configurar-fork`) e que `node_modules/` está instalado

---

## Phase 2: Foundational (Módulo de Sincronização)

- [X] T002 Criar `scripts/sync-data.js` com constantes padrão (`DEFAULT_REPO_URL`, `DEFAULT_TARGET_DIR = 'data'`, `DEFAULT_SOURCE_SUBDIR = 'data/output'`, `DEFAULT_MIN_FILES = Number(process.env.SYNC_MIN_FILES || 1)`) e helper `listJsonFiles(dir)` listando apenas arquivos `*.json` de nível raiz

---

## Phase 3: User Story 1 — Espelhar conjunto de editais removendo apagados e renomeados (Priority: P1) 🎯 MVP

**Goal**: Espelhar `*.json` da origem no destino (adicionando novos, sobrescrevendo modificados, removendo apagados/renomeados e preservando não-JSON) e integrar no workflow diário registrando deleções no `git add`.

**Independent Test**: Executar testes de novo/atualizado/removido/renomeado/não-JSON em `tests/scripts/sync-data.test.js` e verificar o diff de `.github/workflows/daily-sync-deploy.yml`.

### Implementation & Tests for User Story 1

- [X] T003 [US1] Implementar `syncData({ sourceDir, targetDir, minFiles })` em `scripts/sync-data.js` espelhando `*.json`, preservando arquivos não-JSON e retornando `{ total, added, updated, removed }`
- [X] T004 [P] [US1] Atualizar `.github/workflows/daily-sync-deploy.yml`: mover `Setup Node` para antes do sync, trocar o passo `Sync data from retrieve_edital` para `node scripts/sync-data.js` e alterar `git add data/*.json registry/` para `git add data/ registry/`
- [X] T005 [P] [US1] Criar testes de arquivo novo, atualizado, removido, renomeado e preservação de não-JSON em `tests/scripts/sync-data.test.js`

---

## Phase 4: User Story 2 — Proteção contra falha na origem ou catálogo vazio (Priority: P1)

**Goal**: Garantir que origem inexistente, erro no `git clone` ou origem com menos de `minFiles` (padrão `1`) aborte com erro sem alterar `targetDir`, limpando diretórios temporários em `finally`.

**Independent Test**: Executar testes de origem vazia e origem inexistente em `tests/scripts/sync-data.test.js` confirmando erro lançado e destino 100% preservado.

### Implementation & Tests for User Story 2

- [X] T006 [US2] Garantir em `scripts/sync-data.js` que `syncData` valide existência de `sourceDir` e `sourceFiles.length >= minFiles` antes de tocar `targetDir`, e implementar `syncFromRepo()` + entrypoint CLI com `mkdtempSync`, `git clone --depth 1` e remoção garantida do diretório temporário em `finally`
- [X] T007 [US2] Adicionar testes de origem vazia (0 JSONs) e origem inexistente em `tests/scripts/sync-data.test.js` verificando preservação intacta de `targetDir`

---

## Phase 5: User Story 3 — Compatibilidade com histórico de notificações órfãs (Priority: P2)

**Goal**: Provar via teste automatizado que entradas órfãs em `registry/downloads_registry.json` não quebram `scripts/notify-telegram.js` nem `scripts/schedule-reminders.js`.

**Independent Test**: Executar o teste de integração de entradas órfãs em `tests/scripts/sync-data.test.js`.

### Tests for User Story 3

- [X] T008 [US3] Adicionar teste em `tests/scripts/sync-data.test.js` removendo arquivo via `syncData` mantendo sua entrada em `downloads_registry.json` e executando `scripts/notify-telegram.js` e `scripts/schedule-reminders.js` sem erros

---

## Phase 6: Polish & Cross-Cutting Concerns (Validação Final e Commit Limpo)

- [X] T009 Executar `npm run test:scripts` e confirmar 100% dos testes passando
- [X] T010 Executar `npm run build` e confirmar geração estática do Astro sem erros
- [X] T011 Conferir `git status --short` e commitar apenas os arquivos da issue (`scripts/sync-data.js`, `tests/scripts/sync-data.test.js`, `.github/workflows/daily-sync-deploy.yml`) na branch `fix/3-sync-remove-apagados`, sem incluir `.specify/`, `.agents/skills/speckit-*` ou `specs/`

---

## Dependencies & Execution Order

- **Phase 1 → Phase 2 → Phases 3, 4, 5 → Phase 6**.
- `T004` (workflow) pode rodar em paralelo com `T003`/`T006` (`scripts/sync-data.js`) e `T005`/`T007`/`T008` (`tests/scripts/sync-data.test.js`).

## Implementation Strategy

- **MVP**: Phases 1–4 (`T001`–`T007`) já entregam o espelhamento seguro no script e no workflow; Phase 5 (`T008`) valida a integração com o Telegram; Phase 6 (`T009`–`T011`) garante build, testes e commit limpo.
