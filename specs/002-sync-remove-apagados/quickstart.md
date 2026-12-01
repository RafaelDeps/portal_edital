# Quickstart Validation Guide: Sincronização espelhada de editais (Issue #3)

## Pré-requisitos
- Branch ativa: `fix/3-sync-remove-apagados`.
- Dependências instaladas (`node_modules/`).

## Validação Local

1. **Executar testes unitários (incluindo `tests/scripts/sync-data.test.js`):**
   ```bash
   npm run test:scripts
   ```
   **Resultado esperado:** 100% dos testes passando (existentes + 6 cenários de `sync-data.js`: novo, atualizado, removido, renomeado, origem vazia, origem inexistente, não-JSON preservado e entradas órfãs no registry do Telegram).

2. **Validar build estático do Astro:**
   ```bash
   npm run build
   ```
   **Resultado esperado:** build concluído com 0 erros.

3. **Conferir diff do workflow e isolamento de commit:**
   ```bash
   git diff .github/workflows/daily-sync-deploy.yml
   git status --short
   ```
   **Resultado esperado:** workflow usa `node scripts/sync-data.js` (após `Setup Node`) e `git add data/ registry/`; nenhum artefato do SpecKit (`.specify/`, `.agents/skills/speckit-*`, `specs/`) entra no commit.
