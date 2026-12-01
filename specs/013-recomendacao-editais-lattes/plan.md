# Implementation Plan: Recomendação de Editais por Compatibilidade com Currículo Lattes

**Branch**: `feat/16-recomendacao-editais-lattes` | **Date**: 2026-11-26 | **Spec**: [spec.md](file:///home/thiagodeps/portal_edital/specs/013-recomendacao-editais-lattes/spec.md)

**Input**: Feature specification from `/specs/013-recomendacao-editais-lattes/spec.md`

## Summary

Implementar a página dedicada `/compatibilidade/` (acessível pelo `Header.astro`) com upload do XML oficial do Currículo Lattes processado 100% localmente no navegador (suportando `UTF-8` e `ISO-8859-1`, zero envio pela rede, 100% LGPD) e modo rápido manual (titulação + público-alvo + áreas/palavras-chave), alimentando um motor puro de compatibilidade explicável (`src/utils/lattesMatcher.js`) que ranqueia apenas editais abertos/fechando com afinidade > 0%. Em paralelo, aceitar desde já o campo opcional `elegibilidade` (`titulacao_minima`, `publico_alvo`, `areas_conhecimento`, `requisitos_resumo`) em `src/content/config.ts` e `scripts/validate-data.js` mantendo 100% de retrocompatibilidade, com BDD em Gherkin e testes unitários completos.

## Technical Context

**Language/Version**: Astro 5, JavaScript ESM (`"type": "module"`), Tailwind CSS v4, Gherkin

**Primary Dependencies**: Astro 5, Tailwind CSS v4, Web APIs nativas (`DOMParser`, `TextDecoder`), Node.js Test Runner (`node:test`) — zero novas dependências npm

**Storage**: Nenhum (perfil mantido apenas em memória durante a sessão na página; zero persistência em `localStorage`/cookies/servidor)

**Testing**: `npm run test:scripts` (`tests/scripts/lattes-matcher.test.js`, `tests/scripts/validate-data.test.js`), `node scripts/validate-data.js`, `npm run build`

**Target Platform**: Navegadores modernos (desktop e mobile, modo claro e escuro) no GitHub Pages estático

**Project Type**: Portal estático Astro 5 (SSG)

**Performance Goals**: Parsing de XML Lattes e ranqueamento contra editais abertos em <100ms no navegador

**Constraints**: 100% client-side e LGPD (zero dados pessoais enviados/exibidos/salvos); retrocompatibilidade com os 58 JSONs atuais; WCAG AA; artefatos SpecKit locais

**Scale/Scope**: 8 arquivos (`src/utils/lattesMatcher.js`, `src/content/config.ts`, `scripts/validate-data.js`, `src/pages/compatibilidade/index.astro`, `src/components/Header.astro`, `docs/features/compatibilidade_lattes.feature`, `tests/scripts/lattes-matcher.test.js`, `tests/scripts/validate-data.test.js`)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **Princípio I (SSG-First e JSON como fonte única da verdade)**: ✅ PASS — 100% SSG sem backend; catálogo leve de editais abertos embutido no build a partir de `data/`.
- **Princípio II (Testes Automatizados e BDD)**: ✅ PASS — Gherkin em `docs/features/compatibilidade_lattes.feature`, testes unitários em `tests/scripts/lattes-matcher.test.js` e `tests/scripts/validate-data.test.js`, e `data-testid` em todos os controles da página.
- **Princípio III (Acessibilidade WCAG AA)**: ✅ PASS — Labels explícitos, `role="alert"`, `aria-live="polite"`, hierarquia `h1` → `h2` → `h3`, contraste claro/escuro e foco visível.
- **Princípio IV (Segurança e Proteção de Credenciais + LGPD)**: ✅ PASS — Zero envio do XML para rede, zero persistência, zero extração de dados pessoais sensíveis (nome, CPF, e-mail), renderização segura via `textContent` (sem `innerHTML` com texto do XML do usuário).
- **Princípio V (Versionamento Isolado no Fork e Artefatos Locais do SpecKit)**: ✅ PASS — Branch `feat/16-recomendacao-editais-lattes`; artefatos SpecKit mantidos exclusivamente locais.

*Post-Design Re-Check*: Todos os 5 princípios em conformidade sem violações.

## Project Structure

### Documentation (this feature)

```text
specs/013-recomendacao-editais-lattes/
├── plan.md              # Este plano
├── research.md          # Decisões técnicas
├── data-model.md        # Contrato de elegibilidade, perfil e resultado
├── quickstart.md        # Guia de verificação
├── contracts/
│   └── lattes-matcher-contract.md
└── tasks.md             # Criado por /speckit-tasks
```

### Source Code (repository root)

```text
src/
├── content/
│   └── config.ts                      # Campo opcional elegibilidade
├── utils/
│   └── lattesMatcher.js               # Decoder Latin-1/UTF-8, parser Lattes XML e motor de match
├── components/
│   └── Header.astro                   # Link "Compatibilidade" (desktop + mobile)
└── pages/
    └── compatibilidade/
        └── index.astro                # Página /compatibilidade/ (upload XML + modo manual + ranking)

scripts/
└── validate-data.js                   # Validação opcional de elegibilidade

docs/
└── features/
    └── compatibilidade_lattes.feature # Cenários BDD em Gherkin

tests/
└── scripts/
    ├── lattes-matcher.test.js         # Testes unitários do parser XML e motor de match
    └── validate-data.test.js          # Testes de schema para elegibilidade
```

**Structure Decision**: Segue fielmente a estrutura modular do repositório sem dependências extras.

## Complexity Tracking

Nenhuma violação da Constituição. Tabela não aplicável.
