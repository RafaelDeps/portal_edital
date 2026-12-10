# Workflow Interface Contract: GitHub Actions → GitHub Pages

**Feature**: `014-deploy-github-pages`  
**Date**: 2026-12-01  
**Base Repository**: `RafaelDeps/portal_edital`  
**Public URL**: `https://rafaeldeps.github.io/portal_edital`

## 1. `.github/workflows/deploy.yml`

### Triggers (`on`)

- `push`:
  - `branches: [ main ]`
  - `paths`:
    - `src/**`
    - `data/**`
    - `public/**`
    - `scripts/**`
    - `tests/**`
    - `astro.config.mjs`
    - `package.json`
    - `package-lock.json`
    - `tsconfig.json`
    - `playwright.config.ts`
    - `.github/workflows/deploy.yml`
- `pull_request`:
  - `branches: [ main ]`
  - `paths`: mesma lista de `push`
- `workflow_dispatch`: sem parâmetros obrigatórios

### Permissions (Least Privilege)

- **Workflow-level**:
  - `contents: read`
- **`deploy` job-level**:
  - `pages: write`
  - `id-token: write`

### Concurrency

- `group: ${{ github.event_name == 'pull_request' && format('pr-validate-{0}', github.event.pull_request.number) || 'pages' }}`
- `cancel-in-progress: ${{ github.event_name == 'pull_request' }}`

### Jobs & Ordered Quality Gates

1. **Job `build`** (`runs-on: ubuntu-latest`):
   1. `actions/checkout@v5`
   2. `actions/setup-node@v5` (`node-version: 22`, `cache: 'npm'`)
   3. `npm ci`
   4. `node scripts/validate-data.js`
   5. `npm run test:scripts`
   6. `npm run build` (com `vars.PUBLIC_USERWAY_ACCOUNT_ID`, `vars.PUBLIC_CLARITY_PROJECT_ID`, `vars.PUBLIC_GA_MEASUREMENT_ID`)
   7. `npx pagefind --site dist`
   8. `npx playwright install --with-deps chromium`
   9. `npx playwright test`
   10. `actions/upload-pages-artifact@v3` (`path: ./dist`) — **condição**: `if: github.event_name != 'pull_request'`

2. **Job `deploy`** (`runs-on: ubuntu-latest`, `needs: build`):
   - **Condição**: `if: github.event_name != 'pull_request'`
   - **Environment**: `name: github-pages`, `url: ${{ steps.deployment.outputs.page_url }}`
   - **Steps**:
     1. `actions/deploy-pages@v4` (`id: deployment`)
     2. Registro da URL publicada (`${{ steps.deployment.outputs.page_url }}`) em `$GITHUB_STEP_SUMMARY`

## 2. `.github/workflows/daily-sync-deploy.yml` (Ajuste de Não-Sobreposição e Alinhamento de Runtime)

### Triggers (`on`)

- `schedule`: `cron: '0 0 * * *'`
- `workflow_dispatch`: disparo manual
- **Removido**: bloco `push:` (evita disparo duplicado com `deploy.yml` em atualizações na `main`).

### Runtime & Concurrency

- `node-version: 22` (alinhado com `deploy.yml` e exigência `>=22.13.0` de `pdfjs-dist`)
- `group: "pages"`
- `cancel-in-progress: false`

## 3. Pré-requisitos de Configuração do Repositório GitHub

- `Settings → Pages → Build and deployment → Source`: **GitHub Actions**.
- `Settings → Secrets and variables → Actions → Variables` (opcionais):
  - `PUBLIC_USERWAY_ACCOUNT_ID`
  - `PUBLIC_CLARITY_PROJECT_ID`
  - `PUBLIC_GA_MEASUREMENT_ID`
