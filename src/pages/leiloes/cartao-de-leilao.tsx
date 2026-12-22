import { Link } from 'react-router';
import { useAgora } from '@/hooks/ui/use-agora';
import type { AuctionSummary } from '@/services/api/auctions';
import { useAuthStore } from '@/store/auth-store';
import { formatCreditos, formatRestante } from '@/utils/format';
import { tomDoTempo } from '@/utils/tempo';

export type CartaoDeLeilaoProps = { leilao: AuctionSummary };

/** Preço à esquerda (o que se compara), tempo à direita (o que apressa). O papel da pessoa no leilão vai escrito embaixo. */
export function CartaoDeLeilao({ leilao }: CartaoDeLeilaoProps) {
  const meuId = useAuthStore((s) => s.session?.participantId);
  const restante = new Date(leilao.endsAt).getTime() - useAgora();
  const aberto = leilao.status === 'Open' && restante > 0;
  const tom = tomDoTempo(aberto ? restante : 0);
  const papel = leilao.creatorParticipantId === meuId ? 'Leilão seu' : leilao.leaderParticipantId === meuId ? 'Você lidera' : null;

  return (
    <article className="relative flex h-full min-h-36 flex-col justify-between gap-4 rounded-lg border border-border bg-surface p-4 motion-safe:transition-[background-color,border-color] hover:border-primary hover:bg-surface-raised">
      <h2 className="line-clamp-2 text-lg font-semibold leading-snug">
        {/* o link cobre o cartão inteiro (after:absolute), mas o texto lido é só o título */}
        <Link to={`/leiloes/${leilao.id}`} className="after:absolute after:inset-0">{leilao.title}</Link>
      </h2>
      <div className="flex items-end justify-between gap-3">
        <div className="flex flex-col">
          <span className="text-xs text-fg-muted">{leilao.currentBidAmount === null ? 'Lance inicial' : 'Lance atual'}</span>
          <span className="tabular text-3xl font-semibold leading-none">{formatCreditos(leilao.currentBidAmount ?? leilao.startingPrice)}</span>
        </div>
        <div className="flex flex-col items-end text-right">
          <span className={`tabular text-base ${aberto ? tom.classe : 'text-fg-muted'}`}>{aberto ? formatRestante(restante) : 'Encerrado'}</span>
          <span className="min-h-4 text-xs text-fg-muted">{papel ?? (aberto ? tom.rotulo : null)}</span>
        </div>
      </div>
    </article>
  );
}
