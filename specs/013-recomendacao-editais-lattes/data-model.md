# Data Model: Recomendação de Editais por Compatibilidade com Currículo Lattes

**Feature**: `specs/013-recomendacao-editais-lattes` | **Date**: 2026-11-26

## 1. Campo Opcional `elegibilidade` em `data/*.json`

| Subcampo | Tipo | Obrigatório | Regra |
|---|---|---|---|
| `elegibilidade` | `object \| null` | Não (default `null`) | Se presente e `!== null`, deve ser objeto plano |
| `elegibilidade.titulacao_minima` | `string` | Não | Opcional; string (ex.: `"ensino_medio"`, `"graduacao"`, `"especializacao"`, `"mestrado"`, `"doutorado"`, `"indefinido"`, `""`) |
| `elegibilidade.publico_alvo` | `string[]` | Não | Opcional; array de strings (ex.: `["pesquisador", "docente"]`) |
| `elegibilidade.areas_conhecimento` | `string[]` | Não | Opcional; array de strings (ex.: `["Ciência da Computação"]`) |
| `elegibilidade.requisitos_resumo` | `string` | Não | Opcional; string com resumo curto dos requisitos |

## 2. Perfil Efêmero do Pesquisador (`ResearcherProfile`)

Mantido apenas em memória no navegador (nunca persistido nem transmitido):

```text
ResearcherProfile {
  source: 'lattes_xml' | 'manual'
  titulacao: 'ensino_medio' | 'graduacao' | 'especializacao' | 'mestrado' | 'doutorado' | ''
  publicoAlvo: string          // ex.: 'pesquisador', 'docente', 'estudante_graduacao', 'empresa', ''
  areas: string[]              // Grandes áreas, áreas e subáreas extraídas ou informadas
  palavrasChave: string[]      // Palavras-chave e termos de projetos/linhas
}
```

## 3. Resultado de Compatibilidade (`MatchResult`)

```text
MatchResult {
  edital: IndexedEdital
  score: number                // 1..100 (apenas > 0 são retornados)
  nivel: 'alta' | 'media' | 'inicial'
  motivos: string[]            // Lista legível de termos/áreas em comum e sinais de elegibilidade
  elegibilidadeStatus: 'compativel' | 'atencao' | 'nao_informada'
  requisitosResumo: string | null
}
```
