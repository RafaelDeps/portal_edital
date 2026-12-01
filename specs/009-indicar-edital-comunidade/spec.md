# Feature Specification: Indicação de Editais pela Comunidade

**Feature Branch**: `feat/10-indicar-edital-comunidade`

**Created**: 2026-11-25

**Status**: Draft

**Input**: User description: "Issue #10: Implementar indicação de editais pela comunidade usando Opção A: criar GitHub Issue Form em .github/ISSUE_TEMPLATE/indicar-edital.yml (link oficial obrigatório, órgão obrigatório, prazo opcional, observações opcionais, label indicacao-edital, sem dados pessoais/LGPD) e adicionar seção com formulário gráfico \"Indicar edital\" na página src/pages/contribua/index.astro que pré-preenche a issue no GitHub, com Gherkin e testes."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Formulário Gráfico "Indicar edital" na Página Contribua (Priority: P1)

Como pesquisador, estudante ou membro da comunidade que conhece um edital aberto não listado no portal, quero preencher um formulário simples e acessível diretamente na página "Como contribuir" com o link oficial do edital, o órgão responsável e (opcionalmente) prazo e observações, para abrir a indicação já pré-preenchida no GitHub em um clique, sem precisar informar dados pessoais.

**Why this priority**: Reduz drasticamente o atrito para a comunidade sugerir novos editais específicos (e não apenas fontes genéricas), mantendo a arquitetura estática do portal sem backend próprio e respeitando integralmente a LGPD.

**Independent Test**: Pode ser testada acessando a página `/contribua/`, preenchendo os campos obrigatórios e opcionais do formulário "Indicar edital", submetendo ou acionando o link gerado e verificando que a URL de destino aponta para a abertura da issue no repositório oficial com `template=indicar-edital.yml`, `labels=indicacao-edital`, título sugerido e parâmetros pré-preenchidos corretamente.

**Acceptance Scenarios**:

1. **Given** um visitante acessando a página "Como contribuir", **When** visualiza a página, **Then** encontra uma seção destacada "Indicar edital" contendo campos com rótulos acessíveis para Link oficial do edital (obrigatório), Órgão de fomento / Instituição (obrigatório), Prazo de encerramento (opcional) e Observações (opcional), além de um aviso claro de privacidade (não incluir dados pessoais).
2. **Given** o visitante preenche "Link oficial" com `https://fapes.es.gov.br/edital-99` e "Órgão" com `FAPES` (e opcionalmente prazo e observações), **When** clica em enviar / abrir indicação no GitHub, **Then** o portal gera uma URL válida para o formulário de issue `indicar-edital.yml` no repositório oficial com os respectivos campos pré-preenchidos via parâmetros de URL e etiqueta `indicacao-edital`.
3. **Given** o visitante tenta enviar o formulário sem preencher o link oficial, com uma URL inválida ou sem informar o órgão, **When** tenta submeter, **Then** a validação impede o envio e informa claramente qual campo obrigatório precisa ser corrigido.

---

### User Story 2 - Modelo Estruturado de Issue no GitHub (Priority: P2)

Como mantenedor do portal, quero um modelo estruturado de formulário de issue no GitHub dedicado à indicação de editais (`indicar-edital.yml`), com os campos obrigatórios e opcionais padronizados e etiqueta automática `indicacao-edital`, para que toda indicação recebida pela comunidade (tanto via página do portal quanto diretamente no GitHub) chegue organizada e pronta para triagem.

**Why this priority**: Garante padronização das indicações recebidas, facilita filtragem por etiqueta `indicacao-edital` e reforça o aviso de LGPD diretamente na interface do GitHub.

**Independent Test**: Pode ser testada validando a estrutura do modelo de formulário de issue (nome, descrição, título padrão, etiqueta `indicacao-edital`, campos obrigatórios `link_oficial` e `orgao`, campos opcionais `prazo` e `observacoes`, aviso de privacidade e ausência de campos de dados pessoais).

**Acceptance Scenarios**:

1. **Given** o modelo de formulário de issue de indicação de edital no repositório, **When** um usuário abre uma nova issue usando esse modelo diretamente no GitHub ou via link pré-preenchido do portal, **Then** o formulário exibe os campos Link oficial (obrigatório), Órgão (obrigatório), Prazo (opcional) e Observações (opcional), aplica a etiqueta `indicacao-edital` e exibe aviso para não incluir dados pessoais.
2. **Given** o modelo de formulário de issue, **When** um mantenedor revisa seus campos, **Then** não existe nenhum campo solicitando nome pessoal, e-mail, telefone ou CPF (conformidade LGPD).

---

### User Story 3 - Especificação BDD e Cobertura de Testes Automatizados (Priority: P3)

Como mantenedor do portal, quero cenários em Gherkin e testes automatizados (unitários e de interface) cobrindo a montagem da URL pré-preenchida, a validação do formulário e a conformidade do modelo de issue, para evitar regressões futuras.

**Why this priority**: Atende diretamente ao Princípio II da Constituição (testes automatizados + BDD em Gherkin e Playwright com `data-testid`) e garante confiabilidade contínua da nova funcionalidade.

**Independent Test**: Pode ser testada executando a suíte de testes de scripts (`npm run test:scripts`) e os testes E2E da página de contribuição, verificando todos os cenários aprovados.

**Acceptance Scenarios**:

1. **Given** a documentação BDD em Gherkin para indicação de editais, **When** um revisor lê os cenários, **Then** eles cobrem visualização da seção, preenchimento e geração da URL pré-preenchida, validação de campos obrigatórios e ausência de coleta de dados pessoais.
2. **Given** as suítes de testes automatizados (unitários e E2E), **When** executadas, **Then** validam tanto a função de construção da URL pré-preenchida e a estrutura do template YAML quanto a interação real no formulário da página "Como contribuir".

