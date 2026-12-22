import { useAuthStore } from '@/store/auth-store';
import { formatCreditos } from '@/utils/format';

export function SaldoDaSessao() {
  const nome = useAuthStore((s) => s.session?.displayName);
  const creditos = useAuthStore((s) => s.session?.credits);
  if (nome === undefined || creditos === undefined) return null;
  return (
    <p className="text-sm text-fg-muted" role="status">
      {nome} <span className="tabular text-fg">{formatCreditos(creditos)}</span> créditos
    </p>
  );
}
