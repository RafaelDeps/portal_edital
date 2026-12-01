---
description: "Task list for Issue #2 — Configurar o fork do Portal de Editais"
---

# Tasks: Configurar o fork do Portal de Editais (Issue #2)

**Input**: Design documents from `specs/001-configurar-fork/`  
**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `quickstart.md`

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (`US1`, `US2`, `US3`)
- Exact file paths included in every task

---

## Phase 1: Setup (Verificação de Ambiente)

**Purpose**: Garantir branch isolada e dependências locais prontas antes das edições.

- [X] T001 Confirmar que a branch ativa é `fix/2-configurar-fork` (a partir de `main`) e que as dependências em `package.json` estão instaladas (`node_modules/` presente)

---

## Phase 2: Foundational (Configuração Compartilhada)

**Purpose**: Criar o ponto único de configuração de `PORTAL_URL` usado pelos scripts do Telegram.

- [X] T002 Criar `scripts/config.js` chamando `loadEnv()` (de `./load-env.js`) e exportando `PORTAL_URL = process.env.PORTAL_URL || 'https://rafaeldeps.github.io/portal_edital'` (URL HTTP/HTTPS com suporte a override via `.env` ou ambiente)

**Checkpoint**: Configuração compartilhada pronta — histórias de usuário podem avançar em paralelo.

---

## Phase 3: User Story 1 — Sincronização de editais a partir do coletor do fork (Priority: P1) 🎯 MVP

**Goal**: Apontar o clone do workflow diário para `RafaelDeps/retrieve_edital.git` sem alterar o restante do passo (preservando escopo da Issue #3) e sem cadastrar secrets do Telegram.

**Independent Test**: Conferir `.github/workflows/daily-sync-deploy.yml` linha 28 apontando para `https://github.com/RafaelDeps/retrieve_edital.git` e validar que nenhuma credencial do Telegram está presente.

### Implementation for User Story 1

- [X] T003 [US1] Atualizar a URL do `git clone` na linha 28 de `.github/workflows/daily-sync-deploy.yml` de `https://github.com/ifesserra-lab/retrieve_edital.git` para `https://github.com/RafaelDeps/retrieve_edital.git`

**Checkpoint**: User Story 1 pronta e verificável de forma independente.

---

## Phase 4: User Story 2 — Referências públicas e links do portal apontando para o fork (Priority: P1)

**Goal**: Eliminar todas as URLs de produção de `ifesserra-lab` na configuração do Astro, interface do portal, templates de issue e scripts do Telegram.

**Independent Test**: Executar `grep -rn "ifesserra-lab" src scripts .github astro.config.mjs` (0 ocorrências), `npm run test:scripts` (100% passando) e `npm run build` (0 erros).

### Implementation for User Story 2

- [X] T004 [P] [US2] Atualizar `site` em `astro.config.mjs` (linha 7) para `'https://rafaeldeps.github.io'` mantendo `base: '/portal_edital'`
- [X] T005 [P] [US2] Atualizar os links do repositório (desktop linha 103 e mobile linha 184) em `src/components/Header.astro` para `https://github.com/RafaelDeps/portal_edital`
- [X] T006 [P] [US2] Atualizar `repoIssues` e `repo` (linhas 7–8) em `src/pages/contribua/index.astro` para `https://github.com/RafaelDeps/portal_edital/issues/new` e `https://github.com/RafaelDeps/portal_edital`
- [X] T007 [P] [US2] Atualizar o link de documentação em `.github/ISSUE_TEMPLATE/config.yml` (linha 4) para `https://github.com/RafaelDeps/portal_edital/blob/main/README.md`
- [X] T008 [P] [US2] Remover a constante local `PORTAL_URL` e importar `{ PORTAL_URL } from './config.js'` em `scripts/notify-telegram.js`
- [X] T009 [P] [US2] Remover a constante local `PORTAL_URL` e importar `{ PORTAL_URL } from './config.js'` em `scripts/schedule-reminders.js`

**Checkpoint**: User Stories 1 e 2 completas e 100% validadas localmente.

---

## Phase 5: User Story 3 — Ativação operacional no fork sem disparo de notificações (Priority: P2)

**Goal**: Ativar Actions e GitHub Pages na interface do fork após merge e validar a primeira publicação sem secrets do Telegram.

**Independent Test**: Executar manualmente o workflow `Daily Data Sync and Deploy` na aba Actions do fork e acessar `https://rafaeldeps.github.io/portal_edital/`.

### Manual Operational Steps (Pós-Merge no GitHub)

- [ ] T010 [US3] [MANUAL] Ativar GitHub Actions na aba Actions do fork `RafaelDeps/portal_edital`
- [ ] T011 [US3] [MANUAL] Configurar GitHub Pages em `Settings → Pages → Source: GitHub Actions` no fork `RafaelDeps/portal_edital`
- [ ] T012 [US3] [MANUAL] Disparar `Daily Data Sync and Deploy` manualmente (*Run workflow*) sem secrets do Telegram cadastrados e conferir `https://rafaeldeps.github.io/portal_edital/`

---

## Phase 6: Polish & Cross-Cutting Concerns (Validação Final e Commit Limpo)

**Purpose**: Validar todos os critérios de aceite de `quickstart.md` e garantir que artefatos do SpecKit não entrem no commit.

- [X] T013 Executar auditoria `grep -rn "ifesserra-lab" src scripts .github astro.config.mjs` e confirmar 0 ocorrências
- [X] T014 Executar `npm run test:scripts` e confirmar 100% dos testes passando
- [X] T015 Executar `npm run build` e confirmar geração estática sem erros
- [X] T016 Confirmar via `git status --short` que apenas os arquivos do projeto serão commitados na branch `fix/2-configurar-fork` (mantendo `.specify/`, `.agents/skills/speckit-*` e `specs/` apenas locais, conforme Constituição Princípio V)

---

## Dependencies & Execution Order

### Phase Dependencies
- **Phase 1 (Setup)** → **Phase 2 (Foundational)** → **Phases 3 & 4 (US1 & US2 em paralelo)** → **Phase 6 (Validação local)** → **Phase 5 (US3 operacional pós-merge no GitHub)**.
- T008 e T009 dependem de T002 (`scripts/config.js`).
- T003, T004, T005, T006 e T007 não possuem dependências entre si e podem rodar em paralelo.

### Parallel Example: User Story 2

```bash
# Todas as edições de URL podem ser aplicadas em paralelo após T002:
T004: astro.config.mjs
T005: src/components/Header.astro
T006: src/pages/contribua/index.astro
T007: .github/ISSUE_TEMPLATE/config.yml
T008: scripts/notify-telegram.js
T009: scripts/schedule-reminders.js
```

## Implementation Strategy

- **MVP**: Phases 1–4 + Phase 6 (T001–T009, T013–T016) entregam 100% das alterações de código testadas e prontas para commit/PR na branch `fix/2-configurar-fork`.
- **Operação (Pós-merge)**: Phase 5 (T010–T012) ativa o fork no GitHub sem secrets do Telegram; o cadastro dos secrets permanece bloqueado até as Issues #4 e #5.
