import type { ReactNode } from 'react';
import { PaginaOffline } from '@/components/status/pagina-offline';
import { useSaudeQuery } from '@/services/api/status';

export type PortaDaApiProps = { children: ReactNode };

/** Sem Api, a sessão anônima nem consegue abrir; a rota só monta depois do primeiro `/health` bom. */
export function PortaDaApi({ children }: PortaDaApiProps) {
  const saude = useSaudeQuery();
  if (saude.data) return children;
  // Sem dado, cada nova tentativa volta o status para `pending`; contar as falhas evita a página piscar entre as conferências.
  if (saude.errorUpdateCount > 0) return <PaginaOffline />;
  return (
    <p role="status" className="grid min-h-dvh place-items-center text-small text-fg-muted">
      Conectando ao servidor…
    </p>
  );
}
