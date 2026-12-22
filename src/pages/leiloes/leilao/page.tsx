import { Link, useParams } from 'react-router';
import { ErrorAlert } from '@/components/alerts/error-alert';
import { AvisosDoLeilao } from '@/components/leiloes/avisos-do-leilao';
import { Contagem } from '@/components/leiloes/contagem';
import { FormularioDeLance } from '@/components/leiloes/formulario-de-lance';
import { HistoricoDeLances } from '@/components/leiloes/historico-de-lances';
import { FadeEntrada } from '@/components/primitives/fade-entrada';
import { LancesSkeleton, LeilaoSkeleton } from '@/components/skeletons/leilao-skeleton';
import { useSalaDoLeilao } from '@/hooks/ui/use-sala-do-leilao';
import { useLancesQuery, useLeilaoQuery } from '@/services/api/auctions';
import { useAuthStore } from '@/store/auth-store';
import { formatCreditos } from '@/utils/format';

export default function LeilaoPage() {
  const { id = '' } = useParams();
  useSalaDoLeilao(id);
  const session = useAuthStore((s) => s.session);
  const leilao = useLeilaoQuery(id);
  const lances = useLancesQuery(id);

  if (leilao.isError) {
    return (
      <section className="flex flex-col gap-3">
        <ErrorAlert error={leilao.error} />
        <Link to="/" className="text-primary underline">Voltar aos leilões</Link>
      </section>
    );
  }
  if (leilao.isPending || !session) return <LeilaoSkeleton />;

  const a = leilao.data;
  const encerrado = a.status === 'Closed';
  const sou = { criador: a.creatorParticipantId === session.participantId, lider: a.leaderParticipantId === session.participantId };
  const podeDarLance = !encerrado && !sou.criador;

  return (
    <FadeEntrada className="flex flex-col gap-6">
      <Link to="/" className="text-sm text-fg-muted hover:text-fg">← Leilões</Link>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="flex min-w-0 flex-col gap-6">
          <header className="flex flex-col gap-2">
            <h1 className="text-4xl font-semibold leading-tight [overflow-wrap:break-word]">{a.title}</h1>
            <p className="text-sm text-fg-muted">Aberto por {a.creatorDisplayName}</p>
            {a.description ? <p className="max-w-prose text-fg-muted">{a.description}</p> : null}
          </header>

          <section aria-label="Lance e tempo" className="flex flex-col gap-6 rounded-lg border border-border bg-surface p-6">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div className="flex flex-col gap-1">
                <span className="text-sm text-fg-muted">{a.currentBidAmount === null ? 'Lance inicial' : 'Lance atual'}</span>
                {/* key = valor: quando um lance chega, o número novo entra em fade em vez de trocar de repente */}
                <FadeEntrada key={a.currentBidAmount ?? 'inicial'}>
                  <span className="tabular text-6xl font-semibold leading-none">{formatCreditos(a.currentBidAmount ?? a.startingPrice)}</span>
                </FadeEntrada>
                <span className="text-sm text-fg-muted">{a.leaderDisplayName ? `Líder: ${a.leaderDisplayName}` : 'Sem lances ainda'}</span>
              </div>
              <Contagem endsAt={a.endsAt} encerrado={encerrado} />
            </div>

            <AvisosDoLeilao leilao={a} meuId={session.participantId} />

            {podeDarLance ? (
              <FormularioDeLance
                auctionId={a.id}
                minimo={a.nextMinimumBid}
                incremento={a.minIncrement}
                disponivel={session.credits}
                jaReservado={sou.lider ? (a.currentBidAmount ?? 0) : 0}
              />
            ) : null}
          </section>

          <section aria-labelledby="regras" className="flex flex-col gap-2">
            <h2 id="regras" className="text-lg font-semibold">Regras deste leilão</h2>
            <ul className="flex max-w-prose list-disc flex-col gap-1 pl-5 text-sm text-fg-muted">
              <li>Cada lance supera o atual em pelo menos {formatCreditos(a.minIncrement)}.</li>
              <li>O valor do lance fica reservado do seu saldo enquanto você lidera, e volta se alguém o superar.</li>
              <li>
                {a.antiSnipingWindowSeconds > 0
                  ? `Um lance nos últimos ${a.antiSnipingWindowSeconds} s empurra o fim em ${a.antiSnipingExtensionSeconds} s, até ${a.extensionsLeft} ${a.extensionsLeft === 1 ? 'vez' : 'vezes'} (restantes).`
                  : 'Este leilão termina na hora marcada, sem prorrogação.'}
              </li>
              <li>O criador não pode dar lance no próprio leilão.</li>
            </ul>
          </section>
        </div>

        <aside aria-labelledby="historico" className="flex min-w-0 flex-col gap-3">
          <h2 id="historico" className="flex items-baseline justify-between text-lg font-semibold">
            Lances <span className="tabular text-sm font-normal text-fg-muted">{a.bidCount}</span>
          </h2>
          {lances.isError ? <ErrorAlert error={lances.error} /> : null}
          {lances.data ? <HistoricoDeLances lances={lances.data} meuId={session.participantId} /> : lances.isPending ? <LancesSkeleton /> : null}
        </aside>
      </div>
    </FadeEntrada>
  );
}
