# Research: Página de Editais da Instituição na Indicação e Origem de Fonte da Comunidade

**Feature**: `specs/015-fonte-comunidade-indicacao` | **Date**: 2026-12-10

## 1. Sincronização entre o Issue Form, o helper e a página `/contribua/`

- **Decision**: Adicionar o campo opcional `pagina_editais` tanto no template YAML do GitHub Issue Form (`.github/ISSUE_TEMPLATE/indicar-edital.yml`, imediatamente após `prazo`, com rótulo exato `"Página de editais da instituição (opcional)"`) quanto no formulário da página `/contribua/` (`src/pages/contribua/index.astro`) e no helper `src/utils/indicarEdital.js` (validando protocolo `http://` ou `https://` apenas quando o campo estiver preenchido, enviando query param `pagina_editais` e gerando a seção `### Página de editais da instituição (opcional)` no `body` de fallback).
- **Rationale**: Mantém paridade completa entre quem abre a issue diretamente no GitHub e quem utiliza o formulário assistido em `/contribua/`, preservando o cabeçalho exato exigido pelo coletor externo `retrieve_edital`.
- **Alternatives considered**: Atualizar apenas `.github/ISSUE_TEMPLATE/indicar-edital.yml` — rejeitado porque deixaria `/contribua/` defasado e impediria o pré-preenchimento do novo campo pela interface do portal.

## 2. Validação e tipagem de `fonte_comunidade` em `src/content/config.ts` e `scripts/validate-data.js`

- **Decision**: Em `src/content/config.ts`, definir `fonte_comunidade` no schema da coleção `editais` como `z.object({ dominio: z.string().min(1), instituicao: z.string().min(1), pagina_editais: z.string().url().refine(...) }).nullable().optional().default(null)` validando protocolo `http:` ou `https:` (e preservar `fonte_key: z.string().optional()` caso seja necessário para tipagem explícita, mantendo `z.object` retrocompatível). Em `scripts/validate-data.js`, validar `data.fonte_comunidade` sempre que `data.fonte_comunidade !== undefined && data.fonte_comunidade !== null`: deve ser um objeto plano contendo `dominio` (string não vazia), `instituicao` (string não vazia) e `pagina_editais` (`isValidHttpUrl`).
- **Rationale**: Alinha a validação de build (Astro Content Collections / Zod) e a validação de CI/sync (`scripts/validate-data.js`), tratando chave ausente como `null` (100% retrocompatível com editais históricos e indicações avulsas) e bloqueando objetos malformados antes da publicação.
- **Alternatives considered**: Aceitar qualquer objeto em `fonte_comunidade` sem validar os subcampos — rejeitado por violar `FR-006` e permitir metadados corrompidos ou URLs inválidas no card do edital.

## 3. Link clicável `"acompanhado em <domínio>"` em `src/components/EditalCard.astro`

- **Decision**: Renderizar uma linha condicional `{data.fonte_comunidade && (...)}` no rodapé do card em `src/components/EditalCard.astro` com `data-testid="edital-fonte-comunidade"`, contendo um elemento `<a>` com `href={data.fonte_comunidade.pagina_editais}`, `target="_blank"`, `rel="noopener noreferrer"` e classes `relative z-10` para sobrepor o pseudo-elemento `after:absolute after:inset-0` do link principal do título (`<h3><a>`), além de quebra/truncamento responsivo (`break-all` ou `truncate`) e foco visível com contraste WCAG AA nos modos claro e escuro.
- **Rationale**: Sem `relative z-10`, o clique em `"acompanhado em <domínio>"` seria interceptado pelo overlay `after:inset-0` do link do título e navegaria para a página interna do edital em vez de abrir `pagina_editais`.
- **Alternatives considered**:
  - Remover `after:inset-0` do título do card — rejeitado por alterar a UX existente de clique em todo o card.
  - Exibir apenas texto informativo sem link — rejeitado pela decisão da clarificação da Sessão 2026-12-10.

## 4. Estratégia de testes unitários, BDD e E2E (Princípio II da Constituição)

- **Decision**:
  - **Testes unitários (`npm run test:scripts`)**: expandir `tests/scripts/indicar-edital.test.js` (verificar `pagina_editais` em `.github/ISSUE_TEMPLATE/indicar-edital.yml` imediatamente após `prazo` e com rótulo, descrição e placeholder exatos, além de `validateIndicacao` e `buildIndicarEditalUrl`) e `tests/scripts/validate-data.test.js` (cenários de `fonte_comunidade` válido, `null`, ausente e malformados).
  - **BDD e E2E (`docs/features/*.feature` + `npx playwright test`)**: atualizar `docs/features/indicar_edital.feature` e `tests/e2e/indicar_edital.spec.ts` para cobrir o campo opcional `pagina_editais`; adicionar cenário em `docs/features/listar_editais.feature` e teste correspondente em `tests/e2e/listar_editais.spec.ts` verificando o link `"acompanhado em <domínio>"` (`target="_blank"`, `rel="noopener noreferrer"`, `href` correto) e sua ausência em editais sem `fonte_comunidade`.
- **Rationale**: Cumpre integralmente o Princípio II da Constituição (testes automatizados para scripts + Gherkin + Playwright com `data-testid`).
- **Alternatives considered**: Validar apenas manualmente via `npm run build` — rejeitado por não atender à Constituição do projeto.
