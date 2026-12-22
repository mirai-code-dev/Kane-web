import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/primitives/button';
import { errorMessage } from '@/services/api/axios-client';
import { useDarLanceMutation } from '@/services/api/auctions';
import { useAuthStore } from '@/store/auth-store';
import { formatCreditos } from '@/utils/format';

/** Espelha as regras do servidor só para responder sem rede; ele segue como autoridade. Quem lidera só reserva a diferença (`jaReservado`). */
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
  minimo: number;
  incremento: number;
  jaReservado: number;
};

export function FormularioDeLance({ auctionId, minimo, incremento, jaReservado }: FormularioDeLanceProps) {
  // O saldo muda a cada lance; lido aqui, só o formulário renderiza (a página não).
  const disponivel = useAuthStore((s) => s.session?.credits ?? 0);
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
        <Button type="submit" variante="primario" disabled={dar.isPending} className="font-semibold">
          {dar.isPending ? 'Enviando' : 'Dar lance'}
        </Button>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button compacto onClick={() => setValue('amount', String(minimo), { shouldValidate: true })}>
          Mínimo ({formatCreditos(minimo)})
        </Button>
        <Button compacto onClick={() => setValue('amount', String(minimo + incremento), { shouldValidate: true })}>
          Subir {formatCreditos(incremento)} ({formatCreditos(minimo + incremento)})
        </Button>
      </div>
      <p id="lance-ajuda" role={erro ? 'alert' : undefined} className={`text-sm ${erro ? 'text-error' : 'text-fg-muted'}`}>
        {erro ?? `Saldo livre: ${formatCreditos(disponivel)}. O valor do lance fica reservado enquanto você lidera.`}
      </p>
    </form>
  );
}
