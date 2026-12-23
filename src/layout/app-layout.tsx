import { Link, NavLink, Outlet, useLocation } from 'react-router';
import { AvisoDeConexao } from '@/components/status/aviso-de-conexao';
import { classesDoBotao, cn, FadeEntrada } from '@mirai-code-dev/ui';
import { SaldoDaSessao } from '@/layout/saldo-da-sessao';

export function AppLayout() {
  const { pathname } = useLocation();
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-6xl flex-col gap-8 px-4 pb-6">
      <header className="flex items-center justify-between gap-4 border-b border-border py-4">
        <Link to="/" className="flex items-center gap-2 text-h3 font-semibold tracking-tight">
          <span aria-hidden className="size-2 rounded-full bg-ok" />
          Kane
        </Link>
        <nav className="flex items-center gap-3 sm:gap-6">
          <NavLink
            to="/como-funciona"
            className={({ isActive }) => cn(classesDoBotao({ compacto: true }), 'whitespace-nowrap', isActive && 'border-primary')}
          >
            Como funciona
          </NavLink>
          <SaldoDaSessao />
        </nav>
      </header>
      <AvisoDeConexao />
      <main className="flex-1">
        <FadeEntrada key={pathname}>
          <Outlet />
        </FadeEntrada>
      </main>
      <footer className="border-t border-border pt-4 text-small text-fg-muted">Feito por Mirai Code</footer>
    </div>
  );
}
