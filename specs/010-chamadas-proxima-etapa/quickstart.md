# Quickstart: Chamadas e Próxima Etapa dos Editais

## 1. Validar schema em todos os JSONs reais

```bash
node scripts/validate-data.js
```

**Resultado esperado**: 58/58 arquivos válidos (retrocompatibilidade com JSONs antigos confirmada).

## 2. Executar testes unitários

```bash
npm run test:scripts
```

**Resultado esperado**: Todos os testes passam, incluindo `tests/scripts/chamadas.test.js` (1 chamada, várias chamadas, todas encerradas, futuras e JSON antigo) e `tests/scripts/validate-data.test.js` (novos campos opcionais válidos e inválidos).

## 3. Executar build estático Astro

```bash
npm run build
```

**Resultado esperado**: Build concluído sem erros de schema ou renderização em todas as páginas de editais e cards.
