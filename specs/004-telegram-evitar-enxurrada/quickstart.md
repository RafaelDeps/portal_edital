# Quickstart Validation Guide: Telegram — evitar enxurrada (Issue #5)

## Pré-requisitos
- Branch ativa: `fix/5-telegram-evitar-enxurrada`.

## Validação Local

1. **Executar testes unitários dos scripts:**
   ```bash
   npm run test:scripts
   ```
   **Resultado esperado:** 100% dos testes passando, incluindo carga grande (1 resumo), encerrado ignorado e registrado, carga pequena (mensagens individuais) e modo `--seed` (0 envios).

2. **Validar build estático do Astro:**
   ```bash
   npm run build
   ```
   **Resultado esperado:** 0 erros.

3. **Conferir documentação e commit limpo:**
   - `README.md` documenta `node scripts/notify-telegram.js --seed` e `TELEGRAM_MAX_INDIVIDUAL`.
   - Apenas `scripts/notify-telegram.js`, `tests/scripts/notify-telegram.test.js` e `README.md` entram no commit (sem arquivos do SpecKit).
