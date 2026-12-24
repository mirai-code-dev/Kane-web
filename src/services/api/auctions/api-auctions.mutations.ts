import { useMutation } from '@tanstack/react-query';
import { queryClient } from '@/lib/query-client';
import { useAuthStore } from '@/store/auth-store';
import { useLiveStore } from '@/store/live-store';
import { auctionKeys } from './api-auctions.queries';
import { criarLeilao, darLance, perguntar } from './api-auctions.requests';
import type { CreateAuctionRequest, PlaceBidRequest } from './api-auctions.types';

export const useDarLanceMutation = (auctionId: string) =>
  useMutation({
    mutationKey: ['dar-lance', auctionId],
    mutationFn: (lance: PlaceBidRequest) => darLance(auctionId, lance),
    onSuccess: (r, lance) => {
      useAuthStore.getState().setCredits(r.availableCredits);
      // Um teto rival pode cobrir o lance na hora: o POST já diz isso,
      // e o resto do estado (lances do sistema incluídos) vem da releitura.
      if (!r.isLeader) useLiveStore.getState().foiSuperado(auctionId, lance.maxAmount ?? lance.amount, r.currentAmount);
      void queryClient.invalidateQueries({ queryKey: auctionKeys.detalhe(auctionId) });
      void queryClient.invalidateQueries({ queryKey: auctionKeys.lances(auctionId) });
    },
  });

export const usePerguntarMutation = (auctionId: string) =>
  useMutation({
    mutationKey: ['perguntar', auctionId],
    mutationFn: (text: string) => perguntar(auctionId, text),
    // A pergunta também chega pelo SignalR; reler garante a lista certa mesmo sem a sala.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: auctionKeys.perguntas(auctionId) }),
  });

export const useCriarLeilaoMutation = () =>
  useMutation({
    mutationKey: ['criar-leilao'],
    mutationFn: (leilao: CreateAuctionRequest) => criarLeilao(leilao),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['buscar-leiloes'] }),
  });
