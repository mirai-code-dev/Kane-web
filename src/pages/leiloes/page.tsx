import { useSearchParams } from 'react-router';
import { ErrorAlert } from '@/components/alerts/error-alert';
import { Button, EmptyState, FadeIn, ToggleButton } from '@mirai-code-dev/ui';
import { CriarLeilaoDialog } from '@/components/leiloes/criar-leilao-dialog';
import { CartoesSkeleton } from '@/components/skeletons/cartoes-skeleton';
import { useAgora } from '@/hooks/ui/use-agora';
import { CartaoDeLeilao } from '@/pages/leiloes/cartao-de-leilao';
import { useBuscarLeiloesQuery, type AuctionFilter } from '@/services/api/auctions';

const STATUS: { valor: AuctionFilter; rotulo: string }[] = [
  { valor: 'Open', rotulo: 'Abertos' },
  { valor: 'Closed', rotulo: 'Encerrados' },
  { valor: 'Won', rotulo: 'Meus arremates' },
];

const VALORES = STATUS.map((s) => s.valor);

const VAZIO: Record<AuctionFilter, { titulo: string; dica: string }> = {
  Open: { titulo: 'Nenhum leilão aberto agora.', dica: 'Os bots abrem novos a cada poucos segundos. Volte em instantes.' },
  Closed: { titulo: 'Nenhum leilão encerrado ainda.', dica: 'Os leilões que terminam aparecem aqui por um dia.' },
  Won: {
    titulo: 'Você ainda não arrematou nenhum leilão.',
    dica: 'Aparecem aqui os encerrados em que o seu foi o maior lance, por um dia.',
  },
};

export default function LeiloesPage() {
  const [params, setParams] = useSearchParams();
  const pedido = params.get('status');
  const status = VALORES.find((v) => v === pedido) ?? 'Open';
  const page = Math.max(1, Number(params.get('page')) || 1);
  const leiloes = useBuscarLeiloesQuery({ status, page, pageSize: 12 });
  const agora = useAgora();
  // O Worker fecha com até alguns segundos de atraso: na aba Abertos, o que já passou do fim sai da lista na hora, sem esperar a
  // releitura.
  const visiveis = leiloes.data?.data.filter((a) => status !== 'Open' || new Date(a.endsAt).getTime() > agora) ?? [];

  const trocarStatus = (s: AuctionFilter) => setParams(s === 'Open' ? {} : { status: s }, { replace: true });
  const irPara = (p: number) => setParams({ ...(status === 'Open' ? {} : { status }), ...(p > 1 ? { page: String(p) } : {}) });

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="text-h2 font-semibold">Leilões</h1>
          <p className="text-small text-fg-muted">Escolha um e dê seu lance. Você começa com 10.000 créditos.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div role="group" aria-label="Filtrar por situação" className="flex gap-2">
            {STATUS.map((s) => (
              <ToggleButton key={s.valor} compact pressed={status === s.valor} onClick={() => trocarStatus(s.valor)}>{s.rotulo}</ToggleButton>
            ))}
          </div>
          <CriarLeilaoDialog />
        </div>
      </div>

      {leiloes.isError ? <ErrorAlert error={leiloes.error} /> : null}
      {leiloes.isPending ? <CartoesSkeleton /> : null}
      {leiloes.data ? (
        <FadeIn key={`${status}/${page}`} className="flex flex-col gap-6">
          {visiveis.length === 0 ? (
            <EmptyState title={VAZIO[status].titulo}>
              {VAZIO[status].dica}
            </EmptyState>
          ) : (
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,18rem),1fr))] gap-4">
              {visiveis.map((a) => (
                <li key={a.id} className="min-w-0"><CartaoDeLeilao leilao={a} /></li>
              ))}
            </ul>
          )}
          {leiloes.data.pagination.totalPages > 1 ? (
            <nav aria-label="Paginação" className="flex items-center justify-between text-small">
              <Button compact disabled={page <= 1} onClick={() => irPara(page - 1)}>Anterior</Button>
              <span role="status" className="tabular-nums text-fg-muted">Página {leiloes.data.pagination.currentPage} de {Math.max(1, leiloes.data.pagination.totalPages)}</span>
              <Button compact disabled={page >= leiloes.data.pagination.totalPages} onClick={() => irPara(page + 1)}>Próxima</Button>
            </nav>
          ) : null}
        </FadeIn>
      ) : null}
    </section>
  );
}
