// Exchange feature types for FSD architecture migration (T023)

export interface ExchangeItem {
  id: number;
  name: string;
  image: string;
  rarity: string;
  category: string;
  userItemId: number;
  model3d?: string;
  type?: string;
  slot?: string;
}

export enum ExchangeStatus {
  PENDING = 'pending',
  ACCEPTED = 'accepted',
  REJECTED = 'rejected',
  CANCELLED = 'cancelled',
  COMPLETED = 'completed'
}

export interface ExchangeOffer {
  id: number;
  initiatorId: number;
  receiverId: number;
  initiatorName: string;
  receiverName: string;
  initiatorItems: ExchangeItem[];
  receiverItems: ExchangeItem[];
  status: ExchangeStatus | string;
  createdAt: string;
  message?: string;
}

export interface ExchangeFilters {
  rarity?: string;
  priceMin?: number;
  priceMax?: number;
  category?: string;
  search?: string;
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
    avatar?: string;
  } | null;
}

export interface CreateOfferData {
  receiverId: number;
  initiatorItems: Array<{ userItemId: number; quantity: number }>;
  receiverItems: Array<{ userItemId: number; quantity: number }>;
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
  selectUser: (user: { id: number; name: string; avatar?: string } | null) => void;
}

export interface UserSearchResult {
  id: number;
  username: string;
  avatar?: string;
  level?: number;
}