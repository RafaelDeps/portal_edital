# Implementation Plan: Suporte a Editais Arquivados (`data/arquivo/`) na Sincronização e no Portal

**Branch**: `feat/14-editais-arquivados-data-arquivo` | **Date**: 2026-11-26 | **Spec**: [spec.md](file:///home/thiagodeps/portal_edital/specs/012-editais-arquivados-data-arquivo/spec.md)

**Input**: Feature specification from `/specs/012-editais-arquivados-data-arquivo/spec.md`

## Summary

Atualizar `scripts/sync-data.js` para sincronizar tanto `data/output/` quanto `data/arquivo/` do coletor `RafaelDeps/retrieve_edital` de forma unificada na pasta `data/` do portal (com precedência para `data/output/` em caso de colisão e preservação 100% dos slugs `/editais/<slug>/` quando um edital é arquivado ou reaberto). Criar a página dedicada **"Editais encerrados"** em `src/pages/encerrados/index.astro` com link na navegação (`src/components/Header.astro`) e busca acessível, atualizar `src/pages/dados/index.astro` explicitando que `dados-editais.zip` inclui o histórico completo, e cobrir todos os fluxos com Gherkin (`docs/features/editais_encerrados.feature`) e testes automatizados em `tests/scripts/sync-data.test.js`.

## Technical Context

**Language/Version**: Node.js 20+ (ESM), Astro 5, Tailwind CSS v4, Gherkin

**Primary Dependencies**: Node.js built-ins (`node:fs`, `node:path`, `node:test`), Astro 5, `archiver` (já existente) — zero novas dependências

**Storage**: Arquivos JSON estáticos em `data/` e ZIP em `public/dados-editais.zip`

**Testing**: `npm run test:scripts` (`tests/scripts/sync-data.test.js`), `node scripts/validate-data.js` e `npm run build`

**Target Platform**: Linux (local / GitHub Actions) e Web estática (GitHub Pages)

**Project Type**: Portal estático Astro 5 (SSG) com scripts de automação Node.js

**Performance Goals**: Sincronização e validação de ~220+ arquivos JSON em menos de 1 segundo

**Constraints**: Preservar slugs `/editais/<slug>/` sem quebrar links externos; zero notificações no Telegram para arquivados; WCAG AA na página `/encerrados/`; artefatos SpecKit locais

**Scale/Scope**: 6 arquivos (`scripts/sync-data.js`, `src/pages/encerrados/index.astro`, `src/components/Header.astro`, `src/pages/dados/index.astro`, `docs/features/editais_encerrados.feature`, `tests/scripts/sync-data.test.js`)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **Princípio I (SSG-First e JSON como fonte única da verdade)**: ✅ PASS — Mantém 100% SSG com todos os editais sincronizados de `RafaelDeps/retrieve_edital` em `data/`.
- **Princípio II (Testes Automatizados e BDD)**: ✅ PASS — Cobertura unitária completa em `tests/scripts/sync-data.test.js`, Gherkin em `docs/features/editais_encerrados.feature` e `data-testid` em `src/pages/encerrados/index.astro`.
- **Princípio III (Acessibilidade WCAG AA)**: ✅ PASS — Página `/encerrados/` com hierarquia semântica `h1` → `h2`/`h3`, `<label>` acessível na busca, contraste claro/escuro e foco visível.
- **Princípio IV (Segurança e Proteção de Credenciais)**: ✅ PASS — Mantém trava `minFiles` contra origem vazia e garante 0 envios indevidos no Telegram para arquivados.
- **Princípio V (Versionamento Isolado no Fork e Artefatos Locais do SpecKit)**: ✅ PASS — Branch `feat/14-editais-arquivados-data-arquivo`; artefatos SpecKit mantidos exclusivamente locais.

*Post-Design Re-Check*: Todos os 5 princípios em conformidade sem violações.

## Project Structure

### Documentation (this feature)

```text
specs/012-editais-arquivados-data-arquivo/
├── plan.md              # Este plano
├── research.md          # Decisões técnicas
├── data-model.md        # Fluxo de sincronização e retorno
├── quickstart.md        # Guia de verificação
├── contracts/
│   └── sync-archive-contract.md
└── tasks.md             # Criado por /speckit-tasks
```

### Source Code (repository root)

```text
scripts/
└── sync-data.js                       # Sincroniza data/output/ + data/arquivo/ preservando slugs

src/
├── components/
│   └── Header.astro                   # Link "Encerrados" na navegação desktop e mobile
└── pages/
    ├── encerrados/
    │   └── index.astro                # Página dedicada "Editais encerrados" com busca
    └── dados/
        └── index.astro                # Indica inclusão do histórico completo no ZIP

docs/
└── features/
    └── editais_encerrados.feature     # Cenários BDD em Gherkin

tests/
└── scripts/
    └── sync-data.test.js              # Testes de arquivamento, reabertura, precedência e Telegram
```

**Structure Decision**: Segue fielmente a estrutura existente do portal sem criar dependências extras.

## Complexity Tracking

Nenhuma violação da Constituição. Tabela não aplicável.
