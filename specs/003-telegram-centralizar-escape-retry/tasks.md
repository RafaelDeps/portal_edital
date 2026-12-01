---
description: "Task list for Issue #4 — Telegram: centralizar envio, escapar HTML e limitar tentativas"
---

# Tasks: Telegram — centralizar envio, escapar HTML e limitar tentativas (Issue #4)

**Input**: Design documents from `specs/003-telegram-centralizar-escape-retry/`  
**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `quickstart.md`

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (`US1`, `US2`)
- Exact file paths included in every task

---

## Phase 1: Setup

- [X] T001 Confirmar que a branch ativa é `fix/4-telegram-centralizar-escape-retry` (a partir de `fix/3-sync-remove-apagados`)

---

## Phase 2: Foundational (Módulo Compartilhado `scripts/telegram.js`)

- [X] T002 Criar `scripts/telegram.js` exportando `DEFAULT_MAX_RETRIES = 3`, `DEFAULT_TOPICS_REGISTRY`, `sleep`, `escapeHtml` (escapando `&`, `<`, `>`, `"` e retornando `""` para `null`/`undefined`), `sendMessage` e `getOrCreateTopicId` com loop iterativo limitado a `maxRetries` em erro 429 e `sleepFn` injetável

**Checkpoint**: Módulo compartilhado pronto — refatoração dos dois scripts e testes podem rodar em paralelo.

---

## Phase 3: User Story 1 — Escape seguro de HTML em todas as mensagens enviadas (Priority: P1) 🎯 MVP

**Goal**: Garantir que todos os textos dinâmicos e links `href` enviados por `notify-telegram.js` e `schedule-reminders.js` passem por `escapeHtml()`.

**Independent Test**: Executar testes com `fetch` simulado verificando que `"Chamada R&I <teste>"` e URLs com `&` saem escapados no corpo da requisição.

### Implementation & Tests for User Story 1

- [X] T003 [P] [US1] Refatorar `scripts/notify-telegram.js` para importar `escapeHtml`, `sendMessage`, `getOrCreateTopicId` e `sleep` de `./telegram.js`, remover funções duplicadas e aplicar `escapeHtml()` em título, categoria, órgão, evento, descrição, `link` e `PORTAL_URL`
- [X] T004 [P] [US1] Refatorar `scripts/schedule-reminders.js` para importar `escapeHtml`, `sendMessage`, `getOrCreateTopicId` e `sleep` de `./telegram.js`, remover funções duplicadas e aplicar `escapeHtml()` em nome do edital, categoria, evento, data, `PORTAL_URL` e `editalLink`
- [X] T005 [P] [US1] Adicionar teste com `fetch` simulado verificando escape HTML de `"Chamada R&I <teste>"` e URL com `&` em `tests/scripts/notify-telegram.test.js`
- [X] T006 [P] [US1] Adicionar teste com `fetch` simulado verificando escape HTML de título, evento e link em `tests/scripts/schedule-reminders.test.js`

---

## Phase 4: User Story 2 — Módulo compartilhado e limite de novas tentativas em 429 (Priority: P1)

**Goal**: Garantir via testes unitários que `escapeHtml`, `sendMessage` e `getOrCreateTopicId` em `scripts/telegram.js` funcionam corretamente e desistem após `maxRetries` erros 429.

**Independent Test**: Executar `tests/scripts/telegram.test.js` validando escape de entidades existentes e desistência/recuperação em erro 429.

### Tests for User Story 2

- [X] T007 [US2] Criar `tests/scripts/telegram.test.js` cobrindo `escapeHtml` (`<`, `>`, `&`, `"`, texto com entidades existentes e `null`/`undefined`), desistência após N erros 429 em `sendMessage` e `getOrCreateTopicId`, e recuperação quando 429 cessa dentro do limite

---

## Phase 5: Polish & Cross-Cutting Concerns (Validação Final e Commit Limpo)

- [X] T008 Executar `npm run test:scripts` e confirmar 100% dos testes passando
- [X] T009 Executar `npm run build` e confirmar build estático sem erros
- [X] T010 Conferir `git status --short` e commitar apenas os arquivos da issue (`scripts/telegram.js`, `scripts/notify-telegram.js`, `scripts/schedule-reminders.js`, `tests/scripts/telegram.test.js`, `tests/scripts/notify-telegram.test.js`, `tests/scripts/schedule-reminders.test.js`) sem incluir arquivos do SpecKit

---

## Dependencies & Execution Order

- **Phase 1 → Phase 2 (`T002`) → Phases 3 & 4 (`T003`–`T007` em paralelo) → Phase 5 (`T008`–`T010`)**.
