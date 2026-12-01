# Implementation Plan: Higiene do Repositório, Identidade do Pacote e Controle de Concorrência em Publicações

**Branch**: `chore/9-higiene-repo-concurrency-actions` | **Date**: 2026-11-25 | **Spec**: [spec.md](file:///home/thiagodeps/portal_edital/specs/008-higiene-repo-concurrency-actions/spec.md)

**Input**: Feature specification from `/specs/008-higiene-repo-concurrency-actions/spec.md`

## Summary

Remover do índice Git os 57 arquivos gerados/residuais em `test-results/`, `playwright-report/` e `agreeable-aurora/` adicionando-os ao `.gitignore`; renomear o pacote de `agreeable-aurora` para `portal_edital` em `package.json` e `package-lock.json`; adicionar controle de concorrência (`group: "pages"`, `cancel-in-progress: false`) e atualizar `actions/checkout` e `actions/setup-node` para `v5` em `.github/workflows/deploy.yml` e `.github/workflows/daily-sync-deploy.yml`, cobrindo essas invariantes com testes automatizados em `tests/scripts/validate-data.test.js`.

## Technical Context

**Language/Version**: JSON, YAML (GitHub Actions), Git config (`.gitignore`), JavaScript ESM (Node.js 20+ para testes)

**Primary Dependencies**: Nenhuma nova dependência (apenas `npm`, `git` e Node.js Test Runner existentes)

**Storage**: N/A

**Testing**: Node.js Test Runner (`npm run test:scripts`), `git ls-files`, `npm ci --dry-run`, `node scripts/validate-data.js` e `npm run build`

**Target Platform**: Linux (local e GitHub Actions `ubuntu-latest`)

**Project Type**: Portal estático Astro 5 (SSG) com workflows GitHub Actions

**Performance Goals**: N/A (manutenção de repositório e CI/CD)

**Constraints**: Não apagar arquivos locais com `git rm --cached`; preservar ordem segura do `daily-sync-deploy.yml` (Issue #8); manter artefatos do SpecKit apenas locais (não commitados)

**Scale/Scope**: 5 arquivos de configuração/workflow (`.gitignore`, `package.json`, `package-lock.json`, `.github/workflows/deploy.yml`, `.github/workflows/daily-sync-deploy.yml`) + 57 remoções do índice Git + testes em `tests/scripts/validate-data.test.js`

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **Princípio I (SSG-First e JSON como fonte única da verdade)**: ✅ PASS — Não altera arquitetura SSG nem dados em `data/`.
- **Princípio II (Testes Automatizados e BDD)**: ✅ PASS — Adiciona asserções automatizadas em `tests/scripts/validate-data.test.js` para `concurrency` e versões `v5` dos workflows, além de validar `package.json`/`package-lock.json`.
- **Princípio III (Acessibilidade WCAG AA)**: ✅ N/A / PASS — Não altera interface do portal.
- **Princípio IV (Segurança e Proteção de Credenciais)**: ✅ PASS — Evita exposição/acúmulo de artefatos gerados no repositório e mantém actions atualizadas (`v5`).
- **Princípio V (Versionamento Isolado no Fork e Artefatos Locais do SpecKit)**: ✅ PASS — Branch `chore/9-higiene-repo-concurrency-actions`; artefatos SpecKit mantidos exclusivamente locais; remoção explícita de `test-results/` e `playwright-report/` conforme Quality Gates da Constituição.

*Post-Design Re-Check*: Todos os princípios permanecem em conformidade sem violações.

## Project Structure

### Documentation (this feature)

```text
specs/008-higiene-repo-concurrency-actions/
├── plan.md              # Este plano
├── research.md          # Decisões técnicas
├── data-model.md        # Entradas e campos alterados
├── quickstart.md        # Guia de verificação
└── tasks.md             # Criado por /speckit-tasks
```

### Source Code (repository root)

```text
.gitignore                                 # Adiciona test-results/, playwright-report/, agreeable-aurora/
package.json                               # name: "portal_edital"
package-lock.json                          # name + packages[""].name: "portal_edital"
.github/workflows/deploy.yml               # concurrency (pages, false) + checkout@v5 + setup-node@v5
.github/workflows/daily-sync-deploy.yml    # concurrency (pages, false) + checkout@v5 + setup-node@v5
tests/scripts/validate-data.test.js        # Asserções de concurrency, v5 e nome do pacote
```

**Structure Decision**: Alterações pontuais na raiz do repositório e em `.github/workflows/`, reaproveitando a suíte de testes de scripts existente.

## Complexity Tracking

Nenhuma violação da Constituição. Tabela não aplicável.
