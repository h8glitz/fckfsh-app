/**
 * Cache Manager
 * 
 * Core cache management class with LRU eviction, differential TTL,
 * and stale-while-revalidate strategy.
 * 
 * Singleton pattern for global cache access.
 * 
 * @see specs/008-app-state-caching/research.md - Caching Strategies
 */

import { IndexedDBAdapter } from '@/shared/lib/storage/IndexedDBAdapter';
import { CacheAPIAdapter } from '@/shared/lib/storage/CacheAPIAdapter';
import { LocalStorageAdapter } from '@/shared/lib/storage/LocalStorageAdapter';
import { LRUCache } from './LRUCache';
import { DifferentialTTL } from './strategies/DifferentialTTL';
import { LRUEviction } from './strategies/LRUEviction';
import { calculateSize } from './utils/sizeEstimator';
import { validateCacheKey, getCacheKeyType } from './utils/cacheKey';
import { CACHE_VERSION, type CacheDataType } from '@/shared/config/cache-config';
import type { CacheEntry, CacheMetadata } from '@/shared/lib/storage/IndexedDBSchema';
import { openCacheDB } from '@/shared/lib/storage/IndexedDBSchema';

/**
 * Cache Manager Class
 * 
 * Manages all cache operations with LRU eviction and TTL expiration.
 */
export class CacheManager {
  private static instance: CacheManager | null = null;
  
  private indexedDBAdapter: IndexedDBAdapter;
  private cacheAPIAdapter: CacheAPIAdapter;
  private localStorageAdapter: LocalStorageAdapter;
  private lruCache: LRUCache;
  private differentialTTL: DifferentialTTL;
  private lruEviction: LRUEviction;
  
  private initialized: boolean = false;
  private hitCount: number = 0;
  private missCount: number = 0;

  private constructor() {
    this.indexedDBAdapter = new IndexedDBAdapter();
    this.cacheAPIAdapter = new CacheAPIAdapter();
    this.localStorageAdapter = new LocalStorageAdapter();
    this.lruCache = new LRUCache();
    this.differentialTTL = new DifferentialTTL();
    this.lruEviction = new LRUEviction();
  }

  /**
   * Get Singleton Instance
   * 
   * @returns CacheManager instance
   */
  static getInstance(): CacheManager {
    if (!CacheManager.instance) {
      CacheManager.instance = new CacheManager();
    }
    return CacheManager.instance;
  }

  /**
   * Initialize Cache Manager
   * 
   * Opens database and loads cache into memory.
   */
  async initialize(): Promise<void> {
    if (this.initialized) {
      return;
    }

    try {
      await openCacheDB();
      await this.indexedDBAdapter.initialize();
      
      // Load cache version
      const version = this.localStorageAdapter.getCacheVersion();
      if (!version) {
        this.localStorageAdapter.setCacheVersion(CACHE_VERSION);
      }

      // Load all entries into LRU cache
      const entries = await this.indexedDBAdapter.getAll();
      for (const entry of entries) {
        this.lruCache.set(entry.key, entry);
      }

      this.initialized = true;
      console.log('[CacheManager] Initialized with', entries.length, 'entries');
    } catch (error) {
      console.error('[CacheManager] Initialization failed:', error);
      throw error;
    }
  }

  /**
   * Get Cache Entry
   * 
   * Retrieves data from cache. Returns stale data if TTL expired
   * and triggers background refresh.
   * 
   * @param key - Cache key
   * @returns Cache entry or null if not found
   */
  async get<T = unknown>(key: string): Promise<CacheEntry<T> | null> {
    await this.ensureInitialized();

    try {
      // Validate key
      if (!validateCacheKey(key)) {
        console.warn('[CacheManager] Invalid cache key:', key);
        this.missCount++;
        return null;
      }

      // Check memory cache first (LRU)
      let entry = this.lruCache.get<T>(key);

      // If not in memory, try IndexedDB
      if (!entry) {
        entry = await this.indexedDBAdapter.get<T>(key);
        
        if (entry) {
          // Load into LRU cache
          this.lruCache.set(key, entry);
        }
      }

      if (!entry) {
        this.missCount++;
        return null;
      }

      // Update lastAccessedAt for LRU tracking
      entry.metadata.lastAccessedAt = new Date();
      await this.indexedDBAdapter.set(key, entry);

      // Check TTL expiration
      if (this.differentialTTL.isExpired(entry.metadata)) {
        // Stale data - trigger background refresh
        this.triggerBackgroundRefresh(key, entry);
      }

      this.hitCount++;
      return entry;
    } catch (error) {
      console.error('[CacheManager] Get failed:', key, error);
      this.missCount++;
      throw error;
    }
  }

