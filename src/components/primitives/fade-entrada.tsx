import type { ReactNode } from 'react';

export type FadeEntradaProps = { children: ReactNode; className?: string };

/** Fade só de opacidade e de poucos pixels. Passe `key` para repetir o fade quando o conteúdo trocar. */
export function FadeEntrada({ children, className }: FadeEntradaProps) {
  return <div className={`motion-safe:animate-[fade-rota_250ms_ease-out_backwards] ${className ?? ''}`}>{children}</div>;
}
