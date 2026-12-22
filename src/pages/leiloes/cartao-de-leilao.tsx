import { Link } from 'react-router';
import { useAgora } from '@/hooks/ui/use-agora';
import type { AuctionSummary } from '@/services/api/auctions';
import { formatCreditos, formatRestante } from '@/utils/format';
import { tomDoTempo } from '@/utils/tempo';

export type CartaoDeLeilaoProps = { leilao: AuctionSummary };

export function CartaoDeLeilao({ leilao }: CartaoDeLeilaoProps) {
  const restante = new Date(leilao.endsAt).getTime() - useAgora();
  const aberto = leilao.status === 'Open' && restante > 0;
  const tom = tomDoTempo(aberto ? restante : 0);

  return (
    <article className="relative flex h-full flex-col gap-3 rounded-lg border border-border bg-surface p-4 motion-safe:transition-[background-color,border-color] hover:border-primary hover:bg-surface-raised">
      <h2 className="truncate text-lg font-semibold">
        {/* o link cobre o cartão inteiro (after:absolute), mas o texto lido é só o título */}
        <Link to={`/leiloes/${leilao.id}`} className="after:absolute after:inset-0">{leilao.title}</Link>
      </h2>
      <dl className="flex flex-col gap-1 text-sm">
        <div className="flex justify-between gap-2">
          <dt className="text-fg-muted">{leilao.currentBidAmount === null ? 'Lance inicial' : 'Lance atual'}</dt>
          <dd className="tabular text-base font-semibold">{formatCreditos(leilao.currentBidAmount ?? leilao.startingPrice)}</dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-fg-muted">{aberto ? 'Termina em' : 'Situação'}</dt>
          <dd className={`tabular ${aberto ? tom.classe : 'text-fg-muted'}`}>
            {aberto ? formatRestante(restante) : 'Encerrado'}
            {aberto && tom.rotulo ? <span className="ml-2 text-xs">{tom.rotulo}</span> : null}
          </dd>
        </div>
      </dl>
    </article>
  );
}
