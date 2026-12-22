import type { BidItem } from '@/services/api/auctions';
import { formatCreditos, formatHora } from '@/utils/format';

export type HistoricoDeLancesProps = {
  lances: BidItem[];
  meuId: string;
};

export function HistoricoDeLances({ lances, meuId }: HistoricoDeLancesProps) {
  if (lances.length === 0) return <p className="text-sm text-fg-muted">Nenhum lance ainda. O primeiro define o ritmo.</p>;

  return (
    <ol aria-label="Lances, do mais recente ao mais antigo" className="flex min-h-0 max-h-96 flex-col divide-y divide-border overflow-y-auto pr-2 lg:max-h-none">
      {lances.map((l, i) => (
        <li key={l.id} className="flex items-baseline justify-between gap-3 py-2.5 motion-safe:animate-[fade-rota_250ms_ease-out_backwards]">
          <div className="min-w-0">
            <p className="truncate text-sm">
              {l.displayName}
              {l.participantId === meuId ? <span className="ml-2 text-fg-muted">(você)</span> : null}
              {l.isAuto ? <span className="ml-2 text-xs text-fg-muted">automático</span> : null}
            </p>
            <p className="tabular text-xs text-fg-muted">{formatHora(l.placedAt)}</p>
          </div>
          <div className="flex flex-col items-end">
            <span className={`tabular font-semibold ${i === 0 ? 'text-ok' : ''}`}>{formatCreditos(l.amount)}</span>
            {i === 0 ? <span className="text-xs text-ok">lidera</span> : null}
          </div>
        </li>
      ))}
    </ol>
  );
}
