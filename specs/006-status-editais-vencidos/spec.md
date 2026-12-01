# Feature Specification: Status efetivo de editais vencidos e selo "fechando" (Issue #7)

**Feature Branch**: `fix/7-status-editais-vencidos`

**Created**: 2026-11-25

**Status**: Draft

**Input**: User description: "Issue #7: Calcular status efetivo no build (src/utils/status.js e src/content/config.ts) marcando data_encerramento < hoje como encerrado e prazos nos próximos 7 dias como fechando. Status vazio ou desconhecido não deve virar aberto automaticamente (decidir pelo prazo ou marcar indefinido). Atualizar src/pages/index.astro e o script cliente em src/layouts/BaseLayout.astro para marcar vencidos como encerrado, com testes unitários e E2E em tests/e2e/listar_editais.spec.ts."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Editais vencidos fora da lista de abertos e sem selo "fechando" (Priority: P1)

Como visitante do portal, quero que editais cujo prazo de encerramento já passou sejam classificados automaticamente como `encerrado` (mesmo que o dado bruto ainda indique `aberto`), saindo da lista principal de oportunidades abertas e nunca recebendo o selo enganoso "fechando".

**Why this priority**: Hoje 45 de 58 editais aparecem na página inicial com prazo vencido e recebem o selo "fechando" quando já estão encerrados, induzindo o usuário ao erro.

**Independent Test**: Submeter um edital com `status: "aberto"` e `data_encerramento` no passado ao cálculo de status efetivo (teste unitário) e verificar na página inicial gerada (teste E2E) que nenhum card exibido na home possui prazo vencido ou status `encerrado`.

**Acceptance Scenarios**:

1. **Given** um edital com `status: "aberto"` e `data_encerramento` anterior à data atual, **When** o portal é compilado, **Then** seu status efetivo torna-se `encerrado` e ele não aparece na página inicial nem no filtro "Abertos".
2. **Given** um edital publicado ainda dentro do prazo que vence entre um build e outro, **When** o visitante abre a página no navegador após o vencimento, **Then** o selo do card/página é atualizado para `encerrado` (e não `fechando`).

---

### User Story 2 - Selo "fechando" reservado a prazos nos próximos 7 dias (Priority: P1)

Como visitante do portal, quero que o selo `fechando` apareça apenas para editais abertos com data de encerramento dentro dos próximos 7 dias (0 a 7 dias), mantendo-os visíveis na home com destaque de urgência.

**Why this priority**: Restaura o significado intuitivo de "fechando" ("fecha em breve"), ajudando pesquisadores a priorizar prazos iminentes.

**Independent Test**: Testar datas de encerramento hoje (0 dias), daqui a 7 dias (`fechando`) e daqui a 8 dias (`aberto`) no cálculo de status efetivo, confirmando que ambos (`aberto` e `fechando`) permanecem listados na home.

**Acceptance Scenarios**:

1. **Given** um edital aberto com `data_encerramento` entre hoje e 7 dias à frente, **When** seu status efetivo é calculado, **Then** resulta em `fechando` e continua exibido na página inicial.
2. **Given** um edital aberto com `data_encerramento` superior a 7 dias à frente, **When** seu status efetivo é calculado, **Then** permanece `aberto`.

---

### User Story 3 - Status vazio ou desconhecido não vira "aberto" automaticamente (Priority: P2)

Como mantenedor do portal, quero que editais com campo `status` vazio ou desconhecido tenham seu status decidido pela data de encerramento quando válida, ou recebam `indefinido` quando não houver prazo informado, nunca assumindo `aberto` por padrão.

**Why this priority**: Evita que dados incompletos ou corrompidos apareçam indevidamente como editais abertos.

**Independent Test**: Testar normalização e status efetivo para `status: ""` com prazo vazio (`indefinido`), prazo passado (`encerrado`) e prazo futuro (`aberto` ou `fechando`).

**Acceptance Scenarios**:

1. **Given** um edital com `status: ""` (ou desconhecido) e `data_encerramento: ""`, **When** o status efetivo é calculado, **Then** resulta em `indefinido` e não aparece na página inicial.
2. **Given** um edital com `status: ""` e `data_encerramento` anterior a hoje, **When** o status efetivo é calculado, **Then** resulta em `encerrado`.

---

### Edge Cases

- **Status explícitos terminais ou especiais**: `encerrado`, `suspenso` e `resultado` devem ser preservados independentemente da `data_encerramento`.
- **Datas ISO sem deslocamento de fuso horário**: Datas no formato `AAAA-MM-DD` devem ser interpretadas no calendário local (meia-noite local) para não antecipar o vencimento em 1 dia em fusos negativos (ex.: UTC-3).
- **Filtro de status e páginas internas**: A opção "Fechando" no filtro de status passa a filtrar exclusivamente editais com encerramento em até 7 dias, e "Encerrados" inclui os vencidos.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: A normalização de status MUST retornar `indefinido` para valores vazios, nulos ou desconhecidos (nunca `aberto` automático) e suportar `aberto`, `fechando`, `encerrado`, `suspenso`, `resultado` e `indefinido`.
- **FR-002**: O cálculo de status efetivo MUST classificar `data_encerramento < hoje` como `encerrado`, `0 <= dias restantes <= 7` como `fechando`, `> 7 dias` como `aberto` (exceto quando o status já for `encerrado`, `suspenso` ou `resultado`), e manter `indefinido` se não houver prazo válido.
- **FR-003**: O cálculo de status efetivo MUST ser aplicado em tempo de build na coleção de editais e reutilizado sem duplicação de lógica.
- **FR-004**: A página inicial MUST listar apenas editais com status efetivo `aberto` ou `fechando` (excluindo `encerrado` e `indefinido`).
- **FR-005**: A atualização no navegador entre builds MUST marcar editais vencidos como `encerrado` e prazos em até 7 dias como `fechando`, com estilos visuais coerentes.
- **FR-006**: Testes unitários e teste E2E MUST cobrir edital vencido marcado como aberto no JSON, janela de 7 dias para `fechando` e status vazio sem virar `aberto`.
- **FR-007**: Artefatos locais do SpecKit (`.specify/`, `.agents/skills/speckit-*` e `specs/`) MUST NOT ser incluídos nos commits.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 0 editais com `data_encerramento` vencida aparecem na página inicial ou sob o filtro "Abertos".
- **SC-002**: 100% dos selos `fechando` correspondem exclusivamente a editais com encerramento nos próximos 7 dias.
- **SC-003**: 0 editais com status vazio e sem prazo são promovidos automaticamente a `aberto`.
- **SC-004**: 100% dos testes unitários (`npm run test:scripts`) e o build estático (`npm run build`) passam sem erros.

## Assumptions

- O limiar padrão de 7 dias para o selo `fechando` atende ao cronograma típico dos editais publicados.
- O vocabulário adotado (`aberto`, `fechando`, `encerrado`, `suspenso`, `resultado`, `indefinido`) é retrocompatível com o coletor (`RafaelDeps/retrieve_edital#9`).
