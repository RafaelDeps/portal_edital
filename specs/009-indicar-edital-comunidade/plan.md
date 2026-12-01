# Implementation Plan: Indicação de Editais pela Comunidade

**Branch**: `feat/10-indicar-edital-comunidade` | **Date**: 2026-11-25 | **Spec**: [spec.md](file:///home/thiagodeps/portal_edital/specs/009-indicar-edital-comunidade/spec.md)

**Input**: Feature specification from `/specs/009-indicar-edital-comunidade/spec.md`

## Summary

Implementar a Opção A de indicação de editais pela comunidade: criar o GitHub Issue Form estruturado em `.github/ISSUE_TEMPLATE/indicar-edital.yml` (campos obrigatórios `link_oficial` e `orgao`, opcionais `prazo` e `observacoes`, label `indicacao-edital` e aviso LGPD sem coleta de dados pessoais), extrair a lógica de validação e construção de URL pré-preenchida em `src/utils/indicarEdital.js`, adicionar a seção acessível com formulário gráfico **"Indicar edital"** em `src/pages/contribua/index.astro`, e cobrir tudo com BDD em Gherkin (`docs/features/indicar_edital.feature`), testes unitários (`tests/scripts/indicar-edital.test.js`) e testes E2E Playwright (`tests/e2e/indicar_edital.spec.ts`).

## Technical Context

**Language/Version**: Astro 5, HTML/Tailwind CSS v4, JavaScript ESM (`src/utils/indicarEdital.js`), YAML (GitHub Issue Form), Gherkin, TypeScript (Playwright)

**Primary Dependencies**: Astro 5, Tailwind CSS v4, Node.js Test Runner (`node:test`), Playwright (`@playwright/test`) — zero novas dependências

**Storage**: N/A (estático SSG; submissões vão diretamente ao GitHub Issues)

**Testing**: `npm run test:scripts` (Node.js Test Runner) + `npx playwright test tests/e2e/indicar_edital.spec.ts` + `npm run build`

**Target Platform**: Navegadores web modernos (desktop e mobile, modo claro e escuro) + GitHub Issues

**Project Type**: Portal estático Astro 5 (SSG)

**Performance Goals**: Geração instantânea da URL no cliente (<10ms) sem requisições de rede

**Constraints**: SSG puro (sem backend), conformidade LGPD (zero dados pessoais), acessibilidade WCAG AA, artefatos SpecKit estritamente locais

**Scale/Scope**: 6 arquivos (`.github/ISSUE_TEMPLATE/indicar-edital.yml`, `src/utils/indicarEdital.js`, `src/pages/contribua/index.astro`, `docs/features/indicar_edital.feature`, `tests/scripts/indicar-edital.test.js`, `tests/e2e/indicar_edital.spec.ts`)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **Princípio I (SSG-First e JSON como fonte única da verdade)**: ✅ PASS — Mantém 100% SSG sem backend próprio nem frameworks JS extras.
- **Princípio II (Testes Automatizados e BDD)**: ✅ PASS — Inclui cenário Gherkin em `docs/features/indicar_edital.feature`, testes unitários em `tests/scripts/indicar-edital.test.js` e E2E Playwright em `tests/e2e/indicar_edital.spec.ts` usando `data-testid`.
- **Princípio III (Acessibilidade WCAG AA)**: ✅ PASS — `<label for>` explícitos, hierarquia `h1` → `h2`, `role="alert"`, `aria-invalid`, foco visível (`focus-visible:ring-2`) e contraste AA em modo claro e escuro.
- **Princípio IV (Segurança e Proteção de Credenciais + LGPD)**: ✅ PASS — Valida protocolo `http:`/`https:`, usa `noopener,noreferrer`, exibe aviso LGPD e não possui campos de dados pessoais.
- **Princípio V (Versionamento Isolado no Fork e Artefatos Locais do SpecKit)**: ✅ PASS — Branch `feat/10-indicar-edital-comunidade`; apenas arquivos da issue serão commitados.

*Post-Design Re-Check*: Todos os 5 princípios permanecem em conformidade sem violações.

## Project Structure

### Documentation (this feature)

```text
specs/009-indicar-edital-comunidade/
├── plan.md              # Este plano
├── research.md          # Decisões técnicas
├── data-model.md        # Contrato de campos e template YAML
├── quickstart.md        # Guia de verificação
├── contracts/
│   └── indicar-edital-contract.md
└── tasks.md             # Criado por /speckit-tasks
```

### Source Code (repository root)

```text
.github/
└── ISSUE_TEMPLATE/
    └── indicar-edital.yml             # GitHub Issue Form (Opção A)

src/
├── utils/
│   └── indicarEdital.js               # Validação + builder da URL pré-preenchida
└── pages/
    └── contribua/
        └── index.astro                # Seção e formulário gráfico "Indicar edital"

docs/
└── features/
    └── indicar_edital.feature         # Cenários BDD em Gherkin

tests/
├── scripts/
│   └── indicar-edital.test.js         # Testes unitários (helper + YAML)
└── e2e/
    └── indicar_edital.spec.ts         # Testes E2E Playwright da página /contribua/
```

**Structure Decision**: Segue fielmente a estrutura existente do repositório (`src/utils/`, `src/pages/contribua/`, `.github/ISSUE_TEMPLATE/`, `docs/features/`, `tests/scripts/`, `tests/e2e/`).

## Complexity Tracking

Nenhuma violação da Constituição. Tabela não aplicável.
