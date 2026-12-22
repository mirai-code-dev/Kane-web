export type BlocoProps = { className?: string };

/** Estático de propósito: shimmer em loop é movimento sem informação, e o dado já entra em fade por cima. */
export function Bloco({ className }: BlocoProps) {
  return <div aria-hidden className={`rounded-md bg-surface-raised ${className ?? ''}`} />;
}
