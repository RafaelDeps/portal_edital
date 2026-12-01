# Feature Specification: Integração dos Plugins UserWay, Microsoft Clarity e Google Analytics

**Feature Branch**: `feat/plugins-userway-clarity-ga`

**Created**: 2026-11-26

**Status**: Draft

**Input**: User description: "vamos adicionar 3 plugins no site , o userway ,o clarity , e o google analytics"

## Clarifications

### Session 2026-11-26

- Q: Depois que o visitante aceita ou recusa os cookies no banner inicial, deve existir um link discreto no rodapé ("Preferências de cookies") para ele poder alterar ou revogar essa escolha depois? → A: Sim — incluir botão discreto "Preferências de cookies" no rodapé para reabrir o banner e alterar a escolha (visível apenas quando Clarity ou GA4 estiverem configurados).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Widget de Acessibilidade UserWay em Todas as Páginas (Priority: P1)

Como visitante do portal com necessidades específicas de acessibilidade, quero contar com o widget do UserWay disponível em todas as páginas do portal, sem conflito visual ou funcional com os demais elementos da interface, para personalizar a leitura e navegação com mais conforto.

**Why this priority**: Amplia diretamente a acessibilidade do portal em todas as rotas, alinhando-se ao compromisso de inclusão (WCAG AA).

**Independent Test**: Pode ser testada configurando o identificador do UserWay em ambiente de build/dev, carregando qualquer página do portal e verificando que o script do UserWay é injetado com o identificador configurado, sem quebrar o layout nem impedir o uso de outros controles da página; quando o identificador não estiver configurado, o script não deve ser injetado.

**Acceptance Scenarios**:

1. **Given** que o identificador da conta UserWay está configurado no ambiente de publicação, **When** um visitante acessa qualquer página do portal, **Then** o widget UserWay é carregado de forma assíncrona em português (`pt`) sem bloquear a renderização inicial da página.
2. **Given** que o identificador da conta UserWay não está configurado (ex.: ambiente local ou teste sem credenciais), **When** o portal é gerado ou acessado, **Then** nenhum script quebrado ou requisição inválida ao UserWay é emitida e o site funciona normalmente.
3. **Given** que o portal já possui um menu de acessibilidade nativo, **When** o UserWay é ativado, **Then** ambos coexistem sem sobreposição visual na tela (o botão do UserWay é posicionado em um canto distinto do menu nativo, preservando 100% o funcionamento do menu nativo).

---

### User Story 2 - Análise de Comportamento (Microsoft Clarity) e Audiência (Google Analytics) (Priority: P2)

Como mantenedor do portal, quero acompanhar métricas agregadas de acesso (Google Analytics) e mapas de calor / padrões de navegação (Microsoft Clarity) em todas as páginas do portal para identificar quais editais, filtros e páginas são mais úteis e onde os visitantes encontram dificuldade.

**Why this priority**: Fornece visibilidade real de uso do portal para priorizar melhorias e novas fontes de editais com base em dados, sem impactar a velocidade de carregamento estático.

**Independent Test**: Pode ser testada configurando os identificadores do Clarity e do Google Analytics (individualmente ou em conjunto), inspecionando o carregamento condicional dos scripts e verificando que cada serviço só é inicializado quando seu respectivo identificador está presente e respeita a política de privacidade definida.

**Acceptance Scenarios**:

1. **Given** que o identificador do Google Analytics (`G-...`) está configurado e a política de consentimento permite coleta, **When** um visitante navega pelas páginas do portal, **Then** o script do Google Analytics é carregado de forma assíncrona e registra a visualização de página.
2. **Given** que o identificador do Microsoft Clarity está configurado e a política de consentimento permite coleta, **When** um visitante navega pelas páginas do portal, **Then** o script do Clarity é carregado de forma assíncrona e inicia a sessão de análise de uso.
3. **Given** que apenas um dos três identificadores está configurado, **When** o portal é compilado e acessado, **Then** apenas o plugin configurado é ativado e os demais permanecem desabilitados sem erros no console.

---

### User Story 3 - Privacidade, Controle de Consentimento (LGPD) e Configuração Segura (Priority: P3)

Como visitante e como mantenedor preocupado com a LGPD e com a segurança do repositório, quero que os identificadores dos plugins sejam configurados exclusivamente via variáveis de ambiente (nunca hardcoded no código), que o portal funcione sem erros quando os plugins estiverem desabilitados e que a coleta de telemetria respeite a política de consentimento de privacidade.

**Why this priority**: Garante conformidade com o Princípio IV da Constituição (segurança, proteção de configurações e LGPD) e evita poluir dados reais de produção durante testes automatizados ou desenvolvimento local.

**Independent Test**: Pode ser testada validando: (a) ausência de identificadores fixos no código-fonte, (b) build e carregamento limpo com variáveis vazias, e (c) comportamento de ativação dos plugins conforme a política de consentimento escolhida.

**Acceptance Scenarios**:

