import { useState } from 'react';
import { Button } from '@/components/primitives/button';
import { usePerguntarMutation, usePerguntasQuery } from '@/services/api/auctions';
import { errorMessage } from '@/services/api/axios-client';
import { formatHora } from '@/utils/format';

const LIMITE = 300;

export type PerguntasDoLeilaoProps = {
  auctionId: string;
  /** Quem criou o leilão não pergunta nele, e depois do fim não se pergunta mais. */
  podePerguntar: boolean;
};

export function PerguntasDoLeilao({ auctionId, podePerguntar }: PerguntasDoLeilaoProps) {
  const perguntas = usePerguntasQuery(auctionId);
  const perguntar = usePerguntarMutation(auctionId);
  const [texto, setTexto] = useState('');

  const enviar = (e: React.FormEvent) => {
    e.preventDefault();
    const limpo = texto.trim();
    if (limpo) perguntar.mutate(limpo, { onSuccess: () => setTexto('') });
  };

  return (
    <section aria-labelledby="perguntas" className="flex flex-col gap-3">
      <h2 id="perguntas" className="text-lg font-semibold">Perguntas ao vendedor</h2>

      {podePerguntar ? (
        <form onSubmit={enviar} className="flex flex-col gap-2 sm:flex-row">
          <label htmlFor="pergunta" className="sr-only">Sua pergunta</label>
          <input
            id="pergunta"
            value={texto}
            maxLength={LIMITE}
            autoComplete="off"
            placeholder="Pergunte sobre o item"
            onChange={(e) => setTexto(e.target.value)}
            className="min-w-0 flex-1 rounded-md border border-border bg-bg px-3 py-2"
          />
          <Button type="submit" disabled={perguntar.isPending || texto.trim() === ''}>Perguntar</Button>
        </form>
      ) : null}
      {perguntar.isError ? <p role="alert" className="text-sm text-error">{errorMessage(perguntar.error)}</p> : null}

      {perguntas.data?.length === 0 ? <p className="text-sm text-fg-muted">Ninguém perguntou ainda.</p> : null}
      <ul className="flex flex-col divide-y divide-border">
        {perguntas.data?.map((p) => (
          <li key={p.id} className="flex flex-col gap-1 py-3 first:pt-0 motion-safe:animate-[fade-rota_250ms_ease-out_backwards]">
            <p className="text-sm">
              <span className="font-medium">{p.askerDisplayName}</span>
              <span className="tabular text-fg-muted"> · {formatHora(p.createdAt)}</span>
            </p>
            <p className="[overflow-wrap:anywhere]">{p.text}</p>
            {p.answer ? (
              <p className="border-l-2 border-l-border pl-3 text-fg-muted [overflow-wrap:anywhere]">
                <span className="text-fg">Vendedor</span> · {p.answer}
              </p>
            ) : (
              <p className="text-sm text-fg-muted">Sem resposta ainda</p>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
