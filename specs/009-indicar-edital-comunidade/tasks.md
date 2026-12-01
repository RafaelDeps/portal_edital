---

description: "Task list for Issue #10: Indicação de Editais pela Comunidade (Opção A)"
---

# Tasks: Indicação de Editais pela Comunidade

**Input**: Design documents from `/specs/009-indicar-edital-comunidade/`

**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/indicar-edital-contract.md, quickstart.md

**Tests**: Incluídos explicitamente conforme FR-009 e Princípio II da Constituição (BDD em Gherkin + testes unitários Node Test Runner + E2E Playwright).

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Single project**: `.github/ISSUE_TEMPLATE/`, `src/utils/`, `src/pages/contribua/`, `docs/features/`, `tests/scripts/`, `tests/e2e/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Confirmar baseline de testes e revisão da página atual `/contribua/`.

- [X] T001 Confirmar baseline de `npm run test:scripts` e revisar estrutura atual de `src/pages/contribua/index.astro`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Implementar o helper puro de validação e construção de URL pré-preenchida compartilhado entre a UI e os testes unitários.

- [X] T002 Implementar `DEFAULT_REPO_ISSUES_URL`, `validateIndicacao` (exige `link_oficial` URL `http:`/`https:` e `orgao` string não vazia após `trim()`) e `buildIndicarEditalUrl` (monta query params `template=indicar-edital.yml`, `labels=indicacao-edital`, `title=[Indicação] <orgao>`, `link_oficial`, `orgao`, e opcionais `prazo` e `observacoes` apenas quando não vazios) em `src/utils/indicarEdital.js`

**Checkpoint**: Helper puro pronto para consumo pela UI (US1) e testes (US3).

---

## Phase 3: User Story 1 - Formulário Gráfico "Indicar edital" na Página Contribua (Priority: P1) 🎯 MVP

**Goal**: Adicionar seção acessível **"Indicar edital"** em `src/pages/contribua/index.astro` com formulário gráfico, aviso LGPD, validação inline, geração dinâmica da URL pré-preenchida do GitHub e link direto de fallback.

**Independent Test**: Abrir `/contribua/`, preencher link oficial + órgão + prazo + observações, submeter e verificar que o link gerado aponta para `https://github.com/RafaelDeps/portal_edital/issues/new` com todos os query params corretos, e que campos inválidos exibem erro acessível (`role="alert"`).

### Implementation for User Story 1

- [X] T003 [US1] Adicionar a seção **"Indicar edital"** (`data-testid="indicar-edital-section"`) em `src/pages/contribua/index.astro` com `<form novalidate data-testid="indicar-edital-form">`, `<label for>` acessíveis para `link_oficial` (`data-testid="indicar-link-oficial"`, obrigatório), `orgao` (`data-testid="indicar-orgao"`, obrigatório), `prazo` (`data-testid="indicar-prazo"`, opcional) e `observacoes` (`data-testid="indicar-observacoes"`, opcional), aviso LGPD (`data-testid="indicar-lgpd-aviso"`, sem campos de dados pessoais), alerta de erro (`role="alert"`, `data-testid="indicar-erro"`), botão submit (`data-testid="indicar-submit"`), link de ação pré-preenchido (`data-testid="indicar-github-link"`) e link direto de fallback (`data-testid="indicar-link-direto"`), preservando os modelos existentes e contraste WCAG AA em modo claro e escuro
- [X] T004 [US1] Conectar o `<script>` cliente em `src/pages/contribua/index.astro` importando `validateIndicacao` e `buildIndicarEditalUrl` de `../../utils/indicarEdital.js` para validar campos obrigatórios, exibir feedback acessível (`aria-invalid` + `data-testid="indicar-erro"`), atualizar `href` em `data-testid="indicar-github-link"` e abrir a issue pré-preenchida em nova aba (`noopener,noreferrer`) ao submeter

**Checkpoint**: User Story 1 funcional na página `/contribua/`.

---

## Phase 4: User Story 2 - Modelo Estruturado de Issue no GitHub (Priority: P2)

**Goal**: Criar o GitHub Issue Form YAML `.github/ISSUE_TEMPLATE/indicar-edital.yml` padronizado e em conformidade com a LGPD.

