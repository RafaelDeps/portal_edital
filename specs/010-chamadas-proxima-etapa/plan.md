# Implementation Plan: Exibição de Chamadas e Próxima Etapa dos Editais

**Branch**: `feat/11-chamadas-proxima-etapa` | **Date**: 2026-11-25 | **Spec**: [spec.md](file:///home/thiagodeps/portal_edital/specs/010-chamadas-proxima-etapa/spec.md)

**Input**: Feature specification from `/specs/010-chamadas-proxima-etapa/spec.md`

## Summary

Estender o contrato de dados em `src/content/config.ts` e `scripts/validate-data.js` para aceitar os campos opcionais `chamadas` (`[{ nome, abertura, encerramento }]`) e `proxima_etapa` (`{ evento, data } | null`) de forma 100% retrocompatível com JSONs antigos. Criar o helper puro `src/utils/chamadas.js` para classificação de chamadas, geração do destaque da chamada ativa (ex.: `"2ª chamada aberta até 15/12"`) e formatação de datas locais sem erro de fuso horário. Atualizar `src/pages/editais/[slug].astro` para exibir chamadas + destaque da chamada aberta + cronograma legível com início/encerramento separados, e `src/components/EditalCard.astro` para exibir `proxima_etapa` quando presente. Cobrir com Gherkin (`docs/features/chamadas_edital.feature`) e testes unitários abrangendo 1 chamada, várias chamadas e JSON antigo.

## Technical Context

**Language/Version**: TypeScript / Astro 5, JavaScript ESM (`"type": "module"`), Tailwind CSS v4, Gherkin

**Primary Dependencies**: Astro 5 (`astro:content`, `zod` interno), Tailwind CSS v4, Node.js Test Runner (`node:test`) — zero novas dependências

**Storage**: Arquivos JSON em `data/` (retrocompatíveis com formato antigo e novo)

**Testing**: `npm run test:scripts` (`tests/scripts/chamadas.test.js`, `tests/scripts/validate-data.test.js`), `node scripts/validate-data.js`, `npm run build`

**Target Platform**: Web estática (SSG) desktop e mobile, modo claro e escuro

**Project Type**: Portal estático Astro 5 (SSG)

**Performance Goals**: Processamento em build-time (SSG), custo zero de runtime JS adicional

**Constraints**: 100% retrocompatível com os 58 JSONs atuais; sem bug de timezone em datas `YYYY-MM-DD`; WCAG AA; artefatos SpecKit locais

**Scale/Scope**: 7 arquivos (`src/utils/chamadas.js`, `src/content/config.ts`, `scripts/validate-data.js`, `src/pages/editais/[slug].astro`, `src/components/EditalCard.astro`, `docs/features/chamadas_edital.feature`, `tests/scripts/chamadas.test.js` + casos em `tests/scripts/validate-data.test.js`)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **Princípio I (SSG-First e JSON como fonte única da verdade)**: ✅ PASS — Renderização estática no Astro com novos campos opcionais validados em `src/content/config.ts` e `scripts/validate-data.js`.
- **Princípio II (Testes Automatizados e BDD)**: ✅ PASS — Gherkin em `docs/features/chamadas_edital.feature`, testes unitários cobrindo 1 chamada, várias chamadas e JSON antigo + schema validation, e `data-testid` nos novos elementos de UI.
- **Princípio III (Acessibilidade WCAG AA)**: ✅ PASS — Hierarquia semântica, contraste AA em claro/escuro e textos claros para estado das chamadas.
- **Princípio IV (Segurança e Proteção de Credenciais)**: ✅ PASS — Sem credenciais ou dados pessoais envolvidos.
- **Princípio V (Versionamento Isolado no Fork e Artefatos Locais do SpecKit)**: ✅ PASS — Branch `feat/11-chamadas-proxima-etapa`; apenas arquivos da issue commitados.

*Post-Design Re-Check*: Todos os 5 princípios permanecem em conformidade sem violações.

## Project Structure

### Documentation (this feature)

```text
specs/010-chamadas-proxima-etapa/
├── plan.md              # Este plano
├── research.md          # Decisões técnicas
├── data-model.md        # Contrato de chamadas e proxima_etapa
├── quickstart.md        # Guia de verificação
├── contracts/
│   └── chamadas-contract.md
└── tasks.md             # Criado por /speckit-tasks
```

### Source Code (repository root)

```text
src/
├── content/
│   └── config.ts                      # Campos opcionais chamadas e proxima_etapa
├── utils/
│   └── chamadas.js                    # Classificação, destaque e formatação local de datas
├── components/
│   └── EditalCard.astro               # Exibe proxima_etapa quando existir
└── pages/
    └── editais/
        └── [slug].astro               # Exibe chamadas + destaque aberta + cronograma legível

scripts/
└── validate-data.js                   # Validação opcional de chamadas e proxima_etapa

docs/
└── features/
    └── chamadas_edital.feature        # Cenários BDD em Gherkin

tests/
└── scripts/
    ├── chamadas.test.js               # Testes: 1 chamada, várias chamadas, JSON antigo
    └── validate-data.test.js          # Testes de schema para chamadas e proxima_etapa
```

**Structure Decision**: Segue fielmente a estrutura existente do portal.

## Complexity Tracking

Nenhuma violação da Constituição. Tabela não aplicável.
