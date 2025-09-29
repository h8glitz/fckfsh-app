export type CachedDataKey = 
  | 'userBalance'
  | 'userItems'
  | 'brands'
  | 'news'
  | 'friends'
  | 'shows';

export interface CachedData<T = any> {
  data: T;
  timestamp: number;
  expiresIn: number;
}

export interface UserBalance {
  coins: number;
  donate_coins: number;
}

export interface DataContextValue {
  // Cache management
  getCachedData: <T = any>(key: CachedDataKey) => T | null;
  setCachedData: <T = any>(key: CachedDataKey, data: T, expiresIn?: number) => void;
  clearCache: (key?: CachedDataKey) => void;
  
  // Loading states
  isLoading: (key: CachedDataKey) => boolean;
  setLoading: (key: CachedDataKey, loading: boolean) => void;
  
  // Error states
  getError: (key: CachedDataKey) => Error | null;
  setError: (key: CachedDataKey, error: Error | null) => void;
  
  // Specific data fetchers
  getUserBalance: (forceRefresh?: boolean) => Promise<UserBalance | null>;
  refreshAllData: () => Promise<void>;
}