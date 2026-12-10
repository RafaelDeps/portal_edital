import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { formatFonteComunidade } from '../../src/utils/fonteComunidade.js';

describe('fonteComunidade.js helper', () => {
    test('formats valid fonte_comunidade with dominio, http(s) href and label', () => {
        const result = formatFonteComunidade({
            dominio: 'www.ufmg.br',
            instituicao: 'UNIVERSIDADE FEDERAL DE MINAS GERAIS',
            pagina_editais: 'https://www.ufmg.br/prpq/editais/',
        });

        assert.deepEqual(result, {
            dominio: 'www.ufmg.br',
            href: 'https://www.ufmg.br/prpq/editais/',
            label: 'acompanhado em www.ufmg.br',
        });
    });

    test('returns null when fonte_comunidade is null, undefined or invalid', () => {
        assert.equal(formatFonteComunidade(null), null);
        assert.equal(formatFonteComunidade(undefined), null);
        assert.equal(
            formatFonteComunidade({
                dominio: '   ',
                instituicao: 'UFMG',
                pagina_editais: 'https://www.ufmg.br/editais',
            }),
            null
        );
        assert.equal(
            formatFonteComunidade({
                dominio: 'www.ufmg.br',
                instituicao: 'UFMG',
                pagina_editais: 'javascript:alert(1)',
            }),
            null
        );
    });
});
