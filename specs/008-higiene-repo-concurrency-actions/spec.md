# Feature Specification: Higiene do Repositório, Identidade do Pacote e Controle de Concorrência em Publicações

**Feature Branch**: `chore/9-higiene-repo-concurrency-actions`

**Created**: 2026-11-25

**Status**: Draft

**Input**: User description: "Issue #9: Desversionar test-results/, playwright-report/ e agreeable-aurora/ (git rm -r --cached) e adicionar ao .gitignore; renomear o pacote de agreeable-aurora para portal_edital em package.json e package-lock.json; adicionar concurrency (group: pages, cancel-in-progress: false) e atualizar actions/checkout e actions/setup-node para v5 em deploy.yml e daily-sync-deploy.yml."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Remoção de Artefatos Gerados do Controle de Versão (Priority: P1)

Como mantenedor do repositório, quero que relatórios de testes, resultados temporários de execução e resquícios de um projeto template antigo deixem de ser versionados e passem a ser ignorados automaticamente, mantendo o histórico limpo e evitando conflitos desnecessários em contribuições.

**Why this priority**: Atualmente existem 57 arquivos binários e gerados versionados sem necessidade (incluindo arquivos `.zip` de traces e um lockfile residual), inflando o repositório e gerando ruído a cada execução local de testes.

**Independent Test**: Pode ser testada verificando que nenhum arquivo dentro dos diretórios `test-results/`, `playwright-report/` e `agreeable-aurora/` aparece na lista de arquivos versionados e que os três caminhos constam nas regras de exclusão do repositório.

**Acceptance Scenarios**:

1. **Given** um repositório onde `test-results/`, `playwright-report/` e `agreeable-aurora/` estavam versionados, **When** a limpeza de versionamento e atualização de exclusões é aplicada, **Then** zero arquivos desses três diretórios permanecem rastreados pelo controle de versão.
2. **Given** que um desenvolvedor executa testes ponta a ponta localmente gerando novos relatórios em `test-results/` ou `playwright-report/`, **When** verifica o estado do repositório, **Then** esses diretórios são ignorados automaticamente e não aparecem como alterações pendentes.

---

### User Story 2 - Identidade Oficial do Pacote do Projeto (Priority: P2)

Como contribuidor ou mantenedor, quero que os metadados principais do projeto identifiquem o pacote pelo nome oficial `portal_edital` (em vez do nome genérico de template `agreeable-aurora`), mantendo consistência entre a definição do projeto e o arquivo de travamento de dependências.

**Why this priority**: O nome residual de template gera confusão em logs, ferramentas de automação e onboarding de novos contribuidores, além de divergir do nome real do repositório.

**Independent Test**: Pode ser testada inspecionando os metadados do projeto e executando uma instalação limpa de dependências para confirmar integridade e ausência do nome antigo.

**Acceptance Scenarios**:

1. **Given** os arquivos de metadados e travamento de dependências do projeto, **When** um mantenedor consulta o nome do pacote, **Then** ambos exibem `portal_edital` e não contêm referências a `agreeable-aurora`.
2. **Given** os arquivos de dependências atualizados, **When** a instalação limpa de dependências e a suíte de testes são executadas, **Then** ambas concluem sem erros de inconsistência.

---

### User Story 3 - Publicações Seguras sem Corrida e Componentes de Automação Atualizados (Priority: P3)

Como mantenedor do portal, quero que os dois fluxos automatizados que publicam o site compartilhem um controle de concorrência que enfileire publicações simultâneas sem cancelar a publicação em andamento, e utilizem a versão atual (`v5`) das ações básicas de obtenção do código e preparação do ambiente.

**Why this priority**: Sem controle de concorrência compartilhado entre o fluxo de deploy por push e o fluxo diário agendado, duas publicações simultâneas podem competir pelo mesmo ambiente de hospedagem e causar falhas intermitentes. Manter as ações na versão atual evita alertas de depreciação e melhora a estabilidade.

**Independent Test**: Pode ser testada inspecionando os dois arquivos de fluxo automatizado (e validando via testes automatizados) para confirmar a presença da política de concorrência compartilhada (`group: pages`, `cancel-in-progress: false`) e o uso consistente da versão `v5`.

**Acceptance Scenarios**:

