# Quickstart: Higiene do Repositório, Identidade do Pacote e Concorrência

## 1. Confirmar desversionamento de artefatos

```bash
git ls-files test-results playwright-report agreeable-aurora
```

**Resultado esperado**: Saída vazia (0 arquivos rastreados).

## 2. Confirmar renomeação do pacote e integridade do lockfile

```bash
grep -n "agreeable-aurora" package.json package-lock.json || echo "OK: zero ocorrências"
npm ci --dry-run
```

**Resultado esperado**: 0 ocorrências de `agreeable-aurora`; `package.json` e `package-lock.json` exibem `"name": "portal_edital"`; `npm ci --dry-run` (ou `npm ci`) conclui sem erros.

## 3. Confirmar workflows, testes e build

```bash
node scripts/validate-data.js
npm run test:scripts
npm run build
```

**Resultado esperado**:
- 58/58 arquivos válidos em `data/`.
- Todos os testes em `tests/scripts/` passando (incluindo verificações de `concurrency` e `v5` nos workflows).
- Build estático Astro concluído sem erros.
