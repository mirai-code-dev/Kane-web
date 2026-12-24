import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useNavigate } from 'react-router';
import { z } from 'zod';
import {
  Button, buttonClasses, Checkbox, Dialog, DialogContent, DialogTrigger, Field, Input, Select, Textarea, type SelectOption,
} from '@mirai-code-dev/ui';
import { ErrorAlert } from '@/components/alerts/error-alert';
import { useCriarLeilaoMutation, type AuctionCategory, type ItemCondition } from '@/services/api/auctions';
import { formatCreditos } from '@/utils/format';
import { ROTULO_CATEGORIA, ROTULO_CONDICAO } from '@/utils/item';

// Espelham Creditos.ValorMaximo e o Validator de Auctions/Create no servidor, que segue como autoridade.
const VALOR_MAXIMO = 1_000_000_000;
const DURACAO_MAXIMA_MIN = 24 * 60;
const ANTI_SNIPING_MAXIMO_S = 600;
const PRORROGACOES_MAXIMAS = 100;

const inteiro = (min: number, max: number, mensagem: string) =>
  z
    .string()
    .trim()
    .regex(/^\d+$/, 'Use só números inteiros.')
    .transform(Number)
    .pipe(z.number().min(min, mensagem).max(max, mensagem));

const entreCreditos = `Entre 1 e ${formatCreditos(VALOR_MAXIMO)}.`;
const entreSegundos = `Entre 0 e ${ANTI_SNIPING_MAXIMO_S} segundos.`;

export const schemaDoLeilao = z
  .object({
    title: z.string().trim().min(1, 'Dê um título ao item.').max(120, 'No máximo 120 caracteres.'),
    description: z.string().trim().max(1000, 'No máximo 1.000 caracteres.'),
    category: z.string(),
    condition: z.string(),
    startingPrice: inteiro(1, VALOR_MAXIMO, entreCreditos),
    minIncrement: inteiro(1, VALOR_MAXIMO, entreCreditos),
    durationMinutes: inteiro(1, DURACAO_MAXIMA_MIN, `Entre 1 e ${formatCreditos(DURACAO_MAXIMA_MIN)} minutos (24 h).`),
    antiSnipingWindowSeconds: inteiro(0, ANTI_SNIPING_MAXIMO_S, entreSegundos),
    antiSnipingExtensionSeconds: inteiro(0, ANTI_SNIPING_MAXIMO_S, entreSegundos),
    maxExtensions: inteiro(0, PRORROGACOES_MAXIMAS, `Entre 0 e ${PRORROGACOES_MAXIMAS}.`),
  })
  .superRefine((v, ctx) => {
    if ((v.antiSnipingWindowSeconds === 0) !== (v.antiSnipingExtensionSeconds === 0))
      ctx.addIssue({ code: 'custom', path: ['antiSnipingExtensionSeconds'], message: 'Janela e extensão: ou as duas em 0, ou as duas positivas.' });
  })
  .transform((v) => ({
    ...v,
    description: v.description || undefined,
    category: v.category as AuctionCategory,
    condition: v.condition as ItemCondition,
  }));

const opcoes = (rotulos: Record<string, string>): SelectOption[] => Object.entries(rotulos).map(([value, label]) => ({ value, label }));
const CATEGORIAS = opcoes(ROTULO_CATEGORIA);
const CONDICOES = opcoes(ROTULO_CONDICAO);

const VAZIO: z.input<typeof schemaDoLeilao> = {
  title: '',
  description: '',
  category: 'Other',
  condition: 'Good',
  startingPrice: '',
  minIncrement: '',
  durationMinutes: '10',
  antiSnipingWindowSeconds: '30',
  antiSnipingExtensionSeconds: '30',
  maxExtensions: '10',
};

