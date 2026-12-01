# Implementation Plan: Configurar o fork do Portal de Editais (Issue #2)

**Branch**: `fix/2-configurar-fork` | **Date**: 2026-11-25 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/001-configurar-fork/spec.md`

## Summary

Redirecionar a sincronização diária e todas as URLs de produção do repositório para o fork `RafaelDeps/portal_edital` e o coletor `RafaelDeps/retrieve_edital`, centralizando `PORTAL_URL` em `scripts/config.js` para `scripts/notify-telegram.js` e `scripts/schedule-reminders.js`, mantendo os secrets do Telegram desativados até a conclusão das Issues #4 e #5.

## Technical Context

**Language/Version**: JavaScript (Node.js 20/22 ESM), Astro 5.17, YAML (GitHub Actions)  
**Primary Dependencies**: Astro, Tailwind CSS v4, Node.js built-in test runner (`node --test`)  
**Storage**: Arquivos JSON em `data/` e `registry/` (sem alterações de dados nesta issue)  
**Testing**: `npm run test:scripts`, `npm run build` e auditoria por `grep`  
**Target Platform**: GitHub Actions (Ubuntu) + GitHub Pages (`https://rafaeldeps.github.io/portal_edital/`)  
**Project Type**: Site estático (SSG) + scripts CLI de automação  
**Performance Goals**: Sem impacto no tempo de build estático (~1–2s)  
**Constraints**: Alterações cirúrgicas para não conflitar com Issues #3 e #4; não cadastrar secrets do Telegram; não versionar artefatos do SpecKit  
**Scale/Scope**: 7 arquivos editados + 1 arquivo novo (`scripts/config.js`)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- [x] **I. SSG-First e Dados JSON**: Mantém Astro 5 SSG intacto; ajusta apenas `site` em `astro.config.mjs` e links estáticos.
- [x] **II. Testes Automatizados e BDD**: Execução de `npm run test:scripts` e `npm run build` obrigatória antes do commit.
- [x] **III. Acessibilidade (WCAG AA)**: Nenhuma regressão em contraste, labels ou semântica nos links atualizados.
- [x] **IV. Segurança e Credenciais**: Nenhuma credencial adicionada; secrets do Telegram permanecem adiados até #4 e #5.
- [x] **V. Isolamento no Fork e SpecKit Local**: Branch `fix/2-configurar-fork` a partir de `main`; apenas arquivos do projeto serão commitados (`.specify/`, `.agents/skills/speckit-*` e `specs/` permanecem apenas locais).

*Post-Design Re-check*: Todos os gates aprovados sem violações.

## Project Structure

### Documentation (this feature — local only, not committed)

```text
specs/001-configurar-fork/
├── plan.md              # Este arquivo
├── research.md          # Decisões técnicas (Phase 0)
├── data-model.md        # Entidades de configuração (Phase 1)
├── quickstart.md        # Guia de validação local e pós-merge (Phase 1)
├── spec.md              # Especificação da Issue #2
└── checklists/
    └── requirements.md  # Checklist de qualidade da spec
```

### Source Code (repository root)

```text
.github/
├── ISSUE_TEMPLATE/
│   └── config.yml                 # Atualizar link de documentação para RafaelDeps/portal_edital
└── workflows/
    └── daily-sync-deploy.yml      # Trocar git clone para RafaelDeps/retrieve_edital.git
astro.config.mjs                   # Atualizar site para https://rafaeldeps.github.io
scripts/
├── config.js                      # NOVO: centralizar PORTAL_URL com loadEnv()
├── notify-telegram.js             # Importar PORTAL_URL de ./config.js
└── schedule-reminders.js          # Importar PORTAL_URL de ./config.js
src/
├── components/
│   └── Header.astro               # Atualizar links GitHub (desktop e mobile)
└── pages/
    └── contribua/
        └── index.astro            # Atualizar repo e repoIssues
```

**Structure Decision**: Manter a estrutura existente de projeto único (Astro SSG na raiz + `scripts/`), adicionando apenas `scripts/config.js` para centralizar `PORTAL_URL`.

## Complexity Tracking

Nenhuma violação da constituição.
