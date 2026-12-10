# Feature Specification: Publicação Automatizada do Portal no GitHub Pages

**Feature Branch**: `014-deploy-github-pages`

**Created**: 2026-12-01

**Status**: Draft

**Input**: User description: "preciso de um workflow para publicar esse site via githubpages por meio do actions"

## Clarifications

### Session 2026-12-01

- Q: Quando houver envio de arquivos de editais para a branch `main`, devemos eliminar o disparo duplicado com o fluxo de sincronização diária ou manter o fluxo diário fora do escopo desta alteração? → A: Eliminar a sobreposição: manter o disparo automático por envio à `main` apenas no fluxo de publicação, deixando o fluxo de sincronização diária restrito à execução agendada e ao disparo manual.
- Q: O fluxo de publicação também deve validar automaticamente Pull Requests abertos contra a branch `main` (executando validações, testes e geração sem publicar), ou atuar apenas na publicação após atualização na `main` e disparo manual? → A: Validar Pull Requests contra a `main` executando todas as validações, testes e geração sem publicar no GitHub Pages, mantendo a publicação restrita a atualizações na `main` e disparo manual.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Publicação Automática Após Atualizações no Repositório (Priority: P1)

Como mantenedor do Portal de Editais, quero que o site seja validado, gerado e publicado automaticamente no GitHub Pages sempre que houver alterações relevantes enviadas à branch de publicação definida, para que estudantes e pesquisadores acessem o conteúdo atualizado sem intervenção manual.

**Why this priority**: É o objetivo central da solicitação — eliminar publicações manuais, reduzir erros operacionais e manter o portal sempre sincronizado com o conteúdo e o código aprovados.

**Independent Test**: Pode ser testada realizando uma alteração válida na branch configurada e verificando que o fluxo automatizado executa todas as etapas de validação, geração e publicação, tornando a nova versão acessível na URL pública do GitHub Pages.

**Acceptance Scenarios**:

1. **Given** que o portal possui código e dados de editais válidos na branch de publicação configurada, **When** uma nova alteração relevante é enviada para essa branch, **Then** o fluxo automatizado é acionado, executa todas as verificações obrigatórias, gera o site estático completo (incluindo o índice de busca) e publica a nova versão no GitHub Pages.
2. **Given** que o site foi publicado com sucesso pelo fluxo automatizado, **When** um visitante acessa a URL pública do portal no GitHub Pages, **Then** o site carrega integralmente, com estilos, navegação, listagem de editais, páginas internas e busca funcional sem links quebrados.

---

### User Story 2 - Publicação Sob Demanda (Disparo Manual) (Priority: P2)

Como mantenedor do portal, quero poder acionar manualmente o fluxo de publicação a qualquer momento, mesmo sem um novo envio de código, para republicar o site após ajustes de configuração do ambiente ou para recuperar de falhas transitórias de infraestrutura.

**Why this priority**: Permite resposta rápida em cenários de manutenção, atualização de variáveis públicas do ambiente ou reexecução após instabilidades externas sem precisar criar commits artificiais.

**Independent Test**: Pode ser testada acionando o fluxo manualmente pela interface de automação do repositório e confirmando que o site é reconstruído, validado e republicado com sucesso no GitHub Pages.

**Acceptance Scenarios**:

1. **Given** que o mantenedor tem permissão de escrita no repositório, **When** ele dispara manualmente o fluxo de publicação, **Then** o processo completo de validação, geração e publicação é executado do início ao fim.
2. **Given** que uma publicação anterior falhou por indisponibilidade temporária do serviço de hospedagem, **When** o mantenedor aciona o fluxo manualmente após a normalização, **Then** a versão mais recente é publicada sem necessidade de alterar arquivos do repositório.

---

### User Story 3 - Proteção da Produção Contra Conteúdo ou Código Quebrado (Priority: P2)

Como mantenedor do portal, quero que o fluxo interrompa a publicação automaticamente caso os dados dos editais sejam inválidos, algum teste automatizado falhe ou a geração do site apresente erros, garantindo que a versão atualmente no ar permaneça intacta e acessível.

