import { useSearchParams } from 'react-router';
import { FadeEntrada } from '@/components/primitives/fade-entrada';
import { CartaoDeLeilao } from '@/pages/leiloes/cartao-de-leilao';
import { useBuscarLeiloesQuery, type AuctionStatus } from '@/services/api/auctions';
import { errorMessage } from '@/services/api/axios-client';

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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold">Leilões</h1>
        <div role="group" aria-label="Filtrar por situação" className="flex gap-2">
          {STATUS.map((s) => (
            <button
              key={s.valor}
              type="button"
              aria-pressed={status === s.valor}
              onClick={() => trocarStatus(s.valor)}
              className="rounded-md border border-border px-3 py-1.5 text-sm aria-pressed:border-primary aria-pressed:bg-surface-raised motion-safe:transition-[background-color,border-color]"
            >
              {s.rotulo}
            </button>
          ))}
        </div>
      </div>

      {leiloes.isError && <p role="alert" className="text-error">{errorMessage(leiloes.error)}</p>}
      {leiloes.isPending && <p className="text-fg-muted">Carregando leilões…</p>}
      {leiloes.data && (
        <FadeEntrada key={`${status}/${page}`} className="flex flex-col gap-6">
          {leiloes.data.data.length === 0 ? (
            <p className="text-fg-muted">Nenhum leilão por aqui ainda.</p>
          ) : (
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,18rem),1fr))] gap-4">
              {leiloes.data.data.map((a) => (
                <li key={a.id} className="min-w-0"><CartaoDeLeilao leilao={a} /></li>
              ))}
            </ul>
          )}
          <nav aria-label="Paginação" className="flex items-center justify-between text-sm">
            <button type="button" disabled={page <= 1} onClick={() => irPara(page - 1)} className="rounded-md border border-border px-3 py-1.5 disabled:opacity-50">Anterior</button>
            <span role="status" className="tabular text-fg-muted">Página {leiloes.data.pagination.currentPage} de {Math.max(1, leiloes.data.pagination.totalPages)}</span>
            <button type="button" disabled={page >= leiloes.data.pagination.totalPages} onClick={() => irPara(page + 1)} className="rounded-md border border-border px-3 py-1.5 disabled:opacity-50">Próxima</button>
          </nav>
        </FadeEntrada>
      )}
    </section>
  );
}
