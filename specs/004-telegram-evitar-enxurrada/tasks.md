---
description: "Task list for Issue #5 — Telegram: evitar enxurrada de mensagens"
---

# Tasks: Telegram — evitar enxurrada de mensagens (Issue #5)

**Input**: Design documents from `specs/004-telegram-evitar-enxurrada/`  
**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `quickstart.md`

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (`US1`, `US2`, `US3`)
- Exact file paths included in every task

---

## Phase 1: Setup

- [X] T001 Confirmar que a branch ativa é `fix/5-telegram-evitar-enxurrada` (a partir de `fix/4-telegram-centralizar-escape-retry`)

---

## Phase 2: User Story 1 — Ignorar anúncios de editais já encerrados (Priority: P1) 🎯 MVP

**Goal**: Nunca anunciar editais com status `encerrado` (normalizado via `normalizeStatus`), registrando-os silenciosamente em `downloads_registry.json`.

**Independent Test**: Executar teste de edital `encerrado` em `tests/scripts/notify-telegram.test.js` confirmando 0 envios e presença no registry.

### Implementation & Tests for User Story 1

- [X] T002 [US1] Importar `normalizeStatus` em `scripts/notify-telegram.js`, separar novos editais em `pendingClosed` (quando `status === 'encerrado'`) e `pendingEligible`, e registrar `pendingClosed` silenciosamente sem enviar mensagem
- [X] T003 [P] [US1] Adicionar teste de edital com `status: "encerrado"` ignorado no envio e registrado no histórico em `tests/scripts/notify-telegram.test.js`

---

## Phase 3: User Story 2 — Resumo único agrupado por órgão em cargas grandes (Priority: P1)

**Goal**: Enviar 1 única mensagem de resumo agrupada por `orgão_fomento` quando `pendingEligible.length > maxIndividual` (padrão `10`, sobrescrevível via `TELEGRAM_MAX_INDIVIDUAL`), e manter mensagens individuais quando `<= maxIndividual`.

**Independent Test**: Executar teste de carga grande (`> maxIndividual`) e carga pequena (`<= maxIndividual`) em `tests/scripts/notify-telegram.test.js`.

### Implementation & Tests for User Story 2

- [X] T004 [US2] Exportar `DEFAULT_MAX_INDIVIDUAL` (`Number(process.env.TELEGRAM_MAX_INDIVIDUAL || 10)`) e `buildSummaryMessage(items)` em `scripts/notify-telegram.js`, enviando resumo único quando `pendingEligible.length > maxIndividual` e atualizando o registry apenas em caso de sucesso
- [X] T005 [P] [US2] Adicionar teste de carga grande gerando exatamente 1 mensagem de resumo agrupada por órgão (com todos os arquivos registrados) em `tests/scripts/notify-telegram.test.js`

---

## Phase 4: User Story 3 — Modo `--seed` para carga inicial silenciosa (Priority: P1)

**Goal**: Suportar `node scripts/notify-telegram.js --seed` (e `{ seed: true }` em `run()`) para popular o registry sem chamar a API do Telegram, com documentação no `README.md`.

**Independent Test**: Executar teste do modo `seed: true` em `tests/scripts/notify-telegram.test.js` confirmando 0 chamadas `fetch` e todos os arquivos registrados.

### Implementation, Docs & Tests for User Story 3

- [X] T006 [US3] Adicionar suporte à flag `--seed` e opções `{ seed, maxIndividual, delayMs }` em `scripts/notify-telegram.js`
- [X] T007 [P] [US3] Documentar `node scripts/notify-telegram.js --seed` e `TELEGRAM_MAX_INDIVIDUAL` na seção de scripts do Telegram em `README.md`
- [X] T008 [P] [US3] Adicionar teste do modo `seed: true` (0 chamadas `fetch`, registry populado) em `tests/scripts/notify-telegram.test.js`

---

## Phase 5: Polish & Cross-Cutting Concerns (Validação Final e Commit Limpo)

- [X] T009 Executar `npm run test:scripts` e confirmar 100% dos testes passando
- [X] T010 Executar `npm run build` e confirmar geração estática sem erros
- [X] T011 Conferir `git status --short` e commitar apenas `scripts/notify-telegram.js`, `tests/scripts/notify-telegram.test.js` e `README.md` na branch `fix/5-telegram-evitar-enxurrada` (sem arquivos do SpecKit)
