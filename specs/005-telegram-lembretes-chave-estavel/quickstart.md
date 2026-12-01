# Quickstart Validation Guide: Chave estável e lembretes recuperáveis (Issue #6)

## Pré-requisitos
- Branch ativa: `fix/6-telegram-lembretes-chave-estavel`.

## Validação Local

1. **Migrar `registry/downloads_registry.json` para chaves estáveis:**
   Executar `migrateRegistry` contra `data/` e confirmar conversão das entradas legadas.

2. **Executar testes unitários dos scripts:**
   ```bash
   npm run test:scripts
   ```
   **Resultado esperado:** 100% dos testes passando, cobrindo:
   - renomeação de arquivo sem re-anúncio;
   - migração de chave legada preservando `notificacoes_enviadas`;
   - anúncio falho seguido de lembrete ainda pendente de anúncio;
   - janela de recuperação após 2 dias sem rodar (sem duplicar na reexecução);
   - evento com `data: null` / número ignorado isoladamente sem afetar eventos válidos.

3. **Validar build estático do Astro e commit limpo:**
   ```bash
   npm run build
   git status --short
   ```
   **Resultado esperado:** 0 erros no build; apenas arquivos da issue no commit (sem arquivos do SpecKit).
