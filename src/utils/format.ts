const inteiro = new Intl.NumberFormat('pt-BR');

// Sem símbolo de moeda: créditos não são dinheiro.
export const formatCreditos = (valor: number) => inteiro.format(valor);

export function formatRestante(ms: number): string {
  if (ms <= 0) return 'Encerrado';
  const s = Math.floor(ms / 1000);
  if (s < 60) return `${s} s`;
  const min = Math.floor(s / 60);
  if (min < 60) return `${min} min ${String(s % 60).padStart(2, '0')} s`;
  return `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, '0')} min`;
}

export function formatRelogio(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const mm = String(Math.floor((total % 3600) / 60)).padStart(2, '0');
  const ss = String(total % 60).padStart(2, '0');
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

export const formatHora = (iso: string) => new Date(iso).toLocaleTimeString('pt-BR');
