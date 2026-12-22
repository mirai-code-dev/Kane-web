import { useAuthStore } from '@/store/auth-store';
import { formatCreditos } from '@/utils/format';

export function SaldoDaSessao() {
  const session = useAuthStore((s) => s.session);
  if (!session) return null;
  return (
    <p className="text-sm text-fg-muted" role="status">
      {session.displayName} <span className="tabular text-fg">{formatCreditos(session.credits)}</span> créditos
    </p>
  );
}
