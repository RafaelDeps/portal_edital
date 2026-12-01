# Feature Specification: Suporte a Editais Arquivados (`data/arquivo/`) na Sincronização e no Portal

**Feature Branch**: `feat/14-editais-arquivados-data-arquivo`

**Created**: 2026-11-26

**Status**: Draft

**Input**: User description: "Issue #14: Atualizar a sincronização em scripts/sync-data.js para lidar com data/output/ e data/arquivo/ do coletor retrieve_edital sem apagar páginas de editais que foram apenas arquivados (encerrados há mais de 30 dias), garantindo preservação de links externos, compatibilidade com validação (scripts/validate-data.js), build Astro, scripts do Telegram e definindo se o portal exibirá página de histórico de editais encerrados e se o dados-editais.zip incluirá os arquivados."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Sincronização Unificada de `data/output/` e `data/arquivo/` Preservando Links (Priority: P1)

Como mantenedor do portal, quero que a sincronização diária leia tanto os editais ativos/recentes (`data/output/`) quanto os editais arquivados (`data/arquivo/`) do coletor, sem apagar páginas de editais que apenas migraram para o arquivo histórico e mantendo a mesma URL pública do edital caso ele seja arquivado ou reaberto no futuro.

**Why this priority**: O coletor (`RafaelDeps/retrieve_edital#11`) já move cerca de 160 editais encerrados há mais de 30 dias para `data/arquivo/`. Sem esse ajuste, a sincronização diária apagaria essas páginas do portal, quebrando links externos compartilhados e lembretes já enviados.

**Independent Test**: Pode ser testada executando a sincronização sobre diretórios temporários simulando: (a) edital movido de `data/output/` para `data/arquivo/` (deve permanecer no portal com o mesmo endereço), (b) edital reaberto voltando de `data/arquivo/` para `data/output/` (atualizado sem duplicação), (c) edital realmente removido de ambas as pastas na origem (apagado do portal), e (d) ausência da pasta `data/arquivo/` na origem (continua funcionando sem erro).

**Acceptance Scenarios**:

1. **Given** um edital previamente presente em `data/output/` que foi movido pelo coletor para `data/arquivo/`, **When** a sincronização diária é executada, **Then** o edital continua presente no portal com a mesma URL pública (`/editais/<slug>/`) e não é apagado.
2. **Given** um edital que estava em `data/arquivo/` e reabriu voltando para `data/output/`, **When** a sincronização diária é executada, **Then** o conteúdo do edital é atualizado sem gerar arquivo ou página duplicada.
3. **Given** um edital removido tanto de `data/output/` quanto de `data/arquivo/` no coletor, **When** a sincronização diária é executada, **Then** ele é removido do portal normalmente (preservando a trava de segurança contra diretório de origem vazio).
4. **Given** editais arquivados sincronizados no portal, **When** a validação de esquema e os scripts de notificação/lembretes do Telegram são executados, **Then** todos os arquivos são validados corretamente e nenhum edital encerrado/arquivado gera envio de notificação no Telegram.

---

### User Story 2 - Exibição do Histórico de Editais Encerrados no Portal (Priority: P2)

Como visitante, pesquisador ou gestor consultando oportunidades anteriores, quero poder acessar editais encerrados e arquivados conforme a experiência definida para o portal, sem poluir a listagem principal de editais abertos.

**Why this priority**: Com a entrada de ~160 editais históricos, a página inicial deve continuar focada em oportunidades abertas/fechando, enquanto o acesso ao histórico precisa seguir uma decisão clara de produto.

**Independent Test**: Pode ser testada verificando que a página inicial exibe apenas editais abertos/fechando, que páginas individuais de editais arquivados continuam acessíveis com status `encerrado`, e que o acesso ao histórico atende exatamente à decisão escolhida.

**Acceptance Scenarios**:

1. **Given** editais arquivados presentes no portal, **When** um visitante acessa a página inicial, **Then** apenas editais abertos ou fechando são listados na vitrine principal.
2. **Given** editais encerrados e arquivados presentes no portal, **When** um visitante acessa a página dedicada **"Editais encerrados"** (`/encerrados/`, acessível pelo menu de navegação), **Then** visualiza o histórico de editais encerrados ordenado por data de encerramento mais recente, com busca rápida por texto/órgão e acesso direto à página de detalhes de cada edital.

---

### User Story 3 - Política de Inclusão do Histórico no Pacote `dados-editais.zip` (Priority: P3)

Como pesquisador ou analista que baixa os dados abertos do portal na página `/dados/`, quero saber claramente o que está contido no arquivo `dados-editais.zip` baixado no portal, com comportamento consistente e previsível.

**Why this priority**: A página `/dados/` oferece o download consolidado em ZIP; incluir ou excluir ~160 editais históricos muda o tamanho e a finalidade do dataset aberto.

**Independent Test**: Pode ser testada executando o gerador de ZIP sobre um diretório com editais ativos e arquivados e verificando que o conteúdo gerado corresponde exatamente à política escolhida.

**Acceptance Scenarios**:

