# Research: Publicação Automatizada do Portal no GitHub Pages

**Feature**: `014-deploy-github-pages`  
**Date**: 2026-12-01

## 1. Versão do Node.js no Runner do GitHub Actions

- **Decision**: Atualizar `node-version` de `20` para `22` em `.github/workflows/deploy.yml` (e alinhar com o ambiente local `v22.22.1`).
- **Rationale**: A dependência `pdfjs-dist@^6.5.438` (em `package.json`) declara explicitamente `"engines": { "node": ">=22.13.0 || >=24" }`. Manter Node 20 no runner de CI gera alertas `EBADENGINE` e risco real de quebra em build/testes no GitHub Actions. Node 22 LTS satisfaz todas as dependências (Astro 5, Pagefind, Playwright e `pdfjs-dist`).
- **Alternatives considered**:
  - Manter Node 20: rejeitado por incompatibilidade com `pdfjs-dist` v6.
  - Usar Node 24: rejeitado por ser mais recente que o ambiente LTS local (`v22.22.1`) atualmente validado no repositório.

## 2. Separação de Gatilhos entre `deploy.yml` e `daily-sync-deploy.yml`

- **Decision**: Manter `push` para `main` e `pull_request` para `main` (além de `workflow_dispatch`) em `.github/workflows/deploy.yml`, removendo o bloco `push:` de `.github/workflows/daily-sync-deploy.yml` (que passa a rodar exclusivamente por `schedule` e `workflow_dispatch`).
- **Rationale**: Atualmente ambos os workflows escutam `push` em `data/*.json`, causando execuções duplicadas simultâneas sempre que editais são atualizados na `main`. Remover `push:` do workflow diário elimina corrida e desperdício de minutos de CI, mantendo o grupo de concorrência compartilhado `pages` (`cancel-in-progress: false`) entre ambos para o caso de um cron coincidir com um push manual.
- **Alternatives considered**:
  - Manter ambos os triggers `push`: rejeitado por violar `FR-002` e gerar execuções redundantes.
  - Consolidar tudo em um único arquivo YAML: rejeitado por misturar permissões (`contents: write` e segredos do Telegram são necessários apenas no sync diário, violando menor privilégio `FR-010` no fluxo de deploy).

## 3. Validação de Pull Requests Sem Publicação e Isolamento de Concorrência

- **Decision**:
  - Adicionar `pull_request: branches: [ main ]` com o mesmo filtro `paths:` de `push` em `.github/workflows/deploy.yml` (incluindo `.github/workflows/deploy.yml` nos caminhos monitorados).
  - Restringir o upload de artefato (`actions/upload-pages-artifact@v3`) e o job `deploy` com `if: github.event_name != 'pull_request'`.
  - Configurar `concurrency` dinâmica no workflow:
    - Para eventos de deploy (`push`, `workflow_dispatch`): `group: pages`, `cancel-in-progress: false`.
    - Para `pull_request`: `group: pr-validate-${{ github.event.pull_request.number }}`, `cancel-in-progress: true`.
- **Rationale**: Garante que PRs nunca bloqueiem nem disputem a fila de produção (`pages`), cancela execuções obsoletas do mesmo PR quando novos commits chegam, e impede qualquer envio de artefato ou deploy de código não revisado (`FR-007`, `FR-009`).
- **Alternatives considered**:
  - `concurrency` estática `group: pages` para todos os eventos: rejeitado porque PRs entrariam na mesma fila de produção e atrasariam deploys da `main`.
  - Criar um workflow separado `ci.yml` só para PRs: rejeitado porque duplicaria a definição dos portões de qualidade e violaria a diretriz de manter um único fluxo coeso para validação + publicação (`FR-002`).

## 4. Ordem dos Portões de Qualidade e Otimização de Tempo (≤ 10 min)

- **Decision**: Executar os portões de qualidade na seguinte ordem determinística dentro do job `build`:
  1. `npm ci` (instalação determinística com cache npm)
  2. `node scripts/validate-data.js` (validação de schema dos editais)
  3. `npm run test:scripts` (testes unitários dos scripts — atualmente ausente no `deploy.yml` e obrigatório pela Constituição)
  4. `npm run build` (empacotamento de dados + build estático Astro com variáveis `PUBLIC_*` opcionais)
  5. `npx pagefind --site dist` (geração do índice de busca estático)
  6. `npx playwright install --with-deps chromium` (instala apenas Chromium, único projeto configurado em `playwright.config.ts`)
  7. `npx playwright test` (testes E2E/BDD da interface)
  8. `actions/upload-pages-artifact@v3` (somente quando `github.event_name != 'pull_request'`)
- **Rationale**:
  - Falha rápida: validações e testes unitários rodam em segundos antes do build e do Playwright.
  - `npm ci` garante reprodutibilidade estrita com `package-lock.json`.
  - Instalar apenas `chromium` (em vez de todos os navegadores) reduz o tempo de setup do Playwright em ~60–70%, garantindo folga em relação à meta `SC-002` (≤ 10 minutos).
- **Alternatives considered**:
  - `npm install`: rejeitado por poder divergir do lockfile.
  - `npx playwright install --with-deps` (todos os browsers): rejeitado por baixar Firefox e WebKit sem uso (`playwright.config.ts` executa apenas `chromium`).

## 5. Princípio do Menor Privilégio e Exibição da URL Publicada

- **Decision**:
  - Definir `permissions: { contents: read }` no nível do workflow `deploy.yml`.
  - Conceder `pages: write` e `id-token: write` exclusivamente no job `deploy` (que nunca executa em `pull_request`).
  - Usar `actions/deploy-pages@v4` com `environment: { name: github-pages, url: ${{ steps.deployment.outputs.page_url }} }` e registrar a URL no `$GITHUB_STEP_SUMMARY` do job `deploy`.
- **Rationale**: Atende estritamente `FR-010` (menor privilégio, sem `contents: write` e sem elevar permissões no job que executa código de PR) e `FR-012` (URL publicada visível imediatamente no resumo da execução).
- **Alternatives considered**:
  - Declarar `pages: write` e `id-token: write` no nível raiz do workflow: rejeitado porque o job `build` (que roda em PRs) não precisa dessas permissões.

## 6. Estratégia de Testes Automatizados para os Workflows

- **Decision**: Criar `tests/scripts/deploy-workflow.test.js` usando `node:test` e `node:assert/strict` (executado automaticamente por `npm run test:scripts`) para validar estruturalmente `.github/workflows/deploy.yml`, `.github/workflows/daily-sync-deploy.yml` e `astro.config.mjs`.
- **Rationale**: Atende ao Princípio II da Constituição sem introduzir novas dependências no `package.json`, garantindo que triggers, ordem dos portões de qualidade, guarda de PR, concorrência, permissões e variáveis públicas não sofram regressões.
- **Alternatives considered**:
  - Adicionar dependência externa de parser YAML (`js-yaml`): desnecessário para validações diretas e evitado para manter o `package.json` enxuto.
