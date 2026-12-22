import { Link, Outlet, useLocation } from 'react-router';
import { FadeEntrada } from '@/components/primitives/fade-entrada';
import { SaldoDaSessao } from '@/layout/saldo-da-sessao';

export function AppLayout() {
  const { pathname } = useLocation();
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-6xl flex-col gap-8 px-4 py-6">
      <header className="flex items-center justify-between gap-4">
        <Link to="/" className="text-xl font-semibold tracking-tight">Kane</Link>
        <SaldoDaSessao />
      </header>
      <main className="flex-1">
        <FadeEntrada key={pathname}>
          <Outlet />
        </FadeEntrada>
      </main>
      <footer className="text-sm text-fg-muted">Feito por Mirai Code</footer>
    </div>
  );
}
