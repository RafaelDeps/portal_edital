# Data Model: Integração dos Plugins UserWay, Microsoft Clarity e Google Analytics

**Feature**: `specs/011-plugins-userway-clarity-ga` | **Date**: 2026-11-26

## 1. Configuração de Plugins (`PluginConfig`)

Derivada de variáveis de ambiente públicas em build-time:

| Variável de Ambiente | Propriedade | Formato Aceito | Obrigatório |
|---|---|---|---|
| `PUBLIC_USERWAY_ACCOUNT_ID` | `userwayId` | `/^[A-Za-z0-9_-]{4,64}$/` (ou `null` se vazio/inválido) | Não |
| `PUBLIC_CLARITY_PROJECT_ID` | `clarityId` | `/^[A-Za-z0-9_-]{4,64}$/` (ou `null` se vazio/inválido) | Não |
| `PUBLIC_GA_MEASUREMENT_ID` | `gaId` | `/^G-[A-Za-z0-9]{4,32}$/` (ou `null` se vazio/inválido) | Não |
| *(derivado)* | `hasTelemetry` | `Boolean(clarityId \|\| gaId)` | Derivado |

## 2. Preferência de Consentimento (`localStorage`)

- **Chave**: `portal-edital-cookie-consent`
- **Valores**:
  - `null` (ausente): visitante ainda não decidiu → banner exibido (se `hasTelemetry === true`), telemetria bloqueada.
  - `'accepted'`: visitante aceitou → banner oculto, Clarity e/ou GA4 carregados.
  - `'rejected'`: visitante recusou → banner oculto, telemetria bloqueada (`ga-disable-<gaId> = true`).
