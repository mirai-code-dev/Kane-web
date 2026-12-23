import { Link, useParams } from 'react-router';
import { ErrorAlert } from '@/components/alerts/error-alert';
import { AvisosDoLeilao } from '@/components/leiloes/avisos-do-leilao';
import { Contagem } from '@/components/leiloes/contagem';
import { CurvaDeLances } from '@/components/leiloes/curva-de-lances';
import { FormularioDeLance } from '@/components/leiloes/formulario-de-lance';
import { HistoricoDeLances } from '@/components/leiloes/historico-de-lances';
import { IlustracaoCategoria } from '@/components/leiloes/ilustracao-categoria';
import { PerguntasDoLeilao } from '@/components/leiloes/perguntas-do-leilao';
import { Card, FadeEntrada } from '@mirai-code-dev/ui';
import { LancesSkeleton, LeilaoSkeleton } from '@/components/skeletons/leilao-skeleton';
import { useSalaDoLeilao } from '@/hooks/ui/use-sala-do-leilao';
import { useLancesQuery, useLeilaoQuery } from '@/services/api/auctions';
import { useAuthStore } from '@/store/auth-store';
import { useLiveStore } from '@/store/live-store';
import { formatCreditos } from '@/utils/format';
import { ROTULO_CATEGORIA, ROTULO_CONDICAO } from '@/utils/item';

export default function LeilaoPage() {
  const { id = '' } = useParams();
  useSalaDoLeilao(id);
  const meuId = useAuthStore((s) => s.session?.participantId);
  const leilao = useLeilaoQuery(id);
  const lances = useLancesQuery(id);
  const observam = useLiveStore((s) => s.quantosObservam[id]);

  if (leilao.isError) {
    return (
      <section className="flex flex-col gap-3">
        <ErrorAlert error={leilao.error} />
        <Link to="/" className="text-primary underline">Voltar aos leilões</Link>
      </section>
    );
  }
  if (leilao.isPending || !meuId) return <LeilaoSkeleton />;

  const a = leilao.data;
  const encerrado = a.status === 'Closed';
  const sou = { criador: a.creatorParticipantId === meuId, lider: a.leaderParticipantId === meuId };
  const podeDarLance = !encerrado && !sou.criador;

  return (
    <FadeEntrada className="flex flex-col gap-6">
      <Link to="/" className="text-small text-fg-muted hover:text-fg">← Leilões</Link>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="flex min-w-0 flex-col gap-6">
          <header className="flex gap-5">
            <Card className="hidden size-28 shrink-0 items-center justify-center text-fg-muted sm:flex">
              <IlustracaoCategoria categoria={a.category} className="size-16" />
            </Card>
            <div className="flex min-w-0 flex-col gap-2">
              <h1 className="text-h1 font-semibold leading-tight [overflow-wrap:break-word]">{a.title}</h1>
              <p className="text-small text-fg-muted">
                Aberto por {a.creatorDisplayName}
                {observam !== undefined && observam > 0 ? ` · ${observam} ${observam === 1 ? 'pessoa vendo' : 'pessoas vendo'} agora` : ''}
              </p>
              {a.description ? <p className="max-w-prose text-fg-muted">{a.description}</p> : null}
              <dl className="mt-1 flex flex-wrap gap-x-6 gap-y-2 text-small">
                <Campo rotulo="Categoria" valor={ROTULO_CATEGORIA[a.category]} />
                <Campo rotulo="Condição" valor={ROTULO_CONDICAO[a.condition]} />
                <Campo rotulo="Lance inicial" valor={formatCreditos(a.startingPrice)} />
                <Campo rotulo="Incremento mínimo" valor={formatCreditos(a.minIncrement)} />
              </dl>
            </div>
          </header>

          <Card as="section" aria-label="Lance e tempo" className="flex flex-col gap-6 p-6">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div className="flex flex-col gap-1">
                <span className="text-small text-fg-muted">{a.currentBidAmount === null ? 'Lance inicial' : 'Lance atual'}</span>
                {/* key = valor: quando um lance chega, o número novo entra em fade em vez de trocar de repente */}
                <FadeEntrada key={a.currentBidAmount ?? 'inicial'}>
                  <span className="tabular-nums text-display font-semibold leading-none">{formatCreditos(a.currentBidAmount ?? a.startingPrice)}</span>
                </FadeEntrada>
                <span className="text-small text-fg-muted">{a.leaderDisplayName ? `Líder: ${a.leaderDisplayName}` : 'Sem lances ainda'}</span>
              </div>
              <Contagem endsAt={a.endsAt} encerrado={encerrado} />
            </div>

            <AvisosDoLeilao leilao={a} meuId={meuId} />

            {podeDarLance ? (
              <FormularioDeLance
                auctionId={a.id}
                minimo={a.nextMinimumBid}
                incremento={a.minIncrement}
                jaReservado={sou.lider ? (a.currentBidAmount ?? 0) : 0}
              />
            ) : null}
          </Card>

          {lances.data && lances.data.length >= 2 ? (
            <section aria-labelledby="curva" className="flex flex-col gap-2">
              <h2 id="curva" className="text-lead font-semibold">Curva de lances</h2>
              <CurvaDeLances lances={lances.data} encerradoEm={a.closedAt} />
            </section>
          ) : null}

          <PerguntasDoLeilao auctionId={a.id} podePerguntar={!encerrado && !sou.criador} />

          <section aria-labelledby="regras" className="flex flex-col gap-2">
            <h2 id="regras" className="text-lead font-semibold">Regras deste leilão</h2>
            <ul className="flex max-w-prose list-disc flex-col gap-1 pl-5 text-small text-fg-muted">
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

        <aside aria-labelledby="historico" className="flex min-w-0 flex-col gap-3 lg:sticky lg:top-6 lg:max-h-[calc(100dvh-3rem)]">
          <h2 id="historico" className="flex items-baseline justify-between text-lead font-semibold">
            Lances <span className="tabular-nums text-small font-normal text-fg-muted">{a.bidCount}</span>
          </h2>
          {lances.isError ? <ErrorAlert error={lances.error} /> : null}
          {lances.data ? <HistoricoDeLances lances={lances.data} meuId={meuId} /> : lances.isPending ? <LancesSkeleton /> : null}
        </aside>
      </div>
    </FadeEntrada>
  );
}

function Campo({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <div className="flex flex-col">
      <dt className="text-caption text-fg-muted">{rotulo}</dt>
      <dd className="tabular-nums font-medium">{valor}</dd>
    </div>
  );
}
