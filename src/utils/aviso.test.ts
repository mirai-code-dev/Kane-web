import { interpretarAviso } from './aviso';

describe('interpretarAviso', () => {
  it('lê mensagem e retorno válidos', () => {
    expect(interpretarAviso({ mensagem: ' Manutenção ', retorno: '2026-12-24T12:00:00Z' })).toEqual({
      mensagem: 'Manutenção',
      retorno: '2026-12-24T12:00:00Z',
    });
  });

  it.each([['<!doctype html>'], [null], [42], [{}], [{ mensagem: '  ', retorno: 'amanhã' }]])('ignora %j', (bruto) => {
    expect(interpretarAviso(bruto)).toEqual({ mensagem: undefined, retorno: undefined });
  });
});
