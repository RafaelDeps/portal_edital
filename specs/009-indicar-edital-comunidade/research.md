# Research: Indicação de Editais pela Comunidade

**Feature**: `specs/009-indicar-edital-comunidade` | **Date**: 2026-11-25

## 1. Pré-preenchimento de GitHub Issue Forms YAML via URL

- **Decision**: Usar `.github/ISSUE_TEMPLATE/indicar-edital.yml` com `id`s explícitos (`link_oficial`, `orgao`, `prazo`, `observacoes`) e montar a URL de abertura com `URLSearchParams` em `https://github.com/RafaelDeps/portal_edital/issues/new?template=indicar-edital.yml&labels=indicacao-edital&title=...&link_oficial=...&orgao=...&prazo=...&observacoes=...`.
- **Rationale**:
  - O GitHub Issue Forms preenche automaticamente cada campo cujo `id` no YAML corresponde ao nome do query parameter na URL `/issues/new?template=<arquivo>.yml`.
  - Não exige backend, banco de dados nem armazenamento de dados pessoais no portal estático (SSG-First + LGPD).
  - Reaproveita o mecanismo já familiar no portal (`src/pages/contribua/index.astro` já direciona para `https://github.com/RafaelDeps/portal_edital/issues/new`).
- **Alternatives considered**:
  - *Formulário próprio com serverless/API*: rejeitado por violar SSG-First e adicionar custo operacional/moderação/LGPD (usuário escolheu expressamente Opção A).
  - *Template Markdown (`.md`) sem Issue Form YAML*: rejeitado porque não impõe campos obrigatórios estruturados nem permite pré-preenchimento individual por campo via query params.

## 2. Helper Puro Compartilhado (`src/utils/indicarEdital.js`)

- **Decision**: Extrair `validateIndicacao` e `buildIndicarEditalUrl` em `src/utils/indicarEdital.js`, importado pelo `<script>` da página `src/pages/contribua/index.astro` (empacotado automaticamente pelo Vite/Astro) e testado diretamente em `tests/scripts/indicar-edital.test.js`.
- **Rationale**:
  - Segue o mesmo padrão bem-sucedido de `src/utils/status.js` (Issue #7) e `src/utils/category.js`.
  - Permite cobertura 100% determinística da validação de URL (`http:`/`https:`), codificação de caracteres especiais e omissão de campos opcionais vazios via Node.js Test Runner.
- **Alternatives considered**:
  - *Colocar toda a lógica inline no `<script is:inline>` do `.astro`*: rejeitado por dificultar testes unitários diretos em `npm run test:scripts`.

## 3. UX Acessível e Testabilidade do Formulário em `src/pages/contribua/index.astro`

- **Decision**:
  - Usar `<form novalidate data-testid="indicar-edital-form">` com validação customizada acessível (`role="alert"`, `aria-invalid`, mensagens claras em português) e sincronização dinâmica de um link `data-testid="indicar-github-link"` + botão submit `data-testid="indicar-submit"` que abre o link em nova aba (`window.open(url, '_blank', 'noopener,noreferrer')`) quando válido.
  - Manter também um link direto de fallback (`data-testid="indicar-link-direto"`) para `${repoIssues}?template=indicar-edital.yml` caso o usuário queira abrir direto no GitHub sem preencher no portal.
- **Rationale**:
  - `novalidate` permite controle completo sobre mensagens de erro acessíveis e testáveis via Playwright (evitando popups nativos inconsistentes entre browsers).
  - Expor a URL montada em `data-testid="indicar-github-link"` (atualizada ao digitar/submeter) permite verificar facilmente em E2E sem depender de acesso externo ao `github.com`.
- **Alternatives considered**:
  - *Redirecionar na mesma aba*: rejeitado porque o usuário perderia o contexto do portal e quebraria o padrão `target="_blank" rel="noopener noreferrer"` dos demais links da página.
