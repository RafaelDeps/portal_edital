# Quickstart & Validation Guide: Fonte da Comunidade e Indicação

**Feature**: `specs/015-fonte-comunidade-indicacao` | **Date**: 2026-12-10

## Pré-requisitos

- Node.js compatível com ESM e Astro 5 (já configurado no workspace)
- Dependências instaladas (`node_modules/` presente)

## Cenários de Validação

### 1. Testes unitários de scripts e templates (`npm run test:scripts`)

Valida:
- Estrutura de `.github/ISSUE_TEMPLATE/indicar-edital.yml` (campo `pagina_editais` após `prazo`, rótulo/descrição/placeholder exatos, `required: false`, aviso LGPD).
- Funções `validateIndicacao` e `buildIndicarEditalUrl` em `src/utils/indicarEdital.js` com e sem `pagina_editais`.
- Validação de `fonte_comunidade` (válido, `null`, ausente, inválido) em `scripts/validate-data.js`.

```bash
npm run test:scripts
```

**Resultado esperado**: 100% dos testes passam sem falhas.

### 2. Validação dos dados reais e build estático SSG

Valida que todos os JSONs atuais em `data/` (inclusive arquivos históricos sem `fonte_comunidade`) são aceitos por `scripts/validate-data.js` e pelo schema Astro em `src/content/config.ts`:

```bash
node scripts/validate-data.js
npm run build
```

**Resultado esperado**: Zero erros de schema/validação e geração completa de `dist/`.

### 3. Testes BDD / E2E com Playwright (`npx playwright test`)

Valida:
- Formulário `/contribua/` exibe o campo opcional `"Página de editais da instituição (opcional)"` e gera a URL do GitHub corretamente (com e sem o campo preenchido).
- Cards de editais com `fonte_comunidade` exibem `"acompanhado em <domínio>"` como link externo seguro (`target="_blank"`, `rel="noopener noreferrer"`), e cards sem `fonte_comunidade` não exibem o elemento.

```bash
npx playwright test
```

**Resultado esperado**: Todos os cenários E2E passam sem regressões de acessibilidade ou layout.
