# Data Model: Indicação de Editais pela Comunidade

**Feature**: `specs/009-indicar-edital-comunidade` | **Date**: 2026-11-25

## 1. Indicação de Edital (`IndicacaoEditalInput`)

| Campo (`id`) | Tipo | Obrigatório | Regra de Validação | Mapeamento URL GitHub |
|---|---|---|---|---|
| `link_oficial` | `string` (URL) | Sim | String não vazia, parseável por `new URL()`, protocolo `http:` ou `https:` | Query param `link_oficial` |
| `orgao` | `string` | Sim | String não vazia após `trim()` | Query param `orgao` + compõe `title` (`[Indicação] <orgao>`) |
| `prazo` | `string` | Não | Texto livre ou data (omitido da URL se vazio após `trim()`) | Query param `prazo` (se preenchido) |
| `observacoes` | `string` | Não | Texto livre (omitido da URL se vazio após `trim()`) | Query param `observacoes` (se preenchido) |

**Restrição LGPD**: Nenhum campo para nome pessoal, e-mail, telefone ou documento pessoal.

## 2. Template de Issue (`.github/ISSUE_TEMPLATE/indicar-edital.yml`)

- `name`: `"Indicar edital"`
- `description`: descrição clara voltada à comunidade
- `title`: `"[Indicação] "`
- `labels`: `["indicacao-edital"]`
- `body`:
  1. `type: markdown` — aviso de privacidade (LGPD: não inserir dados pessoais)
  2. `type: input` (`id: link_oficial`, `validations.required: true`)
  3. `type: input` (`id: orgao`, `validations.required: true`)
  4. `type: input` (`id: prazo`, `validations.required: false`)
  5. `type: textarea` (`id: observacoes`, `validations.required: false`)
