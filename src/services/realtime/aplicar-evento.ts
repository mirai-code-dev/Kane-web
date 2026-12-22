import { queryClient } from '@/lib/query-client';
import { auctionKeys } from '@/services/api/auctions/api-auctions.queries';
import type { AuctionDetail, BidItem } from '@/services/api/auctions/api-auctions.types';
import { useAuthStore } from '@/store/auth-store';
import { useLiveStore } from '@/store/live-store';

export type BidPlacedEvent = {
  auctionId: string; bidId: string; amount: number; leaderParticipantId: string; leaderDisplayName: string; placedAt: string; endsAt: string;
};
export type OutbidEvent = { participantId: string; auctionId: string; yourAmount: number; newAmount: number };
export type AuctionClosedEvent = { auctionId: string; winnerParticipantId: string | null; winningAmount: number | null; closedAt: string };

/** Idempotente: o mesmo lance chega pela resposta do POST e pelo SignalR, e o segundo é ignorado. */
export function aplicarLance(e: BidPlacedEvent) {
  const lances = queryClient.getQueryData<BidItem[]>(auctionKeys.lances(e.auctionId));
  if (lances?.some((b) => b.id === e.bidId)) return;

  queryClient.setQueryData<BidItem[]>(auctionKeys.lances(e.auctionId), (atual) =>
    atual && [{ id: e.bidId, amount: e.amount, participantId: e.leaderParticipantId, displayName: e.leaderDisplayName, placedAt: e.placedAt }, ...atual].slice(0, 50));

  queryClient.setQueryData<AuctionDetail>(auctionKeys.detalhe(e.auctionId), (a) => {
    if (!a) return a;
    const estendeu = new Date(e.endsAt).getTime() > new Date(a.endsAt).getTime();
    if (estendeu) useLiveStore.getState().prorrogou(a.id, Math.round((new Date(e.endsAt).getTime() - new Date(a.endsAt).getTime()) / 1000));
    return {
      ...a,
      currentBidAmount: e.amount,
      nextMinimumBid: e.amount + a.minIncrement,
      leaderParticipantId: e.leaderParticipantId,
      leaderDisplayName: e.leaderDisplayName,
      bidCount: a.bidCount + 1,
      endsAt: e.endsAt,
      extensionsLeft: estendeu ? Math.max(0, a.extensionsLeft - 1) : a.extensionsLeft,
    };
  });
}

export function aplicarSuperado(e: OutbidEvent) {
  // A reserva do lance perdido volta ao saldo.
  const { session, setCredits } = useAuthStore.getState();
  if (session) setCredits(session.credits + e.yourAmount);
  useLiveStore.getState().foiSuperado(e.auctionId, e.yourAmount, e.newAmount);
}

export function aplicarEncerrado(e: AuctionClosedEvent) {
  queryClient.setQueryData<AuctionDetail>(auctionKeys.detalhe(e.auctionId), (a) => a && { ...a, status: 'Closed', closedAt: e.closedAt });
  void queryClient.invalidateQueries({ queryKey: ['buscar-leiloes'] });
}
