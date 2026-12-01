# Feature Specification: Exibição de Chamadas e Próxima Etapa dos Editais

**Feature Branch**: `feat/11-chamadas-proxima-etapa`

**Created**: 2026-11-25

**Status**: Draft

**Input**: User description: "Issue #11: Aceitar os campos opcionais chamadas e proxima_etapa em src/content/config.ts e scripts/validate-data.js mantendo compatibilidade com JSONs antigos. Na página src/pages/editais/[slug].astro, exibir as chamadas destacando a que está aberta (ex.: \"2ª chamada aberta até 15/12\") e manter o cronograma legível com eventos de início e encerramento separados. No card (src/components/EditalCard.astro), exibir a próxima etapa quando existir. Cobrir com testes para 1 chamada, várias chamadas e JSON antigo."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Contrato Retrocompatível para `chamadas` e `proxima_etapa` (Priority: P1)

Como mantenedor do portal que recebe dados atualizados do coletor, quero que o esquema de conteúdo do portal e o validador de dados aceitem os novos campos opcionais `chamadas` (lista de rodadas/chamadas com nome, data de abertura e data de encerramento) e `proxima_etapa` (próximo marco com evento e data, ou nulo), preservando 100% de compatibilidade com todos os arquivos de editais antigos que ainda não possuem esses campos.

**Why this priority**: É a base que permite consumir os novos dados do coletor sem quebrar o build ou a validação dos 58 editais existentes.

**Independent Test**: Pode ser testada executando o validador e testes unitários com arquivos contendo: (a) 1 chamada, (b) várias chamadas, (c) `proxima_etapa` preenchida ou `null`, (d) JSON antigo sem os novos campos e (e) estruturas malformadas que devem ser rejeitadas indicando arquivo e campo.

**Acceptance Scenarios**:

1. **Given** um arquivo de edital antigo sem os campos `chamadas` e `proxima_etapa`, **When** passa pela validação e pelo carregamento de conteúdo do portal, **Then** é aceito sem erros e tratado com defaults seguros (lista vazia de chamadas e ausência de próxima etapa).
2. **Given** um arquivo de edital contendo `chamadas` válidas (1 ou mais itens com `nome`, `abertura` e `encerramento`) e `proxima_etapa` válida (`{ evento, data }` ou `null`), **When** passa pela validação e pelo carregamento de conteúdo, **Then** é aceito preservando todas as informações.
3. **Given** um arquivo de edital com `chamadas` malformado (não lista ou item faltando texto em `nome`, `abertura` ou `encerramento`) ou `proxima_etapa` malformado (não objeto/nulo ou faltando texto em `evento` ou `data`), **When** passa pela validação, **Then** é rejeitado reportando arquivo e campo exato.

---

### User Story 2 - Exibição de Chamadas e Cronograma Legível na Página do Edital (Priority: P2)

Como pesquisador ou candidato consultando a página de detalhes de um edital com múltiplas rodadas ou chamadas, quero visualizar claramente todas as chamadas disponíveis com destaque imediato para a chamada atualmente aberta (por exemplo, `"2ª chamada aberta até 15/12"`), além de um cronograma legível onde eventos de início e encerramento apareçam claramente separados.

**Why this priority**: Editais com múltiplas chamadas (como rodadas sucessivas da FINEP ou chamadas contínuas) geram confusão quando apenas uma data final genérica é exibida. Destacar qual chamada está aberta e até quando permite decisão rápida.

**Independent Test**: Pode ser testada renderizando a página de detalhes para cenários de 1 chamada, várias chamadas (com uma encerrada, uma aberta e uma futura) e JSON antigo sem chamadas, verificando o destaque da chamada aberta, a listagem ordenada das chamadas e a legibilidade do cronograma.

**Acceptance Scenarios**:

1. **Given** um edital com várias chamadas (por exemplo, 1ª chamada encerrada, 2ª chamada aberta até `15/12` e 3ª chamada futura), **When** o visitante abre a página do edital, **Then** vê um destaque claro indicando a chamada ativa (ex.: `"2ª chamada aberta até 15/12"`) e a lista de chamadas com seus respectivos períodos e estado (encerrada, aberta ou prevista).
2. **Given** um edital com apenas 1 chamada aberta, **When** o visitante abre a página do edital, **Then** a chamada ativa é destacada com seu prazo de encerramento de forma clara e sem redundância confusa.
3. **Given** um edital antigo sem o campo `chamadas`, **When** o visitante abre a página do edital, **Then** a página renderiza normalmente sem exibir bloco vazio de chamadas e mantém o cronograma intacto.
4. **Given** um edital com cronograma contendo eventos de início e encerramento separados (ou múltiplos marcos), **When** o visitante visualiza o cronograma na página do edital, **Then** cada evento é exibido em item próprio, com data formatada de forma legível (sem deslocamento de fuso horário) e descrição clara.

---

### User Story 3 - Exibição da Próxima Etapa no Card de Edital (Priority: P3)

Como visitante navegando pela listagem de editais, quero ver no card do edital qual é a próxima etapa relevante (evento e data) sempre que essa informação existir, sem poluir o card quando não houver próxima etapa definida.

**Why this priority**: Facilita escanear rapidamente a listagem principal para identificar prazos intermediários (como submissão de pré-proposta, divulgação de resultado preliminar ou encerramento da chamada atual) sem precisar abrir cada edital individualmente.

**Independent Test**: Pode ser testada inspecionando os cards renderizados para editais com `proxima_etapa` preenchida (exibindo evento e data formatada) e para editais com `proxima_etapa: null` ou ausente (mantendo o card limpo sem linha vazia).

**Acceptance Scenarios**:

