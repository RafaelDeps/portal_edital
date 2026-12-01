# Implementation Plan: Telegram — evitar enxurrada de mensagens (Issue #5)

**Branch**: `fix/5-telegram-evitar-enxurrada` | **Date**: 2026-11-25 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/004-telegram-evitar-enxurrada/spec.md`

## Summary

Atualizar `scripts/notify-telegram.js` para ignorar anúncios de editais com status `encerrado` (registrando-os silenciosamente), adicionar modo `--seed` para carga inicial silenciosa e enviar uma única mensagem de resumo agrupada por órgão quando o total de novos editais elegíveis ultrapassar `DEFAULT_MAX_INDIVIDUAL` (`10`). Documentar no `README.md` e cobrir todos os cenários em `tests/scripts/notify-telegram.test.js`.

## Technical Context

**Language/Version**: JavaScript (Node.js 20/22 ESM)  
**Primary Dependencies**: `scripts/telegram.js`, `scripts/config.js`, `src/utils/status.js`, `src/utils/category.js` — zero dependências novas  
**Storage**: `registry/downloads_registry.json`  
**Testing**: Node.js Test Runner (`npm run test:scripts`)  
**Target Platform**: Linux (GitHub Actions e local)  
**Project Type**: Script CLI de automação  
**Performance Goals**: Testes rápidos via `delayMs: 0`  
**Constraints**: Não migrar a chave do registro ainda (Issue #6); não versionar artefatos do SpecKit  
**Scale/Scope**: 3 arquivos modificados (`scripts/notify-telegram.js`, `tests/scripts/notify-telegram.test.js`, `README.md`)

## Constitution Check

- [x] **I. SSG-First e Dados JSON**: Sem impacto na arquitetura estática.
- [x] **II. Testes Automatizados e BDD**: 4 novos testes cobrindo encerrado, carga grande (resumo), carga pequena e `--seed`.
- [x] **III. Acessibilidade (WCAG AA)**: Sem impacto na interface.
- [x] **IV. Segurança e Credenciais**: Impede enxurrada de 563 mensagens; desbloqueia cadastro seguro dos secrets após merge.
- [x] **V. Isolamento no Fork e SpecKit Local**: Branch `fix/5-telegram-evitar-enxurrada`; arquivos SpecKit apenas locais.

*Post-Design Re-check*: Todos os gates aprovados sem violações.

## Project Structure

### Documentation (this feature — local only, not committed)

```text
specs/004-telegram-evitar-enxurrada/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── spec.md
└── checklists/
    └── requirements.md
```

### Source Code (repository root)

```text
scripts/
└── notify-telegram.js         # Filtro encerrado, modo --seed e resumo para carga > maxIndividual
tests/scripts/
└── notify-telegram.test.js    # Testes de encerrado, resumo em lote, carga pequena e seed
README.md                      # Documentação do --seed e TELEGRAM_MAX_INDIVIDUAL
```

## Complexity Tracking

Nenhuma violação da constituição.
