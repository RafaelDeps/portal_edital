# Quickstart Validation Guide: Configurar o fork (Issue #2)

## Pré-requisitos
- Node.js 20+ e dependências instaladas (`npm ci` ou `npm install`).
- Branch ativa: `fix/2-configurar-fork`.

## Validação Local

1. **Verificar ausência de URLs de produção da organização original:**
   ```bash
   grep -rn "ifesserra-lab" src scripts .github astro.config.mjs
   ```
   **Resultado esperado:** nenhuma linha retornada (exit code 1 do `grep`).

2. **Executar testes unitários dos scripts:**
   ```bash
   npm run test:scripts
   ```
   **Resultado esperado:** 100% dos testes passando sem erros.

3. **Validar build estático do Astro:**
   ```bash
   npm run build
   ```
   **Resultado esperado:** build concluído com sucesso e páginas geradas em `dist/`.

4. **Conferir que nenhum arquivo do SpecKit está staged para commit:**
   ```bash
   git status --short
   ```
   **Resultado esperado:** apenas arquivos do projeto (`astro.config.mjs`, `scripts/`, `src/`, `.github/`) serão adicionados ao commit; `.specify/`, `.agents/skills/speckit-*` e `specs/` permanecem fora do commit.

## Validação Pós-Merge no GitHub (Manual)
1. Em `RafaelDeps/portal_edital` → aba **Actions**: habilitar workflows.
2. Em **Settings → Pages**: definir Source = **GitHub Actions**.
3. Confirmar que `TELEGRAM_BOT_TOKEN` e `TELEGRAM_CHAT_ID` **não** estão cadastrados ainda.
4. Disparar manualmente **Daily Data Sync and Deploy** (*Run workflow*) e verificar `https://rafaeldeps.github.io/portal_edital/`.
