# Feature Specification: Sincronização espelhada de editais removendo apagados (Issue #3)

**Feature Branch**: `fix/3-sync-remove-apagados`

**Created**: 2026-11-25

**Status**: Draft

**Input**: User description: "Issue #3: Substituir o cp do passo de sync em .github/workflows/daily-sync-deploy.yml por um script testável scripts/sync-data.js que espelha data/output/*.json do coletor em data/ removendo arquivos apagados ou renomeados, com trava de segurança que aborta sem alterar data/ se o clone falhar ou vier vazio. Garantir que o git add no workflow registre deleções e testar compatibilidade com entradas órfãs em registry/downloads_registry.json."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Espelhar conjunto de editais removendo apagados e renomeados (Priority: P1)

Como mantenedor do portal, quero que a sincronização diária mantenha o catálogo local de editais exatamente igual ao publicado pelo coletor, removendo editais que foram apagados ou renomeados na origem, para eliminar editais "fantasmas" ou duplicados no site.

**Why this priority**: Hoje o processo apenas copia e sobrescreve arquivos, acumulando dezenas de editais removidos ou renomeados indefinidamente na listagem pública.

**Independent Test**: Executar a rotina de sincronização contra uma pasta de origem contendo arquivos novos, modificados, ausentes (removidos) e renomeados, verificando que o destino termina com o mesmo conjunto exato de arquivos da origem.

**Acceptance Scenarios**:

1. **Given** o destino contém `{a.json (antigo), c.json}` e a origem contém `{a.json (atualizado), b.json}`, **When** a sincronização executa, **Then** o destino passa a conter exatamente `{a.json (atualizado), b.json}` e `c.json` é removido.
2. **Given** um edital foi renomeado na origem de `edital_antigo.json` para `edital_novo.json`, **When** a sincronização executa, **Then** `edital_antigo.json` é removido e `edital_novo.json` é copiado.
3. **Given** arquivos foram removidos durante a sincronização diária automatizada, **When** a etapa de commit do fluxo diário executa, **Then** as deleções também são registradas no commit.

---

### User Story 2 - Proteção contra falha na origem ou catálogo vazio (Priority: P1)

Como mantenedor do portal, quero que a sincronização aborte com erro sem alterar os editais atualmente publicados caso a obtenção da origem falhe ou retorne zero arquivos válidos, para impedir que uma indisponibilidade temporária esvazie o portal inteiro.

**Why this priority**: Uma rotina que apaga arquivos ausentes sem trava de segurança pode remover todos os editais do portal diante de uma falha de rede ou diretório vazio.

**Independent Test**: Executar a sincronização apontando para uma origem vazia (0 arquivos) ou inexistente e confirmar que a operação falha explicitamente mantendo 100% dos arquivos de destino intactos.

**Acceptance Scenarios**:

1. **Given** o destino possui editais publicados e a origem contém 0 arquivos JSON, **When** a sincronização executa, **Then** a operação falha com erro claro e nenhum arquivo do destino é removido ou alterado.
2. **Given** a origem não existe ou a obtenção do repositório coletor falha, **When** a sincronização executa, **Then** o processo encerra com falha e o catálogo de destino permanece intacto.

---

### User Story 3 - Compatibilidade com histórico de notificações órfãs (Priority: P2)

Como mantenedor do portal, quero garantia automatizada de que registros antigos no histórico de notificações referentes a editais que foram removidos da pasta de dados não provoquem falhas nas rotinas de notificação e lembretes.

**Why this priority**: Remover editais da pasta de dados não pode quebrar o envio de alertas ou lembretes dos editais ainda ativos.

**Independent Test**: Remover um arquivo de edital via sincronização mantendo sua entrada no registro de histórico e executar as rotinas de notificação e lembretes verificando execução sem erros.

**Acceptance Scenarios**:

1. **Given** o registro de histórico contém entradas de editais removidos da pasta de dados, **When** as rotinas de notificação e lembretes são executadas, **Then** ambas concluem normalmente sem erros.

---

### Edge Cases

- **Arquivos não-JSON no destino**: Arquivos auxiliares que não terminam em `.json` (como `.gitkeep`) não devem ser removidos pela sincronização.
- **Limpeza de diretório temporário**: Qualquer pasta temporária usada para clonar o coletor deve ser removida ao final da execução, tanto em sucesso quanto em falha.
- **Limiar mínimo configurável**: A trava de segurança deve exigir pelo menos 1 arquivo por padrão, permitindo sobrescrever o mínimo exigido via configuração/parâmetro.
- **Reordenação do workflow**: A reordenação geral dos passos do workflow diário permanece fora de escopo (será tratada na Issue #8).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: A sincronização MUST espelhar os arquivos `*.json` da origem para o destino: adicionar novos, sobrescrever modificados e remover do destino os `*.json` que não existem mais na origem.
- **FR-002**: A sincronização MUST abortar com erro, sem modificar o destino, caso a origem não exista, a coleta falhe ou o total de arquivos `*.json` seja inferior ao mínimo exigido (padrão `1`).
- **FR-003**: A sincronização MUST preservar arquivos que não sejam `*.json` no diretório de destino e limpar qualquer diretório temporário criado durante a obtenção da origem.
- **FR-004**: O fluxo diário automatizado MUST invocar a rotina de sincronização testável e registrar também as deleções ao preparar o commit de dados.
- **FR-005**: Testes automatizados MUST cobrir arquivo novo, atualizado, removido, renomeado, origem vazia, origem inexistente, preservação de não-JSON e compatibilidade de entradas órfãs no histórico de notificações.
- **FR-006**: Artefatos locais do SpecKit (`.specify/`, `.agents/skills/speckit-*` e `specs/`) MUST NOT ser incluídos nos commits.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Após a sincronização, o conjunto de arquivos `*.json` no destino é 100% idêntico ao conjunto publicado pela origem.
- **SC-002**: Em cenários de origem vazia ou falha na obtenção, 100% dos arquivos já existentes no destino permanecem intactos e o processo retorna falha.
- **SC-003**: 100% dos testes automatizados de scripts (existentes e novos) e o build estático do portal passam sem erros.
- **SC-004**: Entradas órfãs no histórico de notificações produzem 0 falhas nas rotinas de notificação e lembretes.

## Assumptions

- A política de quanto tempo editais encerrados permanecem publicados é definida no repositório coletor (`RafaelDeps/retrieve_edital#11`); o portal espelha fielmente o resultado da origem.
- O repositório coletor padrão é `https://github.com/RafaelDeps/retrieve_edital.git`, podendo ser sobrescrito por variável de ambiente.
