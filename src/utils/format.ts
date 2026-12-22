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

/** Relógio da contagem: "02:05", ou "1:03:05" a partir de uma hora. */
export function formatRelogio(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const mm = String(Math.floor((total % 3600) / 60)).padStart(2, '0');
  const ss = String(total % 60).padStart(2, '0');
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

/** "14:32:05": hora do lance, no fuso de quem vê. */
export const formatHora = (iso: string) => new Date(iso).toLocaleTimeString('pt-BR');
