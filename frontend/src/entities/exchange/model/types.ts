export type TradeStatus = 'pending' | 'accepted' | 'rejected' | 'cancelled' | 'expired';

export interface TradeItem {
  id: number;
  itemId: number;
  name: string;
  image: string;
  rarity: string;
  quantity: number;
}

export interface TradeOffer {
  id: string;
  fromUserId: number;
  fromUserName: string;
  fromUserAvatar?: string;
  toUserId: number;
  toUserName: string;
  toUserAvatar?: string;
  offeredItems: TradeItem[];
  requestedItems: TradeItem[];
  status: TradeStatus;
  message?: string;
  createdAt: string;
  updatedAt: string;
  expiresAt?: string;
}

export interface Trade {
  id: string;
  offer: TradeOffer;
  completedAt?: string;
  cancelledAt?: string;
  rejectedAt?: string;
  reason?: string;
}

export interface TradeStats {
  totalTrades: number;
  successfulTrades: number;
  rejectedTrades: number;
  cancelledTrades: number;
  tradingPartners: number;
  mostTradedWith?: {
    userId: number;
    userName: string;
    tradeCount: number;
  };
}