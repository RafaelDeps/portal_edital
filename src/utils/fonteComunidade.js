import { isValidHttpUrl } from './indicarEdital.js';

/**
 * Formata metadados de `fonte_comunidade` para exibição segura no card do edital.
 * Retorna `null` quando o campo estiver ausente, nulo ou inválido.
 */
export function formatFonteComunidade(fonteComunidade) {
    if (!fonteComunidade || typeof fonteComunidade !== 'object' || Array.isArray(fonteComunidade)) {
        return null;
    }

    const dominio = typeof fonteComunidade.dominio === 'string' ? fonteComunidade.dominio.trim() : '';
    const href =
        typeof fonteComunidade.pagina_editais === 'string' ? fonteComunidade.pagina_editais.trim() : '';

    if (!dominio || !isValidHttpUrl(href)) {
        return null;
    }

    return {
        dominio,
        href,
        label: `acompanhado em ${dominio}`,
    };
}
