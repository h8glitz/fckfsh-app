// Re-export all public API
export { useDataCache } from './model/useDataCache';
export { dataCacheStore } from './model/dataCacheStore';
export { DataCacheProvider } from './ui/DataCacheProvider';
export type {
  CacheEntry,
  CacheConfig,
  CacheKey,
  DataCacheState
} from './model/types';