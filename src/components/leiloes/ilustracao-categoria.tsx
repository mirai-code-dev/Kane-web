import type { ReactNode } from 'react';
import type { AuctionCategory } from '@/services/api/auctions';

// Uma ilustração por categoria, no lugar de foto: o item é de mentira, o traço é o mesmo em todas.
const DESENHOS: Record<AuctionCategory, ReactNode> = {
  Music: (
    <>
      <circle cx="32" cy="32" r="22" />
      <circle cx="32" cy="32" r="14" />
      <circle cx="32" cy="32" r="5" />
      <path d="M32 32h.01" />
    </>
  ),
  Photography: (
    <>
      <path d="M8 22h10l4-6h20l4 6h10v26H8z" />
      <circle cx="32" cy="35" r="9" />
      <circle cx="32" cy="35" r="3" />
    </>
  ),
  Timepieces: (
    <>
      <circle cx="32" cy="36" r="19" />
      <path d="M32 36V24M32 36l8 5M28 12h8M32 12v5" />
    </>
  ),
  Maps: (
    <>
      <path d="M8 16l16-6 16 6 16-6v38l-16 6-16-6-16 6z" />
      <path d="M24 10v38M40 16v38" />
    </>
  ),
  Furniture: (
    <>
      <path d="M20 8h24v22H20zM16 30h32v8H16zM20 38v18M44 38v18" />
    </>
  ),
  Electronics: (
    <>
      <rect x="8" y="20" width="48" height="30" rx="3" />
      <circle cx="24" cy="35" r="8" />
      <path d="M40 28h10M40 35h10M40 42h10M18 20L44 8" />
    </>
  ),
  Collectibles: (
    <>
      <path d="M32 8l20 10-20 38L12 18z" />
      <path d="M12 18h40M32 8l-8 10 8 38 8-38z" />
    </>
  ),
  Science: (
    <>
      <path d="M26 8h12M28 8v16L12 52a3 3 0 002.6 4.5h34.8A3 3 0 0052 52L36 24V8" />
      <path d="M20 40h24" />
    </>
  ),
  Other: (
    <>
      <path d="M10 22l22-10 22 10v26L32 58 10 48z" />
      <path d="M10 22l22 10 22-10M32 32v26" />
    </>
  ),
};

export type IlustracaoCategoriaProps = { categoria: AuctionCategory; className?: string };

export function IlustracaoCategoria({ categoria, className }: IlustracaoCategoriaProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      {DESENHOS[categoria]}
    </svg>
  );
}
