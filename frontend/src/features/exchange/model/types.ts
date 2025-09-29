export interface ExchangeItem {
  id: number;
  name: string;
  image: string;
  rarity: string;
  category: string;
  userItemId: number;
}

export interface ExchangeOffer {
  id: number;
  fromUserId: number;
  toUserId: number;
  fromUserName: string;
  toUserName: string;
  offeredItems: ExchangeItem[];
  requestedItems: ExchangeItem[];
  status: 'pending' | 'accepted' | 'rejected' | 'cancelled';
  createdAt: string;
  message?: string;
}

export interface ExchangeProps {
  onClose?: () => void;
}

export interface ExchangeState {
  myItems: ExchangeItem[];
  availableItems: ExchangeItem[];
  selectedMyItems: ExchangeItem[];
  selectedRequestedItems: ExchangeItem[];
  activeOffers: ExchangeOffer[];
  incomingOffers: ExchangeOffer[];
  isLoading: boolean;
  error: string | null;
  activeTab: 'create' | 'active' | 'incoming';
  searchTerm: string;
  selectedUser: {
    id: number;
    name: string;
  } | null;
}

export interface CreateOfferData {
  toUserId: number;
  offeredItemIds: number[];
  requestedItemIds: number[];
  message?: string;
}

export interface ExchangeActions {
  loadMyItems: () => Promise<void>;
  loadAvailableItems: (userId?: number) => Promise<void>;
  loadOffers: () => Promise<void>;
  createOffer: (data: CreateOfferData) => Promise<void>;
  acceptOffer: (offerId: number) => Promise<void>;
  rejectOffer: (offerId: number) => Promise<void>;
  cancelOffer: (offerId: number) => Promise<void>;
  selectMyItem: (item: ExchangeItem) => void;
  selectRequestedItem: (item: ExchangeItem) => void;
  setActiveTab: (tab: 'create' | 'active' | 'incoming') => void;
  setSearchTerm: (term: string) => void;
  selectUser: (user: { id: number; name: string } | null) => void;
}