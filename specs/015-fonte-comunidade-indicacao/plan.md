# Implementation Plan: Página de Editais da Instituição na Indicação e Origem de Fonte da Comunidade

**Branch**: `feat/20-fonte-comunidade-indicacao` | **Date**: 2026-12-10 | **Spec**: [spec.md](file:///home/thiagodeps/portal_edital/specs/015-fonte-comunidade-indicacao/spec.md)

**Input**: Feature specification from `/specs/015-fonte-comunidade-indicacao/spec.md`

## Summary

Implementar a Issue #20 no `portal_edital`:
1. Adicionar o campo opcional `pagina_editais` (`"Página de editais da instituição (opcional)"`) no formulário de indicação do GitHub (`.github/ISSUE_TEMPLATE/indicar-edital.yml`) e manter paridade na página `/contribua/` (`src/pages/contribua/index.astro` e `src/utils/indicarEdital.js`).
2. Adicionar suporte retrocompatível ao campo opcional/anulável `fonte_comunidade` (`{ dominio, instituicao, pagina_editais } | null`) em `src/content/config.ts` e `scripts/validate-data.js`, tratando chave ausente como `null` e preservando `fonte_key: "comunidade"` e a tag `"indicação da comunidade"`.
3. Exibir `"acompanhado em <domínio>"` no rodapé de `src/components/EditalCard.astro` como link externo seguro (`target="_blank"`, `rel="noopener noreferrer"`, `relative z-10`) para `fonte_comunidade.pagina_editais` quando preenchido, com cobertura de testes unitários, Gherkin e Playwright.

## Technical Context

**Language/Version**: TypeScript / JavaScript ESM (`"type": "module"`), Astro 5.17.1  
**Primary Dependencies**: Astro (`astro:content` / Zod), Tailwind CSS v4 (`@tailwindcss/vite`), Pagefind, Node.js standard library  
**Storage**: Arquivos JSON individuais em `data/` (fonte única da verdade)  
**Testing**: Node.js Test Runner (`npm run test:scripts`) e Playwright (`@playwright/test`) com cenários Gherkin em `docs/features/*.feature`  
**Target Platform**: Site estático (SSG) hospedado no GitHub Pages + GitHub Issue Templates  
**Project Type**: Aplicação Web Estática (SSG)  
**Performance Goals**: Zero impacto no tempo de build SSG; zero JavaScript extra no cliente para renderização dos cards  
**Constraints**: Conformidade WCAG AA (contraste 4.5:1 claro/escuro, foco visível), LGPD (sem coleta de dados pessoais no formulário), retrocompatibilidade 100% com JSONs históricos sem `fonte_comunidade`  
**Scale/Scope**: Portal estático com dezenas/centenas de editais em `data/` e 1 template de issue comunitária

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **I. SSG-First e Dados JSON como Fonte Única da Verdade**: PASS — Mantém SSG puro em Astro 5 e Tailwind v4; `fonte_comunidade` é lido exclusivamente dos JSONs em `data/` e validado em `src/content/config.ts`.
- **II. Testes Automatizados e BDD (NON-NEGOTIABLE)**: PASS — Inclui testes unitários via `npm run test:scripts` (`indicar-edital.test.js`, `validate-data.test.js`), atualização de `.feature` em `docs/features/` e testes E2E em Playwright com `data-testid`.
- **III. Acessibilidade Obrigatória (WCAG AA)**: PASS — Novo campo em `/contribua/` com `<label>` associado, `aria-invalid` e foco visível; link `"acompanhado em <domínio>"` em `EditalCard.astro` com contraste WCAG AA nos modos claro e escuro.
- **IV. Segurança e Proteção de Credenciais**: PASS — Sem credenciais; links externos usam `rel="noopener noreferrer"` e validação de protocolo `http://`/`https://` (bloqueando `javascript:`).
- **V. Versionamento Isolado no Fork e Artefatos Locais do SpecKit**: PASS — Planejado para branch `feat/20-fonte-comunidade-indicacao` no fork `RafaelDeps/portal_edital`, mantendo `.specify/` e `specs/` apenas locais.

*Post-Design Re-check*: Todos os contratos e modelos da Fase 1 preservam integralmente os Princípios I–V sem exceções ou violações.

## Project Structure

### Documentation (this feature)

```text
specs/015-fonte-comunidade-indicacao/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── checklists/
│   └── requirements.md
└── contracts/
    ├── indicar-edital-form.md
    └── edital-fonte-comunidade.md
```

### Source Code (repository root)

```text
.github/ISSUE_TEMPLATE/
└── indicar-edital.yml

scripts/
└── validate-data.js

src/
├── components/
│   └── EditalCard.astro
├── content/
│   └── config.ts
├── pages/
│   └── contribua/
│       └── index.astro
└── utils/
    └── indicarEdital.js

docs/features/
├── indicar_edital.feature
└── listar_editais.feature

tests/
├── e2e/
│   ├── indicar_edital.spec.ts
│   └── listar_editais.spec.ts
└── scripts/
    ├── indicar-edital.test.js
    └── validate-data.test.js
```

**Structure Decision**: Utilizar a estrutura existente do portal Astro SSG (`src/`, `scripts/`, `.github/ISSUE_TEMPLATE/`, `docs/features/` e `tests/`), sem criar novos diretórios ou pacotes.

## Complexity Tracking

Nenhuma violação à Constituição identificada; não há complexidade adicional a justificar.
