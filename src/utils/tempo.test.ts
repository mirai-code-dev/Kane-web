import { tomDoTempo } from './tempo';

describe('tomDoTempo', () => {
  it.each([
    [-1, 'text-fg-muted', null],
    [30_000, 'text-error', 'Último minuto'],
    [3 * 60_000, 'text-warn', 'Últimos minutos'],
    [30 * 60_000, 'text-fg', null],
  ])('%i ms', (ms, classe, rotulo) => expect(tomDoTempo(ms)).toEqual({ classe, rotulo }));
});
