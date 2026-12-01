# Data Model: Status efetivo de editais (Issue #7)

## Valores suportados de `status` (`STATUS_VALUES`)

`['aberto', 'fechando', 'encerrado', 'suspenso', 'resultado', 'indefinido']`

## Regras de Transição (`getEffectiveStatus`)

| Status normalizado no JSON | `data_encerramento` | Status efetivo resultante |
| :--- | :--- | :--- |
| `encerrado` / `suspenso` / `resultado` | qualquer | preserva o status original |
| `aberto` / `fechando` / `indefinido` | `< hoje` (`diffDays < 0`) | `encerrado` |
| `aberto` / `fechando` / `indefinido` | `0 <= diffDays <= 7` | `fechando` |
| `aberto` / `fechando` / `indefinido` | `diffDays > 7` | `aberto` |
| `aberto` | ausente / inválida | `aberto` |
| `indefinido` (vazio ou desconhecido) | ausente / inválida | `indefinido` |
