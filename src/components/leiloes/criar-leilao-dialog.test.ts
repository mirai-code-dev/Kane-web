import { schemaDoLeilao } from './criar-leilao-dialog';

const valido = {
  title: ' Relógio de bolso ',
  description: '',
  category: 'Timepieces',
  condition: 'Good',
  startingPrice: '100',
  minIncrement: '10',
  durationMinutes: '15',
  antiSnipingWindowSeconds: '30',
  antiSnipingExtensionSeconds: '30',
  maxExtensions: '10',
};
const com = (campos: Record<string, string>) => schemaDoLeilao.safeParse({ ...valido, ...campos });

describe('schemaDoLeilao', () => {
  it('converte para o corpo da requisição', () => {
    expect(com({}).data).toEqual({
      title: 'Relógio de bolso', description: undefined, category: 'Timepieces', condition: 'Good', startingPrice: 100, minIncrement: 10,
      durationMinutes: 15, antiSnipingWindowSeconds: 30, antiSnipingExtensionSeconds: 30, maxExtensions: 10,
    });
  });
  it('exige título', () => expect(com({ title: '  ' }).success).toBe(false));
  it('recusa preço e incremento fora da faixa do servidor', () => {
    for (const campo of ['startingPrice', 'minIncrement']) {
      expect(com({ [campo]: '0' }).success).toBe(false);
      expect(com({ [campo]: '1000000001' }).success).toBe(false);
      expect(com({ [campo]: '1000000000' }).success).toBe(true);
    }
  });
  it('recusa texto e decimal', () => {
    expect(com({ startingPrice: 'abc' }).success).toBe(false);
    expect(com({ durationMinutes: '1.5' }).success).toBe(false);
  });
  it('limita a duração a 24 h', () => {
    expect(com({ durationMinutes: '1440' }).success).toBe(true);
    expect(com({ durationMinutes: '1441' }).success).toBe(false);
  });
  it('janela e extensão ligam ou desligam juntas', () => {
    expect(com({ antiSnipingWindowSeconds: '0', antiSnipingExtensionSeconds: '0' }).success).toBe(true);
    expect(com({ antiSnipingWindowSeconds: '0' }).success).toBe(false);
  });
});
