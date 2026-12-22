import { queryClient } from '@/lib/query-client';
import { auctionKeys } from '@/services/api/auctions/api-auctions.queries';
import type { AuctionDetail, BidItem, QuestionItem } from '@/services/api/auctions/api-auctions.types';
import { useAuthStore } from '@/store/auth-store';
import { useLiveStore } from '@/store/live-store';

export type BidPlacedEvent = {
  auctionId: string; bidId: string; amount: number; leaderParticipantId: string; leaderDisplayName: string; placedAt: string; endsAt: string; isAuto: boolean;
};
export type OutbidEvent = { participantId: string; auctionId: string; yourAmount: number; newAmount: number; releasedAmount: number };
export type AuctionClosedEvent = { auctionId: string; winnerParticipantId: string | null; winningAmount: number | null; closedAt: string; releasedAmount: number };

export type QuestionAskedEvent = {
  auctionId: string; questionId: string; askerParticipantId: string; askerDisplayName: string; text: string; createdAt: string;
};
export type QuestionAnsweredEvent = { auctionId: string; questionId: string; answer: string; answeredAt: string };

// Idempotente: o mesmo lance chega pela resposta do POST e pelo SignalR.
export function aplicarLance(e: BidPlacedEvent) {
  const lances = queryClient.getQueryData<BidItem[]>(auctionKeys.lances(e.auctionId));
  if (lances?.some((b) => b.id === e.bidId)) return;

  queryClient.setQueryData<BidItem[]>(auctionKeys.lances(e.auctionId), (atual) =>
    atual && [{ id: e.bidId, amount: e.amount, participantId: e.leaderParticipantId, displayName: e.leaderDisplayName, placedAt: e.placedAt, isAuto: e.isAuto }, ...atual].slice(0, 50));

  queryClient.setQueryData<AuctionDetail>(auctionKeys.detalhe(e.auctionId), (a) => {
    if (!a) return a;
    const estendeu = new Date(e.endsAt).getTime() > new Date(a.endsAt).getTime();
    if (estendeu) useLiveStore.getState().prorrogou(a.id, Math.round((new Date(e.endsAt).getTime() - new Date(a.endsAt).getTime()) / 1000));
    // Um lance e a resposta automática dele chegam juntos, e na mesma fração de segundo a ordem não é garantida: o preço nunca desce.
    const assume = a.currentBidAmount === null || e.amount > a.currentBidAmount || (e.amount === a.currentBidAmount && e.isAuto);
    return {
      ...a,
      ...(assume
        ? {
            currentBidAmount: e.amount,
            nextMinimumBid: e.amount + a.minIncrement,
            leaderParticipantId: e.leaderParticipantId,
            leaderDisplayName: e.leaderDisplayName,
          }
        : {}),
      bidCount: a.bidCount + 1,
      endsAt: e.endsAt,
      extensionsLeft: estendeu ? Math.max(0, a.extensionsLeft - 1) : a.extensionsLeft,
    };
  });
}

export function aplicarSuperado(e: OutbidEvent) {
  // O que estava reservado (o teto, se havia lance automático) volta ao saldo.
  const { session, setCredits } = useAuthStore.getState();
  if (session) setCredits(session.credits + e.releasedAmount);
  useLiveStore.getState().foiSuperado(e.auctionId, e.yourAmount, e.newAmount);
}

export function aplicarEncerrado(e: AuctionClosedEvent) {
  // O vencedor pagou só o preço final: a sobra do teto volta ao saldo.
  const { session, setCredits } = useAuthStore.getState();
  if (session && e.winnerParticipantId === session.participantId) setCredits(session.credits + e.releasedAmount);
  queryClient.setQueryData<AuctionDetail>(auctionKeys.detalhe(e.auctionId), (a) => a && { ...a, status: 'Closed', closedAt: e.closedAt });
  void queryClient.invalidateQueries({ queryKey: ['buscar-leiloes'] });
}

export const aplicarObservando = (auctionId: string, quantos: number) => useLiveStore.getState().observando(auctionId, quantos);

// Idempotente, como os lances: a pergunta chega pelo POST (releitura) e pelo SignalR.
export function aplicarPergunta(e: QuestionAskedEvent) {
  queryClient.setQueryData<QuestionItem[]>(auctionKeys.perguntas(e.auctionId), (atual) => {
    if (!atual || atual.some((q) => q.id === e.questionId)) return atual;
    const nova: QuestionItem = {
      id: e.questionId, askerParticipantId: e.askerParticipantId, askerDisplayName: e.askerDisplayName, text: e.text,
      answer: null, createdAt: e.createdAt, answeredAt: null,
    };
    return [nova, ...atual].slice(0, 50);
  });
}

export function aplicarResposta(e: QuestionAnsweredEvent) {
  queryClient.setQueryData<QuestionItem[]>(auctionKeys.perguntas(e.auctionId), (atual) =>
    atual?.map((q) => (q.id === e.questionId ? { ...q, answer: e.answer, answeredAt: e.answeredAt } : q)),
  );
}
