# Feature Specification: Recomendação de Editais por Compatibilidade com Currículo Lattes

**Feature Branch**: `feat/16-recomendacao-editais-lattes`

**Created**: 2026-11-26

**Status**: Draft

**Input**: User description: "Issue #16: Criar página dedicada de recomendação de editais (/compatibilidade/) com link na navegação, permitindo upload do XML oficial exportado do Currículo Lattes processado 100% no navegador via DOMParser (sem backend e 100% LGPD, com aviso claro de que o arquivo nunca sai do computador) e também modo rápido manual (titulação + áreas/palavras-chave). Calcular ranking explicável de compatibilidade contra os editais abertos/fechando (mostrando motivos do match) e aceitar desde já o campo opcional elegibilidade (titulacao_minima, publico_alvo, areas_conhecimento, requisitos_resumo) em src/content/config.ts e scripts/validate-data.js mantendo retrocompatibilidade, com Gherkin e testes unitários."

## Clarifications

### Session 2026-11-26

- Q: No ranking da página `/compatibilidade/`, o portal deve exibir apenas os editais abertos que tiveram alguma compatibilidade (> 0%) ou listar todos os editais abertos mesmo os com 0% de compatibilidade? → A: Exibir apenas editais abertos/fechando com compatibilidade > 0%, ordenados da maior para a menor afinidade (e estado vazio orientativo se nenhum combinar).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Comparação via Upload do XML do Currículo Lattes 100% Local (Priority: P1)

Como pesquisador, docente ou estudante que possui Currículo Lattes, quero subir o arquivo XML oficial exportado do CNPq em uma página dedicada do portal para descobrir imediatamente quais editais abertos ou fechando mais combinam com meu perfil, com garantia explícita de que meu currículo é processado 100% no navegador e nunca sai do meu computador (LGPD).

**Why this priority**: É a entrega central de valor da funcionalidade — elimina a busca manual em dezenas de editais sem exigir backend, login ou armazenamento de dados pessoais.

**Independent Test**: Pode ser testada fornecendo um XML de Currículo Lattes de exemplo (contendo formação/titulação, áreas de atuação, palavras-chave e projetos) ao parser e ao motor de compatibilidade e verificando a extração correta do perfil, o ranking ordenado de editais abertos/fechando e os motivos explicáveis exibidos para cada edital recomendado.

**Acceptance Scenarios**:

1. **Given** um visitante acessando a página "Compatibilidade" (`/compatibilidade/`), **When** visualiza a página, **Then** encontra um aviso claro de privacidade (LGPD) garantindo que o XML nunca sai do navegador, a opção de enviar o arquivo XML do Lattes e instruções curtas de como exportar o XML no site do CNPq.
2. **Given** o visitante envia um arquivo XML válido de Currículo Lattes (com titulação, áreas de atuação, palavras-chave e/ou projetos de pesquisa), **When** o arquivo é processado localmente no navegador, **Then** o portal exibe um resumo do perfil extraído (sem exibir dados pessoais desnecessários como CPF) e lista os editais abertos/fechando ordenados por compatibilidade, mostrando para cada resultado a pontuação/nível de afinidade e os motivos claros do match (ex.: termos/áreas em comum e adequação de titulação quando disponível).
3. **Given** o visitante envia um arquivo inválido, corrompido ou que não seja um XML de Currículo Lattes reconhecível, **When** tenta processar o arquivo, **Then** o portal exibe uma mensagem de erro amigável e acessível sem travar a interface, permitindo tentar novamente ou usar o modo manual.

---

### User Story 2 - Modo Rápido Manual por Titulação e Áreas / Palavras-chave (Priority: P2)

Como visitante que não tem o XML do Lattes em mãos (ou é estudante/empreendedor sem currículo cadastrado), quero selecionar minha titulação e informar áreas de interesse ou palavras-chave diretamente na página para receber recomendações de editais abertos imediatamente.

**Why this priority**: Reduz o atrito inicial e permite que qualquer pessoa experimente o comparador em segundos mesmo sem baixar o XML do Lattes.

**Independent Test**: Pode ser testada preenchendo titulação + áreas/palavras-chave no modo manual, acionando a comparação e verificando o ranking explicável gerado contra os editais abertos/fechando.