**Why this priority**: Impede que erros de validação de editais, regressões visuais ou falhas de geração derrubem o portal público, atendendo aos portões de qualidade obrigatórios do projeto.

**Independent Test**: Pode ser testada submetendo uma alteração com erro proposital (por exemplo, dado de edital fora do formato esperado ou falha em um teste automatizado) e verificando que o fluxo falha antes da etapa de publicação, mantendo a versão anterior publicada no ar.

**Acceptance Scenarios**:

1. **Given** que uma alteração introduz um arquivo de edital com estrutura inválida ou falha em um teste automatizado, **When** o fluxo de publicação é executado, **Then** a execução é interrompida antes da etapa de publicação e o erro é reportado claramente no registro da execução.
2. **Given** que a etapa de validação ou geração falhou, **When** um visitante acessa a URL pública do portal, **Then** a última versão válida publicada anteriormente continua disponível sem degradação.
3. **Given** que um contribuidor abre ou atualiza um Pull Request direcionado à branch `main`, **When** o fluxo automatizado é executado para esse Pull Request, **Then** todas as etapas de validação, testes e geração do site são executadas para verificar a qualidade da proposta, mas a etapa de publicação no GitHub Pages não é executada.

---

### User Story 4 - Publicações Concorrentes Seguras Sem Conflito (Priority: P3)

Como mantenedor do portal, quero que execuções simultâneas de publicação (por exemplo, uma atualização manual coincidindo com uma publicação automática ou sincronização diária) sejam coordenadas de forma ordenada, sem cancelar uma publicação já em andamento nem causar conflitos no ambiente de hospedagem.

**Why this priority**: Evita falhas intermitentes e estados inconsistentes quando múltiplos eventos disparam publicações em sequência próxima.

**Independent Test**: Pode ser testada disparando duas execuções do fluxo em intervalo curto e verificando que a segunda aguarda a conclusão da primeira antes de publicar, sem interromper o envio em andamento.

**Acceptance Scenarios**:

1. **Given** que uma publicação para o GitHub Pages já está em andamento, **When** uma segunda execução de publicação é iniciada, **Then** a execução em andamento conclui normalmente e a nova execução aguarda sua vez na fila para publicar a versão mais recente.

---

### Edge Cases

