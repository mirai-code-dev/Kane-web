import { http } from '@/services/api/axios-client';
import type { AuctionSummary, PagedResponse, SearchAuctionsParams } from './api-auctions.types';

export const buscarLeiloes = async (params: SearchAuctionsParams) =>
  (await http.get<PagedResponse<AuctionSummary>>('/auctions', { params })).data;