export function CriarLeilaoDialog() {
  const [aberto, setAberto] = useState(false);
  const [prorrogacao, setProrrogacao] = useState(false);
  const criar = useCriarLeilaoMutation();
  const navigate = useNavigate();
  const { register, control, handleSubmit, reset, formState } = useForm<z.input<typeof schemaDoLeilao>, unknown, z.output<typeof schemaDoLeilao>>({
    resolver: zodResolver(schemaDoLeilao),
    defaultValues: VAZIO,
  });
  const erro = formState.errors;

  const mudar = (ao: boolean) => {
    setAberto(ao);
    if (!ao) {
      reset(VAZIO);
      setProrrogacao(false);
      criar.reset();
    }
  };

  return (
    <Dialog open={aberto} onOpenChange={mudar}>
      <DialogTrigger className={buttonClasses({ variant: 'primary', compact: true })}>Novo leilão</DialogTrigger>
      <DialogContent title="Novo leilão" description="Abra um leilão fictício. Os bots e os outros visitantes podem dar lances.">
        <form
          noValidate
          className="flex flex-col gap-4"
          onSubmit={handleSubmit((leilao) =>
            criar.mutate(leilao, {
              onSuccess: (r) => {
                mudar(false);
                void navigate(`/leiloes/${r.id}`);
              },
            }),
          )}
        >
          <Field label="Título" error={erro.title?.message}>
            {(campo) => <Input autoComplete="off" maxLength={120} {...campo} {...register('title')} />}
          </Field>
          <Field label="Descrição (opcional)" error={erro.description?.message}>
            {(campo) => <Textarea rows={3} maxLength={1000} {...campo} {...register('description')} />}
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Categoria">
              {(campo) => (
                <Controller
                  control={control}
                  name="category"
                  render={({ field }) => <Select options={CATEGORIAS} value={field.value} onValueChange={field.onChange} {...campo} />}
                />
              )}
            </Field>
            <Field label="Condição">
              {(campo) => (
                <Controller
                  control={control}
                  name="condition"
                  render={({ field }) => <Select options={CONDICOES} value={field.value} onValueChange={field.onChange} {...campo} />}
                />
              )}
            </Field>
            <Field label="Preço inicial" error={erro.startingPrice?.message}>
              {(campo) => <Input tabular inputMode="numeric" autoComplete="off" {...campo} {...register('startingPrice')} />}
            </Field>
            <Field label="Lance mínimo a cada subida" error={erro.minIncrement?.message}>
              {(campo) => <Input tabular inputMode="numeric" autoComplete="off" {...campo} {...register('minIncrement')} />}
            </Field>
            <Field label="Duração (minutos)" error={erro.durationMinutes?.message}>
              {(campo) => <Input tabular inputMode="numeric" autoComplete="off" {...campo} {...register('durationMinutes')} />}
            </Field>
          </div>

          <Checkbox checked={prorrogacao} onChange={(e) => setProrrogacao(e.target.checked)}>
            Ajustar prorrogação do fim
          </Checkbox>
          {prorrogacao ? (
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Janela (s)" hint="Lance nesse intervalo final prorroga." error={erro.antiSnipingWindowSeconds?.message}>
                {(campo) => <Input tabular inputMode="numeric" autoComplete="off" {...campo} {...register('antiSnipingWindowSeconds')} />}
              </Field>
              <Field label="Extensão (s)" hint="Quanto o fim avança." error={erro.antiSnipingExtensionSeconds?.message}>
                {(campo) => <Input tabular inputMode="numeric" autoComplete="off" {...campo} {...register('antiSnipingExtensionSeconds')} />}
              </Field>
              <Field label="Máx. prorrogações" hint="Janela e extensão em 0 desligam." error={erro.maxExtensions?.message}>
                {(campo) => <Input tabular inputMode="numeric" autoComplete="off" {...campo} {...register('maxExtensions')} />}
              </Field>
            </div>
          ) : null}

          {criar.isError ? <ErrorAlert error={criar.error} /> : null}
          <Button type="submit" variant="primary" loading={criar.isPending} loadingLabel="Criando" className="self-end font-semibold">
            Criar leilão
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
