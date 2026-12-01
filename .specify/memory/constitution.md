<!--
Sync Impact Report
- Version change: template (0.0.0) -> 1.0.0 (initial ratification)
- Modified principles: N/A (initial definition of Principles I–V)
- Added sections: Core Principles (I–V), Technical Constraints & Security, Development Workflow & Quality Gates, Governance
- Removed sections: None
- Follow-up TODOs: None
-->

# Portal de Editais Constitution

## Core Principles

### I. SSG-First e Dados JSON como Fonte Única da Verdade
O portal MUST ser construído como site estático (SSG) com **Astro 5** e estilizado com **Tailwind CSS v4**, sem ativar SSR nem adicionar frameworks JS extras sem necessidade estrita. Todos os editais MUST residir como arquivos JSON individuais em `data/`, sincronizados exclusivamente a partir do coletor `RafaelDeps/retrieve_edital` e validados via Content Collections (`src/content/config.ts`). Nenhum conteúdo de edital MUST ser hardcoded em componentes.

### II. Testes Automatizados e BDD (NON-NEGOTIABLE)
Alterações em scripts de automação (`scripts/`) MUST ser cobertas por testes unitários executáveis via **Node.js Test Runner** (`npm run test:scripts`). Alterações de comportamento visível no portal MUST seguir **BDD** com cenários em Gherkin (`docs/features/*.feature`) e validação E2E em **Playwright** (`npx playwright test`), utilizando atributos `data-testid` nos elementos interativos.

### III. Acessibilidade Obrigatória (WCAG AA)
Todas as páginas e componentes MUST atender ao nível **WCAG AA** (contraste mínimo 4.5:1, hierarquia semântica de títulos `h1` → `h2` → `h3`, labels acessíveis em formulários, links e botões, suporte a modo escuro e recursos do menu de acessibilidade).

### IV. Segurança e Proteção de Credenciais
Credenciais, tokens de bot ou segredos (`TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`, `.env`) MUST NEVER ser versionados no repositório nem expostos no bundle estático. Scripts de automação (sync e Telegram) MUST possuir travas contra perda de dados, rate limit infinito, falha de HTML e envio em massa acidental.

### V. Versionamento Isolado no Fork e Artefatos Locais do SpecKit
Cada issue MUST ser desenvolvida em uma branch própria criada a partir da `main` no padrão `fix/<n>-descricao`, `feat/<n>-descricao` ou `chore/<n>-descricao`, com commits semânticos e PR referenciando `Closes #<n>`. Todo push MUST ocorrer exclusivamente no fork `RafaelDeps/portal_edital` (nada para `ifesserra-lab` sem PR combinado). Os arquivos e diretórios do SpecKit (`.specify/`, `.agents/skills/speckit-*` e `specs/`) MUST permanecer apenas locais e MUST NOT ser commitados ou enviados ao repositório remoto.

## Technical Constraints & Security

- **Stack**: Astro 5 (SSG), Tailwind CSS v4, Pagefind, Node.js ESM (`"type": "module"`), Playwright, GitHub Actions e GitHub Pages.
- **Fronteira de responsabilidade**: Este repositório cobre apenas o portal (`RafaelDeps/portal_edital`). Alterações no coletor (`RafaelDeps/retrieve_edital`) são responsabilidade externa; contratos compartilhados (vocabulário de `status`, política de encerrados e campos novos no JSON) MUST ser respeitados de forma retrocompatível.
- **Privacidade (LGPD)**: Formulários e contribuições da comunidade MUST NOT coletar ou publicar dados pessoais (nome, e-mail, telefone).

## Development Workflow & Quality Gates

- Antes de concluir qualquer issue, `npm run test:scripts` e `npm run build` MUST passar sem erros (além de `npx playwright test` quando houver alterações de interface).
- Commits MUST conter apenas alterações pertinentes à issue (código, testes, workflows e documentação do projeto), excluindo artefatos do SpecKit e arquivos gerados (`dist/`, `.astro/`, `test-results/`, `playwright-report/`).
- Alterações em workflows de CI/deploy MUST preservar a ordem segura (validação, testes e build antes de commit/push e notificações).

## Governance

Esta constituição prevalece sobre práticas informais neste repositório. Todas as especificações, planos, tarefas e PRs MUST verificar conformidade com os princípios acima. Alterações nesta constituição exigem atualização de versão semântica (`MAJOR` para remoções/redefinições incompatíveis, `MINOR` para novos princípios ou expansões relevantes, `PATCH` para ajustes editoriais) e da data `Last Amended`.

**Version**: 1.0.0 | **Ratified**: 2026-11-25 | **Last Amended**: 2026-11-25
