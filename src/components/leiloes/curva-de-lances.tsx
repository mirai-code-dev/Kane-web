import { useState } from 'react';
import { useAgora } from '@/hooks/ui/use-agora';
import type { BidItem } from '@/services/api/auctions';
import { formatCreditos, formatHora } from '@/utils/format';

const L = 480;
const A = 168;
const MARGEM = { topo: 12, direita: 12, base: 28, esquerda: 56 };

export type CurvaDeLancesProps = {
  lances: BidItem[];
  encerradoEm: string | null;
};

/** Preço do leilão ao longo do tempo: degraus, porque o valor fica parado entre um lance e o seguinte. */
export function CurvaDeLances({ lances, encerradoEm }: CurvaDeLancesProps) {
  const agora = useAgora();
  const [foco, setFoco] = useState<number | null>(null);

  const pontos = [...lances]
    .map((l) => ({ ...l, t: new Date(l.placedAt).getTime() }))
    .sort((a, b) => a.t - b.t || a.amount - b.amount);
  if (pontos.length < 2) return null;

  const inicio = pontos[0]!.t;
  const fim = Math.max(pontos.at(-1)!.t, encerradoEm ? new Date(encerradoEm).getTime() : agora);
  const minimo = pontos[0]!.amount;
  const maximo = pontos.at(-1)!.amount;
  const x = (t: number) => MARGEM.esquerda + ((t - inicio) / Math.max(1, fim - inicio)) * (L - MARGEM.esquerda - MARGEM.direita);
  const y = (v: number) => A - MARGEM.base - ((v - minimo) / Math.max(1, maximo - minimo)) * (A - MARGEM.base - MARGEM.topo);

  const caminho = pontos
    .map((p, i) => (i === 0 ? `M${x(p.t)} ${y(p.amount)}` : `H${x(p.t)}V${y(p.amount)}`))
    .concat(`H${x(fim)}`)
    .join('');
  const grade = [minimo, (minimo + maximo) / 2, maximo];
  const ultimo = pontos.at(-1)!;
  const ativo = foco === null ? null : pontos[foco]!;

  const aoMover = (e: React.PointerEvent<SVGRectElement>) => {
    const caixa = e.currentTarget.getBoundingClientRect();
    const t = inicio + ((e.clientX - caixa.left) / caixa.width) * (fim - inicio);
    let melhor = 0;
    pontos.forEach((p, i) => {
      if (Math.abs(p.t - t) < Math.abs(pontos[melhor]!.t - t)) melhor = i;
    });
    setFoco(melhor);
  };

  return (
    <div className="relative">
      <svg
        viewBox={`0 0 ${L} ${A}`}
        role="img"
        aria-label={`Curva de lances: de ${formatCreditos(minimo)} a ${formatCreditos(maximo)} em ${pontos.length} lances. Os valores estão na lista ao lado.`}
        className="w-full"
      >
        {grade.map((v) => (
          <g key={v}>
            <line x1={MARGEM.esquerda} x2={L - MARGEM.direita} y1={y(v)} y2={y(v)} stroke="var(--color-border)" strokeWidth="1" />
            <text x={MARGEM.esquerda - 8} y={y(v) + 4} textAnchor="end" fontSize="11" fill="var(--color-fg-muted)">{formatCreditos(Math.round(v))}</text>
          </g>
        ))}
        <text x={MARGEM.esquerda} y={A - 8} fontSize="11" fill="var(--color-fg-muted)">{formatHora(new Date(inicio).toISOString())}</text>
        <text x={L - MARGEM.direita} y={A - 8} textAnchor="end" fontSize="11" fill="var(--color-fg-muted)">{encerradoEm ? 'fim' : 'agora'}</text>

        <path d={caminho} fill="none" stroke="var(--color-primary)" strokeWidth="2" strokeLinejoin="round" />
        <circle cx={x(ultimo.t)} cy={y(ultimo.amount)} r="4" fill="var(--color-primary)" stroke="var(--color-surface)" strokeWidth="2" />

        {ativo ? (
          <g>
            <line x1={x(ativo.t)} x2={x(ativo.t)} y1={MARGEM.topo} y2={A - MARGEM.base} stroke="var(--color-fg-muted)" strokeWidth="1" />
            <circle cx={x(ativo.t)} cy={y(ativo.amount)} r="4" fill="var(--color-fg)" stroke="var(--color-surface)" strokeWidth="2" />
          </g>
        ) : null}
        <rect
          x={MARGEM.esquerda}
          y={0}
          width={L - MARGEM.esquerda - MARGEM.direita}
          height={A - MARGEM.base}
          fill="transparent"
          onPointerMove={aoMover}
          onPointerLeave={() => setFoco(null)}
        />
      </svg>
      {ativo ? (
        <p
          className="pointer-events-none absolute top-0 -translate-x-1/2 rounded-md border border-border bg-surface-raised px-2 py-1 text-caption"
          style={{ left: `${Math.min(80, Math.max(20, (x(ativo.t) / L) * 100))}%` }}
        >
          <span className="tabular-nums font-semibold">{formatCreditos(ativo.amount)}</span> · {ativo.displayName}
          {ativo.isAuto ? ' (automático)' : ''} · {formatHora(ativo.placedAt)}
        </p>
      ) : null}
    </div>
  );
}
