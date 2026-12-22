import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/store/auth-store';
import { buscarLeiloes } from './api-auctions.requests';
import type { SearchAuctionsParams } from './api-auctions.types';

export const auctionKeys = {
  buscar: (params: SearchAuctionsParams) => ['buscar-leiloes', params] as const,
};

/** Só dispara com sessão: sem ela, a Api responde 401. */
export const useBuscarLeiloesQuery = (params: SearchAuctionsParams) =>
  useQuery({
    queryKey: auctionKeys.buscar(params),
    queryFn: () => buscarLeiloes(params),
    enabled: useAuthStore((s) => s.session) !== null,
    placeholderData: keepPreviousData,
  });
