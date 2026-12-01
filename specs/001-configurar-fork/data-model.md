# Data Model: Configurar o fork do Portal de Editais (Issue #2)

Esta issue não introduz novas entidades de domínio nos JSONs de `data/`. Ela define/atualiza os seguintes elementos de configuração:

## 1. `PortalScriptConfig` (`scripts/config.js`)

| Campo | Tipo | Padrão | Regra de Validação |
| :--- | :--- | :--- | :--- |
| `PORTAL_URL` | `string` (URL HTTP/HTTPS) | `'https://rafaeldeps.github.io/portal_edital'` | Lê `process.env.PORTAL_URL` (após `loadEnv()`) com fallback para a URL pública do fork. |

## 2. `AstroSiteConfig` (`astro.config.mjs`)

| Campo | Tipo | Valor | Observação |
| :--- | :--- | :--- | :--- |
| `site` | `string` (URL) | `'https://rafaeldeps.github.io'` | Domínio GitHub Pages do fork |
| `base` | `string` | `'/portal_edital'` | Caminho base preservado |

## 3. Referências de Repositório do Fork

| Origem | Valor Alvo |
| :--- | :--- |
| Workflow sync (`.github/workflows/daily-sync-deploy.yml`) | `https://github.com/RafaelDeps/retrieve_edital.git` |
| Cabeçalho (`src/components/Header.astro`, desktop e mobile) | `https://github.com/RafaelDeps/portal_edital` |
| Página Contribua (`src/pages/contribua/index.astro`) | `https://github.com/RafaelDeps/portal_edital` e `/issues/new` |
| Issue Template Config (`.github/ISSUE_TEMPLATE/config.yml`) | `https://github.com/RafaelDeps/portal_edital/blob/main/README.md` |
