/**
 * IndexedDB Schema Definition
 * 
 * Defines the database schema for application caching using the `idb` library.
 * 
 * @see specs/008-app-state-caching/data-model.md for entity definitions
 */

import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { CACHE_DB_NAME, CACHE_VERSION } from '@/shared/config/cache-config';

/**
 * Cache Entry Type (Generic)
 * 
 * Wrapper for all cached data with metadata.
 */
export interface CacheEntry<T = unknown> {
  /** Unique cache key in format {type}:{subtype}:{id} */
  key: string;
  
  /** Cached data (JSON-serializable) */
  data: T;
  
  /** Entry metadata (timestamps, TTL, version) */
  metadata: CacheMetadata;
  
  /** Entry size in bytes */
  size: number;
}

/**
 * Cache Metadata
 * 
 * Lifecycle metadata for cache entries.
 */
export interface CacheMetadata {
  /** Entry creation timestamp */
  createdAt: Date;
  
  /** Last access timestamp (for LRU eviction) */
  lastAccessedAt: Date;
  
  /** TTL expiration timestamp */
  expiresAt: Date;
  
  /** Cache schema version (for migrations) */
  version: string;
  
  /** Optional server ETag for validation */
  etag?: string;
}

/**
 * Navigation State
 * 
 * Tracks tab navigation state for instant switching.
 */
export interface NavigationState {
  /** Fixed ID (always 'current' - single row table) */
  id: 'current';
  
  /** Active tab identifier */
  currentTab: 'home' | 'brands' | 'news' | 'friends' | 'menu';
  
  /** Navigation history stack (last 10 tabs) */
  history: Array<'home' | 'brands' | 'news' | 'friends' | 'menu'>;
  
  /** Saved scroll positions per tab (in pixels) */
  scrollPositions: Record<string, number>;
  
  /** Saved filters per tab */
  filters: Record<string, Record<string, unknown>>;
}

/**
 * IndexedDB Schema Definition
 * 
 * Defines object stores, indexes, and types for the cache database.
 */
export interface CacheDBSchema extends DBSchema {
  /**
   * Object Store: cache_entries
   * 
   * Stores all cached data entries with metadata.
   */
  cache_entries: {
    /** Primary key: cache entry key */
    key: string;
    
    /** Value: cache entry with data and metadata */
    value: CacheEntry;
    
    /** Indexes for efficient queries */
    indexes: {
      /** Index by expiration timestamp (for TTL cleanup) */
      by_expires: Date;
      
      /** Index by last accessed timestamp (for LRU eviction) */
      by_accessed: Date;
      
      /** Index by data type (extracted from key prefix) */
      by_type: string;
    };
  };
  
  /**
   * Object Store: navigation_state
   * 
   * Stores current navigation state (single row).
   */
  navigation_state: {
    /** Primary key: fixed value 'current' */
    key: 'current';
    
    /** Value: navigation state */
    value: NavigationState;
  };
}

/**
 * Cached Database Instance
 * 
 * Singleton instance of the opened cache database.
 */
let dbInstance: IDBPDatabase<CacheDBSchema> | null = null;

/**
 * Open Cache Database
 * 
 * Opens or creates the cache IndexedDB database with schema migration logic.
 * Returns a Promise-based database instance.
 * 
 * @returns Promise resolving to the cache database instance
 * 
 * @example
 * ```ts
 * const db = await openCacheDB();
 * const entry = await db.get('cache_entries', 'news:list:page1');
 * ```
 */
export async function openCacheDB(): Promise<IDBPDatabase<CacheDBSchema>> {
  // Return cached instance if already open
  if (dbInstance) {
    return dbInstance;
  }
  
  try {
    dbInstance = await openDB<CacheDBSchema>(CACHE_DB_NAME, 1, {
      /**
       * Database Upgrade Handler
       * 
       * Called when database is created or version is upgraded.
       * Creates object stores and indexes.
       */
      upgrade(db, oldVersion, newVersion, transaction) {
        console.log(`[CacheDB] Upgrading database from v${oldVersion} to v${newVersion}`);
        
        // Version 1: Initial schema
        if (oldVersion < 1) {
          // Create cache_entries object store
          const cacheStore = db.createObjectStore('cache_entries', {
            keyPath: 'key',
          });
          
          // Create indexes for cache_entries
          cacheStore.createIndex('by_expires', 'metadata.expiresAt', { unique: false });
          cacheStore.createIndex('by_accessed', 'metadata.lastAccessedAt', { unique: false });
          
          // Create compound index for type extraction (from key prefix before first ':')
          // Note: We store the full key, but will query by key prefix
          cacheStore.createIndex('by_type', 'key', { unique: false });
          
          // Create navigation_state object store
          db.createObjectStore('navigation_state', {
            keyPath: 'id',
          });
          
          console.log('[CacheDB] Created cache_entries and navigation_state object stores');
        }
        
        // Future migrations would go here:
        // if (oldVersion < 2) { ... }
      },
      
      /**
       * Database Blocked Handler
       * 
       * Called when database upgrade is blocked by another connection.
       */
      blocked() {
        console.warn('[CacheDB] Database upgrade blocked by another connection');
      },
      
      /**
       * Database Blocking Handler
       * 
       * Called when this connection is blocking a newer version.
       */
      blocking() {
        console.warn('[CacheDB] This connection is blocking a database upgrade');
        // Close the connection to allow upgrade
        if (dbInstance) {
          dbInstance.close();
          dbInstance = null;
        }
      },
    });
    
    console.log('[CacheDB] Database opened successfully');
    return dbInstance;
  } catch (error) {
    console.error('[CacheDB] Failed to open database:', error);
    throw new Error(`Failed to open cache database: ${error}`);
  }
}

/**
 * Close Cache Database
 * 
 * Closes the cache database connection and resets the singleton instance.
 * Should be called on app unmount or when cache is cleared.
 */
export function closeCacheDB(): void {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
    console.log('[CacheDB] Database closed');
  }
}

/**
 * Get Cache Database Instance
 * 
 * Returns the cached database instance without reopening.
 * Throws error if database is not open.
 * 
 * @returns The cache database instance
 * @throws Error if database is not open
 */
export function getCacheDB(): IDBPDatabase<CacheDBSchema> {
  if (!dbInstance) {
    throw new Error('Cache database is not open. Call openCacheDB() first.');
  }
  return dbInstance;
}

/**
 * Delete Cache Database
 * 
 * Deletes the entire cache database. Used for cache clearing or testing.
 * Closes the connection first if open.
 * 
 * @returns Promise resolving when database is deleted
 */
export async function deleteCacheDB(): Promise<void> {
  closeCacheDB();
  
  try {
    await indexedDB.deleteDatabase(CACHE_DB_NAME);
    console.log('[CacheDB] Database deleted');
  } catch (error) {
    console.error('[CacheDB] Failed to delete database:', error);
    throw new Error(`Failed to delete cache database: ${error}`);
  }
}


























