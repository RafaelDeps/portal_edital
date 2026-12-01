# Contract: `scripts/sync-data.js` e Página `/encerrados/`

## 1. `scripts/sync-data.js`

- `DEFAULT_SOURCE_SUBDIR = join('data', 'output')`
- `DEFAULT_ARCHIVE_SUBDIR = join('data', 'arquivo')`
- `syncData({ sourceDir, archiveDir = null, targetDir = DEFAULT_TARGET_DIR, minFiles = DEFAULT_MIN_FILES })`
  - Lança erro se `sourceDir` não existir.
  - Se `archiveDir` for informado e existir, inclui seus `*.json` (sem sobrescrever arquivos de mesmo nome presentes em `sourceDir`).
  - Lança erro sem alterar `targetDir` se o total mesclado for `< minFiles`.
  - Copia todos os arquivos mesclados para `targetDir` e remove de `targetDir` apenas `.json` ausentes do conjunto mesclado.
  - Retorna `{ total, activeCount, archivedCount, added, updated, removed }`.
- `syncFromRepo({ repoUrl, targetDir, sourceSubdir = DEFAULT_SOURCE_SUBDIR, archiveSubdir = DEFAULT_ARCHIVE_SUBDIR, minFiles = DEFAULT_MIN_FILES })`
  - Clona `repoUrl` com `--depth 1` e chama `syncData` passando `sourceDir = join(tempDir, sourceSubdir)` e `archiveDir = archiveSubdir ? join(tempDir, archiveSubdir) : null`.

## 2. Seletores `data-testid` em `src/pages/encerrados/index.astro`

| Elemento | `data-testid` |
|---|---|
| Campo de busca de encerrados | `encerrados-search` |
| Contador de resultados | `encerrados-count` |
| Grid de cards encerrados | `encerrados-grid` |
| Estado vazio de busca | `encerrados-empty` |
