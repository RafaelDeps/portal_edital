# Tasks: Publicação Automatizada do Portal no GitHub Pages

**Input**: Design documents from `/specs/014-deploy-github-pages/`  
**Prerequisites**: [plan.md](file:///home/thiagodeps/portal_edital/specs/014-deploy-github-pages/plan.md), [spec.md](file:///home/thiagodeps/portal_edital/specs/014-deploy-github-pages/spec.md), [research.md](file:///home/thiagodeps/portal_edital/specs/014-deploy-github-pages/research.md), [data-model.md](file:///home/thiagodeps/portal_edital/specs/014-deploy-github-pages/data-model.md), [workflow-contract.md](file:///home/thiagodeps/portal_edital/specs/014-deploy-github-pages/contracts/workflow-contract.md), [quickstart.md](file:///home/thiagodeps/portal_edital/specs/014-deploy-github-pages/quickstart.md)

**Tests**: Incluídos obrigatoriamente (Princípio II da Constituição — NON-NEGOTIABLE), utilizando Node.js Test Runner (`npm run test:scripts`) em `tests/scripts/deploy-workflow.test.js` no modelo TDD (escrever testes primeiro, confirmar falha, implementar e validar).

**Organization**: Tarefas agrupadas por User Story em ordem de prioridade (P1 → P2 → P3) para permitir entrega incremental e validação independente.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Pode ser executada em paralelo (arquivos distintos, sem dependência de tarefas incompletas)
- **[Story]**: User Story correspondente (`US1`, `US2`, `US3`, `US4`)
- Caminhos exatos de arquivos incluídos em cada tarefa

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Verificar ambiente local, configuração base de hospedagem e baseline de testes antes das alterações.

- [X] T001 Verificar pré-requisitos locais (Node `>=22.13.0`, `package-lock.json` sincronizado, `site: 'https://rafaeldeps.github.io'` e `base: '/portal_edital'` em `astro.config.mjs`), confirmar isolamento de branch conforme Princípio V da Constituição e validar baseline verde de `npm run test:scripts` usando `package.json` e `astro.config.mjs`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Criar o esqueleto da suíte de testes de contrato que sustentará a validação de todas as User Stories.

**⚠️ CRITICAL**: Concluir esta fase antes de iniciar os testes e implementações das User Stories.

- [X] T002 Criar arquivo base de testes com utilitários de leitura e inspeção estrutural para `.github/workflows/deploy.yml`, `.github/workflows/daily-sync-deploy.yml` e `astro.config.mjs` em `tests/scripts/deploy-workflow.test.js`

**Checkpoint**: Fundação pronta — as User Stories podem ser implementadas e validadas incrementalmente.

---

## Phase 3: User Story 1 - Publicação Automática Após Atualizações no Repositório (Priority: P1) 🎯 MVP

**Goal**: Garantir que atualizações relevantes enviadas à branch `main` do fork `RafaelDeps/portal_edital` executem todos os portões de qualidade em ordem segura e publiquem automaticamente o portal estático no GitHub Pages com menor privilégio, URL no resumo e sem disparo duplicado no fluxo diário.

**Independent Test**: Executar `npm run test:scripts` para validar o contrato de triggers, ordem de etapas, Node 22, permissões e não-sobreposição; executar `node scripts/validate-data.js && npm run build && npx pagefind --site dist` para validar o artefato `./dist`.

### Tests for User Story 1 ⚠️

> **NOTE: Escrever os testes PRIMEIRO e confirmar que falham antes da implementação (RED)**

- [X] T003 [US1] Escrever testes de contrato para `.github/workflows/deploy.yml` e `astro.config.mjs` validando: `site: 'https://rafaeldeps.github.io'` e `base: '/portal_edital'` em `astro.config.mjs`, trigger `push` restrito a `branches: [ main ]` com `.github/workflows/deploy.yml` incluído em `paths`, `node-version: 22`, `npm ci`, ordem obrigatória (`validate-data` → `npm run test:scripts` → `npm run build` → `npx pagefind --site dist` → `npx playwright install --with-deps chromium` → `npx playwright test` → `actions/upload-pages-artifact@v3` → `actions/deploy-pages@v4`), injeção opcional apenas via `vars.PUBLIC_*` (nunca `secrets.*`), menor privilégio (`contents: read` no workflow; `pages: write` e `id-token: write` apenas no job `deploy`, sem `contents: write`) e publicação da `page_url` em `$GITHUB_STEP_SUMMARY` em `tests/scripts/deploy-workflow.test.js`
- [X] T004 [US1] Escrever teste de contrato verificando que `.github/workflows/daily-sync-deploy.yml` não possui trigger `push:` (mantendo apenas `schedule` e `workflow_dispatch`) e utiliza `node-version: 22` alinhado com `deploy.yml` em `tests/scripts/deploy-workflow.test.js`

### Implementation for User Story 1

- [X] T005 [US1] Atualizar `.github/workflows/deploy.yml` com `node-version: 22`, `npm ci`, inclusão de `.github/workflows/deploy.yml` em `paths`, passo `npm run test:scripts` após `validate-data`, instalação otimizada `npx playwright install --with-deps chromium`, permissões por menor privilégio (`contents: read` global; `pages: write` e `id-token: write` no job `deploy`) e gravação da URL publicada (`${{ steps.deployment.outputs.page_url }}`) em `$GITHUB_STEP_SUMMARY`
- [X] T006 [P] [US1] Remover o bloco de trigger `push:` e alinhar `node-version: 22` em `.github/workflows/daily-sync-deploy.yml`, preservando `schedule`, `workflow_dispatch` e `concurrency` (`group: "pages"`, `cancel-in-progress: false`)

**Checkpoint**: User Story 1 (MVP) completa e testável de forma independente.

---

## Phase 4: User Story 2 - Publicação Sob Demanda (Disparo Manual) (Priority: P2)

**Goal**: Permitir que mantenedores acionem manualmente o fluxo de publicação (`workflow_dispatch`) a qualquer momento sem depender de novos commits nem de filtros de caminhos.

**Independent Test**: Confirmar via testes de contrato em `tests/scripts/deploy-workflow.test.js` que `workflow_dispatch` está ativo sem restrições de caminho e percorre os jobs `build` e `deploy`.

### Tests for User Story 2 ⚠️

- [X] T007 [US2] Escrever teste de contrato garantindo presença de `workflow_dispatch:` em `.github/workflows/deploy.yml` e que os passos de upload de artefato e deploy não bloqueiam eventos `workflow_dispatch` em `tests/scripts/deploy-workflow.test.js`

### Implementation for User Story 2

- [X] T008 [US2] Garantir que `workflow_dispatch:` e as condições dos jobs/passos de publicação em `.github/workflows/deploy.yml` permitem execução completa sob demanda sem exigir alteração de arquivos

**Checkpoint**: User Stories 1 e 2 funcionam de forma independente.

---

## Phase 5: User Story 3 - Proteção da Produção Contra Conteúdo ou Código Quebrado (Priority: P2)

**Goal**: Bloquear publicação diante de qualquer falha nos portões de qualidade e validar automaticamente Pull Requests contra a `main` executando validações, testes e geração do site sem jamais publicar no ambiente de produção.

**Independent Test**: Confirmar via testes de contrato que `pull_request` contra `main` executa apenas validação/build/testes (pulando `upload-pages-artifact` e o job `deploy`) e que `deploy` depende estritamente de `needs: build`.

### Tests for User Story 3 ⚠️

- [X] T009 [US3] Escrever testes de contrato validando trigger `pull_request` (`branches: [ main ]` com a mesma lista `paths` do `push`), guarda `if: github.event_name != 'pull_request'` no passo `actions/upload-pages-artifact@v3` e no job `deploy`, e dependência `needs: build` no job `deploy` em `tests/scripts/deploy-workflow.test.js`

### Implementation for User Story 3

- [X] T010 [US3] Adicionar trigger `pull_request` (`branches: [ main ]` + `paths`) e aplicar `if: github.event_name != 'pull_request'` no passo `actions/upload-pages-artifact@v3` e no job `deploy` em `.github/workflows/deploy.yml`

**Checkpoint**: User Stories 1, 2 e 3 funcionam de forma independente, protegendo a produção inclusive em Pull Requests.

---

## Phase 6: User Story 4 - Publicações Concorrentes Seguras Sem Conflito (Priority: P3)

**Goal**: Enfileirar publicações concorrentes no grupo compartilhado `pages` sem cancelar deploys em andamento, isolando execuções de Pull Request em grupos próprios canceláveis para nunca bloquear a fila de produção.

**Independent Test**: Confirmar via testes de contrato que a política `concurrency` de `.github/workflows/deploy.yml` usa `pages` com `cancel-in-progress: false` para deploys (`push` / `workflow_dispatch`) e `pr-validate-<number>` com `cancel-in-progress: true` para PRs, mantendo compatibilidade com `group: "pages"` em `.github/workflows/daily-sync-deploy.yml`.

### Tests for User Story 4 ⚠️

- [X] T011 [US4] Escrever testes de contrato verificando a configuração dinâmica de `concurrency` em `.github/workflows/deploy.yml` e a preservação de `group: "pages"` com `cancel-in-progress: false` em `.github/workflows/daily-sync-deploy.yml` em `tests/scripts/deploy-workflow.test.js`

### Implementation for User Story 4

- [X] T012 [US4] Configurar `concurrency` dinâmica (`group: ${{ github.event_name == 'pull_request' && format('pr-validate-{0}', github.event.pull_request.number) || 'pages' }}` e `cancel-in-progress: ${{ github.event_name == 'pull_request' }}`) em `.github/workflows/deploy.yml`

**Checkpoint**: Todas as 4 User Stories implementadas e cobertas por testes de contrato.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Validação ponta a ponta local conforme `quickstart.md` e verificação de higiene do repositório segundo a Constituição.

- [X] T013 Executar a validação completa de `specs/014-deploy-github-pages/quickstart.md` (`node scripts/validate-data.js`, `npm run test:scripts`, `npm run build`, `npx pagefind --site dist` e `npx playwright test`) e confirmar 100% de aprovação
- [X] T014 Verificar `git branch`, `git status` e `git diff` para garantir isolamento em branch adequada, que apenas `.github/workflows/deploy.yml`, `.github/workflows/daily-sync-deploy.yml` e `tests/scripts/deploy-workflow.test.js` foram modificados/criados no escopo versionável e que artefatos locais do SpecKit (`specs/`, `.specify/`) permanecem não rastreados

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: Sem dependências — iniciar imediatamente.
- **Foundational (Phase 2)**: Depende da Phase 1 — bloqueia todas as User Stories.
- **User Stories (Phases 3–6)**: Todas dependem da Phase 2; como `US1`–`US4` editam majoritariamente `.github/workflows/deploy.yml` e `tests/scripts/deploy-workflow.test.js`, recomenda-se execução sequencial em ordem de prioridade (`US1 → US2 → US3 → US4`).
- **Polish (Phase 7)**: Depende da conclusão das Phases 3–6.

### Parallel Opportunities

- Na **Phase 3 (US1)**, `T006` (`.github/workflows/daily-sync-deploy.yml`) opera em arquivo diferente de `T005` (`.github/workflows/deploy.yml`) e pode ser executada em paralelo após `T003`–`T004`.

```bash
# Exemplo de execução paralela na Phase 3 (US1):
Task T005: "Atualizar .github/workflows/deploy.yml ..."
Task T006: "Remover o bloco de trigger push: de .github/workflows/daily-sync-deploy.yml ..."
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Concluir Phase 1 (Setup) e Phase 2 (Foundational).
2. Concluir Phase 3 (`US1` — testes RED → implementação `deploy.yml` e `daily-sync-deploy.yml` → testes GREEN).
3. Validar build + testes localmente — neste ponto o fluxo de publicação automática na `main` sem duplicação já está operacional.

### Incremental Delivery

1. `Setup + Foundational` → Base de testes pronta.
2. `+ US1 (P1)` → Deploy automático seguro na `main` + eliminação de duplicidade com sync diário (MVP).
3. `+ US2 (P2)` → Garantia contratual de disparo manual sob demanda.
4. `+ US3 (P2)` → Validação automática de Pull Requests contra `main` sem publicar.
5. `+ US4 (P3)` → Isolamento de concorrência entre PRs e fila de produção `pages`.
6. `Polish` → Execução integral do `quickstart.md` (incluindo Playwright E2E) e revisão de higiene.
