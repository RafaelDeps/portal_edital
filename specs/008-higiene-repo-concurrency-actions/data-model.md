# Data Model: Higiene do Repositório, Identidade do Pacote e Controle de Concorrência

**Feature**: `specs/008-higiene-repo-concurrency-actions` | **Date**: 2026-11-25

## 1. Regras de Exclusão (`.gitignore`)

Entradas adicionadas para impedir versionamento de artefatos gerados e diretório residual:
- `test-results/`
- `playwright-report/`
- `agreeable-aurora/`

## 2. Identidade do Pacote (`package.json` e `package-lock.json`)

| Arquivo | Caminho JSON | Valor Anterior | Novo Valor |
|---|---|---|---|
| `package.json` | `$.name` | `"agreeable-aurora"` | `"portal_edital"` |
| `package-lock.json` | `$.name` | `"agreeable-aurora"` | `"portal_edital"` |
| `package-lock.json` | `$.packages[""].name` | `"agreeable-aurora"` | `"portal_edital"` |

## 3. Configuração de Workflows (`.github/workflows/*.yml`)

Aplicado identicamente em `.github/workflows/deploy.yml` e `.github/workflows/daily-sync-deploy.yml`:

| Propriedade | Valor Exigido |
|---|---|
| `concurrency.group` | `"pages"` (ou `pages`) |
| `concurrency.cancel-in-progress` | `false` |
| Step Checkout | `actions/checkout@v5` |
| Step Setup Node | `actions/setup-node@v5` |
