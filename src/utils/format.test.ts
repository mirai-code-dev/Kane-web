import { formatCreditos, formatRelogio, formatRestante } from './format';

describe('formatRestante', () => {
  it.each([
    [0, 'Encerrado'],
    [-5, 'Encerrado'],
    [42_000, '42 s'],
    [125_000, '2 min 05 s'],
    [3 * 3600_000 + 5 * 60_000, '3 h 05 min'],
  ])('%i ms vira %s', (ms, texto) => expect(formatRestante(ms)).toBe(texto));
});

it('formatCreditos agrupa milhares', () => expect(formatCreditos(10000).replace(/\s/g, ' ')).toBe('10.000'));

describe('formatRelogio', () => {
  it.each([
    [-10, '00:00'],
    [125_000, '02:05'],
    [3_785_000, '1:03:05'],
  ])('%i ms vira %s', (ms, texto) => expect(formatRelogio(ms)).toBe(texto));
});
