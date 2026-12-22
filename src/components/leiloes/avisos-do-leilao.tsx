import { useAgora } from '@/hooks/ui/use-agora';
import type { AuctionDetail } from '@/services/api/auctions';
import { useLiveStore } from '@/store/live-store';
import { formatCreditos } from '@/utils/format';

const DURACAO_DO_AVISO_MS = 8_000;

export type AvisosDoLeilaoProps = { leilao: AuctionDetail; meuId: string };

type Tom = 'ok' | 'warn' | 'error' | 'neutro';
const borda: Record<Tom, string> = { ok: 'border-l-ok', warn: 'border-l-warn', error: 'border-l-error', neutro: 'border-l-border' };
const titulo: Record<Tom, string> = { ok: 'text-ok', warn: 'text-warn', error: 'text-error', neutro: 'text-fg' };

type Aviso = { tom: Tom; titulo: string; texto: string };

/** Empate de teto: quem chegou primeiro mantém a liderança, então o preço fica igual ao seu lance. */
function textoDoSuperado(s: { seuLance: number; novoLance: number }, lider: string | null | undefined) {
  const quem = lider ?? 'Outro participante';
  const motivo = s.novoLance <= s.seuLance
    ? `${quem} já tinha um teto igual ao seu, e vale quem chegou primeiro.`
    : `${quem} cobriu e está em ${formatCreditos(s.novoLance)}.`;
  return `Seu lance de ${formatCreditos(s.seuLance)} não bastou: ${motivo} A reserva voltou ao seu saldo.`;
}

export function AvisosDoLeilao({ leilao, meuId }: AvisosDoLeilaoProps) {
  const agora = useAgora();
  const prorrogacao = useLiveStore((s) => s.prorrogacao[leilao.id]);
  const superado = useLiveStore((s) => s.superado[leilao.id]);
  const lidero = leilao.leaderParticipantId === meuId;
  const atual = formatCreditos(leilao.currentBidAmount ?? 0);
  const avisos: Aviso[] = [];

  if (leilao.status === 'Closed') {
    if (lidero) avisos.push({ tom: 'ok', titulo: 'Você venceu.', texto: `Arrematado por ${atual}.` });
    else if (leilao.leaderDisplayName) avisos.push({ tom: 'neutro', titulo: 'Encerrado.', texto: `Vendido a ${leilao.leaderDisplayName} por ${atual}.` });
    else avisos.push({ tom: 'neutro', titulo: 'Encerrado.', texto: 'Ninguém deu lance.' });
  } else {
    if (lidero) avisos.push({ tom: 'ok', titulo: 'Você lidera.', texto: `${atual} estão reservados do seu saldo.` });
    else if (superado) avisos.push({ tom: 'error', titulo: 'Você foi superado.', texto: textoDoSuperado(superado, leilao.leaderDisplayName) });
    if (leilao.creatorParticipantId === meuId) avisos.push({ tom: 'neutro', titulo: 'Leilão seu.', texto: 'O criador não pode dar lance no próprio leilão.' });
    if (prorrogacao && agora - prorrogacao.em < DURACAO_DO_AVISO_MS)
      avisos.push({
        tom: 'warn',
        titulo: 'Tempo estendido.',
        texto: `Um lance no final somou ${prorrogacao.segundos} s. ${leilao.extensionsLeft === 0 ? 'Foi a última prorrogação.' : `Restam ${leilao.extensionsLeft}.`}`,
      });
  }

  if (avisos.length === 0) return null;
  return (
    <div role="status" className="flex flex-col gap-2">
      {avisos.map((a) => (
        <p key={a.titulo} className={`border-l-2 bg-bg px-3 py-2 text-sm motion-safe:animate-[fade-rota_250ms_ease-out_backwards] ${borda[a.tom]}`}>
          <strong className={`font-semibold ${titulo[a.tom]}`}>{a.titulo}</strong> <span className="text-fg-muted">{a.texto}</span>
        </p>
      ))}
    </div>
  );
}
