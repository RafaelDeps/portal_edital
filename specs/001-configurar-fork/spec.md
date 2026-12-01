# Feature Specification: Configurar o fork do Portal de Editais (Issue #2)

**Feature Branch**: `fix/2-configurar-fork`

**Created**: 2026-11-25

**Status**: Draft

**Input**: User description: "Issue #2: Configurar o fork RafaelDeps/portal_edital. Trocar o git clone em .github/workflows/daily-sync-deploy.yml para RafaelDeps/retrieve_edital, atualizar URLs fixas da org ifesserra-lab em astro.config.mjs, src/components/Header.astro, src/pages/contribua/index.astro e .github/ISSUE_TEMPLATE/config.yml, e centralizar PORTAL_URL em scripts/config.js para notify-telegram.js e schedule-reminders.js. Não cadastrar secrets do Telegram ainda."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Sincronização de editais a partir do coletor do fork (Priority: P1)

Como mantenedor do portal no fork `RafaelDeps/portal_edital`, quero que a rotina diária de sincronização passe a buscar os editais no repositório coletor do fork (`RafaelDeps/retrieve_edital`) em vez do repositório congelado da organização original (`ifesserra-lab`), para que o portal volte a publicar os editais atualizados (incluindo chamadas do Horizon Europe).

**Why this priority**: Sem redirecionar a origem dos dados, o portal permanece congelado nos editais antigos de abril/2026.

**Independent Test**: Executar a rotina de sincronização no fork (sem segredos de notificação configurados) e confirmar que o site publicado passa a refletir os dados atuais do coletor do fork sem enviar mensagens externas.

**Acceptance Scenarios**:

1. **Given** o fluxo diário de atualização do portal, **When** a etapa de coleta de dados é executada, **Then** os dados são obtidos do repositório `RafaelDeps/retrieve_edital` e não do repositório da organização original.
2. **Given** que as credenciais de notificação no Telegram não estão cadastradas, **When** o fluxo diário é executado de ponta a ponta, **Then** a publicação conclui com sucesso e nenhuma mensagem é enviada ao Telegram.

---

### User Story 2 - Referências públicas e links do portal apontando para o fork (Priority: P1)

Como visitante ou contribuidor que acessa o portal publicado no fork (`https://rafaeldeps.github.io/portal_edital/`), quero que todos os links de navegação para o repositório, página de contribuição, modelos de relato e endereço base de divulgação apontem para o fork `RafaelDeps/portal_edital`, garantindo que contribuições e links gerados cheguem ao destino correto.

**Why this priority**: Links apontando para o repositório da organização original desviam usuários, issues e links de divulgação para o projeto congelado.

**Independent Test**: Auditar todas as ocorrências de endereços da organização original nos arquivos de configuração, interface, automação e modelos de issue, verificando que nenhuma URL de produção da organização original permanece ativa.

**Acceptance Scenarios**:

1. **Given** um visitante acessando o cabeçalho (desktop ou mobile) ou a página "Contribua", **When** clica nos links do repositório ou para abrir uma nova issue, **Then** é direcionado para `https://github.com/RafaelDeps/portal_edital` (ou `/issues/new`).
2. **Given** os links gerados pelas rotinas de notificação e lembretes, **When** precisam montar o endereço público do portal, **Then** consomem uma única configuração centralizada com o endereço do fork (`https://rafaeldeps.github.io/portal_edital`), permitindo sobrescrita por variável de ambiente.
3. **Given** a publicação estática do site, **When** o portal é gerado para o ambiente do fork, **Then** o endereço público configurado corresponde a `https://rafaeldeps.github.io` sob o caminho `/portal_edital`.

---

### User Story 3 - Ativação operacional no fork sem disparo de notificações (Priority: P2)

Como mantenedor do fork, quero habilitar a automação de publicação e a hospedagem pública no fork e validar uma execução manual completa mantendo as credenciais do Telegram desativadas até que as proteções contra envio em massa estejam concluídas.

**Why this priority**: Coloca o portal do fork no ar com segurança, evitando o risco de envio acidental de centenas de mensagens na primeira sincronização.

**Independent Test**: Ativar automação e hospedagem nas configurações do repositório do fork, disparar uma execução manual e acessar a URL pública do fork verificando a presença dos novos editais.

**Acceptance Scenarios**:

1. **Given** a automação e a hospedagem ativadas no fork sem credenciais do Telegram, **When** o mantenedor dispara a publicação manual, **Then** o site fica acessível em `https://rafaeldeps.github.io/portal_edital/` com os dados atuais do coletor e zero mensagens enviadas.

---

### Edge Cases

- **Sobrescrita local da URL do portal**: Em ambiente local ou testes, definir a variável de ambiente `PORTAL_URL` deve prevalecer sobre o endereço padrão do fork, inclusive quando carregada a partir de `.env`.
- **Referências históricas em documentação**: Menções históricas à organização original em arquivos de documentação (`docs/`, `README.md`) não caracterizam falha e podem ser preservadas nesta etapa.
- **Ausência de credenciais do Telegram**: Sem `TELEGRAM_BOT_TOKEN` e `TELEGRAM_CHAT_ID`, as rotinas de notificação devem registrar aviso e encerrar sem falhar a publicação.
- **Escopo isolado**: A lógica de remoção de arquivos apagados na sincronização (Issue #3) e a refatoração de envio/HTML do Telegram (Issue #4) permanecem fora de escopo desta especificação.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: A rotina diária de sincronização MUST obter os editais a partir de `https://github.com/RafaelDeps/retrieve_edital.git`.
- **FR-002**: A configuração pública do portal MUST definir o endereço do fork (`https://rafaeldeps.github.io`) mantendo o caminho base `/portal_edital`.
- **FR-003**: O endereço público do portal usado pelas rotinas de notificação e lembretes (`PORTAL_URL`) MUST ser centralizado em um único ponto de configuração compartilhado, usando `https://rafaeldeps.github.io/portal_edital` como padrão e respeitando variável de ambiente quando definida.
- **FR-004**: Todos os links de navegação para o repositório no cabeçalho (desktop e mobile), na página de contribuição e na configuração de modelos de issue MUST apontar para `https://github.com/RafaelDeps/portal_edital`.
- **FR-005**: Nenhuma credencial ou segredo do Telegram MUST ser cadastrada ou acionada nesta etapa.
- **FR-006**: Os artefatos locais do SpecKit (`.specify/`, `.agents/skills/speckit-*` e `specs/`) MUST NOT ser incluídos nos commits ou enviados ao repositório remoto.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 0 ocorrências de URLs de produção da organização original (`ifesserra-lab`) permanecem nos arquivos de interface, configuração de publicação, automação e modelos de issue.
- **SC-002**: 100% da suíte de testes automatizados dos scripts passa sem regressões após a centralização de `PORTAL_URL`.
- **SC-003**: A geração estática do portal conclui com 0 erros.
- **SC-004**: Após ativação manual no fork, o site é publicado em `https://rafaeldeps.github.io/portal_edital/` com os dados atuais do coletor do fork e 0 mensagens enviadas ao Telegram.

## Assumptions

- O repositório `RafaelDeps/retrieve_edital` é público e já disponibiliza editais válidos no formato compatível com o portal.
- A ativação de GitHub Actions, GitHub Pages (Source: GitHub Actions) e o disparo manual inicial serão feitos pelo mantenedor na interface do GitHub após o merge da branch da issue na `main` do fork.
- O cadastro dos segredos `TELEGRAM_BOT_TOKEN` e `TELEGRAM_CHAT_ID` fica adiado até a conclusão das Issues #4 e #5.
