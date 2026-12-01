# Research: Validação Completa de Esquema e Ordem Segura do Fluxo Diário

**Feature**: `specs/007-validacao-schema-ordem-workflow` | **Date**: 2026-11-25

## 1. Estratégia de Validação de Schema em `scripts/validate-data.js`

- **Decision**: Implementar validação pura em JavaScript ESM dentro de `scripts/validate-data.js`, exportando funções testáveis (`validateEditalObject`, `validateDataFile`, `validateDataDir`) e reutilizando a lista de sinônimos/vocabulário de status diretamente de `src/utils/status.js` (via função `isValidStatusInput`).
- **Rationale**:
  - `zod` não está declarado como dependência direta em `package.json` (é apenas dependência interna do Astro). Usar validação nativa em JS evita adicionar novas dependências ou acoplar scripts Node à resolução interna do Astro.
  - Exportar funções puras (`validateEditalObject`, `validateDataDir`) permite cobertura completa via `node --test` (`tests/scripts/validate-data.test.js`) usando diretórios temporários, sem disparar `process.exit()` durante os testes.
  - Reutilizar `isValidStatusInput` a partir de `src/utils/status.js` garante fonte única de verdade para o vocabulário de status entre o validador CLI e o `src/content/config.ts`.
- **Alternatives considered**:
  - *Importar `zod` diretamente de `astro/zod`*: rejeitado porque cria acoplamento a submódulos internos do Astro que não garantem estabilidade fora do bundler Astro.
  - *Instalar `zod` como dependência de produção*: rejeitado por ser desnecessário para validar ~10 campos simples com mensagens customizadas por arquivo e campo.

## 2. Validação de `status` (vazio vs. desconhecido)

- **Decision**: Adicionar `isValidStatusInput(value)` em `src/utils/status.js`, retornando `true` quando `typeof value === 'string'` e (`value.trim() === ''` ou `STATUS_ALIASES.has(normalizeText(value))`), e `false` para qualquer outro valor (ex.: `"xyz"`, números, `null`).
- **Rationale**:
  - Auditoria nos 58 arquivos atuais de `data/` mostrou 3 valores únicos: `"aberto"`, `"encerrado"` e `""` (0 arquivos com erro).
  - Na Issue #7, `normalizeStatus` passou a mapear tanto `""` quanto valores desconhecidos para `'indefinido'` em runtime/build para não quebrar páginas existentes. Entretanto, na validação pré-build (Issue #8), valores desconhecidos não vazios como `"xyz"` devem ser bloqueados explicitamente para sinalizar regressões no coletor, enquanto `""` continua permitido.
- **Alternatives considered**:
  - *Rejeitar `""`*: rejeitado porque existem editais válidos em `data/` com `status: ""` (resolvido pelo prazo via Issue #7).
  - *Aceitar qualquer string usando `normalizeStatus`*: rejeitado porque `normalizeStatus("xyz")` retorna `'indefinido'` e deixaria passar status inválidos silenciosamente.

## 3. Validação de `link` (URL)

- **Decision**: Validar `link` exigindo `typeof value === 'string'`, `value.trim() !== ''`, parsing bem-sucedido com `new URL(value)` e `protocol === 'http:' || protocol === 'https:'`.
- **Rationale**:
  - Equivalente ao `z.string().url()` de `src/content/config.ts`, adicionando proteção extra contra protocolos não web (`javascript:`, `file:`, `ftp:`) que poderiam causar problemas de segurança ou links quebrados no portal.
- **Alternatives considered**:
  - *Apenas regex simples*: rejeitado por fragilidade com URLs reais contendo acentos/query strings complexas.
  - *Apenas `new URL()` sem checar protocolo*: rejeitado porque aceitaria `javascript:alert(1)` ou `ftp://...`.

## 4. Ordem Segura e Persistência do Registry em `.github/workflows/daily-sync-deploy.yml`

- **Decision**: Reordenar o job `sync-and-build` na sequência:
  1. `Checkout portal repo`
  2. `Setup Node`
  3. `Install dependencies` (`npm install`)
  4. `Sync data from retrieve_edital` (`node scripts/sync-data.js`)
  5. `Validate data schema` (`node scripts/validate-data.js` — substituindo `"Sync data from FAPES"`)
  6. `Run script tests` (`npm run test:scripts`)
  7. `Build site with Astro` (`npm run build` — já executa `node scripts/zip-data.js && astro build`, removendo o passo redundante `Generate dados-editais.zip`)
  8. `Index searches with Pagefind` (`npx pagefind --site dist`)
  9. `Commit and push synced data` (`git add data/` e commit/push apenas se houver mudanças)
  10. `Notify Telegram (New Editals & Daily Reminders)` (`node scripts/notify-telegram.js` e `node scripts/schedule-reminders.js`)
  11. `Commit and push updated registry` (`git add registry/` e commit/push apenas se houver mudanças)
  12. `Upload artifact` (`actions/upload-pages-artifact@v3`, `path: ./dist`)
  E manter o job `deploy` (`needs: sync-and-build`) publicando no GitHub Pages.
- **Rationale**:
  - Atende estritamente à ordem pedida (`sync -> validar -> testes -> build -> commit/push -> Telegram -> deploy`).
  - Se `sync`, `validate-data`, `test:scripts` ou `build` falharem, o workflow aborta antes de qualquer commit/push, notificação no Telegram ou deploy.
  - O passo adicional de commit do `registry/` após o Telegram garante que `registry/downloads_registry.json` (atualizado por `notify-telegram.js` e `schedule-reminders.js`) não seja perdido, evitando notificações duplicadas no dia seguinte.
  - Pushes feitos com `GITHUB_TOKEN` no GitHub Actions não disparam recursivamente o gatilho `on.push`.
- **Alternatives considered**:
  - *Fazer commit apenas antes do Telegram (sem salvar `registry/` depois)*: rejeitado porque as alterações em `registry/downloads_registry.json` feitas pelo Telegram seriam descartadas, causando envio duplicado diário.
  - *Fazer commit apenas depois do Telegram*: rejeitado porque caso o Telegram falhe por instabilidade externa, os dados já validados e compilados não seriam commitados, além de contrariar a ordem explícita `commit/push -> Telegram`.
