# Feature Specification: Página de Editais da Instituição na Indicação e Origem de Fonte da Comunidade

**Feature Branch**: `feat/20-fonte-comunidade-indicacao`

**Created**: 2026-12-10

**Status**: Draft

**Input**: User description: "Issue #20: Atualizar o formulário de indicação (.github/ISSUE_TEMPLATE/indicar-edital.yml) adicionando o campo opcional pagina_editais logo após "Prazo de encerramento" com o rótulo exato "Página de editais da instituição (opcional)", descrição "Se souber, cole o link da página onde a instituição publica todos os editais. Com ela, o portal passa a acompanhar os próximos editais dessa instituição." e placeholder "https://www.instituicao.br/editais". Também adicionar suporte no portal ao campo opcional/anulável fonte_comunidade ({ dominio, instituicao, pagina_editais } | null) no JSON dos editais em src/content/config.ts e scripts/validate-data.js, tratando campo ausente como null para retrocompatibilidade, mantendo fonte_key "comunidade" e a tag "indicação da comunidade", e opcionalmente exibindo "acompanhado em <domínio>" no card do edital quando fonte_comunidade estiver preenchido."

## Clarifications

### Session 2026-12-10

- Q: Como o portal deve tratar a exibição de `"acompanhado em <domínio>"` no card do edital quando `fonte_comunidade` estiver preenchido? → A: Exibir `"acompanhado em <domínio>"` no card como link externo para `fonte_comunidade.pagina_editais`, abrindo em nova aba de forma segura.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Informar página de editais da instituição ao indicar um edital (Priority: P1)

Como membro da comunidade que indica um edital ao portal, quero informar opcionalmente o link da página geral onde a instituição publica seus editais, logo após o campo de prazo de encerramento, para que o portal passe a acompanhar automaticamente os próximos editais daquela instituição sem exigir novas indicações manuais.

**Why this priority**: Permite que o fluxo de indicação comunitária alimente fontes permanentes de editais desde a origem da submissão, ampliando a cobertura do portal sem alterar a obrigatoriedade para quem indica apenas um edital avulso.

**Independent Test**: Abrir o formulário público de indicação de editais, verificar a posição, rótulo exato, descrição, placeholder e caráter opcional do novo campo, e confirmar que o envio funciona tanto com o campo preenchido quanto vazio.

**Acceptance Scenarios**:

1. **Given** um colaborador acessando o formulário de indicação de edital, **When** visualiza os campos do formulário, **Then** encontra logo após "Prazo de encerramento (opcional)" o campo de texto opcional com rótulo exato `"Página de editais da instituição (opcional)"`, descrição `"Se souber, cole o link da página onde a instituição publica todos os editais. Com ela, o portal passa a acompanhar os próximos editais dessa instituição."` e placeholder `"https://www.instituicao.br/editais"`.
2. **Given** um colaborador preenchendo os campos obrigatórios do formulário de indicação, **When** deixa o campo `"Página de editais da instituição (opcional)"` em branco e submete a indicação, **Then** a submissão é aceita normalmente sem erro de validação.
3. **Given** um colaborador preenchendo o formulário de indicação, **When** informa a URL da página de editais da instituição e submete a indicação, **Then** a indicação é registrada contendo a seção correspondente ao rótulo exato esperado pelo coletor externo.

---

### User Story 2 - Aceitar e validar editais com origem de fonte da comunidade mantendo retrocompatibilidade (Priority: P2)

Como mantenedor do portal, quero que o portal aceite editais provenientes da leitura diária de fontes da comunidade contendo os metadados de origem (`fonte_comunidade`), bem como editais com esse campo nulo ou ausente, para garantir integração contínua com o coletor sem quebrar editais históricos ou indicações avulsas.

**Why this priority**: Garante que os novos dados produzidos pelo coletor sejam validados e publicados com segurança no portal sem exigir reprocessamento imediato dos registros já existentes.

