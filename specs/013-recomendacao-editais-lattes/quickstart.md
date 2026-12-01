# Quickstart: Recomendação de Editais por Compatibilidade com Currículo Lattes

## 1. Executar testes unitários

```bash
npm run test:scripts
```

**Resultado esperado**: Todos os testes passam, incluindo `tests/scripts/lattes-matcher.test.js` (parsing XML UTF-8/ISO-8859-1, privacidade sem dados pessoais, modo manual, ranking > 0% com e sem `elegibilidade`) e `tests/scripts/validate-data.test.js` (validação do campo opcional `elegibilidade`).

## 2. Validar dados e gerar build completo

```bash
node scripts/validate-data.js && npm run build
```

**Resultado esperado**:
- 58/58 arquivos válidos em `data/`.
- Página `dist/compatibilidade/index.html` gerada sem erros.

## 3. Testar localmente no navegador

Abrir `http://localhost:4321/portal_edital/compatibilidade/` e testar:
- Modo rápido manual: selecionar titulação e informar termos (ex.: `pesquisa, inovação, bolsas`) → exibe ranking ordenado com pontuação e motivos.
- Upload de XML do Lattes: selecionar um arquivo `curriculo.xml` exportado do CNPq → extrai áreas/titulação localmente sem requisições de rede e exibe ranking explicável.