**Acceptance Scenarios**:

1. **Given** um visitante na página `/compatibilidade/` usando o modo rápido manual, **When** seleciona sua titulação (ex.: Mestrado, Doutorado, Graduação) e informa palavras-chave ou áreas de interesse (ex.: `"inteligência artificial, saúde, bolsas"`), **Then** o portal calcula e exibe os editais abertos/fechando mais compatíveis com os motivos do match.
2. **Given** que nenhum edital aberto possui correspondência com os termos informados, **When** o cálculo conclui, **Then** o portal exibe um estado vazio orientativo sugerindo ampliar os termos ou explorar a página inicial de editais abertos.

---

### User Story 3 - Contrato Retrocompatível para `elegibilidade` e Cobertura de Testes (Priority: P3)

Como mantenedor do portal em coordenação com o coletor (`RafaelDeps/retrieve_edital#12`), quero que o esquema de conteúdo e o validador de dados já aceitem o campo opcional `elegibilidade` (`titulacao_minima`, `publico_alvo`, `areas_conhecimento`, `requisitos_resumo`) mantendo 100% de compatibilidade com todos os JSONs antigos, e que o motor de compatibilidade aproveite esses dados automaticamente quando presentes.

**Why this priority**: Prepara o portal desde já para consumir o enriquecimento dos PDFs produzido pelo coletor sem necessidade de retrabalho futuro, mantendo todos os editais atuais funcionando perfeitamente.

**Independent Test**: Pode ser testada validando JSONs antigos sem `elegibilidade`, JSONs novos com `elegibilidade` válida ou `null`, JSONs malformados (rejeitados indicando arquivo e campo), e verificando nos testes unitários que o motor de compatibilidade considera `titulacao_minima`, `publico_alvo` e `areas_conhecimento` quando disponíveis.

**Acceptance Scenarios**:

1. **Given** um JSON de edital antigo sem o campo `elegibilidade`, **When** passa pela validação de esquema e pelo comparador, **Then** é aceito normalmente e ranqueado por afinidade temática (título, descrição, categoria e tags).
2. **Given** um JSON de edital contendo `elegibilidade` com `titulacao_minima: "doutorado"`, `publico_alvo: ["pesquisador", "docente"]` e `areas_conhecimento: ["Ciência da Computação"]`, **When** comparado com um perfil de Doutor em Ciência da Computação vs. um perfil de Graduação, **Then** o perfil de Doutor recebe sinalização positiva de elegibilidade e pontuação maior, enquanto o perfil de Graduação recebe alerta claro de requisito de titulação mínima.

---

### Edge Cases

