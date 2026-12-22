import { useSearchParams } from 'react-router';
import { ErrorAlert } from '@/components/alerts/error-alert';
import { EstadoVazio } from '@/components/emptys/estado-vazio';
import { Button } from '@/components/primitives/button';
import { FadeEntrada } from '@/components/primitives/fade-entrada';
import { CartoesSkeleton } from '@/components/skeletons/cartoes-skeleton';
import { CartaoDeLeilao } from '@/pages/leiloes/cartao-de-leilao';
import { useBuscarLeiloesQuery, type AuctionStatus } from '@/services/api/auctions';

const STATUS: { valor: AuctionStatus; rotulo: string }[] = [
  { valor: 'Open', rotulo: 'Abertos' },
  { valor: 'Closed', rotulo: 'Encerrados' },
];

export default function LeiloesPage() {
  // URL como estado: o que se compartilha ou volta. Padrão (abertos, página 1) = parâmetro ausente.
  const [params, setParams] = useSearchParams();
  const status: AuctionStatus = params.get('status') === 'Closed' ? 'Closed' : 'Open';
  const page = Math.max(1, Number(params.get('page')) || 1);
  const leiloes = useBuscarLeiloesQuery({ status, page, pageSize: 12 });

  const trocarStatus = (s: AuctionStatus) => setParams(s === 'Open' ? {} : { status: s }, { replace: true });
  const irPara = (p: number) => setParams({ ...(status === 'Open' ? {} : { status }), ...(p > 1 ? { page: String(p) } : {}) });

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-semibold">Leilões</h1>
          <p className="text-sm text-fg-muted">Escolha um e dê seu lance. Você começa com 10.000 créditos.</p>
        </div>
        <div role="group" aria-label="Filtrar por situação" className="flex gap-2">
          {STATUS.map((s) => (
            <Button key={s.valor} compacto aria-pressed={status === s.valor} onClick={() => trocarStatus(s.valor)}>{s.rotulo}</Button>
          ))}
        </div>
      </div>

      {leiloes.isError ? <ErrorAlert error={leiloes.error} /> : null}
      {leiloes.isPending ? <CartoesSkeleton /> : null}
      {leiloes.data ? (
        <FadeEntrada key={`${status}/${page}`} className="flex flex-col gap-6">
          {leiloes.data.data.length === 0 ? (
            <EstadoVazio titulo={status === 'Open' ? 'Nenhum leilão aberto agora.' : 'Nenhum leilão encerrado ainda.'}>
              {status === 'Open' ? 'Os bots abrem novos a cada poucos segundos. Volte em instantes.' : 'Os leilões que terminam aparecem aqui por um dia.'}
            </EstadoVazio>
          ) : (
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,18rem),1fr))] gap-4">
              {leiloes.data.data.map((a) => (
                <li key={a.id} className="min-w-0"><CartaoDeLeilao leilao={a} /></li>
              ))}
            </ul>
          )}
          <nav aria-label="Paginação" className="flex items-center justify-between text-sm">
            <Button compacto disabled={page <= 1} onClick={() => irPara(page - 1)}>Anterior</Button>
            <span role="status" className="tabular text-fg-muted">Página {leiloes.data.pagination.currentPage} de {Math.max(1, leiloes.data.pagination.totalPages)}</span>
            <Button compacto disabled={page >= leiloes.data.pagination.totalPages} onClick={() => irPara(page + 1)}>Próxima</Button>
          </nav>
        </FadeEntrada>
      ) : null}
    </section>
  );
}
