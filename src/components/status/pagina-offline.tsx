import { Button } from '@/components/primitives/button';
import { FadeEntrada } from '@/components/primitives/fade-entrada';
import { useAvisoQuery, useSaudeQuery } from '@/services/api/status';

const MENSAGEM_PADRAO = 'O Kane é uma demonstração e o servidor fica desligado de vez em quando. Volte daqui a pouco.';

const formatRetorno = (iso: string) =>
  new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

export function PaginaOffline() {
  const saude = useSaudeQuery();
  const aviso = useAvisoQuery().data;
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center gap-6 px-4">
      <FadeEntrada className="flex flex-col gap-4">
        <p className="flex items-center gap-2 text-sm font-medium text-warn">
          <span aria-hidden className="size-2 rounded-full bg-warn" />
          Demo fora do ar
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-balance">Kane está descansando</h1>
        <p className="text-fg-muted">{aviso?.mensagem ?? MENSAGEM_PADRAO}</p>
        {aviso?.retorno ? (
          <p className="tabular text-sm">
            Previsão de volta: <strong>{formatRetorno(aviso.retorno)}</strong>
          </p>
        ) : null}
        <div className="flex flex-wrap items-center gap-3">
          <Button variante="primario" onClick={() => void saude.refetch()} disabled={saude.isFetching}>
            {saude.isFetching ? 'Verificando…' : 'Tentar de novo'}
          </Button>
          <p role="status" className="text-sm text-fg-muted">
            A página confere sozinha a cada poucos segundos.
          </p>
        </div>
      </FadeEntrada>
    </main>
  );
}
