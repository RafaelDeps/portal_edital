# Implementation Plan: Integração dos Plugins UserWay, Microsoft Clarity e Google Analytics

**Branch**: `feat/plugins-userway-clarity-ga` | **Date**: 2026-11-26 | **Spec**: [spec.md](file:///home/thiagodeps/portal_edital/specs/011-plugins-userway-clarity-ga/spec.md)

**Input**: Feature specification from `/specs/011-plugins-userway-clarity-ga/spec.md`

## Summary

Integrar de forma segura, configurável por variáveis de ambiente (`PUBLIC_USERWAY_ACCOUNT_ID`, `PUBLIC_CLARITY_PROJECT_ID`, `PUBLIC_GA_MEASUREMENT_ID`) e aderente à LGPD os três plugins no layout base do portal: UserWay carregando em português no canto inferior esquerdo (coexistindo sem sobreposição com `<AccessibilityMenu />`), e Microsoft Clarity + Google Analytics 4 carregando dinamicamente somente após consentimento explícito em um banner acessível de cookies (Aceitar / Recusar) com botão discreto `"Preferências de cookies"` no rodapé para alteração/revogação.

## Technical Context

**Language/Version**: Astro 5, JavaScript ESM (`"type": "module"`), Tailwind CSS v4, YAML (GitHub Actions), Gherkin

**Primary Dependencies**: Astro 5, Tailwind CSS v4, Node.js Test Runner (`node:test`) — zero novas dependências npm

**Storage**: `localStorage` no navegador (`portal-edital-cookie-consent`) apenas para a escolha de cookies

**Testing**: `npm run test:scripts` (`tests/scripts/plugins.test.js`), `node scripts/validate-data.js` e `npm run build` (com e sem variáveis `PUBLIC_*`)

**Target Platform**: Web estática (GitHub Pages) desktop e mobile, modo claro e escuro

**Project Type**: Portal estático Astro 5 (SSG)

**Performance Goals**: Carregamento assíncrono (`async`/`defer`) e sob demanda após consentimento, sem bloquear FCP/LCP

**Constraints**: Sem hardcode de IDs; conformidade LGPD (consentimento + revogação); WCAG AA; coexistência com `<AccessibilityMenu />`; artefatos SpecKit locais

**Scale/Scope**: 8 arquivos (`src/utils/plugins.js`, `src/components/ThirdPartyPlugins.astro`, `src/layouts/BaseLayout.astro`, `src/components/Footer.astro`, `.env.example`, `.github/workflows/deploy.yml`, `.github/workflows/daily-sync-deploy.yml`, `docs/features/plugins_privacidade.feature`, `tests/scripts/plugins.test.js`)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **Princípio I (SSG-First e JSON como fonte única da verdade)**: ✅ PASS — 100% SSG, sem backend nem frameworks extras.
- **Princípio II (Testes Automatizados e BDD)**: ✅ PASS — Gherkin em `docs/features/plugins_privacidade.feature`, testes unitários em `tests/scripts/plugins.test.js` e `data-testid` nos controles visíveis.
- **Princípio III (Acessibilidade WCAG AA)**: ✅ PASS — Banner com `role="dialog"`, contraste AA claro/escuro, foco visível por teclado e UserWay sem sobrepor `<AccessibilityMenu />`.
- **Princípio IV (Segurança e Proteção de Credenciais + LGPD)**: ✅ PASS — IDs validados por regex segura via variáveis `PUBLIC_*`, zero hardcode, consentimento prévio e revogação fácil para Clarity/GA4.
- **Princípio V (Versionamento Isolado no Fork e Artefatos Locais do SpecKit)**: ✅ PASS — Branch `feat/plugins-userway-clarity-ga`; artefatos SpecKit mantidos apenas locais.

*Post-Design Re-Check*: Todos os 5 princípios em conformidade sem violações.

## Project Structure

### Documentation (this feature)

```text
specs/011-plugins-userway-clarity-ga/
├── plan.md              # Este plano
├── research.md          # Decisões técnicas
├── data-model.md        # Configuração e estado de consentimento
├── quickstart.md        # Guia de verificação
├── contracts/
│   └── plugins-contract.md
└── tasks.md             # Criado por /speckit-tasks
```

### Source Code (repository root)

```text
src/
├── utils/
│   └── plugins.js                     # Leitura/validação de env + lógica pura de consentimento
├── components/
│   ├── ThirdPartyPlugins.astro        # UserWay + Clarity + GA4 + Banner LGPD
│   └── Footer.astro                   # Botão discreto "Preferências de cookies" (quando hasTelemetry)
└── layouts/
    └── BaseLayout.astro               # Monta <ThirdPartyPlugins />

.env.example                           # Documenta PUBLIC_USERWAY_ACCOUNT_ID, PUBLIC_CLARITY_PROJECT_ID, PUBLIC_GA_MEASUREMENT_ID
.github/workflows/
├── deploy.yml                         # Repassa vars.PUBLIC_* no build
└── daily-sync-deploy.yml              # Repassa vars.PUBLIC_* no build

docs/features/
└── plugins_privacidade.feature        # Cenários BDD em Gherkin

tests/scripts/
└── plugins.test.js                    # Testes unitários de config, consentimento, .env.example e workflows
```

**Structure Decision**: Segue fielmente a estrutura modular existente (`src/utils/`, `src/components/`, `src/layouts/`, `docs/features/`, `tests/scripts/`).

## Complexity Tracking

Nenhuma violação da Constituição. Tabela não aplicável.
