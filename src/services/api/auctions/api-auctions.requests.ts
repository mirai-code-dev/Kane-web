import { http } from '@/services/api/axios-client';
import type {
  AuctionDetail, AuctionSummary, BidItem, CreateAuctionRequest, PagedResponse, PlaceBidRequest, PlaceBidResponse, QuestionItem, SearchAuctionsParams,
} from './api-auctions.types';

export const buscarLeiloes = async (params: SearchAuctionsParams) =>
  (await http.get<PagedResponse<AuctionSummary>>('/auctions', { params })).data;

export const criarLeilao = async (leilao: CreateAuctionRequest) => (await http.post<{ id: string }>('/auctions', leilao)).data;
export const verLeilao = async (id: string) => (await http.get<AuctionDetail>(`/auctions/${id}`)).data;
export const listarLances = async (id: string) => (await http.get<BidItem[]>(`/auctions/${id}/bids`)).data;
export const darLance = async (id: string, lance: PlaceBidRequest) =>
  (await http.post<PlaceBidResponse>(`/auctions/${id}/bids`, lance)).data;
export const listarPerguntas = async (id: string) => (await http.get<QuestionItem[]>(`/auctions/${id}/questions`)).data;
export const perguntar = async (id: string, text: string) => (await http.post<QuestionItem>(`/auctions/${id}/questions`, { text })).data;