1. **Given** os dois fluxos automatizados responsáveis pela publicação do portal, **When** ambos são inspecionados, **Then** cada um define explicitamente o grupo de concorrência `pages` com `cancel-in-progress: false`.
2. **Given** os dois fluxos automatizados do repositório, **When** suas etapas de obtenção de código e configuração do ambiente são inspecionadas, **Then** todas utilizam a versão `v5`, sem referências remanescentes à versão `v4` nessas duas ações.

---

### Edge Cases

- **Preservação local vs. remoção do índice**: Remover os diretórios apenas do controle de versão (sem apagar arquivos locais em uso, ou mantendo-os ignorados) evita perda acidental de diagnósticos locais recentes do desenvolvedor enquanto garante um repositório remoto limpo.
- **Consistência entre definição e travamento de dependências**: Alterar o nome apenas na definição principal sem atualizar o arquivo de travamento (incluindo o registro do pacote raiz) causaria falha na instalação limpa; ambos devem refletir `portal_edital`.
- **Concorrência sem cancelamento**: Definir `cancel-in-progress: true` poderia interromper uma publicação ou atualização de registro pela metade; o valor deve ser estritamente `false` para enfileirar em vez de abortar.
- **Preservação da ordem segura do fluxo diário**: Atualizar as ações e adicionar `concurrency` no fluxo diário não deve alterar a ordem segura de etapas estabelecida na Issue #8 (`sync -> validar -> testes -> build -> commit/push -> Telegram -> deploy`).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Todos os arquivos atualmente rastreados em `test-results/`, `playwright-report/` e `agreeable-aurora/` MUST ser removidos do controle de versão.
- **FR-002**: As regras de exclusão do controle de versão MUST incluir `test-results/`, `playwright-report/` e `agreeable-aurora/` para impedir que voltem a ser rastreados.
- **FR-003**: O nome do pacote nos metadados principais do projeto MUST ser alterado de `agreeable-aurora` para `portal_edital`.
- **FR-004**: O arquivo de travamento de dependências MUST ter o nome do pacote raiz atualizado de `agreeable-aurora` para `portal_edital`, preservando a compatibilidade integral com instalação limpa de dependências.
- **FR-005**: Ambos os fluxos automatizados de publicação (`deploy` e `daily-sync-deploy`) MUST declarar a configuração de concorrência com grupo `pages` e `cancel-in-progress: false`.
- **FR-006**: Ambos os fluxos automatizados de publicação (`deploy` e `daily-sync-deploy`) MUST atualizar as ações de checkout do repositório e configuração do ambiente Node para a versão `v5`.
- **FR-007**: A atualização dos fluxos MUST preservar integralmente a ordem segura de execução e os nomes descritivos das etapas definidos previamente no fluxo diário.

### Key Entities

- **Regras de Exclusão do Repositório**: Lista de diretórios e arquivos gerados que não devem entrar no histórico versionado.
- **Manifesto e Travamento de Dependências**: Par de documentos que identifica oficialmente o projeto e fixa as versões exatas de suas dependências.
- **Fluxos Automatizados de Publicação**: Definições de automação que constroem, validam e publicam o portal no ambiente de hospedagem compartilhado `pages`.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 0 arquivos pertencentes a `test-results/`, `playwright-report/` ou `agreeable-aurora/` permanecem rastreados no controle de versão.
- **SC-002**: 0 ocorrências do nome residual `agreeable-aurora` permanecem nos metadados do pacote e no travamento de dependências.
- **SC-003**: 100% dos fluxos de publicação (2 de 2) declaram `concurrency` com grupo `pages` e `cancel-in-progress: false`, bem como as ações de checkout e configuração de ambiente na versão `v5`.
- **SC-004**: A instalação limpa de dependências, a validação de dados, a suíte completa de testes de scripts e a geração do portal concluem com 100% de aprovação após as alterações.

## Assumptions

- As ações de upload e deploy do ambiente de hospedagem (`upload-pages-artifact@v3` e `deploy-pages@v4`) mantêm suas versões atuais, pois o escopo desta issue especifica a atualização apenas de `actions/checkout` e `actions/setup-node` para `v5`.
- A versão do Node configurada nos workflows (`20`) permanece inalterada.
- Nenhuma funcionalidade de interface do portal ou contrato de dados de editais é alterada nesta issue.
