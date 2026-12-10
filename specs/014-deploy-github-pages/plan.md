# Implementation Plan: Publicação Automatizada do Portal no GitHub Pages

**Branch**: `014-deploy-github-pages` | **Date**: 2026-12-01 | **Spec**: [spec.md](file:///home/thiagodeps/portal_edital/specs/014-deploy-github-pages/spec.md)

**Input**: Feature specification from `/specs/014-deploy-github-pages/spec.md`

## Summary

Revisar e aprimorar o workflow de publicação no GitHub Pages (`.github/workflows/deploy.yml`) no repositório base `RafaelDeps/portal_edital`, adicionando validação automática de Pull Requests contra a `main` sem publicar, incorporando os portões de qualidade completos exigidos pela Constituição (incluindo `npm run test:scripts`, `npm ci`, Node 22 compatível com `pdfjs-dist` v6 e instalação otimizada apenas do Chromium para Playwright), aplicando princípio do menor privilégio por job, isolando a concorrência de PRs da fila de produção (`pages`) e eliminando o disparo duplicado por `push` em `.github/workflows/daily-sync-deploy.yml`. A integridade contratual dos workflows será coberta por testes automatizados via Node.js Test Runner (`tests/scripts/deploy-workflow.test.js`).

## Technical Context

**Language/Version**: YAML (GitHub Actions), Node.js 22 LTS (`>=22.13.0`, ESM `"type": "module"`), Astro 5.17.1  
**Primary Dependencies**: GitHub Actions (`actions/checkout@v5`, `actions/setup-node@v5`, `actions/upload-pages-artifact@v3`, `actions/deploy-pages@v4`), Astro 5, Pagefind 1.4, Playwright (`@playwright/test`), `pdfjs-dist` 6.5  
**Storage**: N/A (site estático SSG gerado a partir de `data/*.json` em `./dist` e publicado no ambiente `github-pages`)  
**Testing**: Node.js Test Runner (`npm run test:scripts`) + Playwright E2E (`npx playwright test`) + validação de dados (`node scripts/validate-data.js`)  
**Target Platform**: GitHub Actions (`ubuntu-latest`) → GitHub Pages (`https://rafaeldeps.github.io/portal_edital`)  
**Project Type**: Static Web Application (SSG) + CI/CD Automation Workflows  
**Performance Goals**: Ciclo completo de validação, build, indexação, testes E2E e deploy concluído em ≤ 10 minutos (`SC-002`)  
**Constraints**: Menor privilégio (`contents: read` no workflow; `pages: write` e `id-token: write` apenas no job `deploy`), sem commits de volta no repositório pelo fluxo de deploy, zero segredos expostos no bundle estático, sem disparo duplicado com `daily-sync-deploy.yml`  
**Scale/Scope**: 2 arquivos de workflow ajustados (`.github/workflows/deploy.yml` e `.github/workflows/daily-sync-deploy.yml`) + 1 suíte de testes unitários de contrato (`tests/scripts/deploy-workflow.test.js`)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Princípio / Gate | Status (Pré-Design) | Status (Pós-Design) | Evidência / Conformidade |
| ---------------- | ------------------- | ------------------- | ------------------------ |
| **I. SSG-First e Dados JSON como Fonte Única** | PASS | PASS | Mantém build 100% estático (Astro 5 + Pagefind) sem SSR, validando `data/*.json` via `scripts/validate-data.js` antes do build. |
| **II. Testes Automatizados e BDD (NON-NEGOTIABLE)** | PASS | PASS | Adiciona `npm run test:scripts` ao `deploy.yml`, mantém `npx playwright test` e cria `tests/scripts/deploy-workflow.test.js` no Node.js Test Runner. |
| **III. Acessibilidade Obrigatória (WCAG AA)** | PASS | PASS | Nenhuma alteração visual; preserva suporte opcional a `PUBLIC_USERWAY_ACCOUNT_ID` e testes E2E existentes. |
| **IV. Segurança e Proteção de Credenciais** | PASS | PASS | Usa apenas `vars.PUBLIC_*` (nunca `secrets.*`), aplica menor privilégio (`contents: read` global; `pages: write` e `id-token: write` somente no job `deploy`) e nunca publica código de PR. |
| **V. Versionamento Isolado no Fork e Artefatos Locais do SpecKit** | PASS | PASS | Target explícito no fork `RafaelDeps/portal_edital`; artefatos de `specs/` e `.specify/` permanecem apenas locais (não commitados). |
| **Development Workflow & Quality Gates** | PASS | PASS | Ordem segura preservada: `validate-data` → `test:scripts` → `build` → `pagefind` → `playwright` → `upload-pages-artifact` → `deploy-pages`. |

Nenhuma violação identificada; nenhuma justificativa de complexidade necessária.

## Project Structure

### Documentation (this feature)

```text
specs/014-deploy-github-pages/
├── plan.md                        # Este arquivo (/speckit-plan)
├── research.md                    # Decisões técnicas e pesquisa (Phase 0)
├── data-model.md                  # Entidades operacionais e máquina de estados (Phase 1)
├── quickstart.md                  # Guia de validação local e no GitHub Actions (Phase 1)
├── contracts/
│   └── workflow-contract.md       # Contrato dos workflows de deploy e sync (Phase 1)
└── tasks.md                       # Lista de tarefas (/speckit-tasks — ainda não criado)
```

### Source Code (repository root)

```text
.github/
└── workflows/
    ├── deploy.yml                 # Aprimorado: PR validate + main/manual deploy + Node 22 + test:scripts + least privilege
    └── daily-sync-deploy.yml      # Ajustado: remove trigger push duplicado, mantém schedule + workflow_dispatch + concurrency pages

tests/
└── scripts/
    └── deploy-workflow.test.js    # Novo: valida contrato estrutural de deploy.yml, daily-sync-deploy.yml e astro.config.mjs
```

**Structure Decision**: A feature atua diretamente sobre os workflows já existentes em `.github/workflows/` e adiciona testes de contrato em `tests/scripts/` seguindo exatamente o padrão do repositório (Node.js Test Runner executado por `npm run test:scripts`), sem criar novas pastas ou dependências externas.

## Complexity Tracking

> Sem violações à Constituição — tabela não aplicável.
