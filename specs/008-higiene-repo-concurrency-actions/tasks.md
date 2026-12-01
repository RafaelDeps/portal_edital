---

description: "Task list for Issue #9: Higiene do Repositório, Identidade do Pacote e Controle de Concorrência em Publicações"
---

# Tasks: Higiene do Repositório, Identidade do Pacote e Controle de Concorrência em Publicações

**Input**: Design documents from `/specs/008-higiene-repo-concurrency-actions/`

**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, quickstart.md

**Tests**: Asserções automatizadas adicionadas em `tests/scripts/validate-data.test.js` + verificações de integridade (`git ls-files`, `npm ci --dry-run`, `node scripts/validate-data.js`, `npm run test:scripts`, `npm run build`).

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Single project**: raiz do repositório, `.github/workflows/`, `tests/scripts/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Confirmar estado inicial dos arquivos rastreados e da suíte de testes antes das alterações.

- [X] T001 Verificar arquivos rastreados em `test-results/`, `playwright-report/` e `agreeable-aurora/` via `git ls-files` e confirmar baseline de `npm run test:scripts`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Nenhuma infraestrutura bloqueante adicional necessária — as três User Stories atuam em arquivos independentes e podem iniciar imediatamente após o Setup.

**Checkpoint**: Pronto para iniciar US1, US2 e US3.

---

## Phase 3: User Story 1 - Remoção de Artefatos Gerados do Controle de Versão (Priority: P1) 🎯 MVP

**Goal**: Desversionar `test-results/`, `playwright-report/` e `agreeable-aurora/` com `git rm -r --cached` e adicioná-los ao `.gitignore`.

**Independent Test**: `git ls-files test-results playwright-report agreeable-aurora` deve retornar 0 linhas e `.gitignore` deve listar os três diretórios.

### Implementation for User Story 1

- [X] T002 [P] [US1] Adicionar `test-results/`, `playwright-report/` e `agreeable-aurora/` em `.gitignore`
- [X] T003 [US1] Desversionar todos os 57 arquivos rastreados de `test-results/`, `playwright-report/` e `agreeable-aurora/` executando `git rm -r --cached test-results playwright-report agreeable-aurora`

**Checkpoint**: Nenhum artefato gerado ou resquício de template permanece rastreado no Git.

---

## Phase 4: User Story 2 - Identidade Oficial do Pacote do Projeto (Priority: P2)

**Goal**: Renomear o pacote de `agreeable-aurora` para `portal_edital` em `package.json` e `package-lock.json` mantendo integridade do lockfile.

**Independent Test**: `grep "agreeable-aurora" package.json package-lock.json` retorna 0 ocorrências e `npm ci --dry-run` conclui com exit code 0.

### Implementation for User Story 2

- [X] T004 [P] [US2] Renomear `"name": "agreeable-aurora"` para `"name": "portal_edital"` em `package.json`
- [X] T005 [P] [US2] Renomear `"name": "agreeable-aurora"` para `"name": "portal_edital"` na raiz e em `packages[""].name` em `package-lock.json`

**Checkpoint**: Identidade `portal_edital` consistente em manifesto e lockfile.

---

## Phase 5: User Story 3 - Publicações Seguras sem Corrida e Componentes de Automação Atualizados (Priority: P3)

**Goal**: Adicionar `concurrency` (`group: pages`, `cancel-in-progress: false`) e atualizar `actions/checkout` e `actions/setup-node` para `v5` em ambos os workflows de publicação.

**Independent Test**: Testes automatizados em `tests/scripts/validate-data.test.js` validam `concurrency` e `v5` em `.github/workflows/deploy.yml` e `.github/workflows/daily-sync-deploy.yml`, mantendo a ordem segura do fluxo diário.

### Implementation for User Story 3

- [X] T006 [P] [US3] Adicionar `concurrency` (`group: "pages"`, `cancel-in-progress: false`) e atualizar `actions/checkout@v5` e `actions/setup-node@v5` em `.github/workflows/deploy.yml`
- [X] T007 [P] [US3] Adicionar `concurrency` (`group: "pages"`, `cancel-in-progress: false`) e atualizar `actions/checkout@v5` e `actions/setup-node@v5` em `.github/workflows/daily-sync-deploy.yml` (preservando a ordem segura de etapas da Issue #8)
- [X] T008 [US3] Adicionar testes automatizados em `tests/scripts/validate-data.test.js` validando `concurrency` (`group: "pages"`, `cancel-in-progress: false`), uso de `actions/checkout@v5` e `actions/setup-node@v5` em ambos os workflows, e nome `portal_edital` em `package.json` e `package-lock.json`

**Checkpoint**: Workflows protegidos contra concorrência, atualizados para `v5` e verificados por testes automatizados.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Verificação final completa conforme `quickstart.md` e Quality Gates da Constituição.

- [X] T009 Executar `git ls-files test-results playwright-report agreeable-aurora`, `npm ci --dry-run`, `node scripts/validate-data.js`, `npm run test:scripts` e `npm run build` confirmando 100% de aprovação
- [X] T010 Verificar `git status` garantindo que apenas arquivos pertinentes à Issue #9 (e as remoções `--cached`) sejam commitados, excluindo `.specify/`, `.agents/skills/speckit-*` e `specs/`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: Inicia imediatamente.
- **US1 (Phase 3)**, **US2 (Phase 4)** e **US3 (Phase 5)**: Independentes entre si — podem ser executadas em paralelo ou em ordem de prioridade (P1 → P2 → P3).
- **Polish (Phase 6)**: Depende da conclusão de US1, US2 e US3.

### Parallel Opportunities

- `T002` (`.gitignore`), `T004` (`package.json`), `T005` (`package-lock.json`), `T006` (`.github/workflows/deploy.yml`) e `T007` (`.github/workflows/daily-sync-deploy.yml`) editam arquivos completamente distintos e podem ser executadas em paralelo.

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Concluir T001–T003 (desversionamento e `.gitignore`).
2. Validar com `git ls-files`.

### Incremental Delivery

1. US1: Higiene do Git (`.gitignore` + `git rm -r --cached`).
2. US2: Renomeação do pacote (`package.json` + `package-lock.json`).
3. US3: `concurrency` + Actions `v5` nos workflows + testes em `tests/scripts/validate-data.test.js`.
4. Phase 6: Validação completa e commit limpo na branch `chore/9-higiene-repo-concurrency-actions`.