- **XML do Lattes em codificação ISO-8859-1 (Latin-1)**: Arquivos XML exportados pelo CNPq frequentemente vêm codificados em `ISO-8859-1` em vez de `UTF-8`. O leitor deve lidar corretamente com acentuação (ex.: `"Ciência da Computação"`, `"Inovação"`) sem corromper caracteres.
- **Privacidade absoluta (LGPD)**: O XML do Lattes não deve ser enviado a nenhum servidor, nem persistido em `localStorage`/cookies, e informações pessoais sensíveis do XML (como nome completo, CPF, endereço ou e-mail) não devem ser exibidas ou gravadas.
- **Editais encerrados fora das recomendações**: A recomendação deve considerar apenas editais com status efetivo `aberto` ou `fechando`, evitando sugerir editais já encerrados.
- **Stopwords e normalização de texto**: Palavras comuns em português (`"de"`, `"para"`, `"com"`, `"em"`, etc.), acentos e maiúsculas/minúsculas não devem gerar falsos matches; a comparação deve normalizar acentos e caixa.
- **Arquivo muito grande ou não-XML**: Rejeitar arquivos que não sejam `.xml` ou excedam limite razoável de tamanho (ex.: 20 MB) com mensagem clara.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: O portal MUST disponibilizar uma página dedicada de recomendação de editais (`/compatibilidade/`), acessível a partir do menu de navegação principal (desktop e mobile) e em conformidade com acessibilidade WCAG AA (claro/escuro, labels explícitos, foco visível e `data-testid`).
- **FR-002**: A página `/compatibilidade/` MUST oferecer upload de arquivo XML exportado do Currículo Lattes processado 100% localmente no navegador (zero requisições de rede enviando o currículo e zero armazenamento persistente), exibindo aviso explícito de privacidade (LGPD) e breve orientação de como exportar o XML no CNPq.
- **FR-003**: O leitor de XML do Lattes MUST extrair automaticamente titulação acadêmica mais alta, grandes áreas e áreas de atuação, palavras-chave e títulos de projetos/linhas de pesquisa, suportando codificações `UTF-8` e `ISO-8859-1`.
- **FR-004**: A página `/compatibilidade/` MUST oferecer também um modo rápido manual permitindo selecionar titulação e informar áreas/palavras-chave (além de público-alvo opcional) sem necessidade de enviar arquivo XML.
- **FR-005**: O motor de compatibilidade MUST comparar o perfil informado apenas contra editais com status efetivo `aberto` ou `fechando`, exibindo exclusivamente os editais com compatibilidade superior a 0% ordenados da maior para a menor pontuação percentual (1–100%), com nível visual de afinidade e lista explicável dos motivos do match (exibindo estado vazio orientativo quando nenhum edital atingir compatibilidade > 0%).
- **FR-006**: O esquema de conteúdo do portal e o validador de dados MUST aceitar o campo opcional `elegibilidade` (`{ titulacao_minima?, publico_alvo?, areas_conhecimento?, requisitos_resumo? }` ou `null`) mantendo 100% de retrocompatibilidade com JSONs antigos e rejeitando estruturas malformadas com arquivo e campo.
- **FR-007**: Quando um edital possuir `elegibilidade.titulacao_minima` preenchida e o usuário informar sua titulação, o motor de compatibilidade MUST indicar claramente se o perfil atende ou não ao requisito mínimo de titulação (penalizando a pontuação caso não atenda, sem esconder o motivo).
- **FR-008**: A funcionalidade MUST ser documentada em Gherkin (`docs/features/`) e coberta por testes unitários testando parsing do XML do Lattes, modo manual, cálculo de ranking explicável (com e sem `elegibilidade`) e validação de schema.

### Key Entities

- **Perfil do Pesquisador**: Representação efêmera em memória no navegador contendo titulação mais alta, público/vínculo opcional, áreas de atuação e conjunto de palavras-chave normalizadas (sem dados pessoais identificáveis).
- **Elegibilidade do Edital**: Objeto opcional do JSON do edital (`titulacao_minima`, `publico_alvo`, `areas_conhecimento`, `requisitos_resumo`).
- **Resultado de Compatibilidade**: Par `(edital, score 0..100, nivel, motivos[], statusElegibilidade)` exibido no ranking explicável.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% do processamento do XML do Currículo Lattes ocorre localmente no navegador, com 0 bytes do currículo enviados a qualquer servidor externo ou salvos em armazenamento persistente.
- **SC-002**: Um visitante obtém o ranking explicável de editais compatíveis em menos de 1 segundo após subir o XML ou preencher o modo manual.
- **SC-003**: 100% dos editais atualmente presentes em `data/` (58 arquivos antigos sem `elegibilidade`) continuam válidos na validação de esquema e no build estático.
- **SC-004**: 100% dos testes unitários (parser XML Lattes, motor de compatibilidade com/sem `elegibilidade`, validação de schema) e o build completo do portal passam sem erros.

## Assumptions

- O XML oficial do Currículo Lattes segue a estrutura padrão do CNPq (`<CURRICULO-VITAE>`, `<FORMACAO-ACADEMICA-TITULACAO>`, `<AREAS-DE-ATUACAO>`, `<PALAVRAS-CHAVE>`, `<PROJETO-DE-PESQUISA>`, `<LINHA-DE-PESQUISA>`).
- Como o portal é estático (SSG), o catálogo leve de editais abertos/fechando necessário para a comparação é embutido diretamente na página `/compatibilidade/` durante o build.
- A escala de titulação usada para comparação de elegibilidade segue a ordem acadêmica brasileira: `ensino_medio < graduacao < especializacao < mestrado < doutorado`.
