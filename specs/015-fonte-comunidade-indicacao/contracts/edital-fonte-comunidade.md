# Contract: Campo `fonte_comunidade` no JSON e Card do Edital

**Feature**: `specs/015-fonte-comunidade-indicacao` | **Date**: 2026-12-10

## 1. Contrato JSON (`data/*.json`)

```json
{
  "fonte_key": "comunidade",
  "fonte_comunidade": {
    "dominio": "www.ufmg.br",
    "instituicao": "UNIVERSIDADE FEDERAL DE MINAS GERAIS",
    "pagina_editais": "https://www.ufmg.br/prpq/editais/"
  }
}
```

### Matriz de Validação (`scripts/validate-data.js` e `src/content/config.ts`)

| Cenário | Valor de `fonte_comunidade` | Resultado esperado |
|---|---|---|
| Edital de fonte diária da comunidade | `{ dominio: "www.ufmg.br", instituicao: "UFMG", pagina_editais: "https://www.ufmg.br/prpq/editais/" }` | Válido |
| Indicação avulsa ou outra fonte | `null` | Válido |
| Edital histórico (chave ausente) | `undefined` (ausente) | Válido (tratado como `null`) |
| Tipo primitivo ou array | `"ufmg.br"`, `[]`, `123`, `true` | Inválido (erro de validação) |
| Subcampo ausente ou vazio | `{ dominio: "", instituicao: "UFMG", pagina_editais: "https://..." }` | Inválido (erro de validação) |
| URL inválida em `pagina_editais` | `{ dominio: "ufmg.br", instituicao: "UFMG", pagina_editais: "javascript:alert(1)" }` | Inválido (erro de validação) |

## 2. Contrato de Interface no Card (`src/components/EditalCard.astro`)

- **Quando `data.fonte_comunidade` estiver preenchido**:
  - Renderizar elemento container com `data-testid="edital-fonte-comunidade"` no rodapé do card.
  - Exibir o texto `"acompanhado em "` seguido de link `<a>` com texto `{data.fonte_comunidade.dominio}`:
    - `href={data.fonte_comunidade.pagina_editais}`
    - `target="_blank"`
    - `rel="noopener noreferrer"`
    - `class` incluindo `relative z-10` (para ficar acima do overlay `after:inset-0` do título do card), foco visível (`focus-visible:ring-2`) e contraste WCAG AA (modos claro e escuro).
- **Quando `data.fonte_comunidade` for `null` ou ausente**:
  - Não renderizar o elemento `[data-testid="edital-fonte-comunidade"]`.
