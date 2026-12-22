import { http } from '@/services/api/axios-client';
import type { AuctionDetail, AuctionSummary, BidItem, PagedResponse, PlaceBidRequest, PlaceBidResponse, SearchAuctionsParams } from './api-auctions.types';

export const buscarLeiloes = async (params: SearchAuctionsParams) =>
  (await http.get<PagedResponse<AuctionSummary>>('/auctions', { params })).data;

export const verLeilao = async (id: string) => (await http.get<AuctionDetail>(`/auctions/${id}`)).data;
export const listarLances = async (id: string) => (await http.get<BidItem[]>(`/auctions/${id}/bids`)).data;
export const darLance = async (id: string, lance: PlaceBidRequest) =>
  (await http.post<PlaceBidResponse>(`/auctions/${id}/bids`, lance)).data;
