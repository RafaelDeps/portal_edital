# Feature Specification: Telegram — evitar enxurrada de mensagens (Issue #5)

**Feature Branch**: `fix/5-telegram-evitar-enxurrada`

**Created**: 2026-11-25

**Status**: Draft

**Input**: User description: "Issue #5: Em scripts/notify-telegram.js, nunca anunciar editais com status encerrado (registrando silenciosamente), adicionar modo --seed para popular registry/downloads_registry.json sem enviar mensagens, enviar uma única mensagem de resumo agrupada por órgão quando houver mais de 10 novos editais na execução, documentar no README.md e cobrir com testes unitários."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Ignorar anúncios de editais já encerrados (Priority: P1)

Como assinante do canal/grupo do Telegram, não quero receber notificações de "Novo Edital" para chamadas que já chegam com status `encerrado`, para que o grupo receba apenas oportunidades realmente abertas.

**Why this priority**: Na primeira sincronização com o coletor, 192 dos 567 editais já estão encerrados e seriam anunciados indevidamente como novidades.

**Independent Test**: Executar a rotina de notificação contra um edital novo com status `encerrado` e verificar que 0 mensagens são enviadas ao Telegram e que o edital é registrado silenciosamente no histórico para não ser reavaliado.

**Acceptance Scenarios**:

1. **Given** um arquivo JSON novo com `status: "encerrado"`, **When** a rotina de notificação executa, **Then** nenhuma mensagem é enviada e o edital é registrado silenciosamente no histórico.

---

### User Story 2 - Resumo único agrupado por órgão em cargas grandes (Priority: P1)

Como assinante do grupo do Telegram, quero que quando mais de 10 novos editais elegíveis surgirem em uma mesma execução, o bot envie uma única mensagem de resumo agrupada por órgão de fomento (com link para o portal), evitando centenas de mensagens consecutivas.

**Why this priority**: Sem esse limite, a primeira sincronização (563 novos arquivos) ou grandes atualizações semanais (Horizon Europe) inundariam o grupo e fariam os membros silenciarem o canal.

**Independent Test**: Executar a rotina com uma carga acima do limite configurado (ex.: 5 editais com limite 3) e confirmar que apenas 1 mensagem de resumo agrupada por órgão é enviada e todos os editais são registrados.

**Acceptance Scenarios**:

1. **Given** mais de N editais novos elegíveis (padrão `N = 10`), **When** a rotina de notificação executa, **Then** envia exatamente 1 mensagem de resumo agrupada por órgão de fomento e registra todos os editais após confirmação do envio.
2. **Given** N ou menos editais novos elegíveis, **When** a rotina de notificação executa, **Then** envia 1 mensagem individual por edital normalmente.

---

### User Story 3 - Modo `--seed` para carga inicial silenciosa (Priority: P1)

Como mantenedor do portal, quero um modo de carga inicial (`--seed`) que popule o registro de histórico com todos os editais atuais sem enviar nenhuma mensagem ao Telegram, permitindo ativar as credenciais do bot com total segurança.

**Why this priority**: Permite inicializar o histórico em ambiente novo ou sincronização inicial sem risco de disparo acidental.

**Independent Test**: Executar a rotina em modo `--seed` contra arquivos ainda não registrados e verificar que 0 chamadas de envio são feitas e 100% dos arquivos são gravados no registro.

**Acceptance Scenarios**:

1. **Given** editais novos presentes no diretório de dados, **When** a rotina executa em modo `--seed`, **Then** todos os editais são gravados no histórico e 0 mensagens são enviadas.

---

### Edge Cases

- **Falha ao enviar o resumo em lote**: Se o envio da mensagem de resumo falhar (ex.: sem credenciais ou erro de rede), os editais elegíveis do lote não devem ser marcados no registro como enviados.
- **Órgão ausente no resumo**: Editais sem `orgão_fomento` preenchido devem ser agrupados em `"Outros"` na mensagem de resumo, com nomes escapados via `escapeHtml`.
- **Limite configurável**: O limite de mensagens individuais (padrão `10`) deve poder ser ajustado por variável de ambiente (`TELEGRAM_MAX_INDIVIDUAL`) ou parâmetro em testes.
- **Escopo isolado**: Migração da chave do registro de nome de arquivo para link estável permanece fora de escopo (Issue #6).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: A rotina de notificação MUST nunca enviar mensagem para editais cujo status normalizado seja `encerrado`, registrando-os silenciosamente no histórico.
- **FR-002**: A rotina de notificação MUST suportar modo `--seed` (via CLI e parâmetro programático) que popula o histórico com todos os editais atuais sem disparar nenhuma mensagem.
- **FR-003**: Quando o número de novos editais elegíveis exceder o limite por execução (padrão `10`, configurável por `TELEGRAM_MAX_INDIVIDUAL`), a rotina MUST enviar 1 única mensagem de resumo agrupada por `orgão_fomento` (com escape HTML e link para o portal) em vez de mensagens individuais.
- **FR-004**: A documentação em `README.md` (seção Telegram / Scripts disponíveis) MUST documentar o modo `--seed` e o comportamento de resumo acima do limite.
- **FR-005**: Testes unitários MUST cobrir carga grande (resumo), edital encerrado (ignorado e registrado), carga pequena (mensagens individuais) e modo `--seed` (0 envios).
- **FR-006**: Artefatos locais do SpecKit (`.specify/`, `.agents/skills/speckit-*` e `specs/`) MUST NOT ser incluídos nos commits.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Uma execução com dezenas ou centenas de novos editais envia no máximo 1 mensagem (resumo) e registra 100% dos arquivos no histórico.
- **SC-002**: 0 editais com status `encerrado` geram mensagem de "Novo Edital".
- **SC-003**: O modo `--seed` registra 100% dos editais atuais com 0 chamadas à API de envio e está documentado no `README.md`.
- **SC-004**: 100% da suíte `npm run test:scripts` passa sem regressões.

## Assumptions

- O limite padrão de 10 mensagens individuais por execução equilibra visibilidade em dias normais e proteção contra enxurrada em cargas grandes.
- A ordenação dos órgãos no resumo será decrescente por quantidade de editais (e alfabética como desempate).
