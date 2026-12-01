# Quickstart: Suporte a Editais Arquivados (`data/arquivo/`)

## 1. Executar testes unitários de sincronização e demais scripts

```bash
npm run test:scripts
```

**Resultado esperado**: Todos os testes passam, incluindo os novos cenários em `tests/scripts/sync-data.test.js` (arquivamento preservando slug, reabertura, precedência de `data/output/`, ausência de `data/arquivo/`, remoção definitiva e zero envio no Telegram para arquivados).

## 2. Validar dados e gerar build completo (incluindo `/encerrados/` e `dados-editais.zip`)

```bash
node scripts/validate-data.js && npm run build
```

**Resultado esperado**:
- 58/58 arquivos válidos em `data/`.
- `public/dados-editais.zip` gerado com todos os editais.
- Página `dist/encerrados/index.html` gerada junto com as demais páginas do portal.
