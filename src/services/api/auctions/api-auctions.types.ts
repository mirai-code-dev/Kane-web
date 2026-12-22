export type AuctionStatus = 'Open' | 'Closed';

export type AuctionSummary = {
  id: string;
  title: string;
  description: string | null;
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

export type SearchAuctionsParams = { text?: string; status?: AuctionStatus; page?: number; pageSize?: number };

export type AuctionDetail = AuctionSummary & {
  creatorDisplayName: string;
  leaderDisplayName: string | null;
  bidCount: number;
  closedAt: string | null;
};

export type BidItem = { id: string; amount: number; participantId: string; displayName: string; placedAt: string };

export type PlaceBidResponse = { bidId: string; auctionId: string; amount: number; placedAt: string; endsAt: string; availableCredits: number };
