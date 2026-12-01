# Research: Higiene do Repositório, Identidade do Pacote e Controle de Concorrência em Publicações

**Feature**: `specs/008-higiene-repo-concurrency-actions` | **Date**: 2026-11-25

## 1. Remoção do Controle de Versão (`git rm -r --cached`)

- **Decision**: Executar `git rm -r --cached test-results/ playwright-report/ agreeable-aurora/` e adicionar os três diretórios ao `.gitignore`.
- **Rationale**:
  - Auditoria via `git ls-files` confirmou exatamente 57 arquivos rastreados nesses três diretórios (1 em `agreeable-aurora/`, traces/assets em `playwright-report/` e `test-results/`).
  - Usar `--cached` remove os arquivos do índice Git sem destruir eventuais relatórios locais do desenvolvedor, enquanto o `.gitignore` impede que sejam reintroduzidos em commits futuros.
- **Alternatives considered**:
  - *`git rm -rf` (apagando do disco também)*: funcionalmente similar no remoto, mas `--cached` foi explicitamente especificado na issue e é menos destrutivo para arquivos locais.

## 2. Renomeação do Pacote em `package.json` e `package-lock.json`

- **Decision**: Atualizar `"name": "agreeable-aurora"` para `"name": "portal_edital"` em `package.json` e nas duas ocorrências raiz de `package-lock.json` (`"name"` de topo e `packages[""].name`), validando em seguida com `npm ci` (ou `npm install --package-lock-only` / verificação de integridade).
- **Rationale**:
  - Em lockfileVersion 3 do npm, o nome do pacote raiz aparece exatamente em dois lugares: linha 2 (`"name"`) e linha 8 (`packages[""].name`).
  - Editar ambos diretamente preserva todas as versões resolvidas das dependências sem causar diffs ruidosos no lockfile.
  - Executar `npm ci` (ou `npm ls`) valida que `package.json` e `package-lock.json` permanecem 100% sincronizados.
- **Alternatives considered**:
  - *Regenerar `package-lock.json` do zero*: rejeitado porque introduziria atualizações de versões transitivas fora do escopo da Issue #9.

## 3. Concorrência e Atualização para Actions `v5` nos Workflows

- **Decision**: Adicionar no nível superior de `.github/workflows/deploy.yml` e `.github/workflows/daily-sync-deploy.yml`:
  ```yaml
  concurrency:
    group: "pages"
    cancel-in-progress: false
  ```
  e atualizar `actions/checkout@v4` → `actions/checkout@v5` e `actions/setup-node@v4` → `actions/setup-node@v5` em ambos os arquivos.
- **Rationale**:
  - Usar o mesmo `group: "pages"` nos dois workflows garante que um deploy disparado por push e um deploy disparado pelo cron diário nunca executem em paralelo contra o mesmo ambiente GitHub Pages.
  - `cancel-in-progress: false` garante que uma publicação ou sincronização em curso termine intacta, enfileirando a próxima.
  - `actions/checkout@v5` e `actions/setup-node@v5` são compatíveis com os parâmetros já usados (`token`, `node-version: 20`, `cache: 'npm'`).
- **Alternatives considered**:
  - *`cancel-in-progress: true`*: rejeitado porque poderia cancelar um `daily-sync-deploy` no meio de commit/notificações ou interromper uma publicação Pages já em andamento.
