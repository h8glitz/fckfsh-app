/**
 * Cache Configuration
 * 
 * Defines TTL (Time To Live), size limits, and storage backend mappings
 * for the application caching system.
 * 
 * @see specs/008-app-state-caching/data-model.md for full data model
 */

/**
 * Cache TTL Configuration
 * 
 * Time-to-live values in milliseconds for different data types.
 * After TTL expires, data is considered stale and triggers background refresh.
 */
export const CACHE_TTL_CONFIG = {
  /** News articles - 15 minutes (high update frequency) */
  news: 15 * 60 * 1000,

  /** Brand catalog - 30 minutes (medium update frequency) */
  brands: 30 * 60 * 1000,

  /** Friends list - 2 minutes (referral stats need frequent updates) */
  friends: 2 * 60 * 1000,

  /** User profile/balance - 30 seconds (balance changes frequently) */
  user: 30 * 1000,

  /** Shows/fashion events - 30 minutes (medium update frequency) */
  shows: 30 * 60 * 1000,

  /** 3D clothing items - 1 hour (3D models rarely change) */
  items: 60 * 60 * 1000,

  /** Shop items - 5 minutes */
  shop: 5 * 60 * 1000,
} as const;

/**
 * Cache Size Limits
 * 
 * Maximum storage sizes in bytes for different cache types.
 * Enforced by LRU eviction strategy.
 */
export const CACHE_SIZE_LIMITS = {
  /** Global cache limit across all types - 200MB */
  global: 200 * 1024 * 1024,
  
  /** 3D GLB models limit (Cache API) - 100MB */
  models3D: 100 * 1024 * 1024,
  
  /** Structured data limit (IndexedDB) - 100MB */
  data: 100 * 1024 * 1024,
  
  /** Warning threshold (90% of global limit) - triggers cleanup warning */
  warningThreshold: 180 * 1024 * 1024,
} as const;

/**
 * Storage Backend Type
 */
export type StorageBackend = 'indexeddb' | 'cache-api' | 'localstorage';

/**
 * Cache Storage Configuration
 * 
 * Maps data types to their storage backend.
 * - IndexedDB: Structured data with queryable metadata
 * - Cache API: Large binary assets (GLB models)
 * - LocalStorage: Small metadata only
 */
export const CACHE_STORAGE_CONFIG: Record<keyof typeof CACHE_TTL_CONFIG, StorageBackend> = {
  news: 'indexeddb',
  brands: 'indexeddb',
  friends: 'indexeddb',
  user: 'indexeddb',
  shows: 'indexeddb',
  items: 'cache-api', // 3D GLB models stored in Cache API
  shop: 'indexeddb',
} as const;

/**
 * Cache Version
 * 
 * Semver version for cache schema. Increment when cache structure changes.
 * Used for cache migration and invalidation.
 */
export const CACHE_VERSION = '1.1.0' as const;

/**
 * Cache Database Name
 * 
 * IndexedDB database name for application cache.
 */
export const CACHE_DB_NAME = 'fckfsh-cache' as const;

/**
 * Cache API Cache Name
 * 
 * Cache API cache name for 3D GLB models.
 */
export const CACHE_API_NAME = 'fckfsh-glb-models' as const;

/**
 * LocalStorage Keys
 * 
 * Keys for metadata stored in LocalStorage.
 */
export const LOCALSTORAGE_KEYS = {
  /** Cache schema version */
  cacheVersion: 'cache:version',
  
  /** Last successful data sync timestamp */
  lastSync: 'cache:last_sync',
} as const;

/**
 * Parallel Loading Configuration
 * 
 * Settings for initial data loading.
 */
export const PARALLEL_LOADING_CONFIG = {
  /** Maximum concurrent HTTP requests (browser standard) */
  maxConcurrentRequests: 6,
  
  /** Timeout for initial load (ms) - show error if exceeded */
  initialLoadTimeout: 10000, // 10 seconds
  
  /** Server ping interval for offline detection (ms) */
  offlinePingInterval: 30000, // 30 seconds
} as const;

/**
 * Type Helper: Extract cache data types
 */
export type CacheDataType = keyof typeof CACHE_TTL_CONFIG;

/**
 * Validation: Ensure sum of type-specific limits doesn't exceed global limit
 */
const totalTypeSpecificLimit = CACHE_SIZE_LIMITS.models3D + CACHE_SIZE_LIMITS.data;
if (totalTypeSpecificLimit > CACHE_SIZE_LIMITS.global) {
  throw new Error(
    `Cache configuration error: Sum of type-specific limits (${totalTypeSpecificLimit} bytes) exceeds global limit (${CACHE_SIZE_LIMITS.global} bytes)`
  );
}


























