# Data Model: Publicação Automatizada do Portal no GitHub Pages

**Feature**: `014-deploy-github-pages`  
**Date**: 2026-12-01

Esta feature não introduz novas entidades de banco de dados nem novos arquivos de dados de editais (`data/*.json`). O modelo de dados descreve as entidades operacionais do pipeline de CI/CD, seus estados e regras de validação.

## Entidades Operacionais

### 1. Evento de Acionamento (`WorkflowTrigger`)

Representa o evento que inicia uma execução do fluxo de publicação.

| Campo | Valores Permitidos | Regra de Validação |
| ----- | ------------------ | ------------------ |
| `event_name` | `push`, `pull_request`, `workflow_dispatch` | Apenas `push` e `pull_request` filtrados pela branch `main` e lista de caminhos relevantes; `workflow_dispatch` sem filtro de caminhos. |
| `target_branch` | `main` (automático) ou selecionada (manual) | Publicação automática restrita exclusivamente à `main`. |
| `mode` | `validate_only` (`pull_request`) \| `validate_and_deploy` (`push`, `workflow_dispatch`) | Derivado de `event_name`: PRs nunca entram em `validate_and_deploy`. |

### 2. Configuração Pública de Build (`PublicBuildConfig`)

Variáveis públicas opcionais injetadas exclusivamente na etapa de build estático (`npm run build`).

| Variável | Origem | Obrigatória | Regra de Segurança |
| -------- | ------ | ----------- | ------------------ |
| `PUBLIC_USERWAY_ACCOUNT_ID` | `vars.PUBLIC_USERWAY_ACCOUNT_ID` | Não | Nunca lida de `secrets.*`; ausência desabilita o plugin sem falhar o build. |
| `PUBLIC_CLARITY_PROJECT_ID` | `vars.PUBLIC_CLARITY_PROJECT_ID` | Não | Nunca lida de `secrets.*`; ausência desabilita o plugin sem falhar o build. |
| `PUBLIC_GA_MEASUREMENT_ID` | `vars.PUBLIC_GA_MEASUREMENT_ID` | Não | Nunca lida de `secrets.*`; ausência desabilita o plugin sem falhar o build. |

### 3. Artefato Estático do Portal (`PagesArtifact`)

Pacote imutável gerado a partir de `./dist` após todos os portões de qualidade.

- **Conteúdo mínimo**: páginas HTML geradas pelo Astro sob base `/portal_edital`, assets CSS/JS, arquivos estáticos de `public/`, pacote ZIP de editais (`scripts/zip-data.js`) e índice de busca Pagefind (`dist/pagefind/`).
- **Condição de criação**: somente criado/enviado quando todos os portões de qualidade passam **e** `mode == validate_and_deploy`.

### 4. Grupo de Concorrência (`ConcurrencyGroup`)

| Modo | Grupo | `cancel-in-progress` | Propósito |
| ---- | ----- | -------------------- | --------- |
| `validate_and_deploy` | `pages` | `false` | Compartilhado com `daily-sync-deploy.yml`; enfileira deploys sem cancelar publicação em andamento. |
| `validate_only` | `pr-validate-<pr_number>` | `true` | Isolado da produção; cancela validações antigas do mesmo PR quando novos commits chegam. |

## Máquina de Estados da Execução

```text
[Triggered]
   │
   ▼
[Validate Data] ──(fail)──▶ [Failed (Prod Untouched)]
   │ (pass)
   ▼
[Script Unit Tests] ──(fail)──▶ [Failed (Prod Untouched)]
   │ (pass)
   ▼
[Static Build + Pagefind Index] ──(fail)──▶ [Failed (Prod Untouched)]
   │ (pass)
   ▼
[E2E Interface Tests (Playwright)] ──(fail)──▶ [Failed (Prod Untouched)]
   │ (pass)
   ├──(mode == validate_only)──▶ [Succeeded (PR Validated, No Deploy)]
   │
   ▼ (mode == validate_and_deploy)
[Upload Pages Artifact] ──(fail)──▶ [Failed (Prod Untouched)]
   │ (pass)
   ▼
[Deploy to GitHub Pages] ──(fail)──▶ [Failed (Prod Untouched)]
   │ (pass)
   ▼
[Published (URL in Summary & Environment)]
```
