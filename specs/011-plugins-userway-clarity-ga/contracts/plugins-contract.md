# Contract: `src/utils/plugins.js` e Seletores de UI

## 1. `src/utils/plugins.js`

- `CONSENT_STORAGE_KEY = 'portal-edital-cookie-consent'`
- `CONSENT_VALUES = { ACCEPTED: 'accepted', REJECTED: 'rejected' }`
- `getPluginConfig(env = {})` → `{ userwayId: string | null, clarityId: string | null, gaId: string | null, hasTelemetry: boolean }`
- `shouldLoadTelemetry(consentValue, config)` → `boolean`
- `shouldShowConsentBanner(consentValue, config)` → `boolean`

## 2. Seletores `data-testid` e Evento Customizado

| Componente | Elemento | Identificador |
|---|---|---|
| `ThirdPartyPlugins.astro` | Banner de consentimento | `data-testid="cookie-consent-banner"` |
| `ThirdPartyPlugins.astro` | Botão Aceitar | `data-testid="cookie-consent-accept"` |
| `ThirdPartyPlugins.astro` | Botão Recusar | `data-testid="cookie-consent-reject"` |
| `Footer.astro` | Botão Preferências de cookies | `data-testid="cookie-preferences-trigger"` |
| `window` | Evento para reabrir banner | `portal:open-cookie-preferences` |
