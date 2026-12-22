/** Abaixo disso o tempo vira aviso. Sempre acompanhado de texto: a cor nunca é o único sinal. */
export const ULTIMOS_MINUTOS_MS = 5 * 60_000;
export const ULTIMO_MINUTO_MS = 60_000;

export type TomDoTempo = { classe: string; rotulo: string | null };

/** Cor e rótulo do tempo que falta. Encerrado ou longe do fim fica neutro, sem rótulo. */
export function tomDoTempo(restanteMs: number): TomDoTempo {
  if (restanteMs <= 0) return { classe: 'text-fg-muted', rotulo: null };
  if (restanteMs <= ULTIMO_MINUTO_MS) return { classe: 'text-error', rotulo: 'Último minuto' };
  if (restanteMs <= ULTIMOS_MINUTOS_MS) return { classe: 'text-warn', rotulo: 'Últimos minutos' };
  return { classe: 'text-fg', rotulo: null };
}
