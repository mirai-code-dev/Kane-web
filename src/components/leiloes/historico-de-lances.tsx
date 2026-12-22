import type { BidItem } from '@/services/api/auctions';
import { formatCreditos, formatHora } from '@/utils/format';

export type HistoricoDeLancesProps = {
  lances: BidItem[];
  /** Id do participante da sessão, para marcar os lances dele com texto. */
  meuId: string;
};

/** Do mais recente para o mais antigo. O primeiro é o que lidera. Lance novo entra com fade (a linha monta). */
export function HistoricoDeLances({ lances, meuId }: HistoricoDeLancesProps) {
  if (lances.length === 0) return <p className="text-sm text-fg-muted">Nenhum lance ainda. O primeiro define o ritmo.</p>;

  return (
    <ol aria-label="Lances, do mais recente ao mais antigo" className="flex flex-col divide-y divide-border">
      {lances.map((l, i) => (
        <li key={l.id} className="flex items-baseline justify-between gap-3 py-2.5 motion-safe:animate-[fade-rota_250ms_ease-out_backwards]">
          <div className="min-w-0">
            <p className="truncate text-sm">
              {l.displayName}
              {l.participantId === meuId ? <span className="ml-2 text-fg-muted">(você)</span> : null}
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
