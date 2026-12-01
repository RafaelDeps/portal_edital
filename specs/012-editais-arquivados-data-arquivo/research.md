# Research: Suporte a Editais Arquivados (`data/arquivo/`) na Sincronização e no Portal

**Feature**: `specs/012-editais-arquivados-data-arquivo` | **Date**: 2026-11-26

## 1. Estratégia de Espelhamento Unificado em `data/` (Preservação de Slugs)

- **Decision**: Ler `data/output/*.json` e `data/arquivo/*.json` (quando existir) em `scripts/sync-data.js`, mesclar em um mapa único com precedência para `data/output/` em caso de colisão de nome, e espelhar todos os JSONs diretamente na raiz de `data/` no portal.
- **Rationale**:
  - O Astro `glob({ pattern: "**/*.json", base: "./data" })` gera o `id` (slug da rota `/editais/<slug>/`) a partir do caminho relativo dentro de `data/`. Se os arquivados fossem salvos em `data/arquivo/` no portal, um edital que migrasse de `data/output/foo.json` para `data/arquivo/foo.json` mudaria de `/editais/foo/` para `/editais/arquivo/foo/`, quebrando links externos e lembretes.
  - Espelhar tudo de forma plana em `data/` preserva 100% os slugs e garante compatibilidade automática e imediata com `scripts/validate-data.js`, `scripts/zip-data.js` (que passa a incluir todo o histórico sem duplicatas conforme Q2: A), `scripts/notify-telegram.js`, `scripts/schedule-reminders.js`, Pagefind e todas as coleções do Astro.
  - Na primeira sincronização dos ~160 arquivados do Horizon, `scripts/notify-telegram.js` já ignora silenciosamente editais com `status: 'encerrado'` ou `data_encerramento < hoje` (Issue #5 + Issue #7), evitando qualquer enxurrada no Telegram.
- **Alternatives considered**:
  - *Manter subpasta `data/arquivo/` dentro do portal e customizar `generateId` no Astro*: rejeitado porque exigiria adaptar também `validate-data.js`, `zip-data.js`, `notify-telegram.js`, `schedule-reminders.js` e `sync-data.js` para busca recursiva sem benefício adicional, já que o status efetivo (`encerrado`) já distingue ativos de encerrados.

## 2. Página Dedicada "Editais encerrados" (`/encerrados/`)

- **Decision**: Criar `src/pages/encerrados/index.astro` listando todos os editais com `data.status === 'encerrado'`, ordenados por `data_encerramento` decrescente (mais recentes primeiro, usando `parseLocalDate`), com busca client-side por texto/órgão/categoria e reutilização do componente `<EditalCard />`. Adicionar link `"Encerrados"` no `Header.astro` (desktop e mobile).
- **Rationale**: Atende diretamente à decisão Q1: A mantendo a página inicial (`/`) focada em oportunidades abertas/fechando e dando acesso rápido e acessível (WCAG AA) ao histórico completo.

## 3. Transparência no `dados-editais.zip` (`/dados/`)

- **Decision**: Manter `scripts/zip-data.js` empacotando todos os JSONs de `data/` (ativos + arquivados, conforme Q2: A) e atualizar o texto da página `src/pages/dados/index.astro` para informar claramente que o ZIP contém o histórico completo (exibindo a contagem total, ativos/fechando e encerrados).
- **Rationale**: Zero duplicação de código e total clareza para pesquisadores que baixam o dataset aberto.
