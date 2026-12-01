# Contract: `src/utils/lattesMatcher.js` e UI `/compatibilidade/`

## 1. `src/utils/lattesMatcher.js`

- `TITULACAO_ORDER` / `TITULACAO_LABELS`
- `decodeXmlBytes(arrayBuffer)` → `string` (detecta `ISO-8859-1` / `windows-1252` vs `UTF-8`)
- `parseLattesXml(xmlText)` → `ResearcherProfile` (lança erro descritivo se não for `<CURRICULO-VITAE>`)
- `buildManualProfile({ titulacao, publicoAlvo, termos })` → `ResearcherProfile`
- `rankEditais(profile, editais)` → `MatchResult[]` (apenas editais `aberto`/`fechando` com `score > 0`, ordenados por `score` decrescente)

## 2. Seletores `data-testid` em `src/pages/compatibilidade/index.astro`

| Elemento | `data-testid` |
|---|---|
| Aviso de privacidade LGPD | `compatibilidade-lgpd` |
| Input de upload XML do Lattes | `lattes-file-input` |
| Formulário modo rápido manual | `manual-form` |
| Select de titulação | `manual-titulacao` |
| Select de público-alvo | `manual-publico` |
| Input de áreas / palavras-chave | `manual-termos` |
| Botão calcular compatibilidade manual | `manual-submit` |
| Mensagem de erro | `compatibilidade-erro` |
| Resumo do perfil extraído | `perfil-resumo` |
| Container de resultados | `compatibilidade-resultados` |
| Card individual de recomendação | `compatibilidade-item` |
| Estado vazio (nenhum match > 0%) | `compatibilidade-vazio` |
