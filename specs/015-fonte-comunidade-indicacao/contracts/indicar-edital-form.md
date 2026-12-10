# Contract: Formulário de Indicação de Edital (`pagina_editais`)

**Feature**: `specs/015-fonte-comunidade-indicacao` | **Date**: 2026-12-10

## 1. GitHub Issue Form (`.github/ISSUE_TEMPLATE/indicar-edital.yml`)

O campo `pagina_editais` deve ser adicionado **imediatamente após** o campo `id: prazo` e **antes** de `id: observacoes`, com os atributos exatos esperados pelo coletor `retrieve_edital`:

```yaml
  - type: input
    id: pagina_editais
    attributes:
      label: Página de editais da instituição (opcional)
      description: Se souber, cole o link da página onde a instituição publica todos os editais. Com ela, o portal passa a acompanhar os próximos editais dessa instituição.
      placeholder: https://www.instituicao.br/editais
    validations:
      required: false
```

- **Cabeçalho gerado pelo GitHub Issues**: `### Página de editais da instituição (opcional)` — **não alterar** o texto de `label`, pois o coletor externo localiza a resposta por esse cabeçalho exato.
- **LGPD**: Não adicionar campos de dados pessoais; manter o aviso de privacidade existente.

## 2. Formulário em `/contribua/` (`src/pages/contribua/index.astro` e `src/utils/indicarEdital.js`)

- **Campo HTML**:
  - `id="indicar-pagina-editais"`
  - `name="pagina_editais"`
  - `type="url"`
  - `data-testid="indicar-pagina-editais"`
  - Rótulo: `Página de editais da instituição (opcional)`
  - Placeholder: `https://www.instituicao.br/editais`
  - Posicionado imediatamente após o campo `prazo` e antes de `observacoes`.
- **Validação (`validateIndicacao`)**:
  - Campo opcional: se vazio ou apenas espaços, é válido (`errors.pagina_editais` ausente).
  - Se preenchido, deve passar em `isValidHttpUrl(pagina_editais)`; caso contrário, retorna erro amigável em `errors.pagina_editais`.
- **Geração da URL pré-preenchida (`buildIndicarEditalUrl` / `buildIndicacaoBody`)**:
  - Quando `pagina_editais` estiver preenchido:
    - Query param: `params.set('pagina_editais', paginaEditais)`
    - Seção no `body`: `### Página de editais da instituição (opcional)\n${paginaEditais}`
  - Quando `pagina_editais` estiver vazio:
    - Omitir o query param `pagina_editais` e omitir a seção do `body`.
