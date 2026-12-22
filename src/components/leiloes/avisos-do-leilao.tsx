import { useAgora } from '@/hooks/ui/use-agora';
import type { AuctionDetail } from '@/services/api/auctions';
import { useLiveStore } from '@/store/live-store';
import { formatCreditos } from '@/utils/format';

/** Quanto tempo um aviso de "acabou de acontecer" fica na tela. */
const DURACAO_DO_AVISO_MS = 8_000;

export type AvisosDoLeilaoProps = { leilao: AuctionDetail; meuId: string };

type Tom = 'ok' | 'warn' | 'error' | 'neutro';
const classes: Record<Tom, string> = {
  ok: 'border-ok text-ok',
  warn: 'border-warn text-warn',
  error: 'border-error text-error',
  neutro: 'border-border text-fg-muted',
};

/** O que a pessoa precisa saber agora, escrito. Cada estado tem texto próprio: a cor só reforça. */
export function AvisosDoLeilao({ leilao, meuId }: AvisosDoLeilaoProps) {
  const agora = useAgora();
  const prorrogacao = useLiveStore((s) => s.prorrogacao[leilao.id]);
  const superado = useLiveStore((s) => s.superado[leilao.id]);
  const lidero = leilao.leaderParticipantId === meuId;
  const encerrado = leilao.status === 'Closed';

  const avisos: { tom: Tom; texto: string }[] = [];

  if (encerrado) {
    if (lidero) avisos.push({ tom: 'ok', texto: `Você venceu com ${formatCreditos(leilao.currentBidAmount ?? 0)}.` });
    else if (leilao.leaderDisplayName) avisos.push({ tom: 'neutro', texto: `Vendido a ${leilao.leaderDisplayName} por ${formatCreditos(leilao.currentBidAmount ?? 0)}.` });
    else avisos.push({ tom: 'neutro', texto: 'Encerrado sem lances.' });
  } else {
    if (lidero) avisos.push({ tom: 'ok', texto: `Você lidera com ${formatCreditos(leilao.currentBidAmount ?? 0)}. Esse valor está reservado do seu saldo.` });
    else if (superado) avisos.push({ tom: 'error', texto: `Seu lance de ${formatCreditos(superado.seuLance)} foi superado por ${formatCreditos(superado.novoLance)}. A reserva voltou ao seu saldo.` });
    if (leilao.creatorParticipantId === meuId) avisos.push({ tom: 'neutro', texto: 'Este leilão é seu. O criador não pode dar lance nele.' });
    if (prorrogacao && agora - prorrogacao.em < DURACAO_DO_AVISO_MS)
      avisos.push({ tom: 'warn', texto: `Tempo estendido em ${prorrogacao.segundos} s por um lance no final. ${leilao.extensionsLeft === 0 ? 'Foi a última prorrogação.' : `Restam ${leilao.extensionsLeft}.`}` });
  }

  if (avisos.length === 0) return null;
  return (
    <div role="status" className="flex flex-col gap-2">
      {avisos.map((a) => (
        <p key={a.texto} className={`rounded-md border-l-2 bg-surface px-3 py-2 text-sm motion-safe:animate-[fade-rota_250ms_ease-out_backwards] ${classes[a.tom]}`}>
          {a.texto}
        </p>
      ))}
    </div>
  );
}
