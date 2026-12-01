---
description: "Task list for Issue #6 — Telegram: chave estável e lembretes recuperáveis"
---

# Tasks: Telegram — chave estável no registro e lembretes recuperáveis (Issue #6)

**Input**: Design documents from `specs/005-telegram-lembretes-chave-estavel/`  
**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `quickstart.md`

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (`US1`, `US2`, `US3`)
- Exact file paths included in every task

---

## Phase 1: Setup

- [X] T001 Confirmar que a branch ativa é `fix/6-telegram-lembretes-chave-estavel` (a partir de `fix/5-telegram-evitar-enxurrada`)

---

## Phase 2: Foundational (Módulo Compartilhado `scripts/registry.js`)

- [X] T002 Criar `scripts/registry.js` exportando `META_KEY = '_meta'`, `getEditalKey(content, fallbackFile)` (`fonte_key::link` ou `link`, fallback `fallbackFile`), `isAnnounced(entry)` (`entry && entry.anunciado !== false`), `loadRegistry`, `saveRegistry` e `migrateRegistry(registry, dataDir)` preservando `notificacoes_enviadas`

---

## Phase 3: User Story 1 — Identificador estável no registro com migração (Priority: P1) 🎯 MVP

**Goal**: Usar chave estável em `notify-telegram.js` e `schedule-reminders.js`, migrar chaves legadas automaticamente e migrar `registry/downloads_registry.json`.

**Independent Test**: Renomear arquivo já anunciado em `tests/scripts/notify-telegram.test.js` confirmando 0 reenvios; testar migração de chave legada preservando `notificacoes_enviadas`.

### Implementation & Tests for User Story 1

- [X] T003 [P] [US1] Atualizar `scripts/notify-telegram.js` para usar `scripts/registry.js` (`getEditalKey`, `isAnnounced`, `migrateRegistry`, `loadRegistry`, `saveRegistry`), deduplicando por chave estável e gravando `anunciado: true` preservando `notificacoes_enviadas`
- [X] T004 [P] [US1] Migrar `registry/downloads_registry.json` para chaves estáveis executando `migrateRegistry` contra `data/`
- [X] T005 [P] [US1] Atualizar `tests/scripts/notify-telegram.test.js` com testes de chave estável, migração de chave legada e renomeação de arquivo sem re-anúncio

---

## Phase 4: User Story 2 — Recuperação de lembretes perdidos (Priority: P1)

**Goal**: Guardar `_meta.last_reminders_run` em `registry/downloads_registry.json` e enviar lembretes de todos os dias entre a última execução bem-sucedida e hoje, sem duplicatas.

**Independent Test**: Simular 2 dias sem execução em `tests/scripts/schedule-reminders.test.js`, confirmar envio único dos lembretes perdidos e 0 duplicatas na reexecução.

### Implementation & Tests for User Story 2

- [X] T006 [US2] Atualizar `scripts/schedule-reminders.js` para usar `scripts/registry.js`, exportar `extractIsoDate` e `isDateInRecoveryWindow`, ler/atualizar `_meta.last_reminders_run` (somente se não houve falha de envio) e aceitar `{ today, delayMs }`
- [X] T007 [P] [US2] Adicionar teste de janela de recuperação após 2 dias sem rodar (sem duplicar na reexecução) em `tests/scripts/schedule-reminders.test.js`

---

## Phase 5: User Story 3 — Isolamento entre lembretes e anúncios + datas inválidas (Priority: P1)

**Goal**: Impedir que `schedule-reminders.js` marque editais novos como `anunciado: true` e ignorar isoladamente eventos com `item.data` inválido (`null`/não-string).

**Independent Test**: Testar falha em `notify-telegram.js` → lembrete em `schedule-reminders.js` → novo `notify-telegram.js` (anúncio enviado) e testar edital com `data: null` + evento válido.

### Implementation & Tests for User Story 3

- [X] T008 [US3] Garantir em `scripts/schedule-reminders.js` que novas entradas criadas por lembrete recebam `anunciado: false` e que `typeof item?.data !== 'string'` pule apenas o evento inválido com aviso no log
- [X] T009 [P] [US3] Adicionar teste de anúncio falho + lembrete + recuperação do anúncio em `tests/scripts/notify-telegram.test.js` e teste de `item.data` inválido (`null` e número) isolado em `tests/scripts/schedule-reminders.test.js`

---

## Phase 6: Polish & Cross-Cutting Concerns (Validação Final e Commit Limpo)

- [X] T010 Executar `npm run test:scripts` e confirmar 100% dos testes passando
- [X] T011 Executar `npm run build` e confirmar geração estática sem erros
- [X] T012 Conferir `git status --short` e commitar apenas `scripts/registry.js`, `scripts/notify-telegram.js`, `scripts/schedule-reminders.js`, `registry/downloads_registry.json`, `tests/scripts/notify-telegram.test.js` e `tests/scripts/schedule-reminders.test.js` (sem arquivos do SpecKit)
