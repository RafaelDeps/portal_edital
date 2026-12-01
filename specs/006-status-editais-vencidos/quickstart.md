# Quickstart Validation Guide: Status efetivo de editais vencidos (Issue #7)

## Pré-requisitos
- Branch ativa: `fix/7-status-editais-vencidos`.

## Validação Local

1. **Executar testes unitários (incluindo `tests/scripts/status-utils.test.js`):**
   ```bash
   npm run test:scripts
   ```
   **Resultado esperado:** 100% dos testes passando (status vazio → `indefinido`, vencido → `encerrado`, 0..7 dias → `fechando`, >7 dias → `aberto`).

2. **Validar build estático do Astro:**
   ```bash
   npm run build
   ```
   **Resultado esperado:** 0 erros; nenhum edital vencido renderizado na home (`dist/index.html`).

3. **Conferir teste E2E e commit limpo:**
   - `tests/e2e/listar_editais.spec.ts` inclui cenário validando que nenhum card da home tem status `encerrado` ou `data_encerramento` vencida.
   - Commit contém apenas os arquivos do projeto (sem artefatos do SpecKit).