1. **Given** um edital com `proxima_etapa` preenchida (por exemplo `{ evento: "Encerramento da 2ª chamada", data: "2026-12-15" }`), **When** o card do edital é exibido na listagem, **Then** o card mostra a seção "Próxima etapa" com o nome do evento e a data formatada.
2. **Given** um edital antigo sem `proxima_etapa` ou com `proxima_etapa: null`, **When** o card do edital é exibido na listagem, **Then** o bloco de próxima etapa não é renderizado, preservando o layout original do card.

---

### Edge Cases

- **Todas as chamadas encerradas**: Quando o edital possui `chamadas`, mas todas já passaram da data de encerramento, nenhuma deve ser marcada como "aberta"; a lista exibe todas como encerradas sem banner falso de chamada aberta.
- **Apenas chamadas futuras (previstas)**: Quando a data atual é anterior à abertura da primeira chamada, nenhuma chamada está aberta ainda; a lista identifica as chamadas como previstas/em breve.
- **Chamada sem data de abertura preenchida (`abertura: ""`)**: Se `abertura` estiver vazia mas `encerramento` for hoje ou futura, a chamada pode ser considerada aberta até `encerramento`.
- **Datas ISO sem fuso horário (`YYYY-MM-DD`)**: Devem ser interpretadas em data local (não UTC midnight) para evitar que `"2026-12-15"` apareça como `"14/12"` em fuso horário brasileiro.
- **Cronograma vazio**: Em editais cujo `cronograma` seja vazio, a seção de cronograma deve continuar renderizando de forma graciosa sem erros.
- **Compatibilidade total com os 58 JSONs atuais**: Todos os editais já presentes em `data/` (formato antigo) devem continuar passando 100% na validação e no build.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: O esquema de conteúdo do portal e o validador de dados MUST aceitar o campo opcional `chamadas` como lista de objetos contendo `nome` (texto), `abertura` (texto, podendo ser vazio) e `encerramento` (texto, podendo ser vazio).
- **FR-002**: O esquema de conteúdo do portal e o validador de dados MUST aceitar o campo opcional `proxima_etapa` como objeto contendo `evento` (texto) e `data` (texto), ou `null`, ou ausente (`undefined`).
- **FR-003**: O validador de dados MUST rejeitar `chamadas` ou `proxima_etapa` malformados reportando exatamente o arquivo e o caminho do campo (ex.: `chamadas[0].nome`, `proxima_etapa.data`), mantendo 100% de aprovação para JSONs antigos sem esses campos.
- **FR-004**: O sistema MUST disponibilizar lógica pura e testável para classificar cada chamada em `aberta`, `prevista` ou `encerrada` com base na data de referência, identificar a chamada ativa e gerar o rótulo de destaque no formato legível (ex.: `"2ª chamada aberta até 15/12"`).
- **FR-005**: Na página de detalhes do edital, quando houver `chamadas` preenchidas, o portal MUST exibir a seção de chamadas listando cada chamada com seu período e estado, destacando visualmente e em texto a chamada aberta quando houver uma ativa.
- **FR-006**: Na página de detalhes do edital, o cronograma MUST permanecer legível exibindo cada evento (início, encerramento e marcos intermediários) de forma separada com datas formatadas corretamente em português (sem deslocamento de fuso horário).
- **FR-007**: No card de edital, quando `proxima_etapa` existir (com evento e data válidos), o portal MUST exibir a próxima etapa de forma clara e acessível; quando for `null` ou ausente, não MUST renderizar espaço ou rótulo vazio.
- **FR-008**: A funcionalidade MUST ser coberta por testes automatizados contemplando explicitamente os três cenários exigidos: (1) edital com 1 chamada, (2) edital com várias chamadas (encerrada, aberta e prevista) e (3) JSON antigo sem os novos campos, além da validação de schema e renderização/contrato de próxima etapa.
- **FR-009**: Todas as adições de interface MUST manter conformidade com acessibilidade WCAG AA (hierarquia de títulos, contraste claro/escuro e `data-testid` estáveis).

### Key Entities

- **Chamada de Edital**: Subperíodo/rodada de submissão dentro de um edital, com `nome`, `abertura`, `encerramento` e estado derivado (`encerrada`, `aberta` ou `prevista`).
- **Próxima Etapa**: Marco futuro mais próximo relevante do edital (`evento` e `data`), opcional ou `null`.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% dos arquivos JSON antigos atualmente em `data/` (58 arquivos) continuam passando sem erros na validação e no build estático.
- **SC-002**: 100% dos cenários testados — 1 chamada, várias chamadas (identificando corretamente a chamada aberta e seu destaque `"<nome> aberta até DD/MM"`), e JSON antigo sem novos campos — passam nos testes automatizados.
- **SC-003**: 100% dos cards de editais com `proxima_etapa` exibem evento e data formatada, enquanto 100% dos cards sem `proxima_etapa` mantêm o layout original sem blocos vazios.
- **SC-004**: 0 deslocamentos de data por fuso horário ocorrem na exibição de datas ISO (`YYYY-MM-DD`) em chamadas, próxima etapa e cronograma.

## Assumptions

- O contrato enviado pelo coletor `RafaelDeps/retrieve_edital` usa os nomes exatos `chamadas: [{ nome, abertura, encerramento }]` e `proxima_etapa: { evento, data } | null`.
- As datas nos novos campos seguem preferencialmente o padrão ISO (`YYYY-MM-DD`), com fallback gracioso para exibição do texto original caso venha em formato textual diferente.
- Caso mais de uma chamada esteja simultaneamente aberta na data de referência, o destaque prioriza a chamada aberta com data de encerramento mais próxima.
- O cronograma continua vindo em `cronograma: [{ evento, data }]` com eventos de início e encerramento separados conforme produzido pelo coletor.
