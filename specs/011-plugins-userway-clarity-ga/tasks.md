---

description: "Task list for Integração dos Plugins UserWay, Microsoft Clarity e Google Analytics"
---

# Tasks: Integração dos Plugins UserWay, Microsoft Clarity e Google Analytics

**Input**: Design documents from `/specs/011-plugins-userway-clarity-ga/`

**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/plugins-contract.md, quickstart.md

**Tests**: Incluídos explicitamente conforme FR-007 e Princípio II da Constituição (Gherkin + testes unitários via Node.js Test Runner).

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Single project**: `src/utils/`, `src/components/`, `src/layouts/`, `.env.example`, `.github/workflows/`, `docs/features/`, `tests/scripts/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Confirmar baseline de testes e build antes das alterações.

- [X] T001 Confirmar baseline executando `npm run test:scripts`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Implementar helper puro de configuração, sanitização de IDs e regras de consentimento compartilhado por todos os componentes e testes.

- [X] T002 Implementar `CONSENT_STORAGE_KEY`, `CONSENT_VALUES`, `getPluginConfig(env)` (validando `PUBLIC_USERWAY_ACCOUNT_ID` com `/^[A-Za-z0-9_-]{4,64}$/`, `PUBLIC_CLARITY_PROJECT_ID` com `/^[A-Za-z0-9_-]{4,64}$/` e `PUBLIC_GA_MEASUREMENT_ID` com `/^G-[A-Za-z0-9]{4,32}$/`, retornando `null` quando vazio ou inválido e `hasTelemetry = Boolean(clarityId || gaId)`), `shouldLoadTelemetry(consentValue, config)` e `shouldShowConsentBanner(consentValue, config)` em `src/utils/plugins.js`

**Checkpoint**: Helper puro pronto para consumo pelos componentes Astro e testes unitários.

---

## Phase 3: User Story 1 - Widget de Acessibilidade UserWay em Todas as Páginas (Priority: P1) 🎯 MVP

**Goal**: Carregar o widget UserWay em português (`data-language="pt"`) no canto inferior esquerdo (`data-position="5"`) em todas as páginas quando `PUBLIC_USERWAY_ACCOUNT_ID` estiver configurado, coexistindo sem sobreposição com `<AccessibilityMenu />`.

**Independent Test**: Compilar com `PUBLIC_USERWAY_ACCOUNT_ID=demoUserWay123 npm run build` e confirmar que `dist/index.html` injeta o script UserWay com `data-language="pt"` e `data-position="5"`, e que sem a variável nenhum script UserWay é emitido.

### Implementation for User Story 1

- [X] T003 [US1] Criar `src/components/ThirdPartyPlugins.astro` com a injeção condicional do script oficial do UserWay (`https://cdn.userway.org/widget.js`, `data-account={config.userwayId}`, `data-language="pt"`, `data-position="5"`, `async defer`) quando `config.userwayId` estiver presente
- [X] T004 [US1] Montar `<ThirdPartyPlugins />` em `src/layouts/BaseLayout.astro` preservando `<AccessibilityMenu />` intacto para cobertura automática de todas as páginas do portal

**Checkpoint**: UserWay funcionando em todas as páginas sem conflito com o menu de acessibilidade nativo.

---

## Phase 4: User Story 2 - Análise de Comportamento (Microsoft Clarity) e Audiência (Google Analytics) (Priority: P2)

**Goal**: Carregar dinamicamente Microsoft Clarity (`clarity.ms/tag/<id>`) e Google Analytics 4 (`googletagmanager.com/gtag/js?id=<id>` com `anonymize_ip: true`) de forma assíncrona e idempotente somente quando configurados e autorizados pelo visitante.

**Independent Test**: Inspecionar o script cliente em `src/components/ThirdPartyPlugins.astro` e testar build com `PUBLIC_CLARITY_PROJECT_ID` e `PUBLIC_GA_MEASUREMENT_ID` confirmando que nenhum script de telemetria é carregado estaticamente antes do consentimento.

### Implementation for User Story 2

- [X] T005 [US2] Adicionar em `src/components/ThirdPartyPlugins.astro` os carregadores dinâmicos idempotentes para Microsoft Clarity (`https://www.clarity.ms/tag/${clarityId}`) e Google Analytics 4 (`https://www.googletagmanager.com/gtag/js?id=${gaId}` + `gtag('config', gaId, { anonymize_ip: true })`) acionados exclusivamente quando o consentimento em `localStorage` (`portal-edital-cookie-consent`) for `'accepted'`

**Checkpoint**: Clarity e GA4 configurados para carregamento assíncrono e sob demanda pós-consentimento.

---

