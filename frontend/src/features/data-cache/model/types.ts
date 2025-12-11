// Типы для системы кэширования данных

export interface CacheEntry<T = any> {
  data: T | null;
  timestamp: number | null;
  loading: boolean;
  error?: Error | null;
}

export interface CacheEntryWithIds<T = any> {
  data: Record<string, T>;
  timestamp: Record<string, number>;
  loading: Record<string, boolean>;
  error?: Record<string, Error | null>;
}

export type CacheKey =
  | 'friends'
  | 'referralStats'
  | 'allBrands'
  | 'userBrands'
  | 'brandDetails'
  | 'userBalance'
  | 'referralLink'
  | 'news'
  | 'newsDetails'
  | 'shopItems'
  | 'shopStatus';

export interface CacheConfig {
  ttl: number; // Time to live in milliseconds
  backgroundRefresh?: boolean;
  refreshInterval?: number;
}

export interface DataCacheState {
  // Простые кэши
  friends: CacheEntry;
  referralStats: CacheEntry;
  allBrands: CacheEntry;
  userBrands: CacheEntry;
  userBalance: CacheEntry;
  referralLink: CacheEntry;
  shopItems: CacheEntry;
  shopStatus: CacheEntry;

  // Кэши с ID
  brandDetails: CacheEntryWithIds;
  news: CacheEntry;
  newsDetails: CacheEntryWithIds;
}

export interface CacheOptions {
  forceRefresh?: boolean;
  params?: Record<string, any>;
}

// Типы для функций получения данных
export type FetchFunction<T = any> = (params?: any) => Promise<T>;
export type FetchFunctionWithId<T = any> = (id: string, params?: any) => Promise<T>;

// Интерфейс для управления кэшем
export interface DataCacheManager {
  // Получение данных
  get<T>(key: CacheKey, options?: CacheOptions): Promise<T>;
  getById<T>(key: CacheKey, id: string, options?: CacheOptions): Promise<T>;

  // Управление кэшем
  invalidate(key: CacheKey, id?: string): void;
  invalidateAll(): void;
  update<T>(key: CacheKey, data: T, id?: string): void;

  // Состояние
  isLoading(key: CacheKey, id?: string): boolean;
  getCached<T>(key: CacheKey, id?: string): T | null;
  isCacheValid(key: CacheKey, id?: string): boolean;
}
