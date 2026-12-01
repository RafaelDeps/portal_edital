# Implementation Plan: Validação Completa de Esquema e Ordem Segura do Fluxo Diário

**Branch**: `fix/8-validacao-schema-ordem-workflow` | **Date**: 2026-11-25 | **Spec**: [spec.md](file:///home/thiagodeps/portal_edital/specs/007-validacao-schema-ordem-workflow/spec.md)

**Input**: Feature specification from `/specs/007-validacao-schema-ordem-workflow/spec.md`

## Summary

Reforçar `scripts/validate-data.js` para validar o esquema completo de cada JSON em `data/` de forma equivalente a `src/content/config.ts` (campos obrigatórios, URL `http`/`https` em `link`, `status` válido via vocabulário centralizado em `src/utils/status.js`, `cronograma` e `tags` opcionais), reportando arquivo e campo exatos em cada erro e exportando funções testáveis via Node.js Test Runner. Em paralelo, reordenar `.github/workflows/daily-sync-deploy.yml` para executar `sync -> validar -> testes -> build (+ Pagefind) -> commit/push -> Telegram (+ persistência do registry) -> deploy` e renomear passos enganosos como `"Sync data from FAPES"`.

## Technical Context

**Language/Version**: JavaScript (ESM, `"type": "module"`) em Node.js 20+, YAML (GitHub Actions)

**Primary Dependencies**: Node.js built-ins (`fs`, `path`, `url`, `node:test`, `node:assert/strict`); reuso de `src/utils/status.js` (zero novas dependências externas)

**Storage**: Arquivos JSON estáticos em `data/` e registro em `registry/downloads_registry.json`

**Testing**: Node.js Test Runner (`npm run test:scripts` -> `node --test tests/scripts/*.test.js`) e verificação de build (`npm run build`)

**Target Platform**: Linux (local e GitHub Actions `ubuntu-latest`)

**Project Type**: Portal estático Astro 5 (SSG) com scripts de automação Node.js e workflow GitHub Actions

**Performance Goals**: Validação de todos os JSONs em `data/` (~60–500 arquivos) em menos de 1 segundo

**Constraints**: Sem novas dependências; compatibilidade total com os 58 JSONs atuais em `data/` e com o contrato de `src/content/config.ts`; artefatos SpecKit estritamente locais (não commitados)

**Scale/Scope**: 4 arquivos de produção/workflow (`src/utils/status.js`, `scripts/validate-data.js`, `.github/workflows/daily-sync-deploy.yml`) + 2 arquivos de testes (`tests/scripts/validate-data.test.js`, `tests/scripts/status-utils.test.js`)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **Princípio I (SSG-First e JSON como fonte única da verdade)**: ✅ PASS — Mantém SSG puro e alinha o validador CLI diretamente ao contrato de `src/content/config.ts` e `src/utils/status.js`.
- **Princípio II (Testes Automatizados e BDD)**: ✅ PASS — Toda a lógica de validação e o novo helper `isValidStatusInput` serão cobertos por testes unitários em `tests/scripts/validate-data.test.js` e `tests/scripts/status-utils.test.js` (sem alterações de UI, portanto sem necessidade de novos cenários Playwright).
- **Princípio III (Acessibilidade WCAG AA)**: ✅ N/A / PASS — Não altera interface do portal.
- **Princípio IV (Segurança e Proteção de Credenciais)**: ✅ PASS — Valida protocolo `http:`/`https:` em `link`, não expõe segredos e impede notificações/commits com dados corrompidos.
- **Princípio V (Versionamento Isolado no Fork e Artefatos Locais do SpecKit)**: ✅ PASS — Branch `fix/8-validacao-schema-ordem-workflow`, commit apenas de arquivos do projeto, `.specify/` e `specs/` mantidos locais.
- **Development Workflow & Quality Gates**: ✅ PASS — Reordena explicitamente o workflow diário para a ordem segura exigida pela Constituição.

*Post-Design Re-Check*: Todos os 5 princípios permanecem em conformidade após Phase 0 e Phase 1, sem violações.

## Project Structure

### Documentation (this feature)

```text
specs/007-validacao-schema-ordem-workflow/
├── plan.md              # Este plano
├── research.md          # Decisões técnicas e alternativas avaliadas
├── data-model.md        # Contrato de campos e estrutura de erros
├── quickstart.md        # Guia rápido de verificação
├── contracts/
│   └── validate-data-contract.md
└── tasks.md             # Criado por /speckit-tasks
```

### Source Code (repository root)

```text
src/
└── utils/
    └── status.js                      # Exporta isValidStatusInput(value)

scripts/
└── validate-data.js                   # Validador completo de schema + CLI

.github/
└── workflows/
    └── daily-sync-deploy.yml          # Ordem segura e nomes fiéis das etapas

tests/
└── scripts/
    ├── status-utils.test.js           # Testes para isValidStatusInput
    └── validate-data.test.js          # Testes unitários do validador de schema e workflow
```

**Structure Decision**: Projeto único existente em Astro + scripts Node ESM; sem novos diretórios além dos arquivos de teste em `tests/scripts/`.

## Complexity Tracking

Nenhuma violação da Constituição. Tabela não aplicável.