## Phase 5: User Story 3 - Privacidade, Controle de Consentimento (LGPD) e Configuração Segura (Priority: P3)

**Goal**: Exibir banner acessível de consentimento de cookies (Aceitar / Recusar), botão discreto "Preferências de cookies" no rodapé para alterar/revogar a escolha (ambos visíveis apenas quando `hasTelemetry` for verdadeiro), documentar variáveis em `.env.example`, repassá-las nos workflows de build e cobrir com Gherkin e testes unitários.

**Independent Test**: Executar `npm run test:scripts` (passando `tests/scripts/plugins.test.js`) e validar build com e sem variáveis `PUBLIC_*`.

### Implementation for User Story 3

- [X] T006 [US3] Adicionar o banner acessível de consentimento de cookies (`role="dialog"`, `data-testid="cookie-consent-banner"`, botões `data-testid="cookie-consent-accept"` "Aceitar" e `data-testid="cookie-consent-reject"` "Recusar", contraste WCAG AA claro/escuro) e o listener `portal:open-cookie-preferences` (com suporte a revogação `window['ga-disable-' + gaId] = true`) em `src/components/ThirdPartyPlugins.astro`, renderizados somente quando `config.hasTelemetry` for `true`
- [X] T007 [P] [US3] Adicionar botão discreto `"Preferências de cookies"` (`data-testid="cookie-preferences-trigger"`, disparando `portal:open-cookie-preferences`) em `src/components/Footer.astro`, renderizado somente quando `getPluginConfig(import.meta.env).hasTelemetry` for `true`
- [X] T008 [P] [US3] Documentar `PUBLIC_USERWAY_ACCOUNT_ID`, `PUBLIC_CLARITY_PROJECT_ID` e `PUBLIC_GA_MEASUREMENT_ID` em `.env.example`
- [X] T009 [P] [US3] Repassar `PUBLIC_USERWAY_ACCOUNT_ID`, `PUBLIC_CLARITY_PROJECT_ID` e `PUBLIC_GA_MEASUREMENT_ID` via `${{ vars.PUBLIC_* }}` no step `npm run build` em `.github/workflows/deploy.yml` e `.github/workflows/daily-sync-deploy.yml`
- [X] T010 [P] [US3] Criar especificação BDD em Gherkin em `docs/features/plugins_privacidade.feature` cobrindo UserWay em português sem sobreposição, banner de consentimento LGPD (Aceitar/Recusar), reabertura via rodapé e comportamento sem variáveis configuradas
- [X] T011 [P] [US3] Criar suíte de testes unitários em `tests/scripts/plugins.test.js` cobrindo `getPluginConfig` (IDs válidos, vazios, espaços, valores inválidos/XSS), `shouldLoadTelemetry`, `shouldShowConsentBanner`, documentação em `.env.example` e repasse nos workflows

**Checkpoint**: Privacidade LGPD, revogação via rodapé, configuração segura em CI/CD e testes completos.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Verificação ponta a ponta com e sem variáveis configuradas conforme `quickstart.md`.

- [X] T012 Executar `node scripts/validate-data.js`, `npm run test:scripts`, `npm run build` (sem variáveis -> confirmar ausência de scripts externos e banner em `dist/index.html`) e build de verificação com variáveis `PUBLIC_*` preenchidas (confirmar UserWay + banner + botão no rodapé em `dist/index.html`), finalizando com build limpo padrão
- [X] T013 Verificar `git status` garantindo que apenas arquivos pertinentes a esta feature sejam commitados (excluindo `.specify/`, `.agents/skills/speckit-*` e `specs/`)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)** → **Foundational (Phase 2: `src/utils/plugins.js`)** → **US1/US2/US3 (Phases 3–5)** → **Polish (Phase 6)**.

### Parallel Opportunities

- Após `T002`, as tarefas `T007` (`Footer.astro`), `T008` (`.env.example`), `T009` (workflows), `T010` (`docs/features/plugins_privacidade.feature`) e `T011` (`tests/scripts/plugins.test.js`) editam arquivos independentes e podem rodar em paralelo com `T003`–`T006`.

---

## Implementation Strategy

### MVP First (User Story 1 + User Story 2 + User Story 3)

1. Criar `src/utils/plugins.js` (`T002`).
2. Criar `src/components/ThirdPartyPlugins.astro` completo (UserWay + Clarity + GA4 + Banner LGPD) e montar em `src/layouts/BaseLayout.astro` (`T003`–`T006`).
3. Atualizar `Footer.astro`, `.env.example`, workflows, Gherkin e testes (`T007`–`T011`).
4. Validar ambos os modos de build (com e sem variáveis `PUBLIC_*`) e commitar limpo (`T012`–`T013`).
