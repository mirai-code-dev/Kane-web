import { useSaudeQuery } from '@/services/api/status';

/** Só aparece se a Api cair depois de a tela já estar aberta; a página inteira fica de pé, com o último dado. */
export function AvisoDeConexao() {
  const { isRefetchError } = useSaudeQuery();
  if (!isRefetchError) return null;
  return (
    <p role="status" className="rounded-md border border-warn px-3 py-2 text-sm text-warn">
      Sem conexão com o servidor. Os dados podem estar desatualizados; tentando reconectar.
    </p>
  );
}
