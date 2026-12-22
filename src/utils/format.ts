const inteiro = new Intl.NumberFormat('pt-BR');

/** Créditos são inteiros; sem símbolo de moeda, porque não são dinheiro. */
export const formatCreditos = (valor: number) => inteiro.format(valor);

/** "12 min", "3 h 05 min", "42 s": o resto do tempo, no tamanho que a pessoa lê de relance. */
export function formatRestante(ms: number): string {
  if (ms <= 0) return 'Encerrado';
  const s = Math.floor(ms / 1000);
  if (s < 60) return `${s} s`;
  const min = Math.floor(s / 60);
  if (min < 60) return `${min} min ${String(s % 60).padStart(2, '0')} s`;
  return `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, '0')} min`;
}