- **Alterações que não afetam o site publicado** (como documentação interna ou arquivos auxiliares): O fluxo não deve desperdiçar recursos republicando o site quando apenas arquivos irrelevantes para o portal forem modificados (exceto em disparo manual).
- **Variáveis opcionais de monitoramento e acessibilidade ausentes**: Caso variáveis públicas opcionais (como identificadores de acessibilidade ou análise de uso) não estejam configuradas no repositório, a geração e a publicação devem prosseguir normalmente sem falhar.
- **Falha temporária na publicação após geração bem-sucedida**: Se o serviço de hospedagem recusar ou atrasar a publicação, o fluxo deve falhar de forma explícita e reportar o motivo sem corromper o artefato gerado nem alterar o repositório.
- **Permissões insuficientes ou GitHub Pages não habilitado para automação**: O fluxo deve falhar com mensagem diagnóstica clara indicando a necessidade de configurar a origem do GitHub Pages para publicação via automação.
- **Coexistência com o fluxo diário de sincronização**: Atualizações enviadas à `main` (incluindo arquivos de editais) devem acionar apenas o fluxo de publicação, sem disparar o fluxo diário em paralelo; quando uma execução agendada ou manual do fluxo diário coincidir com uma publicação, ambos devem respeitar o mesmo controle de fila de publicação para evitar disputas.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: O sistema MUST disponibilizar um fluxo automatizado de publicação contínua que construa o portal estático e o publique no GitHub Pages.
- **FR-002**: O fluxo MUST revisar e aprimorar o fluxo de publicação no GitHub Pages já existente no repositório base (`RafaelDeps/portal_edital`), mantendo um único fluxo dedicado à publicação por atualização de código na `main` e disparo manual, e eliminando a sobreposição de disparo por envio de arquivos com o fluxo de sincronização diária (que passa a operar apenas por agendamento e disparo manual).
- **FR-003**: O fluxo MUST ser acionado automaticamente para publicação exclusivamente em atualizações relevantes na branch principal (`main`), ignorando alterações em arquivos que não impactam o site publicado, e MUST também ser acionado em modo somente validação para Pull Requests direcionados à `main`.
- **FR-004**: O fluxo MUST permitir disparo manual sob demanda por mantenedores autorizados.
- **FR-005**: Antes de publicar qualquer versão (e em execuções de Pull Request), o fluxo MUST executar todos os portões de qualidade obrigatórios do portal em ordem segura: validação da integridade dos dados de editais, execução dos testes automatizados dos scripts, geração completa do site estático com atualização do índice de busca e execução dos testes automatizados de comportamento da interface.
- **FR-006**: O fluxo MUST interromper imediatamente o processo e impedir a publicação no GitHub Pages caso qualquer etapa de validação, teste ou geração falhe, preservando a última versão válida no ar.
- **FR-007**: Em execuções disparadas por Pull Request contra a `main`, o fluxo MUST executar exclusivamente as etapas de validação, testes e geração do site, sem enviar artefatos nem publicar no ambiente de produção do GitHub Pages.
- **FR-008**: O fluxo MUST gerar o site estático compatível com o caminho base configurado para hospedagem no GitHub Pages, garantindo que páginas, recursos estáticos, downloads de dados e busca funcionem corretamente na URL pública.
- **FR-009**: O fluxo MUST coordenar publicações concorrentes no mesmo grupo de publicação de forma a enfileirar novas execuções sem cancelar uma publicação já em andamento.
- **FR-010**: O fluxo MUST operar com princípio do menor privilégio, solicitando apenas as permissões estritamente necessárias para leitura do conteúdo do repositório e publicação no ambiente do GitHub Pages, sem gravar commits de volta no repositório.
- **FR-011**: O fluxo MUST suportar a injeção segura de variáveis públicas opcionais de configuração do portal sem exigir que estejam obrigatoriamente definidas e sem expor segredos ou credenciais no artefato publicado.
- **FR-012**: O fluxo MUST disponibilizar a URL pública resultante da publicação no resumo da execução bem-sucedida para verificação rápida pelo mantenedor.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% das alterações válidas enviadas à branch de publicação configurada resultam na atualização automática do portal público no GitHub Pages sem intervenção manual.
- **SC-002**: O ciclo completo de validação, geração e publicação é concluído em até 10 minutos em condições normais de execução.
- **SC-003**: 100% das alterações que contenham dados de editais inválidos, falha em testes automatizados ou erro de geração são bloqueadas antes da publicação, mantendo 0% de indisponibilidade causada por deploys quebrados.
- **SC-004**: Mantenedores conseguem acionar uma republicação manual em menos de 1 minuto (da abertura da interface até o início da execução) e verificar a URL publicada diretamente no resumo da execução.
- **SC-005**: Execuções simultâneas de publicação concluem com 0 falhas por conflito de concorrência no ambiente de hospedagem.

## Assumptions

- O repositório base de publicação é o fork `RafaelDeps/portal_edital` no GitHub, com o serviço GitHub Pages habilitado para publicação a partir de artefatos gerados por fluxos automatizados (origem configurada para automação, não para branch `gh-pages`).
- O portal permanece estático (SSG), sem necessidade de servidor de aplicação em tempo de execução, conforme a constituição do projeto.
- A URL base e o caminho do projeto no GitHub Pages já estão definidos na configuração do portal e permanecem válidos para o repositório de destino.
- O fluxo de sincronização diária de editais continua responsável pela coleta de novos editais e notificações externas; este fluxo de publicação foca exclusivamente na validação, geração e publicação do site no GitHub Pages.
- Variáveis públicas opcionais (como integrações de acessibilidade e métricas) são gerenciadas nas configurações do repositório e podem estar vazias sem impedir a publicação.
