# Data Model: Sincronização espelhada de editais (Issue #3)

## 1. `SyncOptions` (`scripts/sync-data.js`)

| Campo | Tipo | Padrão | Restrição |
| :--- | :--- | :--- | :--- |
| `sourceDir` | `string` | obrigatório em `syncData` | Deve existir no filesystem; caso contrário lança erro sem alterar `targetDir`. |
| `targetDir` | `string` | `'data'` | Criado recursivamente se não existir; apenas arquivos `*.json` no nível raiz são gerenciados. |
| `minFiles` | `number` | `Number(process.env.SYNC_MIN_FILES \|\| 1)` | Quantidade mínima de arquivos `*.json` exigida na origem; abaixo disso aborta sem alterar `targetDir`. |
| `repoUrl` | `string` | `process.env.RETRIEVE_EDITAL_REPO \|\| 'https://github.com/RafaelDeps/retrieve_edital.git'` | Repositório clonado com `git clone --depth 1`. |

## 2. `SyncResult` (retorno de `syncData`)

| Campo | Tipo | Descrição |
| :--- | :--- | :--- |
| `total` | `number` | Total de arquivos `*.json` presentes na origem (e no destino após sync). |
| `added` | `string[]` | Nomes dos arquivos `*.json` novos copiados para o destino. |
| `updated` | `string[]` | Nomes dos arquivos `*.json` sobrescritos no destino. |
| `removed` | `string[]` | Nomes dos arquivos `*.json` removidos do destino por não existirem na origem. |
