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
});
