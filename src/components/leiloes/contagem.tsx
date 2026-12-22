import { useAgora } from '@/hooks/ui/use-agora';
import { formatRelogio } from '@/utils/format';
import { tomDoTempo } from '@/utils/tempo';

export type ContagemProps = {
  /** Fim do leilão, no relógio do servidor. */
  endsAt: string;
  /** Leilão fechado: a contagem para e mostra o estado final. */
  encerrado: boolean;
};

/** O tempo que falta, grande. A cor muda nos últimos minutos, e o rótulo escrito garante que a cor não seja o único sinal. */
export function Contagem({ endsAt, encerrado }: ContagemProps) {
  const restante = new Date(endsAt).getTime() - useAgora();
  const acabou = encerrado || restante <= 0;
  const tom = tomDoTempo(acabou ? 0 : restante);

  return (
    <div className="flex flex-col gap-1">
      <span className="text-sm text-fg-muted">{acabou ? 'Situação' : 'Termina em'}</span>
      <span className={`tabular text-5xl font-semibold leading-none motion-safe:transition-colors ${tom.classe}`}>
        {acabou ? 'Encerrado' : formatRelogio(restante)}
      </span>
      {/* anunciado aos leitores de tela só quando o rótulo muda, não a cada segundo */}
      <span role="status" className="min-h-5 text-sm text-fg-muted">{acabou ? '' : tom.rotulo}</span>
    </div>
  );
}
