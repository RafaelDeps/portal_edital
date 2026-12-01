# Data Model: Exibição de Chamadas e Próxima Etapa dos Editais

**Feature**: `specs/010-chamadas-proxima-etapa` | **Date**: 2026-11-25

## 1. Novos Campos Opcionais em `data/*.json`

| Campo | Tipo | Obrigatório | Default em Content Collection | Regra de Validação |
|---|---|---|---|---|
| `chamadas` | `Array<Chamada>` | Não | `[]` | Se presente (`!== undefined`), deve ser array; cada item `i` deve ser objeto plano com `nome: string`, `abertura: string`, `encerramento: string` |
| `proxima_etapa` | `{ evento: string, data: string } \| null` | Não | `null` | Se presente e `!== null`, deve ser objeto plano com `evento: string` e `data: string` |

## 2. Classificação de `Chamada` (`classifyChamada`)

Dada uma `referenceDate` (meia-noite local):
- Se `encerramento` é data válida e `encerramento < hoje` → **`'encerrada'`**
- Else se `abertura` é data válida e `abertura > hoje` → **`'prevista'`**
- Else → **`'aberta'`**

## 3. Destaque de Chamada Ativa (`highlightText`)

- Se existe chamada com status `'aberta'` (priorizando a de `encerramento` mais próximo):
  - Com `encerramento` válido: `"<nome> aberta até <DD/MM>"` (ex.: `"2ª chamada aberta até 15/12"`)
  - Sem `encerramento`: `"<nome> aberta"`
- Se não existe chamada aberta: `null` (sem banner de chamada aberta).
