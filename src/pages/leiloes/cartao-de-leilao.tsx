import { Link } from 'react-router';
import { Card } from '@mirai-code-dev/ui';
import { IlustracaoCategoria } from '@/components/leiloes/ilustracao-categoria';
import { useAgora } from '@/hooks/ui/use-agora';
import type { AuctionSummary } from '@/services/api/auctions';
import { useAuthStore } from '@/store/auth-store';
import { formatCreditos, formatRestante } from '@/utils/format';
import { ROTULO_CATEGORIA, ROTULO_CONDICAO } from '@/utils/item';
import { tomDoTempo } from '@/utils/tempo';

// Os leilões da demonstração duram poucos minutos: a barra mede o tempo que falta contra este teto.
const JANELA_DA_BARRA_MS = 3 * 60_000;

export type CartaoDeLeilaoProps = { leilao: AuctionSummary };

export function CartaoDeLeilao({ leilao }: CartaoDeLeilaoProps) {
  const meuId = useAuthStore((s) => s.session?.participantId);
  const restante = new Date(leilao.endsAt).getTime() - useAgora();
  const aberto = leilao.status === 'Open' && restante > 0;
  const tom = tomDoTempo(aberto ? restante : 0);
  const papel = leilao.creatorParticipantId === meuId ? 'Leilão seu' : leilao.leaderParticipantId === meuId ? 'Você lidera' : null;

  return (
    <Card as="article" className="relative flex h-full flex-col overflow-hidden motion-safe:transition-[background-color,border-color] hover:border-primary hover:bg-surface-raised">
      <div className="flex h-28 items-center justify-center border-b border-border bg-bg text-fg-muted">
        <IlustracaoCategoria categoria={leilao.category} className="size-16" />
      </div>
      <div className="flex flex-1 flex-col justify-between gap-4 p-4">
        <div className="flex flex-col gap-1">
          <h2 className="line-clamp-2 text-lead font-semibold leading-snug">
            {/* o link cobre o cartão inteiro (after:absolute), mas o texto lido é só o título */}
            <Link to={`/leiloes/${leilao.id}`} className="after:absolute after:inset-0">{leilao.title}</Link>
          </h2>
          <p className="text-small text-fg-muted">{ROTULO_CATEGORIA[leilao.category]} · {ROTULO_CONDICAO[leilao.condition]}</p>
        </div>
        <div className="flex items-end justify-between gap-3">
          <div className="flex flex-col">
            <span className="text-caption text-fg-muted">{leilao.currentBidAmount === null ? 'Lance inicial' : 'Lance atual'}</span>
            <span className="tabular-nums text-h2 font-semibold leading-none">{formatCreditos(leilao.currentBidAmount ?? leilao.startingPrice)}</span>
          </div>
          <div className="flex flex-col items-end text-right">
            <span className={`tabular-nums text-body ${aberto ? tom.classe : 'text-fg-muted'}`}>{aberto ? formatRestante(restante) : 'Encerrado'}</span>
            <span className="min-h-4 text-caption text-fg-muted">{papel ?? (aberto ? tom.rotulo : null)}</span>
          </div>
        </div>
      </div>
      {aberto ? (
        <div aria-hidden className="h-0.5 bg-border">
          <div className={`h-full bg-current ${tom.rotulo ? tom.classe : 'text-primary'}`} style={{ width: `${Math.min(100, (restante / JANELA_DA_BARRA_MS) * 100)}%` }} />
        </div>
      ) : null}
    </Card>
  );
}
