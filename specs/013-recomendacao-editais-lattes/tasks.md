---

description: "Task list for Issue #16: Recomendação de Editais por Compatibilidade com Currículo Lattes"
---

# Tasks: Recomendação de Editais por Compatibilidade com Currículo Lattes

**Input**: Design documents from `/specs/013-recomendacao-editais-lattes/`

**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/lattes-matcher-contract.md, quickstart.md

**Tests**: Incluídos explicitamente conforme FR-008 e Princípio II da Constituição (Gherkin + testes unitários via Node.js Test Runner).

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Single project**: `src/utils/`, `src/content/`, `src/components/`, `src/pages/compatibilidade/`, `scripts/`, `docs/features/`, `tests/scripts/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Confirmar baseline de validação e testes antes das alterações.

- [X] T001 Confirmar baseline executando `node scripts/validate-data.js` e `npm run test:scripts`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Implementar o motor puro de decodificação Latin-1/UTF-8, parsing do XML do Lattes (sem dados pessoais) e cálculo explicável de compatibilidade compartilhado entre a UI e os testes unitários.

- [X] T002 Implementar `TITULACAO_ORDER`, `TITULACAO_LABELS`, `decodeXmlBytes(arrayBuffer)` (detectando `ISO-8859-1` / `windows-1252` vs `UTF-8`), `parseLattesXml(xmlText)` (validando `<CURRICULO-VITAE>`, extraindo apenas titulação mais alta, áreas de atuação, palavras-chave, projetos e linhas de pesquisa — zero dados pessoais), `buildManualProfile({ titulacao, publicoAlvo, termos })` e `rankEditais(profile, editais)` (filtrando `aberto`/`fechando`, retornando apenas `score > 0`, ordenados por `score` decrescente com `motivos[]`, `nivel` e avaliação de `elegibilidade` quando presente) em `src/utils/lattesMatcher.js`

**Checkpoint**: Motor puro pronto para consumo pela página `/compatibilidade/` e pela suíte de testes.

---

## Phase 3: User Story 1 - Comparação via Upload do XML do Currículo Lattes 100% Local (Priority: P1) 🎯 MVP

**Goal**: Criar a página `/compatibilidade/` acessível pela navegação com aviso LGPD, upload de arquivo `.xml` do Currículo Lattes processado 100% no navegador (sem requisições de rede e sem armazenamento persistente), resumo do perfil extraído e ranking explicável de editais abertos/fechando.

**Independent Test**: Testar `decodeXmlBytes`, `parseLattesXml` e `rankEditais` com XMLs válidos (UTF-8 e ISO-8859-1) e inválidos, e compilar `dist/compatibilidade/index.html` sem erros.

### Implementation for User Story 1

- [X] T003 [US1] Criar página `src/pages/compatibilidade/index.astro` embutindo em build-time o catálogo leve de editais abertos/fechando (incluindo `elegibilidade` quando presente), com aviso LGPD (`data-testid="compatibilidade-lgpd"`), instruções curtas de exportação no CNPq, upload de XML (`data-testid="lattes-file-input"`, `.xml`, limite 20 MB), resumo do perfil extraído (`data-testid="perfil-resumo"`, sem dados pessoais), mensagens de erro acessíveis (`role="alert"`, `data-testid="compatibilidade-erro"`), lista de resultados (`data-testid="compatibilidade-resultados"`, `data-testid="compatibilidade-item"` com renderização segura via `textContent` / DOM API) e estado vazio (`data-testid="compatibilidade-vazio"`)
- [X] T004 [P] [US1] Adicionar link `"Compatibilidade"` apontando para `${import.meta.env.BASE_URL}/compatibilidade/` na navegação desktop e no menu mobile em `src/components/Header.astro`

**Checkpoint**: Upload de XML do Lattes 100% local e ranking explicável prontos em `/compatibilidade/`.

---

## Phase 4: User Story 2 - Modo Rápido Manual por Titulação e Áreas / Palavras-chave (Priority: P2)

**Goal**: Integrar na página `/compatibilidade/` o modo rápido manual (titulação + público-alvo opcional + áreas/palavras-chave) alimentando o mesmo motor explicável `rankEditais`.

**Independent Test**: Submeter o formulário manual na página `/compatibilidade/` e validar `buildManualProfile` + `rankEditais` via testes unitários.

### Implementation for User Story 2

- [X] T005 [US2] Conectar o formulário do modo rápido manual (`data-testid="manual-form"`, `data-testid="manual-titulacao"`, `data-testid="manual-publico"`, `data-testid="manual-termos"`, `data-testid="manual-submit"`) em `src/pages/compatibilidade/index.astro` usando `buildManualProfile` e `rankEditais` de `../../utils/lattesMatcher.js`, exibindo resumo do perfil, ranking > 0% ou estado vazio orientativo

**Checkpoint**: Tanto o modo XML Lattes quanto o modo rápido manual funcionam de forma integrada em `/compatibilidade/`.

---

## Phase 5: User Story 3 - Contrato Retrocompatível para `elegibilidade` e Cobertura de Testes (Priority: P3)

**Goal**: Aceitar desde já o campo opcional `elegibilidade` em `src/content/config.ts` e `scripts/validate-data.js` mantendo 100% de retrocompatibilidade com os 58 JSONs atuais, e cobrir parser XML, motor de compatibilidade, schema e BDD com Gherkin e testes unitários.

**Independent Test**: Executar `node scripts/validate-data.js` e `npm run test:scripts` passando `tests/scripts/lattes-matcher.test.js` e `tests/scripts/validate-data.test.js`.

### Implementation for User Story 3

- [X] T006 [P] [US3] Adicionar campo opcional `elegibilidade` (`z.object({ titulacao_minima: z.string().optional(), publico_alvo: z.array(z.string()).optional(), areas_conhecimento: z.array(z.string()).optional(), requisitos_resumo: z.string().optional() }).nullable().optional().default(null)`) em `src/content/config.ts`
- [X] T007 [P] [US3] Estender `validateEditalObject` em `scripts/validate-data.js` para validar o campo opcional `elegibilidade` (`null` ou objeto plano com `titulacao_minima` string opcional, `publico_alvo` array de strings opcional, `areas_conhecimento` array de strings opcional e `requisitos_resumo` string opcional), reportando arquivo e caminho exato (`elegibilidade.*`) em caso de erro
- [X] T008 [P] [US3] Adicionar testes de schema para `elegibilidade` (válida, `null`, ausente e malformada) em `tests/scripts/validate-data.test.js`
- [X] T009 [P] [US3] Criar especificação BDD em Gherkin em `docs/features/compatibilidade_lattes.feature` cobrindo aviso LGPD, upload XML do Lattes, modo rápido manual, ranking explicável > 0% e avaliação de `elegibilidade`
- [X] T010 [P] [US3] Criar suíte de testes unitários em `tests/scripts/lattes-matcher.test.js` cobrindo `decodeXmlBytes` (UTF-8 e ISO-8859-1), `parseLattesXml` (extração de titulação/áreas/palavras-chave/projetos, rejeição de XML inválido, zero extração de nome/CPF/e-mail), `buildManualProfile` e `rankEditais` (apenas abertos/fechando com score > 0%, motivos explicáveis, JSON antigo sem `elegibilidade`, e bônus/alerta com `elegibilidade.titulacao_minima`)

**Checkpoint**: Schema retrocompatível, Gherkin e suíte de testes unitários completos.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Verificação final completa conforme `quickstart.md` e Quality Gates da Constituição.

- [X] T011 Executar `node scripts/validate-data.js`, `npm run test:scripts` e `npm run build` confirmando 100% de aprovação (incluindo geração de `dist/compatibilidade/index.html`)
- [X] T012 Verificar `git status` garantindo que apenas arquivos pertinentes à Issue #16 sejam commitados (excluindo `.specify/`, `.agents/skills/speckit-*` e `specs/`)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)** → **Foundational (Phase 2: `src/utils/lattesMatcher.js`)** → **US1/US2/US3 (Phases 3–5)** → **Polish (Phase 6)**.

### Parallel Opportunities

- Após `T002`, as tarefas `T004` (`Header.astro`), `T006` (`src/content/config.ts`), `T007` (`scripts/validate-data.js`), `T008` (`tests/scripts/validate-data.test.js`), `T009` (`docs/features/compatibilidade_lattes.feature`) e `T010` (`tests/scripts/lattes-matcher.test.js`) editam arquivos distintos e podem rodar em paralelo com `T003`/`T005` (`src/pages/compatibilidade/index.astro`).

---

## Implementation Strategy

### MVP First (User Story 1 + User Story 2 + User Story 3)

1. Criar `src/utils/lattesMatcher.js` (`T002`).
2. Criar `src/pages/compatibilidade/index.astro` (upload XML + modo manual + ranking) e adicionar link no `Header.astro` (`T003`–`T005`).
3. Estender `src/content/config.ts` e `scripts/validate-data.js` + adicionar Gherkin e testes (`T006`–`T010`).
4. Validar tudo e commitar limpo (`T011`–`T012`).
