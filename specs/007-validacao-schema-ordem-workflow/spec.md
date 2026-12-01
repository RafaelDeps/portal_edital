# Feature Specification: Validação Completa de Esquema e Ordem Segura do Fluxo Diário

**Feature Branch**: `fix/8-validacao-schema-ordem-workflow`

**Created**: 2026-11-25

**Status**: Draft

**Input**: User description: "Issue #8: Reforçar scripts/validate-data.js para validar o schema completo equivalente a src/content/config.ts (campos obrigatórios, URL em link, status válido, cronograma e tags) informando arquivo e campo em caso de erro. Reordenar .github/workflows/daily-sync-deploy.yml para sync -> validar -> testes -> build -> commit/push -> Telegram -> deploy e renomear passos enganosos como \"Sync data from FAPES\"."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Validação Completa de Dados de Editais com Diagnóstico Preciso (Priority: P1)

Como mantenedor do portal, quero que a verificação automática dos arquivos de editais valide todos os campos obrigatórios, formatos esperados e estruturas opcionais equivalentes ao contrato oficial do portal, apontando exatamente qual arquivo e qual campo falharam quando houver inconsistência.

**Why this priority**: Dados malformados ou incompletos (como link quebrado, campo obrigatório ausente ou status inválido) só eram descobertos tarde demais ou silenciosamente aceitos apenas por terem sintaxe válida. Bloquear inconsistências logo após a sincronização evita publicações quebradas e acelera a correção na origem.

**Independent Test**: Pode ser testada isoladamente executando o validador sobre conjuntos de arquivos válidos e inválidos (um erro por cenário) e verificando que arquivos válidos passam com sucesso e arquivos inválidos falham indicando nome do arquivo, nome do campo e motivo do erro.

**Acceptance Scenarios**:

1. **Given** um diretório contendo apenas registros de editais em conformidade com o contrato oficial (incluindo campos opcionais preenchidos ou omitidos e status vazio ou reconhecido), **When** a validação de dados é executada, **Then** todos os arquivos são aprovados e o processo encerra com sucesso.
2. **Given** um arquivo de edital com qualquer campo obrigatório ausente ou com tipo diferente de texto (nome, descrição, órgão de fomento, categoria, data de abertura ou data de encerramento), **When** a validação de dados é executada, **Then** o processo falha com código de erro e exibe uma mensagem contendo o nome do arquivo e o nome do campo problemático.
3. **Given** um arquivo de edital cujo campo de link está ausente, vazio ou não representa uma URL válida com protocolo web (`http` ou `https`), **When** a validação de dados é executada, **Then** o processo falha informando o arquivo e o campo `link`.
4. **Given** um arquivo de edital cujo status contém um valor não reconhecido (por exemplo `"xyz"`), **When** a validação de dados é executada, **Then** o processo falha informando o arquivo e o campo `status`.
5. **Given** um arquivo de edital com cronograma malformado (não sendo lista ou contendo item sem texto em `evento` ou `data`) ou com `tags` malformado (não sendo lista de textos), **When** a validação de dados é executada, **Then** o processo falha informando o arquivo e o campo específico (incluindo o índice ou subcampo quando aplicável).

---

### User Story 2 - Ordem Segura no Fluxo Diário de Sincronização e Publicação (Priority: P2)

Como mantenedor do portal, quero que o fluxo automatizado diário execute sincronização, validação dos dados, testes automatizados e geração completa do site **antes** de registrar alterações no repositório, enviar notificações no Telegram ou publicar o site, garantindo que dados inválidos ou builds quebrados nunca sejam propagados.

**Why this priority**: Executar notificações e gravação no repositório antes de validar os dados, rodar testes e confirmar que o site compila pode enviar alertas falsos aos usuários e poluir o histórico do repositório com dados corrompidos.

**Independent Test**: Pode ser testada inspecionando a sequência de etapas da rotina automatizada e confirmando que qualquer falha na validação, nos testes ou na geração do site interrompe a execução antes do registro de alterações, do envio de notificações e da publicação final.

**Acceptance Scenarios**:

