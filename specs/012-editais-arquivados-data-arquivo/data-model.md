# Data Model: Suporte a Editais Arquivados (`data/arquivo/`)

**Feature**: `specs/012-editais-arquivados-data-arquivo` | **Date**: 2026-11-26

## 1. Fluxo de Origem → Destino (`scripts/sync-data.js`)

| Origem no Coletor (`retrieve_edital`) | Precedência | Destino no Portal | Comportamento |
|---|---|---|---|
| `data/output/*.json` | 1 (maior) | `data/*.json` | Obrigatório existir; prevalece em caso de colisão de nome |
| `data/arquivo/*.json` | 2 (menor) | `data/*.json` | Opcional (se não existir, apenas ignora sem erro); preserva editais arquivados com mesmo slug |

## 2. Resultado de `syncData` (`SyncResult`)

```text
SyncResult {
  total: number          // Total de arquivos JSON espelhados (output + arquivo sem duplicatas)
  activeCount: number    // Quantidade vinda de sourceDir (data/output)
  archivedCount: number  // Quantidade efetivamente vinda de archiveDir (data/arquivo)
  added: string[]        // Novos arquivos adicionados ao targetDir
  updated: string[]      // Arquivos já existentes atualizados no targetDir
  removed: string[]      // Arquivos ausentes de ambas as origens removidos do targetDir
}
```

## 3. Classificação nas Páginas do Portal

- **Página inicial (`/`)**: `status === 'aberto' || status === 'fechando'`
- **Página de histórico (`/encerrados/`)**: `status === 'encerrado'`, ordenado por `data_encerramento` decrescente (sem data ao final)
- **Página de dados (`/dados/`)** e **`public/dados-editais.zip`**: 100% dos editais em `data/` (ativos/fechando + encerrados/arquivados)
