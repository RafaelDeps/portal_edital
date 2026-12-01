# Research: Telegram — chave estável e lembretes recuperáveis (Issue #6)

## 1. Chave estável e migração de `downloads_registry.json`

- **Decision**: Centralizar em `scripts/registry.js` as funções `getEditalKey(content, fallbackFile)` (`fonte_key::link` ou `link`, fallback `fallbackFile`), `isAnnounced(entry)` (`entry && entry.anunciado !== false`), `loadRegistry`, `saveRegistry` e `migrateRegistry(registry, dataDir)`.
- **Rationale**: Elimina duplicação entre `notify-telegram.js` e `schedule-reminders.js`, garante compatibilidade com entradas legadas sem campo `anunciado` e permite migrar automaticamente `registry/downloads_registry.json` preservando `notificacoes_enviadas`.

## 2. Isolamento entre lembretes e anúncios falhos

- **Decision**: Quando `schedule-reminders.js` precisa gravar um lembrete enviado para um edital ainda ausente no registro, cria a entrada com `{ anunciado: false, notificacoes_enviadas: [...] }` (sem preencher `anunciado: true`). `notify-telegram.js` considera pendente toda entrada onde `!isAnnounced(registry[key])` e, ao anunciar com sucesso, preserva `notificacoes_enviadas` existentes e grava `anunciado: true`.
- **Rationale**: Impede que um edital cujo anúncio falhou em `notify-telegram.js` seja marcado como conhecido pela porta dos fundos via `schedule-reminders.js`.

## 3. Janela de recuperação e validação por evento

- **Decision**: Guardar `_meta.last_reminders_run` (`YYYY-MM-DD`) no registro quando a execução conclui sem falhas de envio. Calcular a janela `[windowStart, today]` onde `windowStart = (lastRun && lastRun < today) ? lastRun : today`, extrair datas ISO via `/\b(\d{4}-\d{2}-\d{2})\b/` e validar `typeof item?.data === 'string'` dentro do loop de eventos, pulando apenas o evento inválido com `console.warn`.
- **Rationale**: Recupera dias perdidos sem duplicar (protegido por `notificacoes_enviadas`), não avança `last_reminders_run` se houve falha de envio e isola eventos com `data` corrompida (`null`/número) dos demais eventos do mesmo edital.
