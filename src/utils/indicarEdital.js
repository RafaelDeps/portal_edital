export const DEFAULT_REPO_ISSUES_URL =
    'https://github.com/RafaelDeps/portal_edital/issues/new';

export const INDICAR_EDITAL_TEMPLATE = 'indicar-edital.yml';
export const INDICAR_EDITAL_LABEL = 'indicacao-edital';

export function isValidHttpUrl(value) {
    if (typeof value !== 'string' || value.trim() === '') {
        return false;
    }
    try {
        const parsed = new URL(value.trim());
        return parsed.protocol === 'http:' || parsed.protocol === 'https:';
    } catch {
        return false;
    }
}

export function validateIndicacao(input = {}) {
    const errors = {};
    const link = typeof input.link_oficial === 'string' ? input.link_oficial.trim() : '';
    const orgao = typeof input.orgao === 'string' ? input.orgao.trim() : '';
    const paginaEditais = typeof input.pagina_editais === 'string' ? input.pagina_editais.trim() : '';

    if (!link) {
        errors.link_oficial = 'Informe o link oficial do edital.';
    } else if (!isValidHttpUrl(link)) {
        errors.link_oficial = 'Informe uma URL válida iniciando com http:// ou https://.';
    }

    if (!orgao) {
        errors.orgao = 'Informe o órgão de fomento ou instituição responsável.';
    }

    if (paginaEditais && !isValidHttpUrl(paginaEditais)) {
        errors.pagina_editais =
            'Informe uma URL válida iniciando com http:// ou https:// para a página de editais da instituição.';
    }

    return {
        valid: Object.keys(errors).length === 0,
        errors,
    };
}

export function buildIndicacaoBody(input = {}) {
    const link = typeof input.link_oficial === 'string' ? input.link_oficial.trim() : '';
    const orgao = typeof input.orgao === 'string' ? input.orgao.trim() : '';
    const prazo = typeof input.prazo === 'string' ? input.prazo.trim() : '';
    const paginaEditais = typeof input.pagina_editais === 'string' ? input.pagina_editais.trim() : '';
    const observacoes = typeof input.observacoes === 'string' ? input.observacoes.trim() : '';

    const sections = [];
    if (link) {
        sections.push(`### Link oficial do edital\n${link}`);
    }
    if (orgao) {
        sections.push(`### Órgão de fomento / Instituição\n${orgao}`);
    }
    if (prazo) {
        sections.push(`### Prazo de encerramento\n${prazo}`);
    }
    if (paginaEditais) {
        sections.push(`### Página de editais da instituição (opcional)\n${paginaEditais}`);
    }
    if (observacoes) {
        sections.push(`### Observações\n${observacoes}`);
    }

    return sections.join('\n\n');
}

export function buildIndicarEditalUrl(input = {}, baseUrl = DEFAULT_REPO_ISSUES_URL) {
    const link = typeof input.link_oficial === 'string' ? input.link_oficial.trim() : '';
    const orgao = typeof input.orgao === 'string' ? input.orgao.trim() : '';
    const prazo = typeof input.prazo === 'string' ? input.prazo.trim() : '';
    const paginaEditais = typeof input.pagina_editais === 'string' ? input.pagina_editais.trim() : '';
    const observacoes = typeof input.observacoes === 'string' ? input.observacoes.trim() : '';

    const params = new URLSearchParams();
    params.set('template', INDICAR_EDITAL_TEMPLATE);
    params.set('labels', INDICAR_EDITAL_LABEL);
    if (orgao) {
        params.set('title', `[Indicação] ${orgao}`);
    }
    if (link) {
        params.set('link_oficial', link);
    }
    if (orgao) {
        params.set('orgao', orgao);
    }
    if (prazo) {
        params.set('prazo', prazo);
    }
    if (paginaEditais) {
        params.set('pagina_editais', paginaEditais);
    }
    if (observacoes) {
        params.set('observacoes', observacoes);
    }
    const body = buildIndicacaoBody({
        link_oficial: link,
        orgao,
        prazo,
        pagina_editais: paginaEditais,
        observacoes,
    });
    if (body) {
        params.set('body', body);
    }

    return `${baseUrl}?${params.toString()}`;
}
