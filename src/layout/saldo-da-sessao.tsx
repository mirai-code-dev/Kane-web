import { useAuthStore } from '@/store/auth-store';
import { formatCreditos } from '@/utils/format';

export function SaldoDaSessao() {
  const nome = useAuthStore((s) => s.session?.displayName);
  const creditos = useAuthStore((s) => s.session?.credits);
  if (nome === undefined || creditos === undefined) return null;
  return (
    <p className="flex items-baseline gap-3 text-sm text-fg-muted" role="status">
      <span>{nome}</span>
      <span>
        <span className="tabular text-base font-semibold text-fg">{formatCreditos(creditos)}</span> créditos livres
      </span>
    </p>
  );
}
