import { useAuthStore } from '@/store/auth-store';
import { formatCreditos } from '@/utils/format';

/** Mostra o nome gerado e o saldo inicial; o saldo vivo chega com a tela do leilão (resposta do lance). */
export function SaldoDaSessao() {
  const session = useAuthStore((s) => s.session);
  if (!session) return null;
  return (
    <p className="text-sm text-fg-muted" role="status">
      {session.displayName} <span className="tabular text-fg">{formatCreditos(session.credits)}</span> créditos
    </p>
  );
}
