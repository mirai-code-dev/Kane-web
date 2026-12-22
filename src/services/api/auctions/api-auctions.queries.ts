import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/store/auth-store';
import { buscarLeiloes, listarLances, verLeilao } from './api-auctions.requests';
import type { SearchAuctionsParams } from './api-auctions.types';

export const auctionKeys = {
  buscar: (params: SearchAuctionsParams) => ['buscar-leiloes', params] as const,
  detalhe: (id: string) => ['recuperar-leilao', id] as const,
  lances: (id: string) => ['listar-lances', id] as const,
};

/** Só dispara com sessão: sem ela, a Api responde 401. */
const useTemSessao = () => useAuthStore((s) => s.session) !== null;

export const useBuscarLeiloesQuery = (params: SearchAuctionsParams) =>
  useQuery({ queryKey: auctionKeys.buscar(params), queryFn: () => buscarLeiloes(params), enabled: useTemSessao(), placeholderData: keepPreviousData });

export const useLeilaoQuery = (id: string) =>
  useQuery({ queryKey: auctionKeys.detalhe(id), queryFn: () => verLeilao(id), enabled: useTemSessao() });

export const useLancesQuery = (id: string) =>
  useQuery({ queryKey: auctionKeys.lances(id), queryFn: () => listarLances(id), enabled: useTemSessao() });
