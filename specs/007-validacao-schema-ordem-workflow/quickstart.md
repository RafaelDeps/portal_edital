# Quickstart: Validação de Esquema e Ordem do Fluxo Diário

## Pré-requisitos

- Node.js 20+
- Dependências instaladas (`npm ci` ou `npm install`)

## 1. Validar todos os dados atuais do portal

```bash
node scripts/validate-data.js
```

**Resultado esperado**: Exit code `0`, indicando que todos os arquivos JSON em `data/` são válidos.

## 2. Executar a suíte de testes automatizados de scripts

```bash
npm run test:scripts
```

**Resultado esperado**: Todos os testes passam, incluindo `tests/scripts/validate-data.test.js` (cobrindo arquivos válidos, JSON inválido, campo obrigatório ausente/tipo errado, `link` inválido, `status` desconhecido, `cronograma` inválido e `tags` inválidas) e `tests/scripts/status-utils.test.js` (cobrindo `isValidStatusInput`).

## 3. Verificar o build completo do portal

```bash
npm run build
```

**Resultado esperado**: `dados-editais.zip` gerado e build estático Astro concluído sem erros.

## 4. Inspecionar a ordem e nomenclatura do workflow diário

Revisar `.github/workflows/daily-sync-deploy.yml` e confirmar:
- Nenhum passo chamado `"Sync data from FAPES"` ou similar.
- Ordem exata dos passos:
  1. Checkout → Setup Node → Install
  2. `Sync data from retrieve_edital` (`node scripts/sync-data.js`)
  3. `Validate data schema` (`node scripts/validate-data.js`)
  4. `Run script tests` (`npm run test:scripts`)
  5. `Build site with Astro` (`npm run build`)
  6. `Index searches with Pagefind` (`npx pagefind --site dist`)
  7. `Commit and push synced data`
  8. `Notify Telegram (New Editals & Daily Reminders)`
  9. `Commit and push updated registry`
  10. `Upload artifact` → job `deploy` (`Deploy to GitHub Pages`)
