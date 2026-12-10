# Data Model: Página de Editais da Instituição na Indicação e Origem de Fonte da Comunidade

**Feature**: `specs/015-fonte-comunidade-indicacao` | **Date**: 2026-12-10

## Entidades

### 1. `IndicacaoEditalInput`

Representa os dados públicos submetidos por um colaborador ao indicar um edital no formulário do GitHub ou na página `/contribua/`.

| Campo | Tipo | Obrigatório | Regras de Validação |
|---|---|---|---|
| `link_oficial` | `string` (URL) | Sim | Não vazio; URL válida com protocolo `http://` ou `https://`. |
| `orgao` | `string` | Sim | Não vazio após `trim()`. |
| `prazo` | `string` | Não | Texto livre opcional; omitido da URL/corpo se vazio. |
| `pagina_editais` | `string` (URL) | Não | Quando preenchido (`trim() !== ""`), deve ser URL válida `http://` ou `https://`; omitido da URL/corpo se vazio. |
| `observacoes` | `string` | Não | Texto livre opcional; omitido da URL/corpo se vazio. |

**Restrição de Privacidade (LGPD)**: Nenhum campo de dado pessoal (nome completo, e-mail, telefone, CPF) pode existir nesta entidade.

---

### 2. `FonteComunidade`

Metadado de origem permanente associado a um edital descoberto pela leitura diária de uma página institucional indicada pela comunidade.

| Campo | Tipo | Obrigatório | Regras de Validação |
|---|---|---|---|
| `dominio` | `string` | Sim | String não vazia (`trim().length > 0`). Ex.: `"www.ufmg.br"`. |
| `instituicao` | `string` | Sim | String não vazia (`trim().length > 0`). Ex.: `"UNIVERSIDADE FEDERAL DE MINAS GERAIS"`. |
| `pagina_editais` | `string` (URL) | Sim | URL válida com protocolo `http://` ou `https://`. Ex.: `"https://www.ufmg.br/prpq/editais/"`. |

---

### 3. `Edital` (Extensão Aditiva)

Registro JSON individual armazenado em `data/*.json` e validado por `scripts/validate-data.js` e `src/content/config.ts`.

| Campo | Tipo | Obrigatório | Default / Retrocompatibilidade | Observações |
|---|---|---|---|---|
| `fonte_comunidade` | `FonteComunidade \| null` | Não | `null` (chave ausente é tratada como `null`) | Preenchido apenas em editais descobertos pela leitura diária de uma fonte da comunidade; `null` em indicações avulsas e demais fontes. |
| `fonte_key` | `string` | Não | Preservado sem alteração | Continua `"comunidade"` nos editais de origem comunitária. |
| `tags` | `string[]` | Não | Preservado sem alteração | Continua contendo `"indicação da comunidade"` nos editais de origem comunitária. |

**Regras de Transição / Estado**:
- Se `fonte_comunidade` estiver ausente no JSON → normalizado para `null` no carregamento da coleção (`src/content/config.ts`) e aceito sem erros em `scripts/validate-data.js`.
- Se `fonte_comunidade` for `null` → aceito sem erros; card não exibe indicação de acompanhamento.
- Se `fonte_comunidade` for objeto válido → aceito; card exibe `"acompanhado em <dominio>"` como link externo para `pagina_editais`.
- Se `fonte_comunidade` for valor não nulo inválido (não-objeto, array, string ou faltando/invalidando qualquer subcampo) → rejeitado na validação (`scripts/validate-data.js` e `astro build`).