1. **Given** que pelo menos um plugin de telemetria (Clarity ou Google Analytics) está configurado e o visitante ainda não registrou preferência de cookies, **When** acessa o portal pela primeira vez, **Then** um banner simples e acessível de consentimento de cookies (com ações "Aceitar" e "Recusar") é exibido, e Clarity e Google Analytics **não** são carregados até que o visitante clique em "Aceitar" (enquanto o UserWay permanece ativo por ser ferramenta de acessibilidade).
2. **Given** que o visitante clicou em "Aceitar" ou "Recusar" no banner de cookies, **When** navega para outras páginas ou recarrega o portal, **Then** sua escolha permanece salva localmente no navegador, o banner não reaparece, e os plugins de telemetria carregam somente se a escolha salva for "Aceitar".
3. **Given** que o visitante já escolheu "Aceitar" ou "Recusar" e deseja alterar sua preferência, **When** aciona o botão discreto "Preferências de cookies" no rodapé, **Then** o banner de cookies é reaberto permitindo trocar a decisão (visível apenas quando Clarity ou Google Analytics estiverem configurados).
4. **Given** o ambiente de desenvolvimento local ou de testes automatizados sem variáveis configuradas, **When** o portal é executado, **Then** nenhum dos três scripts externos é injetado e nem o banner nem o botão de preferências de cookies são exibidos, preservando velocidade e evitando tráfego artificial nas contas de produção.

---

### Edge Cases

- **Identificador vazio ou com espaços em branco**: Valores em branco (`""` ou `"   "`) devem ser tratados como não configurados (plugin desabilitado).
- **Falha de rede ou bloqueador de anúncios (AdBlock)**: Caso o navegador do visitante bloqueie os domínios de analytics/clarity/userway, o portal deve continuar 100% funcional sem erros visíveis nem travamento de scripts internos.
- **Múltiplas páginas do portal**: A integração deve ser centralizada no layout base para cobrir automaticamente todas as páginas atuais e futuras (Início, Detalhes de edital, Categorias, Órgãos, Tags, Contribua, Dados, Sobre).
- **Modo escuro e acessibilidade**: Qualquer elemento visual adicionado (como eventual banner de consentimento ou posicionamento do widget) deve respeitar contraste WCAG AA nos modos claro e escuro e navegação por teclado.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: O portal MUST suportar a ativação independente e configurável dos três plugins (UserWay, Microsoft Clarity e Google Analytics) em todas as páginas a partir de configuração externa por variáveis de ambiente públicas.
- **FR-002**: Cada plugin MUST ser carregado de forma assíncrona (sem bloquear a renderização inicial) e somente quando seu respectivo identificador estiver preenchido e válido.
- **FR-003**: O repositório MUST documentar as variáveis de configuração necessárias em um arquivo de exemplo de ambiente e nos fluxos de publicação, sem armazenar identificadores reais hardcoded no código-fonte.
- **FR-004**: O plugin UserWay MUST carregar configurado para o idioma português (`pt`) e coexistir com o menu de acessibilidade nativo em posições separadas na tela, sem sobreposição nem remoção do menu nativo.
- **FR-005**: Os plugins de telemetria (Microsoft Clarity e Google Analytics) MUST carregar exclusivamente após consentimento explícito do visitante ("Aceitar") em um banner acessível de cookies (com opções "Aceitar" e "Recusar" e persistência local da escolha), acompanhado de um botão discreto "Preferências de cookies" no rodapé para reabrir o banner e alterar/revogar a decisão. Quando nenhum plugin de telemetria estiver configurado, nem o banner nem o botão de preferências MUST ser exibidos.
- **FR-006**: A ausência de configuração ou bloqueio de rede aos serviços externos MUST NOT causar erros funcionais no portal nem impedir a passagem dos testes automatizados existentes.
- **FR-007**: A lógica de leitura/validação de configuração dos plugins (e eventual lógica de consentimento) MUST ser coberta por testes automatizados, além de cenários BDD quando houver elemento visível ao usuário.

### Key Entities

- **Configuração de Plugins**: Conjunto de identificadores opcionais para UserWay, Microsoft Clarity e Google Analytics lidos do ambiente de build.
- **Preferência de Consentimento (se aplicável)**: Estado persistido localmente no navegador indicando se o visitante autorizou ou recusou a coleta de telemetria (Clarity e Google Analytics).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% das páginas do portal herdam a configuração dos três plugins a partir de um único ponto centralizado, sem duplicação por página.
- **SC-002**: 0 scripts externos de UserWay, Clarity ou Google Analytics são injetados quando seus respectivos identificadores não estão configurados.
- **SC-003**: 100% dos plugins configurados carregam de forma assíncrona sem degradar a funcionalidade básica do portal mesmo sob bloqueio de terceiros.
- **SC-004**: 100% dos testes automatizados (scripts + E2E de acessibilidade existentes) e o build estático do portal passam sem erros após a integração.

## Assumptions

- Os identificadores dos três serviços (`PUBLIC_USERWAY_ACCOUNT_ID`, `PUBLIC_CLARITY_PROJECT_ID`, `PUBLIC_GA_MEASUREMENT_ID`) são identificadores públicos de cliente (não segredos privados de servidor), mas ainda assim serão parametrizados via variáveis de ambiente (`.env` local e `vars`/`secrets` no GitHub Actions) para não ficarem fixos no código e não poluírem produção durante testes locais.
- A versão do Google Analytics utilizada é o **Google Analytics 4 (GA4)** com Measurement ID no formato `G-XXXXXXXXXX`.
- Os identificadores reais de produção serão informados pelo mantenedor nos ajustes de ambiente/GitHub Actions quando desejar ativar cada serviço em produção.
