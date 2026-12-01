---
description: "Task list for Issue #7 — Status efetivo de editais vencidos e selo fechando"
---

# Tasks: Status efetivo de editais vencidos e selo "fechando" (Issue #7)

**Input**: Design documents from `specs/006-status-editais-vencidos/`  
**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `quickstart.md`

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (`US1`, `US2`, `US3`)
- Exact file paths included in every task

---

## Phase 1: Setup

- [X] T001 Confirmar que a branch ativa é `fix/7-status-editais-vencidos` (a partir de `fix/6-telegram-lembretes-chave-estavel`)

---

## Phase 2: Foundational (Cálculo Centralizado de Status Efetivo)

- [X] T002 Atualizar `src/utils/status.js` com `STATUS_VALUES = ['aberto', 'fechando', 'encerrado', 'suspenso', 'resultado', 'indefinido']`, `FECHANDO_DAYS_THRESHOLD = 7`, `normalizeStatus(value)` retornando `'indefinido'` para vazio/desconhecido e `getEffectiveStatus(data, referenceDate, fechandoDays)` com parsing local de datas ISO
- [X] T003 [P] Atualizar `src/lib/editalStatus.ts` para reexportar `getEffectiveStatus`, `normalizeStatus` e `FECHANDO_DAYS_THRESHOLD` de `../utils/status.js` (eliminando lógica duplicada)

---

## Phase 3: User Story 1 & 2 — Vencidos fora da home e selo "fechando" para próximos 7 dias (Priority: P1) 🎯 MVP

**Goal**: Calcular status efetivo no build (`src/content/config.ts`), listar apenas `aberto`/`fechando` na home (`src/pages/index.astro`) e corrigir o script cliente (`src/layouts/BaseLayout.astro`) para marcar vencidos como `encerrado` e prazos `0..7` dias como `fechando`.

**Independent Test**: `npm run test:scripts`, `npm run build` e teste E2E em `tests/e2e/listar_editais.spec.ts`.

### Implementation & Tests for User Stories 1 & 2

- [X] T004 [P] [US1] Aplicar `.transform((data) => ({ ...data, status: getEffectiveStatus(data) }))` em `src/content/config.ts`
- [X] T005 [P] [US2] Atualizar filtro da página inicial em `src/pages/index.astro` para incluir `status === 'aberto' || status === 'fechando'`
- [X] T006 [P] [US1] Substituir `applyFechandoStatus` por `applyEffectiveStatus` em `src/layouts/BaseLayout.astro` marcando `diffDays < 0` como `encerrado` e `0 <= diffDays <= 7` como `fechando`
- [X] T007 [P] [US1] Adicionar teste E2E em `tests/e2e/listar_editais.spec.ts` verificando que editais vencidos não aparecem na home como abertos nem com selo `fechando`

---

## Phase 4: User Story 3 — Status vazio ou desconhecido sem virar "aberto" (Priority: P2)

**Goal**: Garantir via testes unitários que status vazio/desconhecido nunca vira `aberto` automaticamente e que todas as transições por prazo funcionam corretamente.

### Tests for User Story 3

- [X] T008 [US3] Atualizar `tests/scripts/status-utils.test.js` cobrindo status vazio/desconhecido (`indefinido`), aliases, vencido (`encerrado`), janela `0..7` dias (`fechando`), `>7` dias (`aberto`) e status vazio decidido por prazo

---

## Phase 5: Polish & Cross-Cutting Concerns (Validação Final e Commit Limpo)

- [X] T009 Executar `npm run test:scripts` e confirmar 100% dos testes passando
- [X] T010 Executar `npm run build` e confirmar geração estática sem erros
- [X] T011 Conferir `git status --short` e commitar apenas os arquivos da issue (`src/utils/status.js`, `src/lib/editalStatus.ts`, `src/content/config.ts`, `src/pages/index.astro`, `src/layouts/BaseLayout.astro`, `tests/scripts/status-utils.test.js`, `tests/e2e/listar_editais.spec.ts`) sem incluir arquivos do SpecKit
