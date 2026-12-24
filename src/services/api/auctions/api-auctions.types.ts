export type AuctionStatus = 'Open' | 'Closed';
/** `Won` são os encerrados que a própria sessão venceu: só existe como filtro da lista. */
export type AuctionFilter = AuctionStatus | 'Won';

export type AuctionCategory = 'Music' | 'Photography' | 'Timepieces' | 'Maps' | 'Furniture' | 'Electronics' | 'Collectibles' | 'Science' | 'Other';
export type ItemCondition = 'Excellent' | 'Good' | 'Worn' | 'Restored';

export type AuctionSummary = {
  id: string;
  title: string;
  description: string | null;
  category: AuctionCategory;
  condition: ItemCondition;
  startingPrice: number;
  minIncrement: number;
  currentBidAmount: number | null;
  nextMinimumBid: number;
  endsAt: string;
  antiSnipingWindowSeconds: number;
  antiSnipingExtensionSeconds: number;
  extensionsLeft: number;
  status: AuctionStatus;
  creatorParticipantId: string;
  leaderParticipantId: string | null;
};

export type PagedResponse<T> = {
  data: T[];
  pagination: { currentPage: number; pageSize: number; totalPages: number; totalCount: number };
};

export type SearchAuctionsParams = { text?: string; status?: AuctionFilter; page?: number; pageSize?: number };

export type AuctionDetail = AuctionSummary & {
  creatorDisplayName: string;
  leaderDisplayName: string | null;
  bidCount: number;
  closedAt: string | null;
};

export type BidItem = { id: string; amount: number; participantId: string; displayName: string; placedAt: string; isAuto: boolean };

export type CreateAuctionRequest = {
  title: string;
  description?: string;
  category: AuctionCategory;
  condition: ItemCondition;
  startingPrice: number;
  minIncrement: number;
  durationMinutes: number;
  antiSnipingWindowSeconds: number;
  antiSnipingExtensionSeconds: number;
  maxExtensions: number;
};

export type PlaceBidRequest = { amount: number; maxAmount?: number };

/** `amount` é o que o participante deu; `currentAmount` é o valor do leilão agora, que um teto rival pode ter levado além disso. */
export type PlaceBidResponse = {
  bidId: string; auctionId: string; amount: number; placedAt: string; endsAt: string; availableCredits: number; currentAmount: number; isLeader: boolean;
};

export type QuestionItem = {
  id: string;
  askerParticipantId: string;
  askerDisplayName: string;
  text: string;
  answer: string | null;
  createdAt: string;
  answeredAt: string | null;
};
