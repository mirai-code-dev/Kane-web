// O fim do leilão vale no relógio do servidor; a diferença vem do cabeçalho `Date` (precisão de 1 s, o bastante para a contagem).
let deslocamentoMs = 0;

export const ajustarRelogio = (dataDoServidor: string) => {
  const t = Date.parse(dataDoServidor);
  if (!Number.isNaN(t)) deslocamentoMs = t - Date.now();
};

export const agoraDoServidor = () => Date.now() + deslocamentoMs;
