import { useAgora } from '@/hooks/ui/use-agora';
import type { AuctionSummary } from '@/services/api/auctions';
import { formatCreditos, formatRestante } from '@/utils/format';

/** Abaixo disso o tempo vira aviso (cor + texto, nunca só cor). */
const ULTIMOS_MINUTOS_MS = 5 * 60_000;
const ULTIMO_MINUTO_MS = 60_000;

export type CartaoDeLeilaoProps = { leilao: AuctionSummary };

export function CartaoDeLeilao({ leilao }: CartaoDeLeilaoProps) {
  const restante = new Date(leilao.endsAt).getTime() - useAgora();
  const aberto = leilao.status === 'Open' && restante > 0;
  const tom = !aberto ? 'text-fg-muted' : restante <= ULTIMO_MINUTO_MS ? 'text-error' : restante <= ULTIMOS_MINUTOS_MS ? 'text-warn' : 'text-fg';

  return (
    <article className="flex h-full flex-col gap-3 rounded-lg border border-border bg-surface p-4">
      <h2 className="truncate text-lg font-semibold">{leilao.title}</h2>
      <dl className="flex flex-col gap-1 text-sm">
        <div className="flex justify-between gap-2">
          <dt className="text-fg-muted">{leilao.currentBidAmount === null ? 'Lance inicial' : 'Lance atual'}</dt>
          <dd className="tabular text-base font-semibold">{formatCreditos(leilao.currentBidAmount ?? leilao.startingPrice)}</dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-fg-muted">{aberto ? 'Termina em' : 'Situação'}</dt>
          <dd className={`tabular ${tom}`}>{aberto ? formatRestante(restante) : 'Encerrado'}</dd>
        </div>
      </dl>
    </article>
  );
}
