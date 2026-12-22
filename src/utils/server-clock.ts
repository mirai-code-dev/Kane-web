/**
 * O fim do leilão é decidido pelo relógio do servidor; o do navegador pode estar adiantado ou atrasado.
 * Guardamos a diferença medida no cabeçalho `Date` das respostas (precisão de 1 s, o bastante para uma contagem).
 */
let deslocamentoMs = 0;

export const ajustarRelogio = (dataDoServidor: string) => {
  const t = Date.parse(dataDoServidor);
  if (!Number.isNaN(t)) deslocamentoMs = t - Date.now();
};

export const agoraDoServidor = () => Date.now() + deslocamentoMs;
