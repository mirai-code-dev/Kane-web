import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button, Checkbox, Field, Input } from '@mirai-code-dev/ui';
import { ErrorAlert } from '@/components/alerts/error-alert';
import { useDarLanceMutation } from '@/services/api/auctions';
import { useAuthStore } from '@/store/auth-store';
import { formatCreditos } from '@/utils/format';

const SO_NUMEROS = 'Use só números inteiros.';

/**
 * Espelha as regras do servidor só para responder sem rede; ele segue como autoridade. Com teto (lance automático) o que fica
 * reservado é o teto, e quem já lidera só reserva a diferença (`jaReservado`).
 */
export const schemaDoLance = (minimo: number, disponivel: number, jaReservado: number) =>
  z
    .object({
      amount: z
        .string()
        .regex(/^\d+$/, SO_NUMEROS)
        .transform(Number)
        .pipe(z.number().min(minimo, `O lance mínimo agora é ${formatCreditos(minimo)}.`)),
      maxAmount: z.string().trim().optional(), // vazio = lance simples
    })
    .superRefine((v, ctx) => {
      const teto = v.maxAmount ? Number(v.maxAmount) : undefined;
      if (v.maxAmount && !/^\d+$/.test(v.maxAmount)) ctx.addIssue({ code: 'custom', path: ['maxAmount'], message: SO_NUMEROS });
      else if (teto !== undefined && teto < v.amount) ctx.addIssue({ code: 'custom', path: ['maxAmount'], message: 'O teto não pode ser menor que o lance.' });
      else if ((teto ?? v.amount) - jaReservado > disponivel) ctx.addIssue({ code: 'custom', path: ['amount'], message: 'Saldo insuficiente para este lance.' });
    })
    .transform((v) => ({ amount: v.amount, maxAmount: v.maxAmount ? Number(v.maxAmount) : undefined }));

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
  const [automatico, setAutomatico] = useState(false);
  const { register, handleSubmit, setError, setValue, formState } = useForm<z.input<typeof schema>, unknown, z.output<typeof schema>>({
    resolver: zodResolver(schema),
    values: { amount: String(minimo), maxAmount: '' }, // acompanha o mínimo: outro lance chegou, o campo sobe junto
    resetOptions: { keepDirtyValues: true },
  });

  // Os atalhos enviam direto; a mesma validação do campo roda antes, só para poupar uma ida ao servidor.
  const enviarAtalho = (valor: number) => {
    const r = schema.safeParse({ amount: String(valor) });
    if (r.success) dar.mutate(r.data);
    else setError('amount', { message: r.error.issues[0]?.message });
  };

  const alternarAutomatico = (ligado: boolean) => {
    setAutomatico(ligado);
    if (!ligado) setValue('maxAmount', '');
  };

  return (
    <form onSubmit={handleSubmit((lance) => dar.mutate(lance))} noValidate className="flex flex-col gap-3">
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
        <Field rotulo="Seu lance" erro={formState.errors.amount?.message}>
          {(campo) => <Input tamanho="grande" tabular inputMode="numeric" autoComplete="off" {...campo} {...register('amount')} />}
        </Field>
        <Button type="submit" variante="primario" carregando={dar.isPending} rotuloCarregando="Enviando" className="self-end font-semibold">
          Dar lance
        </Button>
      </div>

      <Checkbox checked={automatico} onChange={(e) => alternarAutomatico(e.target.checked)}>
        Lance automático
      </Checkbox>
      {automatico ? (
        <Field rotulo="Até quanto cobrir" erro={formState.errors.maxAmount?.message}>
          {(campo) => <Input tamanho="grande" tabular inputMode="numeric" autoComplete="off" {...campo} {...register('maxAmount')} />}
        </Field>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-small text-fg-muted">Dar agora</span>
        <Button compacto disabled={dar.isPending} onClick={() => enviarAtalho(minimo)}>
          Mínimo · {formatCreditos(minimo)}
        </Button>
        <Button compacto disabled={dar.isPending} onClick={() => enviarAtalho(minimo + incremento)}>
          +{formatCreditos(incremento)} · {formatCreditos(minimo + incremento)}
        </Button>
      </div>

      {dar.isError ? <ErrorAlert error={dar.error} /> : null}
      <p className="text-small text-fg-muted">
        {automatico
          ? `Saldo livre: ${formatCreditos(disponivel)}. O teto fica reservado enquanto você lidera; se ninguém chegar nele, a sobra volta no fim.`
          : `Saldo livre: ${formatCreditos(disponivel)}. O valor do lance fica reservado enquanto você lidera.`}
      </p>
    </form>
  );
}
