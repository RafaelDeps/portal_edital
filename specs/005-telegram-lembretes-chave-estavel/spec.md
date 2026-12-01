# Feature Specification: Telegram — chave estável no registro e lembretes recuperáveis (Issue #6)

**Feature Branch**: `fix/6-telegram-lembretes-chave-estavel`

**Created**: 2026-11-25

**Status**: Draft

**Input**: User description: "Issue #6: Migrar a chave de registry/downloads_registry.json de nome de arquivo para identificador estável (link ou fonte_key + link) para evitar re-anúncio em renomeações. Adicionar janela de recuperação de lembretes perdidos em schedule-reminders.js guardando a última execução, impedir que schedule-reminders.js marque editais cujo anúncio falhou como já anunciados, e validar item.data por evento sem derrubar o arquivo inteiro."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Identificador estável no registro com migração (Priority: P1)

Como mantenedor do portal, quero que o registro histórico de editais use como chave o `link` (ou `fonte_key::link` quando disponível) em vez do nome do arquivo JSON, migrando automaticamente as chaves legadas existentes, para que renomeações no coletor não disparem anúncios duplicados no Telegram.

**Why this priority**: O coletor frequentemente renomeia ou regera arquivos de um mesmo edital, causando anúncios duplicados de "Novo Edital" no grupo.

**Independent Test**: Anunciar um edital, renomear seu arquivo JSON mantendo o mesmo `link` e rodar novamente a rotina de notificação confirmando 0 reenvios; e testar a migração de um registro legado indexado por nome de arquivo.

**Acceptance Scenarios**:

1. **Given** um edital já anunciado tem seu arquivo renomeado de `a.json` para `b.json` mantendo o mesmo `link`, **When** a rotina de notificação executa, **Then** nenhum novo anúncio é enviado.
2. **Given** um registro legado com chaves de nome de arquivo (`*.json`), **When** a migração executa contra os arquivos atuais de dados, **Then** as entradas são convertidas para a chave estável preservando histórico e lembretes já enviados.

---

### User Story 2 - Recuperação de lembretes perdidos quando o job não roda no dia (Priority: P1)

Como assinante do grupo do Telegram, quero que se a rotina de lembretes ficar um ou mais dias sem rodar, na próxima execução sejam enviados os lembretes pendentes entre a última execução bem-sucedida e hoje, uma única vez cada, para não perder prazos importantes.

**Why this priority**: Falhas temporárias ou pausas no agendamento faziam lembretes de prazos desaparecerem definitivamente.

**Independent Test**: Configurar a data da última execução para 3 dias antes de hoje, incluir eventos nos dias intermediários e hoje, rodar a rotina duas vezes e confirmar que cada lembrete perdido é enviado exatamente uma vez.

**Acceptance Scenarios**:

1. **Given** a última execução bem-sucedida ocorreu há 3 dias e existem eventos nos 2 dias perdidos e hoje, **When** a rotina de lembretes executa, **Then** envia os lembretes de todos os dias da janela uma única vez cada e atualiza a data da última execução.
2. **Given** a rotina executa novamente no mesmo dia, **When** os lembretes já foram registrados, **Then** nenhum lembrete é duplicado.

---

### User Story 3 - Isolamento entre lembretes e anúncios + tolerância a datas inválidas (Priority: P1)

Como mantenedor do portal, quero que o envio de um lembrete não marque um edital como já anunciado (preservando anúncios pendentes que falharam antes), e que um evento com data inválida (`null` ou não-string) seja ignorado sozinho sem impedir o processamento dos demais eventos do mesmo edital.

**Why this priority**: Hoje um anúncio que falhou entra no registro pela porta dos fundos via `schedule-reminders.js` e nunca mais é anunciado; além disso, um único `data: null` derruba todos os eventos do arquivo.

**Independent Test**: Simular falha em `notify-telegram.js`, rodar `schedule-reminders.js` (enviando lembrete) e rodar `notify-telegram.js` novamente confirmando que o anúncio pendente é enviado; testar edital com `data: null` seguido de evento válido confirmando que o válido dispara.

**Acceptance Scenarios**:

1. **Given** o anúncio inicial de um edital falhou e um lembrete dele foi enviado depois, **When** a rotina de notificação executa novamente com sucesso, **Then** o edital ainda é anunciado e o histórico de lembretes enviados é preservado.
2. **Given** um edital possui um evento com `data: null` e outro evento válido para hoje, **When** a rotina de lembretes executa, **Then** ignora apenas o evento inválido registrando aviso no log e envia o lembrete do evento válido.

---

### Edge Cases

- **Edital sem `link`**: Caso um JSON de teste ou legado não possua `link`, usar o nome do arquivo como fallback de chave sem falhar.
- **Falha no envio de lembrete**: Se algum lembrete falhar durante a execução, não avançar a data da última execução bem-sucedida (`_meta.last_reminders_run`) para permitir nova tentativa na próxima execução.
- **Compatibilidade legada**: Entradas antigas sem o campo explícito `anunciado` devem ser interpretadas como já anunciadas (`anunciado !== false`).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Centralizar a resolução de chave estável (`fonte_key::link`, ou `link`, com fallback para nome do arquivo), leitura/escrita e migração de chaves legadas em módulo compartilhado de registro.
- **FR-002**: A rotina de notificação de novos editais MUST usar chave estável, considerar pendentes apenas editais com `anunciado !== true` (respeitando entradas legadas sem o campo) e preservar `notificacoes_enviadas` existentes ao marcar `anunciado: true`.
- **FR-003**: A rotina de lembretes MUST NOT marcar editais novos como `anunciado: true` (ao criar entrada apenas para rastrear lembretes, MUST definir `anunciado: false`).
- **FR-004**: A rotina de lembretes MUST armazenar a data da última execução bem-sucedida em `_meta.last_reminders_run` e processar eventos cuja data ISO (`AAAA-MM-DD`) esteja na janela entre a última execução e hoje, evitando duplicatas via `notificacoes_enviadas`.
- **FR-005**: A rotina de lembretes MUST validar `item.data` por evento, ignorando apenas eventos inválidos com aviso no log.
- **FR-006**: Migrar `registry/downloads_registry.json` do repositório para chaves estáveis e cobrir os 4 cenários + migração em testes unitários.
- **FR-007**: Artefatos locais do SpecKit (`.specify/`, `.agents/skills/speckit-*` e `specs/`) MUST NOT ser incluídos nos commits.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Renomear o arquivo de um edital já anunciado gera 0 novos anúncios.
- **SC-002**: Após 2 dias sem execução, 100% dos lembretes perdidos na janela são enviados uma única vez cada.
- **SC-003**: 100% dos editais cujo anúncio falhou continuam pendentes mesmo após o envio de lembretes.
- **SC-004**: 1 evento com data inválida é ignorado isoladamente enquanto 100% dos eventos válidos do mesmo arquivo continuam funcionando.
- **SC-005**: 100% da suíte `npm run test:scripts` e `npm run build` passam após migração do registro real.

## Assumptions

- Datas no cronograma podem vir no formato `"AAAA-MM-DD"` ou conter texto ao redor (ex.: `"A partir de 2026-11-25"`), sendo extraídas pela primeira ocorrência ISO `AAAA-MM-DD`.
