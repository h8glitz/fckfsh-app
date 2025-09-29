export interface Friend {
  id: number;
  name: string;
  avatar: string;
  income: number;
  isReferral?: boolean;
  userId?: number;
}

export interface PendingRequest {
  id: number;
  name: string;
  avatar: string;
  userId: number;
}

export interface FriendsProps {
  // Компонент Friends обычно не получает пропсы
}

export interface FriendsState {
  friends: Friend[];
  totalFriends: number;
  page: number;
  limit: number;
  searchTerm: string;
  showSearch: boolean;
  pendingRequests: PendingRequest[];
  error: string | null;
  generatingReferral: boolean;
  isRefreshing: boolean;
  referralLink: string;
  isAnimating: boolean;
}

export interface FriendsParams {
  limit: number;
  offset: number;
  search: string;
}

export interface FriendsResponse {
  friends: any[];
  total: number;
}