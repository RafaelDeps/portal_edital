# Implementation Plan: Status efetivo de editais vencidos e selo "fechando" (Issue #7)

**Branch**: `fix/7-status-editais-vencidos` | **Date**: 2026-11-25 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/006-status-editais-vencidos/spec.md`

## Summary

Centralizar o cálculo de status efetivo em `src/utils/status.js` (removendo fallback para `aberto`, tratando `data_encerramento < hoje` como `encerrado` e `0..7` dias como `fechando`), aplicá-lo no `transform` do schema em `src/content/config.ts`, ajustar `src/pages/index.astro`, `src/layouts/BaseLayout.astro` e `src/lib/editalStatus.ts`, e cobrir com testes unitários e E2E.

## Technical Context

**Language/Version**: JavaScript/TypeScript, Astro 5.17, Tailwind CSS v4  
**Primary Dependencies**: Astro Content Collections (Zod), Node.js Test Runner, Playwright  
**Storage**: Arquivos JSON em `data/`  
**Testing**: `npm run test:scripts` + `tests/e2e/listar_editais.spec.ts` + `npm run build`  
**Target Platform**: Site estático (GitHub Pages) + navegador cliente  
**Project Type**: Aplicação web estática (SSG)  
**Performance Goals**: Sem overhead perceptível no build ou no carregamento da página  
**Constraints**: Retrocompatibilidade com o vocabulário de status do coletor; não versionar artefatos do SpecKit  
**Scale/Scope**: 5 arquivos em `src/` + 2 arquivos de teste

## Constitution Check

- [x] **I. SSG-First e Dados JSON**: Cálculo principal em tempo de build via Content Collections (`src/content/config.ts`).
- [x] **II. Testes Automatizados e BDD**: Testes unitários em `tests/scripts/status-utils.test.js` + teste E2E em `tests/e2e/listar_editais.spec.ts`.
- [x] **III. Acessibilidade (WCAG AA)**: Cores e contraste dos selos `encerrado` e `fechando` mantidos no padrão Tailwind do portal.
- [x] **IV. Segurança e Credenciais**: Sem impacto em credenciais.
- [x] **V. Isolamento no Fork e SpecKit Local**: Branch `fix/7-status-editais-vencidos`; arquivos SpecKit apenas locais.

*Post-Design Re-check*: Todos os gates aprovados sem violações.

## Project Structure

### Documentation (this feature — local only, not committed)

```text
specs/006-status-editais-vencidos/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── spec.md
└── checklists/
    └── requirements.md
```

### Source Code (repository root)

```text
src/
├── utils/status.js                # STATUS_VALUES, FECHANDO_DAYS_THRESHOLD, normalizeStatus, getEffectiveStatus
├── lib/editalStatus.ts            # Reexporta getEffectiveStatus de ../utils/status.js
├── content/config.ts              # Aplica getEffectiveStatus no transform do schema
├── pages/index.astro              # Filtra status === 'aberto' || status === 'fechando'
└── layouts/BaseLayout.astro       # Script cliente applyEffectiveStatus (vencido -> encerrado, <=7d -> fechando)
tests/
├── scripts/status-utils.test.js   # Testes unitários de normalização e cálculo por prazo
└── e2e/listar_editais.spec.ts     # Teste E2E validando ausência de vencidos na home
```

## Complexity Tracking

Nenhuma violação da constituição.
