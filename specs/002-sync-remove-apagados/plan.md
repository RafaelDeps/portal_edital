# Implementation Plan: Sincronização espelhada de editais (Issue #3)

**Branch**: `fix/3-sync-remove-apagados` | **Date**: 2026-11-25 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/002-sync-remove-apagados/spec.md`

## Summary

Substituir o bloco `git clone + cp` em `.github/workflows/daily-sync-deploy.yml` por `scripts/sync-data.js` — um script Node.js ESM sem dependências externas que espelha `data/output/*.json` do coletor em `data/` (removendo arquivos apagados/renomeados), protege contra origem vazia ou falha de clone, limpa diretórios temporários em `finally` e garante no workflow que `git add data/ registry/` registre deleções.

## Technical Context

**Language/Version**: JavaScript (Node.js 20/22 ESM), YAML (GitHub Actions)  
**Primary Dependencies**: Módulos nativos do Node.js (`node:fs`, `node:path`, `node:os`, `node:child_process`, `node:url`) — zero pacotes novos  
**Storage**: Arquivos JSON em `data/` e `registry/downloads_registry.json`  
**Testing**: Node.js Test Runner (`npm run test:scripts`) + `npm run build`  
**Target Platform**: Linux (GitHub Actions e desenvolvimento local)  
**Project Type**: Script CLI de automação + workflow CI  
**Performance Goals**: Espelhamento local de ~600 arquivos em <1s  
**Constraints**: Não reordenar todo o workflow (escopo de #8); não alterar lógica interna dos scripts do Telegram (escopo de #4–#6); não commitar artefatos do SpecKit  
**Scale/Scope**: 1 script novo (`scripts/sync-data.js`), 1 suíte nova (`tests/scripts/sync-data.test.js`) e 1 workflow atualizado (`.github/workflows/daily-sync-deploy.yml`)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- [x] **I. SSG-First e Dados JSON**: `data/` permanece fonte única e passa a refletir fielmente o coletor.
- [x] **II. Testes Automatizados e BDD**: Suíte unitária completa em `tests/scripts/sync-data.test.js` executada por `npm run test:scripts`.
- [x] **III. Acessibilidade (WCAG AA)**: Sem impacto na interface.
- [x] **IV. Segurança e Credenciais**: Trava `minFiles >= 1` impede esvaziamento acidental de `data/`; sem credenciais no código.
- [x] **V. Isolamento no Fork e SpecKit Local**: Branch `fix/3-sync-remove-apagados` a partir de `fix/2-configurar-fork`; artefatos SpecKit mantidos apenas locais.

*Post-Design Re-check*: Todos os gates aprovados sem violações.

## Project Structure

### Documentation (this feature — local only, not committed)

```text
specs/002-sync-remove-apagados/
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
.github/workflows/
└── daily-sync-deploy.yml          # Setup Node antes do sync; chamar node scripts/sync-data.js; git add data/ registry/
scripts/
└── sync-data.js                   # NOVO: syncData() e syncFromRepo() com trava minFiles e cleanup em finally
tests/scripts/
└── sync-data.test.js              # NOVO: testes unitários e de compatibilidade com registry órfão
```

**Structure Decision**: Manter a separação entre `syncData()` (lógica pura testável no filesystem) e `syncFromRepo()` (orquestração de `git clone --depth 1` + remoção de pasta temporária em `finally`).

## Complexity Tracking

Nenhuma violação da constituição.