  /**
   * Set Cache Entry
   * 
   * Stores data in cache with metadata and TTL.
   * 
   * @param key - Cache key
   * @param data - Data to cache
   * @param type - Data type for TTL configuration
   * @returns Result with success status and evicted keys
   */
  async set<T = unknown>(
    key: string,
    data: T,
    type: CacheDataType
  ): Promise<{ success: boolean; size: number; evicted: string[] }> {
    await this.ensureInitialized();

    try {
      // Validate key
      if (!validateCacheKey(key)) {
        throw new Error(`Invalid cache key format: "${key}"`);
      }

      // Create cache entry
      const size = calculateSize(data);
      const now = new Date();
      const expiresAt = this.differentialTTL.calculateExpiresAt(type, now);

      const metadata: CacheMetadata = {
        createdAt: now,
        lastAccessedAt: now,
        expiresAt,
        version: CACHE_VERSION,
      };

      const entry: CacheEntry<T> = {
        key,
        data,
        metadata,
        size,
      };

      // Store in LRU cache (triggers eviction if needed)
      const evicted = this.lruCache.set(key, entry);

      // Store in IndexedDB
      await this.indexedDBAdapter.set(key, entry);

      // Delete evicted entries from IndexedDB
      for (const evictedKey of evicted) {
        await this.indexedDBAdapter.delete(evictedKey);
      }

      return {
        success: true,
        size,
        evicted,
      };
    } catch (error) {
      console.error('[CacheManager] Set failed:', key, error);
      throw error;
    }
  }

  /**
   * Delete Cache Entry
   * 
   * Removes entry from cache.
   * 
   * @param key - Cache key to delete
   * @returns True if deleted
   */
  async delete(key: string): Promise<boolean> {
    await this.ensureInitialized();

    try {
      const deletedFromLRU = this.lruCache.delete(key);
      const deletedFromDB = await this.indexedDBAdapter.delete(key);
      
      return deletedFromLRU || deletedFromDB;
    } catch (error) {
      console.error('[CacheManager] Delete failed:', key, error);
      throw error;
    }
  }

  /**
   * Clear All Cache
   * 
   * Removes all cache entries.
   * 
   * @returns Result with deleted count and freed size
   */
  async clear(): Promise<{ success: boolean; deletedCount: number; freedSize: number }> {
    await this.ensureInitialized();

    try {
      const freedSize = this.lruCache.getTotalSize();
      const deletedCount = this.lruCache.getEntryCount();

      this.lruCache.clear();
      await this.indexedDBAdapter.clear();

      this.hitCount = 0;
      this.missCount = 0;

      return {
        success: true,
        deletedCount,
        freedSize,
      };
    } catch (error) {
      console.error('[CacheManager] Clear failed:', error);
      throw error;
    }
  }

  /**
   * Clear Cache by Type
   * 
   * Removes all entries of a specific type.
   * 
   * @param type - Cache data type
   * @returns Result with deleted count and freed size
   */
  async clearByType(type: string): Promise<{ success: boolean; deletedCount: number; freedSize: number }> {
    await this.ensureInitialized();

    try {
      const typePrefix = `${type}:`;
      const keys = this.lruCache.getKeys().filter(key => key.startsWith(typePrefix));

      let freedSize = 0;
      
      for (const key of keys) {
        const entry = this.lruCache.get(key);
        if (entry) {
          freedSize += entry.size;
        }
        
        this.lruCache.delete(key);
        await this.indexedDBAdapter.delete(key);
      }

      return {
        success: true,
        deletedCount: keys.length,
        freedSize,
      };
    } catch (error) {
      console.error('[CacheManager] Clear by type failed:', type, error);
      throw error;
    }
  }

  /**
   * Get Cache Status
   * 
   * Returns cache statistics.
   * 
   * @returns Cache status object
   */
  async getStatus(): Promise<{
    totalSize: number;
    maxSize: number;
    entryCount: number;
    hitRate: number;
    byType: Record<string, { entryCount: number; totalSize: number; hitRate: number; avgAccessTime: number }>;
  }> {
    await this.ensureInitialized();

    const stats = this.lruCache.getStats();
    const totalRequests = this.hitCount + this.missCount;
    const hitRate = totalRequests > 0 ? this.hitCount / totalRequests : 0;

    // Calculate stats by type
    const byType: Record<string, any> = {};
    
    for (const entry of this.lruCache.getAllEntries()) {
      const type = getCacheKeyType(entry.key);
      
      if (!byType[type]) {
        byType[type] = {
          entryCount: 0,
          totalSize: 0,
          hitRate: 0,
          avgAccessTime: 0,
        };
      }

      byType[type].entryCount++;
      byType[type].totalSize += entry.size;
    }

    return {
      totalSize: stats.totalSize,
      maxSize: stats.maxSize,
      entryCount: stats.entryCount,
      hitRate,
      byType,
    };
  }

  /**
   * Trigger Background Refresh
   * 
   * Refreshes stale cache entry in background (implementation pending).
   * 
   * @param key - Cache key to refresh
   * @param entry - Stale cache entry
   */
  private triggerBackgroundRefresh<T>(key: string, entry: CacheEntry<T>): void {
    // Background refresh logic will be implemented during integration
    // console.log('[CacheManager] Background refresh triggered for:', key);

    // In real implementation, this would:
    // 1. Fetch fresh data from API
    // 2. Update cache with new data
    // 3. Emit event for UI update
  }

  /**
   * Ensure Initialized
   * 
   * Ensures cache manager is initialized before operations.
   */
  private async ensureInitialized(): Promise<void> {
    if (!this.initialized) {
      await this.initialize();
    }
  }
}


























