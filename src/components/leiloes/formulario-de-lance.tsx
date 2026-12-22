import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { errorMessage } from '@/services/api/axios-client';
import { useDarLanceMutation } from '@/services/api/auctions';
import { formatCreditos } from '@/utils/format';

/**
 * As regras do servidor, espelhadas aqui só para responder sem viagem de rede. O servidor continua sendo a
 * autoridade (outro lance pode chegar antes) e a mensagem dele aparece se divergir.
 * `jaReservado` é o que o próprio participante já tem reservado neste leilão (quem lidera só reserva a diferença).
 */
export const schemaDoLance = (minimo: number, disponivel: number, jaReservado: number) =>
  z.object({
    amount: z
      .string()
      .regex(/^\d+$/, 'Use só números inteiros.')
      .transform(Number)
      .pipe(
        z
          .number()
          .min(minimo, `O lance mínimo agora é ${formatCreditos(minimo)}.`)
          .refine((v) => v - jaReservado <= disponivel, 'Saldo insuficiente para este lance.'),
      ),
  });

export type FormularioDeLanceProps = {
  auctionId: string;
  /** Próximo lance mínimo aceito. */
  minimo: number;
  incremento: number;
  disponivel: number;
  jaReservado: number;
};

export function FormularioDeLance({ auctionId, minimo, incremento, disponivel, jaReservado }: FormularioDeLanceProps) {
  const schema = schemaDoLance(minimo, disponivel, jaReservado);
  const dar = useDarLanceMutation(auctionId);
  const { register, handleSubmit, setValue, formState } = useForm<z.input<typeof schema>, unknown, z.output<typeof schema>>({
    resolver: zodResolver(schema),
    values: { amount: String(minimo) }, // acompanha o mínimo: outro lance chegou, o campo sobe junto
    resetOptions: { keepDirtyValues: true },
  });

  const erro = formState.errors.amount?.message ?? (dar.isError ? errorMessage(dar.error) : null);

  return (
    <form onSubmit={handleSubmit(({ amount }) => dar.mutate(amount))} noValidate className="flex flex-col gap-3">
      <label htmlFor="lance" className="text-sm text-fg-muted">Seu lance</label>
      <div className="flex gap-2">
        <input
          id="lance"
          inputMode="numeric"
          autoComplete="off"
          aria-invalid={erro ? true : undefined}
          aria-describedby="lance-ajuda"
          className="tabular min-w-0 flex-1 rounded-md border border-border bg-bg px-3 py-2.5 text-xl font-semibold aria-[invalid=true]:border-error"
          {...register('amount')}
        />
        <button
          type="submit"
          disabled={dar.isPending}
          className="rounded-md bg-primary-fill px-5 py-2.5 font-semibold text-on-primary motion-safe:transition-[background-color,opacity] hover:bg-violet-700 disabled:opacity-60"
        >
          {dar.isPending ? 'Enviando' : 'Dar lance'}
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setValue('amount', String(minimo), { shouldValidate: true })} className="rounded-md border border-border px-3 py-1 text-sm">
          Mínimo ({formatCreditos(minimo)})
        </button>
        <button type="button" onClick={() => setValue('amount', String(minimo + incremento), { shouldValidate: true })} className="rounded-md border border-border px-3 py-1 text-sm">
          Subir {formatCreditos(incremento)} ({formatCreditos(minimo + incremento)})
        </button>
      </div>
      <p id="lance-ajuda" role={erro ? 'alert' : undefined} className={`text-sm ${erro ? 'text-error' : 'text-fg-muted'}`}>
        {erro ?? `Saldo livre: ${formatCreditos(disponivel)}. O valor do lance fica reservado enquanto você lidera.`}
      </p>
    </form>
  );
}
