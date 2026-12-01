# Data Model: Validação Completa de Esquema e Ordem Segura do Fluxo Diário

**Feature**: `specs/007-validacao-schema-ordem-workflow` | **Date**: 2026-11-25

## 1. Registro de Edital (`data/*.json`)

Representa um edital individual sincronizado de `RafaelDeps/retrieve_edital` e consumido por `src/content/config.ts`.

| Campo | Tipo | Obrigatório | Regra de Validação |
|---|---|---|---|
| `nome` | `string` | Sim | Deve ser `string` (não `undefined`, `null`, número, etc.) e não vazia após `trim()` |
| `descrição` | `string` | Sim | Deve ser `string` |
| `orgão_fomento` | `string` | Sim | Deve ser `string` (equivalente a `z.string()` em `src/content/config.ts`) |
| `categoria` | `string` | Sim | Deve ser `string` |
| `status` | `string` | Sim | Deve ser `string`; aceita `""` ou qualquer valor/sinônimo reconhecido por `isValidStatusInput` (`aberto`, `aberta`, `abertos`, `abertas`, `fechando`, `encerrado`, `encerrada`, `fechado`, `fechada`, `suspenso`, `suspensa`, `resultado`, `resultados`, `indefinido`, `indefinida`, case/accent-insensitive). Rejeita outros textos (ex.: `"xyz"`). |
| `data_abertura` | `string` | Sim | Deve ser `string` (pode ser `""`) |
| `data_encerramento` | `string` | Sim | Deve ser `string` (pode ser `""`) |
| `link` | `string` | Sim | Deve ser `string` não vazia, parseável via `new URL()` com protocolo `http:` ou `https:` |
| `cronograma` | `Array<{ evento: string, data: string }>` | Não | Se presente (`!== undefined`), deve ser array; cada item `i` deve ser objeto plano com `evento` (`string`) e `data` (`string`) |
| `tags` | `Array<string>` | Não | Se presente (`!== undefined`), deve ser array onde cada item `i` é `string` |

## 2. Erro de Validação (`ValidationError`)

Estrutura retornada pelas funções de validação para diagnóstico claro e testável:

```text
ValidationError {
  file: string     // Nome do arquivo (ex.: "edital-exemplo.json")
  field: string    // Campo ou caminho do campo (ex.: "link", "status", "cronograma[0].evento", "tags[2]", "$root")
  message: string  // Descrição clara do motivo da falha
}
```

## 3. Resultado de Validação de Diretório (`DirectoryValidationResult`)

```text
DirectoryValidationResult {
  valid: boolean
  checkedFiles: number
  errors: ValidationError[]
}
```

## 4. Pipeline Diário (`.github/workflows/daily-sync-deploy.yml`)

Sequência de estados/etapas com barreira de falha (fail-fast padrão do GitHub Actions):

```text
Checkout -> Setup Node -> Install -> Sync -> Validate Schema -> Script Tests -> Astro Build (incl. zip) -> Pagefind
  └── [Qualquer falha aqui ABORTA antes de efeitos colaterais]
  └── [Sucesso] -> Commit & Push data/ -> Notify Telegram (novos + lembretes) -> Commit & Push registry/ -> Upload Pages Artifact -> Deploy GitHub Pages
```