---

### Edge Cases

- **URL sem protocolo válido**: Se o usuário digitar texto que não seja uma URL `http://` ou `https://` no campo Link oficial (ex.: `fapes.es.gov.br` sem protocolo ou texto livre), o formulário deve rejeitar e orientar o preenchimento de um endereço válido começando com `http://` ou `https://`.
- **Caracteres especiais nos campos**: Títulos de órgãos, acentos, `&`, `#` ou quebras de linha em observações devem ser codificados corretamente na URL para não corromper os parâmetros pré-preenchidos no GitHub.
- **Campos opcionais em branco**: Quando Prazo e Observações são deixados vazios, os respectivos parâmetros não devem enviar lixo ou `"undefined"` na URL do GitHub.
- **Acessibilidade e modo escuro**: Todos os campos do formulário devem ter `<label for="...">` explícitos, indicação clara de campos obrigatórios, foco visível por teclado e contraste adequado (WCAG AA) nos modos claro e escuro.
- **Navegação sem JavaScript ou link direto**: Além do formulário interativo, o usuário deve continuar tendo um link direto de fallback para abrir o modelo `indicar-edital.yml` diretamente no GitHub.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: O repositório MUST disponibilizar um formulário estruturado de issue (`indicar-edital.yml`) para indicação de editais pela comunidade, aplicando automaticamente a etiqueta `indicacao-edital`.
- **FR-002**: O formulário estruturado de issue MUST definir como obrigatórios os campos de **link oficial do edital** (`link_oficial`) e **órgão de fomento / instituição** (`orgao`), e como opcionais os campos de **prazo** (`prazo`) e **observações** (`observacoes`).
- **FR-003**: Tanto o formulário estruturado no GitHub quanto o formulário gráfico no portal MUST exibir aviso claro de privacidade orientando a não inserir dados pessoais (nome, e-mail, telefone, CPF) e MUST NOT possuir campos para coleta de dados pessoais (LGPD).
- **FR-004**: A página "Como contribuir" MUST apresentar uma seção dedicada **"Indicar edital"** com formulário gráfico acessível contendo os mesmos 4 campos (`link_oficial`, `orgao`, `prazo`, `observacoes`), com rótulos explícitos e atributos de identificação estáveis para testes.
- **FR-005**: Ao submeter o formulário gráfico com dados válidos, o portal MUST construir a URL do GitHub direcionada ao repositório oficial com `template=indicar-edital.yml`, `labels=indicacao-edital`, título sugerido com o órgão informado e os valores dos campos preenchidos devidamente codificados nos parâmetros correspondentes aos IDs do formulário de issue.
- **FR-006**: O formulário gráfico MUST validar que o link oficial é uma URL válida (`http://` ou `https://`) e que o órgão não está vazio antes de abrir a issue no GitHub, exibindo feedback claro em caso de erro.
- **FR-007**: A página "Como contribuir" MUST oferecer também um link direto de fallback para o modelo `indicar-edital.yml` e manter intactos os modelos existentes (sugestão de fonte, reportar problema e nova funcionalidade).
- **FR-008**: A funcionalidade MUST atender aos critérios de acessibilidade WCAG AA (hierarquia semântica de títulos, labels associados, foco visível, contraste em modo claro e escuro).
- **FR-009**: A funcionalidade MUST ser documentada em Gherkin (`docs/features/`) e coberta por testes automatizados (unitários para montagem da URL e validação do template, e E2E para o formulário na página "Como contribuir").

### Key Entities

- **Indicação de Edital**: Submissão comunitária composta por `link_oficial` (URL obrigatória), `orgao` (texto obrigatório), `prazo` (texto/data opcional) e `observacoes` (texto livre opcional), sem qualquer dado pessoal.
- **Modelo de Issue de Indicação**: Definição declarativa no repositório que estrutura os campos recebidos no GitHub e vincula a etiqueta `indicacao-edital`.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Um visitante consegue preencher o formulário "Indicar edital" na página "Como contribuir" e gerar o link pré-preenchido da issue no GitHub em menos de 30 segundos, com 100% dos campos preenchidos refletidos nos parâmetros da URL gerada.
- **SC-002**: 100% das tentativas de envio sem link oficial válido (`http`/`https`) ou sem órgão informado são bloqueadas com mensagem clara ao usuário.
- **SC-003**: 0 campos de dados pessoais (nome, e-mail, telefone, CPF) existem no formulário do portal ou no modelo de issue do GitHub.
- **SC-004**: 100% dos testes unitários de scripts, testes E2E do formulário e o build estático do portal concluem sem erros.

## Assumptions

- O repositório de destino das issues é o fork oficial configurado no portal (`https://github.com/RafaelDeps/portal_edital`).
- O GitHub suporta nativamente o pré-preenchimento de campos de Issue Forms YAML via query parameters cujo nome coincide com o `id` de cada campo no arquivo `.github/ISSUE_TEMPLATE/indicar-edital.yml` (por exemplo: `?template=indicar-edital.yml&title=...&link_oficial=...&orgao=...&prazo=...&observacoes=...`).
- O envio final da indicação permanece autenticado pela conta GitHub do próprio usuário na interface do GitHub, dispensando backend, banco de dados ou armazenamento de dados pessoais pelo portal estático.
- A etiqueta `indicacao-edital` será aplicada automaticamente pelo GitHub quando a issue for criada (e poderá ser criada manualmente ou automaticamente nas labels do repositório).