**Independent Test**: Validar a estrutura YAML do template confirmando `labels: ["indicacao-edital"]`, `id: link_oficial` (`required: true`), `id: orgao` (`required: true`), `id: prazo` (`required: false`), `id: observacoes` (`required: false`), aviso LGPD e ausência de campos de dados pessoais.

### Implementation for User Story 2

- [X] T005 [P] [US2] Criar GitHub Issue Form em `.github/ISSUE_TEMPLATE/indicar-edital.yml` com `name: "Indicar edital"`, `description`, `title: "[Indicação] "`, `labels: ["indicacao-edital"]`, bloco `markdown` com aviso LGPD (não incluir nome, e-mail, telefone ou CPF) e campos `link_oficial` (`required: true`), `orgao` (`required: true`), `prazo` (`required: false`) e `observacoes` (`required: false`)

**Checkpoint**: Modelo estruturado de issue disponível no repositório e alinhado aos IDs usados pelo formulário da UI.

---

## Phase 5: User Story 3 - Especificação BDD e Cobertura de Testes Automatizados (Priority: P3)

**Goal**: Documentar a funcionalidade em Gherkin e cobrir helper, template YAML e página `/contribua/` com testes unitários e E2E Playwright.

**Independent Test**: Executar `npm run test:scripts` (passando `tests/scripts/indicar-edital.test.js`) e `npx playwright test tests/e2e/indicar_edital.spec.ts` (se browsers disponíveis).

### Implementation for User Story 3

- [X] T006 [P] [US3] Criar especificação BDD em Gherkin em `docs/features/indicar_edital.feature` cobrindo visualização da seção "Indicar edital", aviso LGPD, validação de campos obrigatórios e geração da URL pré-preenchida para o GitHub
- [X] T007 [P] [US3] Criar suíte de testes unitários em `tests/scripts/indicar-edital.test.js` cobrindo `validateIndicacao` (URL válida/inválida/não-http, órgão vazio), `buildIndicarEditalUrl` (codificação de caracteres especiais, omissão de opcionais vazios, template e label `indicacao-edital`) e verificação estrutural/LGPD de `.github/ISSUE_TEMPLATE/indicar-edital.yml`
- [X] T008 [P] [US3] Criar testes E2E Playwright em `tests/e2e/indicar_edital.spec.ts` verificando renderização da seção, labels acessíveis, aviso LGPD, ausência de campos pessoais, bloqueio de envio inválido (`data-testid="indicar-erro"`) e geração da URL pré-preenchida (`data-testid="indicar-github-link"`) com os parâmetros esperados

**Checkpoint**: BDD, testes unitários e testes E2E completos.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Validação final ponta a ponta conforme `quickstart.md` e Quality Gates da Constituição.

- [X] T009 Executar `node scripts/validate-data.js`, `npm run test:scripts` e `npm run build` (e `npx playwright test tests/e2e/indicar_edital.spec.ts` se Chromium Playwright estiver disponível) confirmando 100% de aprovação
- [X] T010 Verificar `git status` garantindo que apenas arquivos pertinentes à Issue #10 sejam commitados (excluindo `.specify/`, `.agents/skills/speckit-*` e `specs/`)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)** → **Foundational (Phase 2: `src/utils/indicarEdital.js`)** → **US1 (Phase 3)**, **US2 (Phase 4)** e **US3 (Phase 5)** → **Polish (Phase 6)**.

### Parallel Opportunities

- `T005` (`.github/ISSUE_TEMPLATE/indicar-edital.yml`), `T006` (`docs/features/indicar_edital.feature`), `T007` (`tests/scripts/indicar-edital.test.js`) e `T008` (`tests/e2e/indicar_edital.spec.ts`) atuam em arquivos distintos e podem ser executadas em paralelo com `T003`/`T004` assim que `T002` estiver pronto.

---

## Implementation Strategy

### MVP First (User Story 1 + User Story 2)

1. Implementar `src/utils/indicarEdital.js` (`T002`).
2. Implementar formulário em `src/pages/contribua/index.astro` (`T003`–`T004`) e Issue Form `.github/ISSUE_TEMPLATE/indicar-edital.yml` (`T005`).
3. Cobrir com Gherkin e testes (`T006`–`T008`) e validar tudo em `T009`–`T010`.
