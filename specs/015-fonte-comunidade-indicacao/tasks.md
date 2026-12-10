---

description: "Lista de tarefas para implementação da Issue #20 (Página de editais da instituição e fonte_comunidade)"
---

# Tasks: Página de Editais da Instituição na Indicação e Origem de Fonte da Comunidade

**Input**: Design documents from `/specs/015-fonte-comunidade-indicacao/`
**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/indicar-edital-form.md`, `contracts/edital-fonte-comunidade.md`, `quickstart.md`

**Tests**: Incluídos por exigência do Princípio II da Constituição (testes unitários via `npm run test:scripts`, cenários BDD Gherkin em `docs/features/*.feature` e E2E Playwright com `data-testid`).

**Organization**: Tarefas organizadas por User Story para permitir implementação e validação independentes.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Pode rodar em paralelo (arquivos diferentes, sem dependências incompletas)
- **[Story]**: User Story correspondente (`US1`, `US2`, `US3`)
- Todos os itens incluem o caminho exato dos arquivos afetados

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Preparar a branch isolada da Issue #20 e validar o baseline existente.

- [X] T001 Criar e mudar para a branch `feat/20-fonte-comunidade-indicacao` a partir de `main` (Princípio V da Constituição) e verificar o baseline de testes definido em `package.json` executando `npm run test:scripts`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Infraestrutura compartilhada já configurada no repositório (Astro 5 SSG, Tailwind CSS v4, Node.js Test Runner e Playwright). Nenhuma tarefa bloqueante adicional é necessária antes de iniciar as User Stories 1 e 2.

**Checkpoint**: Base pronta — a implementação das User Stories pode começar imediatamente.

---

## Phase 3: User Story 1 - Informar página de editais da instituição ao indicar um edital (Priority: P1) 🎯 MVP

**Goal**: Permitir que colaboradores informem opcionalmente a página de editais da instituição no formulário de indicação do GitHub e na página `/contribua/`, preservando o rótulo exato esperado pelo coletor externo e a conformidade LGPD.

**Independent Test**: Abrir o formulário público de indicação de editais (`.github/ISSUE_TEMPLATE/indicar-edital.yml` e `/contribua/`), verificar a posição, rótulo exato, descrição, placeholder e caráter opcional do novo campo, e confirmar que o envio funciona com o campo preenchido ou vazio.

### Tests for User Story 1 ⚠️

> **NOTE: Escrever e validar que os testes falham (RED) antes da implementação**

- [X] T002 [P] [US1] Expandir testes unitários em `tests/scripts/indicar-edital.test.js` validando em `.github/ISSUE_TEMPLATE/indicar-edital.yml` o campo opcional `id: pagina_editais` após `id: prazo` e antes de `id: observacoes` com rótulo exato `"Página de editais da instituição (opcional)"`, descrição exata, placeholder `"https://www.instituicao.br/editais"` e `required: false`, além de testar `validateIndicacao` (vazio aceito, URL `http`/`https` aceita, protocolo inválido rejeitado) e `buildIndicarEditalUrl` (query param `pagina_editais` e cabeçalho `### Página de editais da instituição (opcional)` presentes apenas quando preenchido)
- [X] T003 [P] [US1] Atualizar cenários BDD em `docs/features/indicar_edital.feature` cobrindo a exibição do campo opcional `"Página de editais da instituição (opcional)"` e o pré-preenchimento da URL do GitHub com e sem `pagina_editais`
- [X] T004 [P] [US1] Expandir testes E2E em `tests/e2e/indicar_edital.spec.ts` verificando `[data-testid="indicar-pagina-editais"]` (opcional em branco, erro em URL inválida quando preenchido e inclusão do parâmetro `pagina_editais` na URL gerada)

### Implementation for User Story 1

- [X] T005 [P] [US1] Adicionar o campo opcional `pagina_editais` imediatamente após `prazo` em `.github/ISSUE_TEMPLATE/indicar-edital.yml` com `id: pagina_editais`, `label: Página de editais da instituição (opcional)`, `description: Se souber, cole o link da página onde a instituição publica todos os editais. Com ela, o portal passa a acompanhar os próximos editais dessa instituição.`, `placeholder: https://www.instituicao.br/editais` e `validations.required: false`
- [X] T006 [P] [US1] Atualizar `validateIndicacao`, `buildIndicacaoBody` e `buildIndicarEditalUrl` em `src/utils/indicarEdital.js` para aceitar `pagina_editais` opcional (validando `http://` ou `https://` apenas quando não vazio), emitir o query param `pagina_editais` e incluir a seção `### Página de editais da instituição (opcional)` logo após prazo no `body`
- [X] T007 [US1] Adicionar o campo opcional `pagina_editais` (`id="indicar-pagina-editais"`, `name="pagina_editais"`, `type="url"`, `data-testid="indicar-pagina-editais"`, `placeholder="https://www.instituicao.br/editais"`) imediatamente após `indicar-prazo` em `src/pages/contribua/index.astro`, integrando leitura, validação acessível (`aria-invalid`) e atualização do link pré-preenchido (depende de T006)

**Checkpoint**: User Story 1 completa e testável de forma independente.

---

## Phase 4: User Story 2 - Aceitar e validar editais com origem de fonte da comunidade mantendo retrocompatibilidade (Priority: P2)

**Goal**: Aceitar e validar o campo opcional/anulável `fonte_comunidade` (`{ dominio, instituicao, pagina_editais } | null`) no schema do portal e no validador de dados, tratando ausente como `null` para 100% de retrocompatibilidade e mantendo `fonte_key: "comunidade"` e a tag `"indicação da comunidade"`.

**Independent Test**: Submeter registros de editais com `fonte_comunidade` preenchido, `fonte_comunidade: null`, chave ausente e formatos inválidos para `scripts/validate-data.js` e `src/content/config.ts`, confirmando aceitação dos três primeiros e rejeição dos inválidos.

### Tests for User Story 2 ⚠️

> **NOTE: Escrever e validar que os testes falham (RED) antes da implementação**

- [X] T008 [P] [US2] Expandir testes unitários em `tests/scripts/validate-data.test.js` cobrindo `fonte_comunidade` válido (`{ dominio, instituicao, pagina_editais }`) com `fonte_key: "comunidade"` e `tags: ["indicação da comunidade"]`, `fonte_comunidade: null` com `fonte_key: "comunidade"`, chave `fonte_comunidade` ausente (retrocompatibilidade) e formatos inválidos (tipo não-objeto/array, `dominio` vazio, `instituicao` vazia e `pagina_editais` sem URL `http://` ou `https://` válida)

### Implementation for User Story 2

- [X] T009 [P] [US2] Adicionar o campo opcional/anulável `fonte_comunidade` (`{ dominio: string não vazia, instituicao: string não vazia, pagina_editais: URL http:// ou https:// válida via .refine(...) } | null`, default `null` quando ausente) preservando `fonte_key` e `tags` no schema da coleção `editais` em `src/content/config.ts`
- [X] T010 [P] [US2] Adicionar validação do campo opcional/anulável `fonte_comunidade` em `scripts/validate-data.js` aceitando `undefined` e `null`, e exigindo objeto plano com `dominio` (string não vazia), `instituicao` (string não vazia) e `pagina_editais` (URL `http://` ou `https://` válida) quando preenchido

**Checkpoint**: User Stories 1 e 2 completas e testáveis de forma independente.

---

## Phase 5: User Story 3 - Exibir indicação de acompanhamento contínuo no card do edital (Priority: P3)

**Goal**: Exibir `"acompanhado em <domínio>"` no rodapé do card do edital como link externo seguro (`target="_blank"`, `rel="noopener noreferrer"`) para `fonte_comunidade.pagina_editais` quando `fonte_comunidade` estiver preenchido, sem afetar editais sem esse campo.

**Independent Test**: Renderizar a listagem de editais com um registro contendo `fonte_comunidade` preenchido e outro com `fonte_comunidade` nulo/ausente, verificando que apenas o primeiro exibe `"acompanhado em <domínio>"` clicável para `pagina_editais` com contraste WCAG AA.

### Tests for User Story 3 ⚠️

> **NOTE: Escrever e validar que os testes falham (RED) antes da implementação**

- [X] T011 [P] [US3] Adicionar cenário BDD em `docs/features/listar_editais.feature` cobrindo a exibição do link `"acompanhado em <domínio>"` em editais com `fonte_comunidade` preenchido e sua ausência quando `fonte_comunidade` for nulo ou ausente
- [X] T012 [P] [US3] Adicionar testes unitários em `tests/scripts/fonte-comunidade.test.js` para o helper `src/utils/fonteComunidade.js` (cobrindo formatação `"acompanhado em <domínio>"`, validação `http://`/`https://` e retorno `null` quando ausente/nulo) e expandir `tests/e2e/listar_editais.spec.ts` verificando ausência de `[data-testid="edital-fonte-comunidade"]` em cards sem `fonte_comunidade` e validação de `target="_blank"`, `rel="noopener noreferrer"` e `href` quando houver cards com `fonte_comunidade`

### Implementation for User Story 3

- [X] T013 [US3] Criar o helper puro `src/utils/fonteComunidade.js` e renderizar no rodapé de `src/components/EditalCard.astro` o bloco condicional para `data.fonte_comunidade` com `data-testid="edital-fonte-comunidade"`, texto `"acompanhado em "` e link `<a>` para `pagina_editais` exibindo `dominio` com `target="_blank"`, `rel="noopener noreferrer"`, classes `relative z-10` (acima do `after:inset-0` do título), ajuste responsivo para domínios longos e contraste/foco visível WCAG AA claro/escuro (depende de T009)

**Checkpoint**: Todas as User Stories (P1, P2 e P3) completas e testáveis de forma independente.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Validação final de qualidade, build SSG e higiene de versionamento antes de abrir PR.

- [X] T014 Executar a validação ponta a ponta descrita em `specs/015-fonte-comunidade-indicacao/quickstart.md` (`npm run test:scripts`, `node scripts/validate-data.js`, `npm run build` e `npx playwright test`)
- [X] T015 Verificar `git status` e `git diff` garantindo conformidade com o Princípio V da Constituição (apenas arquivos pertinentes à Issue #20 versionados, excluindo `.specify/`, `.agents/skills/speckit-*`, `specs/`, `dist/` e `.astro/`)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: Sem dependências — iniciar imediatamente.
- **Foundational (Phase 2)**: Já atendida pela infraestrutura existente do repositório.
- **User Story 1 (Phase 3 - P1)**: Pode iniciar após T001.
- **User Story 2 (Phase 4 - P2)**: Pode iniciar após T001 (independente da US1).
- **User Story 3 (Phase 5 - P3)**: T011 e T012 podem iniciar em paralelo após T001; T013 depende de T009 (tipagem de `fonte_comunidade` em `src/content/config.ts`).
- **Polish (Phase 6)**: Depende da conclusão de T001–T013.

### Parallel Opportunities

```bash
# US1 - Testes em paralelo (RED):
Task: "T002 [P] [US1] tests/scripts/indicar-edital.test.js"
Task: "T003 [P] [US1] docs/features/indicar_edital.feature"
Task: "T004 [P] [US1] tests/e2e/indicar_edital.spec.ts"

# US1 - Implementação paralela antes de T007:
Task: "T005 [P] [US1] .github/ISSUE_TEMPLATE/indicar-edital.yml"
Task: "T006 [P] [US1] src/utils/indicarEdital.js"

# US2 - Implementação paralela após T008:
Task: "T009 [P] [US2] src/content/config.ts"
Task: "T010 [P] [US2] scripts/validate-data.js"

# US3 - Testes em paralelo (RED):
Task: "T011 [P] [US3] docs/features/listar_editais.feature"
Task: "T012 [P] [US3] tests/e2e/listar_editais.spec.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Concluir Phase 1 (`T001`).
2. Concluir Phase 3 (`T002`–`T007`) — entrega imediatamente o novo campo `pagina_editais` no formulário do GitHub e em `/contribua/`.
3. **STOP and VALIDATE**: Executar `npm run test:scripts` e testes E2E de `indicar_edital.spec.ts`.

### Incremental Delivery

1. Setup (`T001`) → Baseline validado.
2. User Story 1 (`T002`–`T007`) → Formulário atualizado (MVP).
3. User Story 2 (`T008`–`T010`) → Suporte e validação retrocompatível de `fonte_comunidade`.
4. User Story 3 (`T011`–`T013`) → Exibição do link `"acompanhado em <domínio>"` no `EditalCard.astro`.
5. Polish (`T014`–`T015`) → Validação completa e conferência de higiene Git.
