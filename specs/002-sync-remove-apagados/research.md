# Research: Sincronização espelhada de editais (Issue #3)

## 1. Script Node.js testável vs. shell `rsync` no YAML

- **Decision**: Implementar `scripts/sync-data.js` em Node.js ESM puro (módulos nativos `node:fs`, `node:path`, `node:os`, `node:child_process`, `node:url`), separando `syncData({ sourceDir, targetDir, minFiles })` (espelhamento puro no filesystem) de `syncFromRepo({ repoUrl, targetDir, sourceSubdir, minFiles })` (clone temporário + limpeza em `finally`).
- **Rationale**: Totalmente portável (não depende de `rsync` instalado), 100% testável sem rede via Node.js Test Runner (`npm run test:scripts`) e permite aplicar trava de segurança (`minFiles`) antes de qualquer escrita/remoção em `data/`.
- **Alternatives considered**:
  - `rsync -a --delete` inline no YAML — rejeitada por ser difícil de testar unitariamente e misturar lógica crítica no workflow.

## 2. Registro de deleções no passo de commit do workflow

- **Decision**: Alterar `git add data/*.json registry/` para `git add data/ registry/` em `.github/workflows/daily-sync-deploy.yml`, e posicionar `Setup Node` antes de `Sync data from retrieve_edital`.
- **Rationale**: O glob shell `data/*.json` expande apenas arquivos existentes em disco e **ignora arquivos deletados**, fazendo com que deleções nunca sejam commitadas no CI. Posicionar `Setup Node` antes do passo de sync garante que `node scripts/sync-data.js` rode na versão configurada (Node 20).
- **Alternatives considered**: `git add -A` global — rejeitada por risco de incluir arquivos não intencionais fora de `data/` e `registry/`.

## 3. Compatibilidade com entradas órfãs em `registry/downloads_registry.json`

- **Decision**: Manter entradas antigas em `downloads_registry.json` intactas (sem limpeza agressiva) e adicionar teste de integração confirmando que `notify-telegram.js` e `schedule-reminders.js` executam sem erro quando existem chaves órfãs.
- **Rationale**: Ambos os scripts iteram sobre os arquivos presentes em `data/` e consultam o registry por chave; entradas órfãs são inofensivas e preservam histórico de auditoria.
