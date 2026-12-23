import { useAuthStore } from '@/store/auth-store';
import { formatCreditos } from '@/utils/format';

export function SaldoDaSessao() {
  const nome = useAuthStore((s) => s.session?.displayName);
  const creditos = useAuthStore((s) => s.session?.credits);
  if (nome === undefined || creditos === undefined) return null;
  return (
    <p className="flex items-baseline gap-3 whitespace-nowrap text-small text-fg-muted" role="status">
      <span className="hidden sm:inline">{nome}</span>
      <span>
        <span className="tabular-nums text-body font-semibold text-fg">{formatCreditos(creditos)}</span> créditos
        <span className="hidden sm:inline"> livres</span>
      </span>
    </p>
  );
}
