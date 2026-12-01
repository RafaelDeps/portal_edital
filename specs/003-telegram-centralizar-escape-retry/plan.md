# Implementation Plan: Telegram — centralizar envio, escapar HTML e limitar tentativas (Issue #4)

**Branch**: `fix/4-telegram-centralizar-escape-retry` | **Date**: 2026-11-25 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/003-telegram-centralizar-escape-retry/spec.md`

## Summary

Criar `scripts/telegram.js` centralizando `escapeHtml`, `sendMessage`, `getOrCreateTopicId` e `sleep` com limite finito de novas tentativas em HTTP 429 (`DEFAULT_MAX_RETRIES = 3`). Refatorar `scripts/notify-telegram.js` e `scripts/schedule-reminders.js` para consumir o módulo compartilhado e escapar todos os campos dinâmicos e URLs em `href`, cobrindo tudo com testes unitários.

## Technical Context

**Language/Version**: JavaScript (Node.js 20/22 ESM)  
**Primary Dependencies**: Node.js built-ins (`node:fs`, `node:path`, `fetch` nativo) — zero dependências externas novas  
**Storage**: `registry/topics_registry.json` e `registry/downloads_registry.json`  
**Testing**: Node.js Test Runner (`npm run test:scripts`)  
**Target Platform**: Linux (GitHub Actions e local)  
**Project Type**: Scripts CLI de automação  
**Performance Goals**: Testes de retry instantâneos via `sleepFn` injetável  
**Constraints**: Não implementar filtro de encerrados/resumo (Issue #5) nem chave por link/janela de recuperação (Issue #6); não versionar arquivos do SpecKit  
**Scale/Scope**: 1 módulo novo (`scripts/telegram.js`), 2 scripts refatorados, 1 suíte nova + 2 suítes atualizadas

## Constitution Check

- [x] **I. SSG-First e Dados JSON**: Sem impacto na arquitetura estática.
- [x] **II. Testes Automatizados e BDD**: Nova suíte `tests/scripts/telegram.test.js` + casos de escape HTML em `notify-telegram.test.js` e `schedule-reminders.test.js`.
- [x] **III. Acessibilidade (WCAG AA)**: Sem impacto na interface.
- [x] **IV. Segurança e Credenciais**: Protege contra erro 400 por HTML malformado e loop infinito em 429; sem credenciais no código.
- [x] **V. Isolamento no Fork e SpecKit Local**: Branch `fix/4-telegram-centralizar-escape-retry`; arquivos SpecKit mantidos apenas locais.

*Post-Design Re-check*: Todos os gates aprovados sem violações.

## Project Structure

### Documentation (this feature — local only, not committed)

```text
specs/003-telegram-centralizar-escape-retry/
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
├── telegram.js                # NOVO: escapeHtml, sendMessage, getOrCreateTopicId, sleep
├── notify-telegram.js         # Refatorado para usar telegram.js e escapeHtml
└── schedule-reminders.js      # Refatorado para usar telegram.js e escapeHtml
tests/scripts/
├── telegram.test.js           # NOVO: testes de escapeHtml e retry limitado em 429
├── notify-telegram.test.js    # Teste de escape HTML no corpo do fetch
└── schedule-reminders.test.js # Teste de escape HTML no corpo do fetch
```

## Complexity Tracking

Nenhuma violação da constituição.
