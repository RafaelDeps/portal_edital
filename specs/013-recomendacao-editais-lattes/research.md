# Research: Recomendação de Editais por Compatibilidade com Currículo Lattes

**Feature**: `specs/013-recomendacao-editais-lattes` | **Date**: 2026-11-26

## 1. Parsing do XML do Lattes 100% Client-Side (UTF-8 e ISO-8859-1)

- **Decision**: Criar módulo puro `src/utils/lattesMatcher.js` com `decodeXmlBytes(buffer)` (detectando `encoding="ISO-8859-1"` / `latin1` / `windows-1252` no cabeçalho XML via `TextDecoder`) e `parseLattesXml(xmlText)` (usando `DOMParser` no navegador e parser leve compatível em Node.js para testes unitários, sem adicionar dependências npm).
- **Rationale**:
  - Os arquivos XML oficiais exportados pelo CNPq frequentemente usam `encoding="ISO-8859-1"`. Ler via `File.arrayBuffer()` + `decodeXmlBytes` evita caracteres acentuados corrompidos (`CiÃªncia`).
  - Processar 100% no navegador garante LGPD por design (0 bytes enviados à rede, 0 persistência em storage) e custo zero de infraestrutura no GitHub Pages.
  - Descartar explicitamente tags pessoais (`DADOS-GERAIS` nome, endereço, CPF, e-mail) garante que apenas sinais acadêmicos (titulação, áreas de atuação, palavras-chave, projetos e linhas de pesquisa) entrem em memória.
- **Alternatives considered**:
  - *Scraping da página pública do Lattes*: rejeitado devido a CAPTCHA do CNPq e violação de arquitetura estática.
  - *Adicionar biblioteca externa de XML parser*: rejeitado por desnecessário quando `DOMParser` já é nativo em todos os navegadores.

## 2. Motor de Compatibilidade Explicável (`rankEditais`)

- **Decision**: Implementar matching determinístico e explicável em `src/utils/lattesMatcher.js`:
  - Considera apenas editais com `status === 'aberto' || status === 'fechando'`.
  - Normaliza acentos/caixa e remove stopwords em português.
  - Calcula afinidade combinando:
    1. Correspondência de áreas/termos do perfil contra título, descrição, categoria, tags e `elegibilidade.areas_conhecimento` do edital.
    2. Adequação de `elegibilidade.titulacao_minima` (bônus quando atende; penalização + alerta explícito quando abaixo da mínima exigida).
    3. Adequação de `elegibilidade.publico_alvo` quando informado.
  - Retorna apenas editais com `score > 0` (conforme Clarificação Q1: A), ordenados do maior para o menor score (1–100%), com lista de `motivos` legíveis.
- **Rationale**: Rápido (<10ms para dezenas/centenas de editais no cliente), transparente para o usuário ("por que este edital apareceu?") e 100% determinístico para testes unitários.

## 3. Retrocompatibilidade do Campo Opcional `elegibilidade`

- **Decision**: Estender `src/content/config.ts` e `scripts/validate-data.js` com `elegibilidade` opcional (`{ titulacao_minima?, publico_alvo?, areas_conhecimento?, requisitos_resumo? }` ou `null`, default `null`), alinhado ao contrato proposto em `RafaelDeps/retrieve_edital#12`.
- **Rationale**: Todos os 58 JSONs atuais continuam 100% válidos, e assim que o coletor começar a preencher `elegibilidade`, o comparador passa a aproveitar automaticamente os critérios sem exigir novo deploy de código.