**Independent Test**: Submeter conjuntos de dados de editais contendo (a) `fonte_comunidade` preenchido com domínio, instituição e página de editais, (b) `fonte_comunidade` nulo e (c) `fonte_comunidade` ausente, verificando que todos são aceitos e publicados corretamente, preservando a identificação de origem comunitária (`comunidade`) e a tag `"indicação da comunidade"`.

**Acceptance Scenarios**:

1. **Given** um edital coletado pela leitura diária de uma fonte da comunidade com `fonte_comunidade` contendo `dominio`, `instituicao` e `pagina_editais`, **When** o catálogo de editais é validado e publicado, **Then** o edital é aceito sem erros mantendo sua origem `"comunidade"` e a tag `"indicação da comunidade"`.
2. **Given** um edital proveniente de indicação avulsa ou de fonte tradicional com `fonte_comunidade` igual a `null`, **When** o catálogo é validado e publicado, **Then** o edital é aceito normalmente sem erros.
3. **Given** um edital antigo cujo registro não possui a chave `fonte_comunidade`, **When** o catálogo é validado e publicado, **Then** o portal trata o campo ausente como equivalente a `null` e publica o edital sem regressões.
4. **Given** um registro de edital com `fonte_comunidade` em formato inválido (por exemplo, estrutura incompleta ou tipos incorretos nos subcampos), **When** o catálogo é validado, **Then** a validação sinaliza o erro de forma clara para evitar publicação de metadados corrompidos.

---

### User Story 3 - Exibir indicação de acompanhamento contínuo no card do edital (Priority: P3)

Como visitante do portal navegando pela lista de editais, quero ver no card dos editais descobertos automaticamente por fontes da comunidade a indicação `"acompanhado em <domínio>"` como link externo para a página de editais da instituição, para identificar facilmente que o portal monitora aquela instituição continuamente e acessar sua página oficial de editais.

**Why this priority**: Aumenta a transparência para os visitantes sobre a origem contínua dos editais comunitários e oferece acesso direto à página monitorada, sem interferir no funcionamento principal do formulário ou da validação de dados.

**Independent Test**: Renderizar a listagem do portal com um edital que possui `fonte_comunidade` preenchido e outro com `fonte_comunidade` nulo/ausente, verificando que apenas o primeiro exibe `"acompanhado em <domínio>"` como link externo seguro (abrindo em nova aba) apontando para `pagina_editais`, mantendo acessibilidade (contraste WCAG AA e leitura clara).

**Acceptance Scenarios**:

1. **Given** um edital publicado com `fonte_comunidade` preenchido (ex.: `dominio: "www.ufmg.br"` e `pagina_editais: "https://www.ufmg.br/prpq/editais/"`), **When** um visitante visualiza o card do edital no portal, **Then** o card exibe `"acompanhado em www.ufmg.br"` como link externo clicável que abre `pagina_editais` em nova aba de forma segura e acessível (WCAG AA), sem remover a tag `"indicação da comunidade"`.
2. **Given** um edital publicado com `fonte_comunidade` nulo ou ausente (incluindo indicação avulsa), **When** um visitante visualiza o card do edital, **Then** nenhuma indicação `"acompanhado em ..."` é exibida e o layout do card permanece inalterado.

---

### Edge Cases