1. **Given** uma execução do fluxo diário em que a sincronização traz dados íntegros e todos os testes e a geração do site passam, **When** o fluxo executa do início ao fim, **Then** as etapas ocorrem estritamente na ordem: sincronização de dados → validação de esquema → execução dos testes automatizados → geração do site (incluindo empacotamento e indexação de busca) → registro das alterações de dados no repositório → envio de notificações e lembretes (com atualização do registro se alterado) → publicação do site.
2. **Given** uma execução do fluxo diário em que a validação de dados, os testes ou a geração do site falham, **When** o erro ocorre, **Then** a rotina é interrompida imediatamente, sem gravar alterações no repositório, sem enviar notificações no Telegram e sem publicar uma nova versão do site.
3. **Given** uma execução do fluxo diário em que não houve alteração nos arquivos sincronizados, **When** o fluxo atinge a etapa de registro no repositório, **Then** nenhum registro vazio é criado e o restante do fluxo conclui normalmente.

---

### User Story 3 - Nomes Claros e Fiéis para Etapas da Rotina Automatizada (Priority: P3)

Como mantenedor ou contribuidor que acompanha os registros de execução do fluxo diário, quero que cada etapa da rotina possua um nome que reflita fielmente a ação executada (sem rótulos herdados ou enganosos como "Sync data from FAPES" em uma etapa de validação).

**Why this priority**: Rótulos enganosos dificultam o diagnóstico de falhas nos logs e induzem contribuidores ao erro sobre qual fonte ou operação falhou.

**Independent Test**: Pode ser testada revisando todos os nomes de etapas da rotina diária e verificando correspondência direta entre o nome exibido e o comando executado em cada passo.

**Acceptance Scenarios**:

1. **Given** o arquivo de definição do fluxo diário, **When** um mantenedor lê a lista de etapas, **Then** a etapa que executa a validação de dados tem um nome descritivo de validação (e não "Sync data from FAPES"), e todas as demais etapas descrevem exatamente sua responsabilidade atual.

---

### Edge Cases

- **Sintaxe JSON inválida**: Quando um arquivo não pode sequer ser interpretado como objeto estruturado, o validador deve informar o nome do arquivo e o erro de leitura/interpretação e falhar.
- **Raiz não-objeto**: Quando o arquivo contém um texto, número, lista ou `null` na raiz em vez de um objeto de edital, o validador deve rejeitá-lo indicando o arquivo e o erro estrutural.
- **Status vazio vs. status desconhecido**: Um campo `status` vazio (`""`) ou correspondente a um sinônimo oficialmente aceito (como `"aberta"`, `"fechado"`, `"suspensa"`, `"resultados"`, `"indefinido"`, com ou sem acentos/maiúsculas) deve ser aceito; qualquer outro valor não vazio desconhecido deve ser rejeitado.
- **Datas vazias**: Os campos `data_abertura` e `data_encerramento` podem ser strings vazias (`""`), mas devem existir como texto (não `null`, número ou ausentes).
- **Campos opcionais omitidos**: Quando `cronograma` ou `tags` estão ausentes (`undefined`), o arquivo é considerado válido. Quando presentes, devem obedecer estritamente ao formato esperado.
- **Múltiplos erros**: Quando há mais de um campo inválido em um arquivo ou mais de um arquivo inválido no diretório, o validador deve reportar claramente todos os erros encontrados (ou cada falha com arquivo e campo) antes de encerrar com código de erro, evitando ciclos repetitivos de correção um a um.
- **Notificações atualizam registro**: Como o envio de notificações no Telegram atualiza o arquivo de registro de envios, o fluxo diário deve garantir que tanto os dados sincronizados quanto o registro atualizado após as notificações sejam persistidos corretamente sem gerar ciclos desnecessários nem perder o estado de envios.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: O processo de validação de dados MUST verificar todos os arquivos de editais no diretório de dados contra o contrato completo equivalente ao esquema oficial do portal.
- **FR-002**: O processo de validação MUST exigir como texto (`string`) os campos obrigatórios `nome`, `descrição`, `orgão_fomento`, `categoria`, `data_abertura` e `data_encerramento` (permitindo string vazia em `data_abertura` e `data_encerramento`, e exigindo presença de todos).
- **FR-003**: O processo de validação MUST exigir que o campo `link` esteja presente e contenha uma URL válida com protocolo `http:` ou `https:`.
- **FR-004**: O processo de validação MUST validar o campo `status` aceitando apenas valores vazios (`""`) ou valores e sinônimos reconhecidos pelo vocabulário oficial de status do portal, rejeitando qualquer valor não reconhecido ou tipo não textual.
- **FR-005**: Quando o campo opcional `cronograma` estiver presente, o processo de validação MUST exigir que ele seja uma lista de objetos em que cada item possua `evento` e `data` como texto.
- **FR-006**: Quando o campo opcional `tags` estiver presente, o processo de validação MUST exigir que ele seja uma lista composta exclusivamente por textos.
- **FR-007**: Sempre que um ou mais erros forem detectados, o processo de validação MUST informar explicitamente o nome do arquivo, o campo específico em erro e a razão da falha, encerrando com código de saída diferente de zero.
- **FR-008**: A lógica de validação MUST ser reutilizável e coberta por testes automatizados verificando tanto arquivos válidos quanto cada categoria de falha (JSON inválido, campo obrigatório ausente/tipo incorreto, URL inválida, status desconhecido, cronograma inválido e tags inválidas).
- **FR-009**: O fluxo automatizado diário MUST executar as etapas na ordem segura: sincronização de dados → validação de esquema → testes automatizados → geração completa do site (incluindo empacotamento de dados e indexação de busca) → registro/envio das alterações ao repositório → notificações e lembretes no Telegram → publicação no ambiente de hospedagem.
- **FR-010**: Caso a sincronização, a validação de dados, os testes automatizados ou a geração do site falhem, o fluxo diário MUST ser interrompido antes de realizar commit/push, enviar notificações no Telegram ou publicar o site.
- **FR-011**: O fluxo diário MUST persistir no repositório as atualizações feitas pelo envio de notificações no arquivo de registro, garantindo que avisos já enviados não sejam repetidos na execução seguinte.
- **FR-012**: Todos os nomes de etapas do fluxo diário MUST descrever fielmente a ação executada, eliminando rótulos enganosos como "Sync data from FAPES" na etapa de validação de dados.

