export type BlocoProps = { className?: string };

/**
 * Peça do skeleton: um retângulo com a cor de superfície. Estático de propósito: um shimmer em loop é
 * movimento sem informação, e o dado entra em fade por cima (FadeEntrada), que já diz "chegou".
 */
export function Bloco({ className }: BlocoProps) {
  return <div aria-hidden className={`rounded-md bg-surface-raised ${className ?? ''}`} />;
}
