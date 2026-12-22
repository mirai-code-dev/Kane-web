import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/store/auth-store';
import { buscarLeiloes, listarLances, listarPerguntas, verLeilao } from './api-auctions.requests';
import type { SearchAuctionsParams } from './api-auctions.types';

export const auctionKeys = {
  buscar: (params: SearchAuctionsParams) => ['buscar-leiloes', params] as const,
  detalhe: (id: string) => ['recuperar-leilao', id] as const,
  lances: (id: string) => ['listar-lances', id] as const,
  perguntas: (id: string) => ['listar-perguntas', id] as const,
};

// A lista não entra em sala do SignalR (não há um leilão só), então é relida de tempos em tempos.
// O React Query pausa a releitura com a aba escondida.
const ATUALIZA_LISTA_MS = 4000;

const useTemSessao = () => useAuthStore((s) => s.session) !== null;

export const useBuscarLeiloesQuery = (params: SearchAuctionsParams) =>
  useQuery({ queryKey: auctionKeys.buscar(params), queryFn: () => buscarLeiloes(params), enabled: useTemSessao(), placeholderData: keepPreviousData, refetchInterval: ATUALIZA_LISTA_MS });

export const useLeilaoQuery = (id: string) =>
  useQuery({ queryKey: auctionKeys.detalhe(id), queryFn: () => verLeilao(id), enabled: useTemSessao() });

export const useLancesQuery = (id: string) =>
  useQuery({ queryKey: auctionKeys.lances(id), queryFn: () => listarLances(id), enabled: useTemSessao() });

export const usePerguntasQuery = (id: string) =>
  useQuery({ queryKey: auctionKeys.perguntas(id), queryFn: () => listarPerguntas(id), enabled: useTemSessao() });
