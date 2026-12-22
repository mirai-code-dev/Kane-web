import { useMutation } from '@tanstack/react-query';
import { aplicarLance } from '@/services/realtime/aplicar-evento';
import { useAuthStore } from '@/store/auth-store';
import { darLance } from './api-auctions.requests';

/** O lance aceito entra no cache na hora (o SignalR repete depois, e o aplicar é idempotente) e o saldo vem da resposta. */
export const useDarLanceMutation = (auctionId: string) =>
  useMutation({
    mutationKey: ['dar-lance', auctionId],
    mutationFn: (amount: number) => darLance(auctionId, amount),
    onSuccess: (r) => {
      const { session, setCredits } = useAuthStore.getState();
      setCredits(r.availableCredits);
      if (session)
        aplicarLance({ auctionId, bidId: r.bidId, amount: r.amount, leaderParticipantId: session.participantId, leaderDisplayName: session.displayName, placedAt: r.placedAt, endsAt: r.endsAt });
    },
  });
