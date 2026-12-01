# Research: Integração dos Plugins UserWay, Microsoft Clarity e Google Analytics

**Feature**: `specs/011-plugins-userway-clarity-ga` | **Date**: 2026-11-26

## 1. Carregamento dos 3 Plugins e Posicionamento do UserWay

- **Decision**: Centralizar os três plugins em um componente dedicado `src/components/ThirdPartyPlugins.astro` montado em `src/layouts/BaseLayout.astro`, lendo variáveis públicas `PUBLIC_USERWAY_ACCOUNT_ID`, `PUBLIC_CLARITY_PROJECT_ID` e `PUBLIC_GA_MEASUREMENT_ID`.
- **Rationale**:
  - **UserWay**: O script oficial `https://cdn.userway.org/widget.js` aceita `data-account="<ID>"`, `data-language="pt"` e `data-position="5"` (canto inferior esquerdo). Como o `<AccessibilityMenu />` nativo ocupa `fixed bottom-6 right-6`, posicionar o UserWay no canto inferior esquerdo elimina qualquer sobreposição visual e preserva 100% os testes E2E existentes.
  - **Microsoft Clarity**: Injetado dinamicamente apenas após consentimento via `https://www.clarity.ms/tag/<clarityId>` com `async = true` e fila oficial `window.clarity`.
  - **Google Analytics 4 (GA4)**: Injetado dinamicamente apenas após consentimento via `https://www.googletagmanager.com/gtag/js?id=<gaId>` com `async = true` e `gtag('config', gaId, { anonymize_ip: true })`.
- **Alternatives considered**:
  - *Carregar Clarity/GA4 direto no `<head>`*: rejeitado pois coletaria telemetria antes do consentimento LGPD (decisão Q1: A).
  - *Remover `<AccessibilityMenu />`*: rejeitado por decisão Q2: A e para preservar acessibilidade offline/nativa e testes existentes.

## 2. Consentimento LGPD e Revogação via Rodapé

- **Decision**: Persistir a preferência em `localStorage` sob a chave `portal-edital-cookie-consent` (`'accepted'` | `'rejected'`).
  - Se `hasTelemetry` for `false` (nem Clarity nem GA4 configurados), nem o banner nem o botão no rodapé são renderizados.
  - Se `hasTelemetry` for `true` e não houver preferência salva, exibir o banner acessível (`role="dialog"`, botões "Aceitar" e "Recusar").
  - No `Footer.astro`, quando `hasTelemetry` for `true`, exibir botão discreto `"Preferências de cookies"` que dispara o evento `portal:open-cookie-preferences` para reabrir o banner e permitir alterar/revogar a escolha (ao recusar após ter aceito, ativa `window['ga-disable-' + gaId] = true`).
- **Rationale**: Atende integralmente à LGPD (consentimento prévio + revogação fácil) mantendo 100% SSG sem bibliotecas pesadas de CMP.

## 3. Segurança e Parametrização em CI/CD

- **Decision**: Validar o formato de cada ID em `src/utils/plugins.js` (`^[A-Za-z0-9_-]+$` para UserWay/Clarity e `^G-[A-Za-z0-9]+$` para GA4) rejeitando valores inválidos ou caracteres especiais, documentar em `.env.example` e passar `${{ vars.PUBLIC_* }}` no step `npm run build` de `deploy.yml` e `daily-sync-deploy.yml`.
- **Rationale**:
  - Evita qualquer risco de injeção de script via variável malformada.
  - Usar `vars.*` no GitHub Actions é a prática recomendada para identificadores públicos de build (quando não configurados no repositório, avaliam para string vazia e os plugins ficam desativados sem quebrar o build).