1. **Given** um portal sincronizado com editais ativos/recentes e editais arquivados, **When** o pacote `dados-editais.zip` é gerado no build, **Then** o ZIP inclui o histórico completo (ativos/recentes + arquivados) sem duplicatas, e a página `/dados/` informa claramente que o pacote contém todos os editais (incluindo encerrados/arquivados).

---

### Edge Cases

- **Coletor ainda sem pasta `data/arquivo/`**: Se `data/arquivo/` não existir (ou estiver vazia) no repositório do coletor, a sincronização deve funcionar normalmente usando `data/output/` sem falhar.
- **Conflito inesperado (mesmo arquivo em `data/output/` e `data/arquivo/`)**: Embora o contrato do coletor garanta "um link, uma pasta", caso um mesmo nome de arquivo apareça em ambas as pastas temporariamente, `data/output/` (versão mais recente/ativa) deve prevalecer sobre `data/arquivo/`.
- **Trava de segurança contra origem vazia**: A proteção contra apagar todos os dados do portal deve considerar o total de arquivos válidos encontrados na origem (`data/output/` + `data/arquivo/`), abortando se o total ficar abaixo do mínimo configurado.
- **Notificações do Telegram**: Os ~160 editais arquivados que entrarem pela primeira vez (todos com status `encerrado` ou prazo vencido) jamais podem disparar enxurrada de notificações ou lembretes no Telegram.
- **Preservação de URLs (slugs)**: Mover um edital entre `data/output/` e `data/arquivo/` não pode alterar seu slug na URL `/editais/<slug>/`.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: O processo de sincronização MUST ler tanto `data/output/` quanto `data/arquivo/` (quando existente) do repositório coletor, preservando todos os editais que apenas foram movidos para `data/arquivo/`.
- **FR-002**: O processo de sincronização MUST remover do portal apenas arquivos ausentes de ambas as pastas na origem, mantendo a trava de segurança contra origem vazia ou ausente.
- **FR-003**: Em caso de sobreposição temporária de mesmo nome de arquivo entre `data/output/` e `data/arquivo/`, `data/output/` MUST ter precedência.
- **FR-004**: O slug e a URL pública (`/editais/<slug>/`) de um edital MUST permanecer inalterados quando ele migra de `data/output/` para `data/arquivo/` ou reabre voltando para `data/output/`.
- **FR-005**: Todos os arquivos sincronizados (ativos e arquivados) MUST ser validados pelo validador de esquema do portal e compatíveis com o carregamento de conteúdo estático.
- **FR-006**: Os scripts de notificação e lembretes do Telegram MUST continuar ignorando editais encerrados/arquivados (sem enviar mensagens em massa na primeira sincronização de ~160 arquivos históricos).
- **FR-007**: O portal MUST disponibilizar uma página dedicada **"Editais encerrados"** (`/encerrados/`), acessível a partir do menu de navegação principal, listando os editais com status efetivo `encerrado` ordenados pela data de encerramento mais recente e com filtro/busca acessível (WCAG AA), mantendo a página inicial (`/`) restrita a editais abertos e fechando.
- **FR-008**: A geração do arquivo `dados-editais.zip` MUST incluir todos os editais sincronizados (ativos/recentes e arquivados) sem duplicação, e a página `/dados/` MUST indicar claramente que o download inclui o histórico completo de editais encerrados.
- **FR-009**: Toda a lógica de sincronização multi-pasta, precedência, preservação de arquivados, reabertura e geração de ZIP MUST ser coberta por testes automatizados.

### Key Entities

- **Edital Ativo/Recente**: Edital presente em `data/output/` do coletor (aberto, encerrado há até 30 dias ou encerrado sem data).
- **Edital Arquivado**: Edital presente em `data/arquivo/` do coletor (encerrado há mais de 30 dias, mesmo formato JSON e mesmo nome de arquivo).
- **Pacote de Dados Abertos (`dados-editais.zip`)**: Arquivo compactado gerado no build e disponibilizado na página `/dados/`.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% dos editais movidos de `data/output/` para `data/arquivo/` permanecem acessíveis no portal na mesma URL `/editais/<slug>/` após a sincronização diária.
- **SC-002**: 0 notificações no Telegram são enviadas para editais arquivados/encerrados durante a sincronização.
- **SC-003**: 100% dos arquivos válidos de `data/output/` e `data/arquivo/` passam na validação de esquema e no build estático sem duplicação de páginas.
- **SC-004**: 100% dos cenários de teste (arquivamento, reabertura, remoção definitiva, conflito entre pastas, ausência de `data/arquivo/` e política do ZIP) passam na suíte automatizada.

## Assumptions

- O contrato do coletor (`RafaelDeps/retrieve_edital#11`) mantém o mesmo formato JSON e o mesmo nome de arquivo quando move um edital entre `data/output/` e `data/arquivo/`.
- A página inicial (`/`) continua exibindo apenas editais com status efetivo `aberto` ou `fechando` (regra estabelecida na Issue #7).
- O status efetivo dos editais arquivados com `data_encerramento < hoje` já é automaticamente resolvido como `encerrado` pelo cálculo de status efetivo (Issue #7).