- Campo `"Página de editais da instituição (opcional)"` deixado em branco na indicação: não deve bloquear a submissão, permitindo que o coletor externo deduza a página pelo link do edital quando aplicável.
- Alteração acidental do rótulo `"Página de editais da instituição (opcional)"`: quebraria o reconhecimento automático pelo coletor externo; o rótulo deve ser preservado literalmente.
- Editais históricos sem a chave `fonte_comunidade` no registro: devem ser tratados como `null` sem exigir migração imediata dos arquivos existentes.
- `fonte_comunidade` preenchido com domínio longo no card do edital em telas estreitas ou dispositivos móveis: o texto deve quebrar ou se ajustar de forma legível sem comprometer o layout do card.
- Privacidade (LGPD): o formulário de indicação continua proibindo e não solicitando dados pessoais do colaborador.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: O formulário público de indicação de editais MUST apresentar um campo opcional de entrada de texto posicionado imediatamente após o campo de prazo de encerramento.
- **FR-002**: O novo campo do formulário MUST utilizar exatamente o rótulo `"Página de editais da instituição (opcional)"`, a descrição `"Se souber, cole o link da página onde a instituição publica todos os editais. Com ela, o portal passa a acompanhar os próximos editais dessa instituição."` e o texto de exemplo (placeholder) `"https://www.instituicao.br/editais"`, mantendo-o não obrigatório.
- **FR-003**: O formulário de indicação MUST continuar respeitando a privacidade (LGPD), sem solicitar dados pessoais do colaborador.
- **FR-004**: A validação e o carregamento de dados do portal MUST aceitar o campo opcional `fonte_comunidade` como objeto contendo `dominio` (texto não vazio), `instituicao` (texto não vazio) e `pagina_editais` (URL válida), ou como valor nulo (`null`).
- **FR-005**: A validação e o carregamento de dados do portal MUST tratar a ausência da chave `fonte_comunidade` em registros existentes como equivalente a `null`, preservando 100% de retrocompatibilidade.
- **FR-006**: A validação de dados MUST rejeitar registros em que `fonte_comunidade` esteja presente com valor não nulo em formato inválido (como tipo incorreto ou ausência dos subcampos obrigatórios `dominio`, `instituicao` ou `pagina_editais`).
- **FR-007**: Para editais oriundos de fontes da comunidade, o portal MUST preservar o identificador de origem `"comunidade"` e a tag `"indicação da comunidade"` sem alterar o comportamento dos demais campos existentes.
- **FR-008**: Quando um edital possuir `fonte_comunidade` preenchido, o card do edital no portal MUST exibir `"acompanhado em <domínio>"` como link externo para `fonte_comunidade.pagina_editais`, abrindo em nova aba de forma segura e acessível (WCAG AA, incluindo modo escuro).
- **FR-009**: Quando um edital possuir `fonte_comunidade` nulo ou ausente, o card do edital MUST NOT exibir a indicação `"acompanhado em ..."`.

### Key Entities *(include if feature involves data)*

- **Indicação de Edital pela Comunidade**: Registro submetido por um colaborador contendo link oficial, instituição, prazo opcional, página de editais da instituição (opcional) e observações opcionais.
- **Fonte da Comunidade (`fonte_comunidade`)**: Metadado opcional e anulável associado a um edital descoberto por leitura diária de uma fonte permanente sugerida pela comunidade, composto por `dominio`, `instituicao` e `pagina_editais`.
- **Edital**: Registro público de chamada ou oportunidade exibido no portal, que mantém sua origem (`comunidade` quando aplicável), tags (incluindo `"indicação da comunidade"`) e, opcionalmente, o vínculo com uma Fonte da Comunidade.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% das indicações submetidas com ou sem o campo `"Página de editais da instituição (opcional)"` preenchido são aceitas sem erro, mantendo o cabeçalho exato exigido pelo coletor externo.
- **SC-002**: 100% dos registros de editais existentes (sem `fonte_comunidade`), registros com `fonte_comunidade: null` e registros com `fonte_comunidade` válido passam pela validação e publicação do portal sem erros.
- **SC-003**: 100% dos registros com `fonte_comunidade` malformado são identificados e bloqueados pela validação de dados antes da publicação.
- **SC-004**: 100% dos editais com `fonte_comunidade` preenchido exibem a indicação `"acompanhado em <domínio>"` no card do portal como link externo funcional para `pagina_editais` (abrindo em nova aba de forma segura e atendendo aos critérios de acessibilidade WCAG AA), enquanto 0% dos editais sem `fonte_comunidade` exibem essa indicação.

## Assumptions

- A criação da fonte permanente, a dedução automática da página quando o campo opcional estiver vazio e a atualização da mensagem de resposta na issue (`📡 A partir de agora o portal acompanha os editais de <instituição> em <página>.`) são responsabilidades exclusivas do coletor externo (`retrieve_edital`), fora do escopo deste repositório.
- O portal não realiza requisições externas para validar se a URL informada em `pagina_editais` está online no momento do preenchimento do formulário.
