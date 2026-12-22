export const ULTIMOS_MINUTOS_MS = 5 * 60_000;
export const ULTIMO_MINUTO_MS = 60_000;

export type TomDoTempo = { classe: string; rotulo: string | null };

export function tomDoTempo(restanteMs: number): TomDoTempo {
  if (restanteMs <= 0) return { classe: 'text-fg-muted', rotulo: null };
  if (restanteMs <= ULTIMO_MINUTO_MS) return { classe: 'text-error', rotulo: 'Último minuto' };
  if (restanteMs <= ULTIMOS_MINUTOS_MS) return { classe: 'text-warn', rotulo: 'Últimos minutos' };
  return { classe: 'text-fg', rotulo: null };
}
