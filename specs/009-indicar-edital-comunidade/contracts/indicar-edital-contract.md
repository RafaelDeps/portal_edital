# Contract: `src/utils/indicarEdital.js` e UI `/contribua/`

## 1. `src/utils/indicarEdital.js`

### `DEFAULT_REPO_ISSUES_URL`
- Valor: `'https://github.com/RafaelDeps/portal_edital/issues/new'`

### `validateIndicacao(input)`
- **Input**: `{ link_oficial?: string, orgao?: string }`
- **Output**: `{ valid: boolean, errors: { link_oficial?: string, orgao?: string } }`
- **Rules**:
  - `link_oficial`: obrigatório, deve ser URL válida com protocolo `http:` ou `https:`.
  - `orgao`: obrigatório, string não vazia após `trim()`.

### `buildIndicarEditalUrl(input, baseUrl = DEFAULT_REPO_ISSUES_URL)`
- **Input**: `{ link_oficial: string, orgao: string, prazo?: string, observacoes?: string }`
- **Output**: `string` — URL completa para abertura de issue no GitHub com:
  - `template=indicar-edital.yml`
  - `labels=indicacao-edital`
  - `title=[Indicação] <orgao>`
  - `link_oficial=<link_oficial>`
  - `orgao=<orgao>`
  - `prazo=<prazo>` (somente se não vazio após `trim()`)
  - `observacoes=<observacoes>` (somente se não vazio após `trim()`)

## 2. Seletores `data-testid` em `src/pages/contribua/index.astro`

| Elemento | `data-testid` |
|---|---|
| Seção "Indicar edital" | `indicar-edital-section` |
| Formulário | `indicar-edital-form` |
| Campo Link oficial | `indicar-link-oficial` |
| Campo Órgão | `indicar-orgao` |
| Campo Prazo | `indicar-prazo` |
| Campo Observações | `indicar-observacoes` |
| Aviso de privacidade (LGPD) | `indicar-lgpd-aviso` |
| Mensagem de erro de validação | `indicar-erro` |
| Botão enviar / abrir no GitHub | `indicar-submit` |
| Link gerado com URL pré-preenchida | `indicar-github-link` |
| Link direto de fallback para template | `indicar-link-direto` |
