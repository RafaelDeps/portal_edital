# Quickstart Validation Guide: Publicação Automatizada no GitHub Pages

**Feature**: `014-deploy-github-pages`  
**Contract**: [workflow-contract.md](file:///home/thiagodeps/portal_edital/specs/014-deploy-github-pages/contracts/workflow-contract.md)  
**Data Model**: [data-model.md](file:///home/thiagodeps/portal_edital/specs/014-deploy-github-pages/data-model.md)

## Pré-requisitos Locais

- Node.js `>=22.13.0` (testado com `v22.22.1`)
- Dependências instaladas via `npm ci`

## 1. Validação Local Completa (Espelho dos Portões de Qualidade do CI)

Execute os mesmos portões de qualidade do job `build` na ordem definida no contrato:

```bash
node scripts/validate-data.js
npm run test:scripts
npm run build
npx pagefind --site dist
npx playwright test
```

**Resultado esperado**:
- `validate-data.js` conclui com código `0` sem erros de schema.
- `npm run test:scripts` aprova todos os testes unitários, incluindo `tests/scripts/deploy-workflow.test.js` (que verifica estrutura, triggers, ordem de etapas, permissões, concorrência e não-sobreposição de `deploy.yml` e `daily-sync-deploy.yml`).
- `npm run build` e `npx pagefind --site dist` geram `dist/` completo com índice de busca em `dist/pagefind/`.
- `npx playwright test` aprova toda a suíte E2E no Chromium.

## 2. Validação no GitHub Actions (Repositório `RafaelDeps/portal_edital`)

### Cenário A — Pull Request contra `main` (Somente Validação)
1. Abrir PR da branch da feature contra `main` em `RafaelDeps/portal_edital`.
2. Verificar na aba **Actions** que o workflow **Deploy to GitHub Pages** executa o job `build`, pula o passo de upload de artefato e pula o job `deploy`.
3. Confirmar que o site publicado em `https://rafaeldeps.github.io/portal_edital` não foi alterado.

### Cenário B — Merge na `main` (Publicação Automática)
1. Confirmar em `Settings → Pages` que **Source** está configurado como **GitHub Actions**.
2. Fazer merge do PR na `main`.
3. Verificar na aba **Actions** que apenas **Deploy to GitHub Pages** é disparado (sem disparo duplicado de **Daily Data Sync and Deploy**), executa `build` e `deploy` e exibe a URL `https://rafaeldeps.github.io/portal_edital/` no resumo da execução.
4. Acessar `https://rafaeldeps.github.io/portal_edital/` e confirmar carregamento completo (estilos, listagem de editais, busca e downloads).

### Cenário C — Disparo Manual (`workflow_dispatch`)
1. Acessar `Actions → Deploy to GitHub Pages → Run workflow` na branch `main`.
2. Confirmar execução completa de `build` + `deploy` e atualização da URL publicada no resumo.
