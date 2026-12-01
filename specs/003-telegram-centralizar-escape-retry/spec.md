# Feature Specification: Telegram — centralizar envio, escapar HTML e limitar tentativas (Issue #4)

**Feature Branch**: `fix/4-telegram-centralizar-escape-retry`

**Created**: 2026-11-25

**Status**: Draft

**Input**: User description: "Issue #4: Criar scripts/telegram.js centralizando escapeHtml, sendMessage e getOrCreateTopicId com limite máximo de novas tentativas em erro 429 (retry_after). Refatorar scripts/notify-telegram.js e scripts/schedule-reminders.js para importar o módulo compartilhado, escapar todos os campos de texto e URLs em href para parse_mode HTML, e cobrir com testes unitários."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Escape seguro de HTML em todas as mensagens enviadas (Priority: P1)

Como mantenedor do portal, quero que todos os campos dinâmicos (título, categoria, órgão, descrição, nome/data de evento e URLs em links) tenham caracteres especiais de HTML escapados antes do envio ao Telegram, para que editais com `"R&I"`, `"A & B"` ou `<`/`>` não sejam recusados com erro de parsing.

**Why this priority**: Hoje 17+ editais do coletor têm `&`, `<` ou `>` em seus títulos/descrições, causando rejeição pela API do Telegram e reenvio infinito nos dias seguintes.

**Independent Test**: Submeter dados contendo `"R&I <teste>"`, `"aspas"` e URLs com `&` pelas rotinas de notificação e lembretes (com envio simulado) e verificar que todos os caracteres especiais saem escapados no corpo da requisição.

**Acceptance Scenarios**:

1. **Given** um edital com título `"Chamada R&I <teste>"`, descrição com `&` e link contendo `?a=1&b=2`, **When** a notificação de novo edital é montada e enviada, **Then** o texto enviado contém `"Chamada R&amp;I &lt;teste&gt;"` e `href="...a=1&amp;b=2"`.
2. **Given** texto contendo `<`, `>`, `&`, `"` ou entidades já existentes (`&amp;`, `&lt;`), **When** a função de escape é aplicada, **Then** cada caractere especial é escapado de forma determinística sem corromper o texto original.

---

### User Story 2 - Módulo compartilhado de comunicação e limite de novas tentativas em 429 (Priority: P1)

Como mantenedor do portal, quero que o envio de mensagens e a criação de tópicos de fórum sejam centralizados em um único módulo com limite máximo de novas tentativas diante de rate limit (erro 429), para eliminar código duplicado entre os dois scripts e evitar loops infinitos.

**Why this priority**: Hoje há duas cópias quase idênticas de envio/criação de tópicos que fazem recursão infinita em erro 429 e dificultam manutenção das Issues #5 e #6.

**Independent Test**: Simular respostas HTTP 429 consecutivas no envio de mensagem e na criação de tópico com limite `N` (ex.: 3) e confirmar que após `N` tentativas a operação desiste, registra erro no log e retorna falha sem travar o processo.

**Acceptance Scenarios**:

1. **Given** a API retorna erro 429 repetidamente, **When** o envio de mensagem ou criação de tópico executa com limite `N`, **Then** realiza no máximo `N` tentativas respeitando `retry_after`, registra erro no log e desiste retornando falha.
2. **Given** um envio falha para um item específico, **When** existem outros editais ou lembretes pendentes na mesma execução, **Then** a falha é registrada no log e o processamento continua para os demais itens.

---

### Edge Cases

- **Valores nulos ou indefinidos no escape**: `escapeHtml(null)` e `escapeHtml(undefined)` devem retornar string vazia `""` sem lançar erro.
- **Recuperação dentro do limite**: Se um erro 429 ocorrer na 1ª tentativa e a 2ª tentativa tiver sucesso (dentro do limite `N`), a função deve retornar sucesso.
- **Credenciais ausentes**: Sem `TELEGRAM_BOT_TOKEN` ou `TELEGRAM_CHAT_ID`, o envio registra aviso e retorna falha sem disparar chamadas de rede.
- **Escopo isolado**: Filtro de editais encerrados / modo `--seed` / resumo em lote (Issue #5) e migração da chave do registro / janela de lembretes (Issue #6) ficam fora de escopo desta especificação.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Criar um módulo compartilhado de comunicação com o Telegram contendo `escapeHtml`, envio de mensagem com retry limitado em 429 e criação/obtenção de tópico com retry limitado em 429.
- **FR-002**: As rotinas de notificação de novos editais e de lembretes de cronograma MUST reutilizar o módulo compartilhado, sem manter funções duplicadas de envio ou criação de tópicos.
- **FR-003**: Todo texto dinâmico e toda URL inserida em atributos `href` nas mensagens HTML MUST passar por `escapeHtml`.
- **FR-004**: O limite padrão de tentativas em erro 429 MUST ser finito (padrão `3`), aguardando o intervalo `retry_after` antes de tentar novamente e desistindo com log de erro ao atingir o limite.
- **FR-005**: Testes unitários MUST cobrir `escapeHtml` (`<`, `>`, `&`, `"`, entidades existentes e nulos), retry limitado em 429 (desistência e recuperação) e payload escapado em chamada simulada.
- **FR-006**: Artefatos locais do SpecKit (`.specify/`, `.agents/skills/speckit-*` e `specs/`) MUST NOT ser incluídos nos commits.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 0 funções duplicadas de envio de mensagem ou criação de tópico entre os dois scripts do Telegram.
- **SC-002**: 100% dos caracteres `<`, `>`, `&` e `"` em dados dinâmicos e links saem escapados no corpo da requisição HTML.
- **SC-003**: Em erro 429 contínuo, o número de tentativas nunca excede o limite configurado (padrão 3).
- **SC-004**: 100% da suíte `npm run test:scripts` passa sem regressões.

## Assumptions

- O limite padrão de 3 tentativas em HTTP 429 atende ao uso diário sem estender excessivamente o tempo do job de CI.
- Os testes unitários podem injetar uma função de espera (`sleepFn`) para validar o comportamento de retry sem aguardar segundos reais.
