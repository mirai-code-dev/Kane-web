import type { AuctionCategory, ItemCondition } from '@/services/api/auctions';

export const ROTULO_CATEGORIA: Record<AuctionCategory, string> = {
  Music: 'Música',
  Photography: 'Fotografia',
  Timepieces: 'Relógios',
  Maps: 'Mapas e navegação',
  Furniture: 'Móveis',
  Electronics: 'Eletrônicos',
  Collectibles: 'Colecionáveis',
  Science: 'Ciência',
  Other: 'Outros',
};

export const ROTULO_CONDICAO: Record<ItemCondition, string> = {
  Excellent: 'Excelente',
  Good: 'Bom',
  Worn: 'Com marcas de uso',
  Restored: 'Restaurado',
};