### Key Entities

- **Registro de Edital**: Documento individual representando um edital de fomento, composto por metadados obrigatórios (identificação, descrição, órgão, categoria, datas, link oficial, status) e estruturas opcionais (cronograma de eventos e etiquetas/tags).
- **Resultado de Validação**: Conjunto de diagnósticos estruturados associando cada inconsistência encontrada ao respectivo arquivo, campo e descrição objetiva do problema.
- **Fluxo Diário de Atualização e Publicação**: Sequência automatizada que sincroniza novos dados, verifica sua qualidade, gera o portal estático, registra alterações válidas, notifica interessados e publica a nova versão.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% dos arquivos de editais atualmente presentes no portal são aprovados sem erro pela nova validação de esquema.
- **SC-002**: 100% das violações de contrato simuladas (sintaxe inválida, campo obrigatório ausente, tipo incorreto, URL inválida, status desconhecido, cronograma malformado e tags inválidas) são bloqueadas pela validação com mensagem contendo tanto o nome do arquivo quanto o nome do campo afetado.
- **SC-003**: 0 execuções com dados inválidos, testes falhando ou geração quebrada conseguem alcançar as etapas de gravação no repositório, envio de notificações ou publicação do site.
- **SC-004**: 100% das etapas do fluxo automatizado diário possuem nomes alinhados à ação efetivamente executada, sem referências incorretas a fontes específicas como "FAPES" em etapas genéricas de validação.
- **SC-005**: A suíte completa de testes automatizados de scripts e a geração completa do portal executam com 100% de aprovação após as alterações.

## Assumptions

- Todos os arquivos de editais atualmente versionados no diretório de dados já respeitam o contrato esperado; caso alguma inconsistência pré-existente seja encontrada durante a verificação, ela será reportada para decisão antes de alterar dados de origem.
- O campo `status` vazio (`""`) continua sendo aceito na validação porque o cálculo de status efetivo do portal (Issue #7) resolve prazos ou classifica como `indefinido` quando vazio; valores não vazios fora do vocabulário oficial são rejeitados.
- A validação de `cronograma` e `tags` permanece compatível com o contrato atual do portal (opcionais quando ausentes) e extensível para os novos campos opcionais previstos em issues futuras (como `chamadas` e `proxima_etapa` na Issue #11).
- As credenciais e permissões configuradas no ambiente de automação (`GITHUB_TOKEN`, credenciais do Telegram e permissões de Pages) permanecem inalteradas.
- Alterações de concorrência e atualização de versões das GitHub Actions (`v5`) pertencem à Issue #9 e estão fora do escopo desta especificação.
