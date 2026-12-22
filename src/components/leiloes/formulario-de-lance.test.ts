import { schemaDoLance } from './formulario-de-lance';

const ok = (s: ReturnType<typeof schemaDoLance>, v: string) => s.safeParse({ amount: v });

describe('schemaDoLance', () => {
  const s = schemaDoLance(100, 500, 0);

  it('aceita o mínimo e converte para número', () => expect(ok(s, '100').data).toEqual({ amount: 100 }));
  it('recusa abaixo do mínimo', () => expect(ok(s, '99').success).toBe(false));
  it('recusa texto e decimal', () => {
    expect(ok(s, 'abc').success).toBe(false);
    expect(ok(s, '10.5').success).toBe(false);
  });
  it('recusa acima do saldo livre', () => expect(ok(s, '501').success).toBe(false));
  it('quem lidera só precisa cobrir a diferença', () => {
    const lider = schemaDoLance(120, 50, 100); // já tem 100 reservados; 140 pede só mais 40
    expect(ok(lider, '140').success).toBe(true);
    expect(ok(lider, '160').success).toBe(false);
  });

  describe('lance automático', () => {
    const com = (amount: string, maxAmount: string) => s.safeParse({ amount, maxAmount });

    it('converte o teto para número', () => expect(com('100', '300').data).toEqual({ amount: 100, maxAmount: 300 }));
    it('recusa teto menor que o lance', () => expect(com('150', '140').success).toBe(false));
    it('o saldo tem de cobrir o teto, não só o lance', () => {
      expect(com('100', '500').success).toBe(true);
      expect(com('100', '501').success).toBe(false);
    });
    it('teto vazio é lance simples', () => expect(com('100', '').data).toEqual({ amount: 100 }));
  });
});
