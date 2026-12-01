# Implementation Plan: Telegram — chave estável e lembretes recuperáveis (Issue #6)

**Branch**: `fix/6-telegram-lembretes-chave-estavel` | **Date**: 2026-11-25 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/005-telegram-lembretes-chave-estavel/spec.md`

## Summary

Criar `scripts/registry.js` para centralizar a chave estável (`fonte_key::link` ou `link`), `isAnnounced`, leitura/escrita e `migrateRegistry`. Refatorar `scripts/notify-telegram.js` e `scripts/schedule-reminders.js` para usar o novo módulo, separar o flag `anunciado` de `notificacoes_enviadas`, implementar janela de recuperação em `_meta.last_reminders_run` e validar `item.data` por evento. Migrar `registry/downloads_registry.json` e cobrir todos os cenários com testes unitários.

## Technical Context

**Language/Version**: JavaScript (Node.js 20/22 ESM)  
**Primary Dependencies**: Módulos nativos do Node.js + `scripts/telegram.js` + `scripts/config.js`  
**Storage**: `registry/downloads_registry.json`  
**Testing**: Node.js Test Runner (`npm run test:scripts`)  
**Target Platform**: Linux (GitHub Actions e local)  
**Project Type**: Scripts CLI de automação  
**Performance Goals**: Testes determinísticos e instantâneos via `{ today, delayMs: 0 }`  
**Constraints**: Retrocompatibilidade com entradas legadas; não versionar arquivos do SpecKit  
**Scale/Scope**: 1 módulo novo (`scripts/registry.js`), 2 scripts atualizados, 1 arquivo de registro migrado e 2 suítes de testes atualizadas

## Constitution Check

- [x] **I. SSG-First e Dados JSON**: Sem impacto na arquitetura estática.
- [x] **II. Testes Automatizados e BDD**: Testes unitários cobrindo os 4 bugs da issue + migração.
- [x] **III. Acessibilidade (WCAG AA)**: Sem impacto na interface.
- [x] **IV. Segurança e Credenciais**: Protege contra perda de lembretes, duplicação por renomeação e corrupção por `data: null`.
- [x] **V. Isolamento no Fork e SpecKit Local**: Branch `fix/6-telegram-lembretes-chave-estavel`; arquivos SpecKit apenas locais.

*Post-Design Re-check*: Todos os gates aprovados sem violações.

## Project Structure

### Documentation (this feature — local only, not committed)

```text
specs/005-telegram-lembretes-chave-estavel/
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
├── registry.js                # NOVO: getEditalKey, isAnnounced, loadRegistry, saveRegistry, migrateRegistry
├── notify-telegram.js         # Usa chave estável, migração automática e preserva notificacoes_enviadas
└── schedule-reminders.js      # Usa chave estável, janela de recuperação, anunciado:false e valida item.data
registry/
└── downloads_registry.json    # Migrado para chaves estáveis
tests/scripts/
├── notify-telegram.test.js    # Testes de chave estável, renomeação, migração e anúncio pendente após lembrete
└── schedule-reminders.test.js # Testes de janela de recuperação e validação de item.data por evento
```

## Complexity Tracking

Nenhuma violação da constituição.
