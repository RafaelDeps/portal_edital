# Quickstart: Indicação de Editais pela Comunidade

## 1. Executar testes unitários (URL + validação + template YAML)

```bash
npm run test:scripts
```

**Resultado esperado**: Todos os testes passam, incluindo `tests/scripts/indicar-edital.test.js`.

## 2. Validar dados e build estático

```bash
node scripts/validate-data.js && npm run build
```

**Resultado esperado**: 58/58 JSONs válidos e build estático Astro concluído sem erros (incluindo `/contribua/index.html`).

## 3. Executar testes E2E Playwright da página Contribua (se browsers Playwright estiverem instalados)

```bash
npx playwright test tests/e2e/indicar_edital.spec.ts
```

**Resultado esperado**: Todos os cenários de visualização, aviso LGPD, validação de campos obrigatórios e geração da URL pré-preenchida do GitHub passam.
