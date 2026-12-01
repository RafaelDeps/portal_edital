# Quickstart: UserWay, Microsoft Clarity e Google Analytics

## 1. Testar sem variáveis configuradas (padrão local)

```bash
npm run test:scripts && npm run build
```

**Resultado esperado**: Todos os testes passam; nenhum script externo é injetado no HTML gerado em `dist/index.html` e o banner de cookies não aparece.

## 2. Testar com variáveis de exemplo (preview/build local)

```bash
PUBLIC_USERWAY_ACCOUNT_ID=demoUserWay123 \
PUBLIC_CLARITY_PROJECT_ID=demoClarity123 \
PUBLIC_GA_MEASUREMENT_ID=G-DEMO123456 \
npm run build
```

**Resultado esperado**:
- `dist/index.html` inclui o script do UserWay (`data-language="pt"`, `data-position="5"`).
- `dist/index.html` inclui o banner `data-testid="cookie-consent-banner"` e o botão `data-testid="cookie-preferences-trigger"` no rodapé.
- Clarity e GA4 não possuem `<script src=...>` estático no HTML inicial — só são carregados dinamicamente após clique em **Aceitar**.

## 3. Ativar em produção (GitHub Pages)

No repositório `RafaelDeps/portal_edital` → **Settings → Secrets and variables → Actions → Variables**, adicionar as variáveis desejadas:
- `PUBLIC_USERWAY_ACCOUNT_ID`
- `PUBLIC_CLARITY_PROJECT_ID`
- `PUBLIC_GA_MEASUREMENT_ID`
