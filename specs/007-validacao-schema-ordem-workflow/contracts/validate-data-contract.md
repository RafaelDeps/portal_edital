# Contract: `scripts/validate-data.js` e `src/utils/status.js`

## 1. `src/utils/status.js` (adição)

### `isValidStatusInput(value)`

- **Input**: `value: unknown`
- **Output**: `boolean`
- **Behavior**:
  - Retorna `false` se `typeof value !== 'string'`.
  - Normaliza texto (remove acentos, `trim`, `toLowerCase`).
  - Retorna `true` se o texto normalizado for `""` ou existir em `STATUS_ALIASES`.
  - Retorna `false` caso contrário (ex.: `"xyz"`, `"em andamento"`).

## 2. `scripts/validate-data.js`

### Exports (API programática para testes e reuso)

1. `validateEditalObject(data, fileName = '<memory>')`
   - **Input**: objeto parseado `data` e nome do arquivo `fileName`.
   - **Output**: `Array<{ file: string, field: string, message: string }>` (array vazio se válido).
   - **Behavior**: Valida raiz objeto, campos obrigatórios, URL `http`/`https` em `link`, `status` via `isValidStatusInput`, `cronograma` opcional e `tags` opcional. Coleta todos os erros encontrados no objeto.

2. `validateDataFile(filePath, fileName)`
   - **Input**: caminho do arquivo `filePath` e rótulo `fileName` (default `basename(filePath)`).
   - **Output**: `Array<{ file: string, field: string, message: string }>`.
   - **Behavior**: Lê o arquivo UTF-8, faz `JSON.parse`; se falhar, retorna erro em `field: '$json'`; caso contrário delega a `validateEditalObject`.

3. `validateDataDir(dataDir = 'data')`
   - **Input**: caminho do diretório contendo arquivos `.json`.
   - **Output**: `{ valid: boolean, checkedFiles: number, errors: Array<{ file: string, field: string, message: string }> }`.
   - **Behavior**: Lista arquivos `.json` ordenados em `dataDir`, valida todos e agrega os erros. Se o diretório não puder ser lido, lança exceção ou retorna erro descritivo tratado pelo CLI.

### CLI (`node scripts/validate-data.js [dir]`)

- **Guard**: Executa o CLI apenas quando invocado diretamente (`process.argv[1]` resolvido igual a `fileURLToPath(import.meta.url)`), permitindo importação segura em testes unitários.
- **Saída de sucesso**:
  - Imprime contagem de arquivos validados e mensagem de sucesso.
  - Exit code `0`.
- **Saída de erro**:
  - Imprime cada erro no formato `❌ <file> [campo: <field>]: <message>` em `stderr`.
  - Exit code `1`.
