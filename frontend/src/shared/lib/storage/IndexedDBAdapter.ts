/**
 * IndexedDB Adapter
 * 
 * Provides Promise-based interface for cache operations in IndexedDB.
 * 
 * @see specs/008-app-state-caching/data-model.md - IndexedDB Schema
 */

import { openCacheDB, getCacheDB, type CacheEntry } from './IndexedDBSchema';

/**
 * IndexedDB Adapter Class
 * 
 * Wraps IndexedDB operations for cache entries storage.
 */
export class IndexedDBAdapter {
  /**
   * Initialize adapter and ensure database is open
   */
  async initialize(): Promise<void> {
    try {
      await openCacheDB();
    } catch (error) {
      console.error('[IndexedDBAdapter] Failed to initialize:', error);
      throw new Error(`IndexedDB initialization failed: ${error}`);
    }
  }

  /**
   * Get Cache Entry
   * 
   * Retrieves a cache entry by key.
   * 
   * @param key - Cache entry key
   * @returns Cache entry or null if not found
   */
  async get<T = unknown>(key: string): Promise<CacheEntry<T> | null> {
    try {
      const db = getCacheDB();
      const entry = await db.get('cache_entries', key);
      
      if (!entry) {
        return null;
      }
      
      return entry as CacheEntry<T>;
    } catch (error) {
      console.error(`[IndexedDBAdapter] Failed to get entry "${key}":`, error);
      throw error;
    }
  }

  /**
   * Set Cache Entry
   * 
   * Stores or updates a cache entry.
   * 
   * @param key - Cache entry key
   * @param entry - Cache entry to store
   */
  async set<T = unknown>(key: string, entry: CacheEntry<T>): Promise<void> {
    try {
      const db = getCacheDB();
      await db.put('cache_entries', entry);
    } catch (error) {
      console.error(`[IndexedDBAdapter] Failed to set entry "${key}":`, error);
      throw error;
    }
  }

  /**
   * Delete Cache Entry
   * 
   * Removes a cache entry by key.
   * 
   * @param key - Cache entry key to delete
   * @returns True if entry was deleted, false if it didn't exist
   */
  async delete(key: string): Promise<boolean> {
    try {
      const db = getCacheDB();
      
      // Check if entry exists before deleting
      const exists = await db.get('cache_entries', key);
      if (!exists) {
        return false;
      }
      
      await db.delete('cache_entries', key);
      return true;
    } catch (error) {
      console.error(`[IndexedDBAdapter] Failed to delete entry "${key}":`, error);
      throw error;
    }
  }

  /**
   * Clear All Cache Entries
   * 
   * Removes all entries from the cache.
   * 
   * @returns Number of entries deleted
   */
  async clear(): Promise<number> {
    try {
      const db = getCacheDB();
      
      // Get count before clearing
      const allKeys = await db.getAllKeys('cache_entries');
      const count = allKeys.length;
      
      // Clear all entries
      await db.clear('cache_entries');
      
      return count;
    } catch (error) {
      console.error('[IndexedDBAdapter] Failed to clear cache:', error);
      throw error;
    }
  }

  /**
   * Get All Cache Entries
   * 
   * Retrieves all cache entries from the database.
   * 
   * @returns Array of all cache entries
   */
  async getAll<T = unknown>(): Promise<CacheEntry<T>[]> {
    try {
      const db = getCacheDB();
      const entries = await db.getAll('cache_entries');
      return entries as CacheEntry<T>[];
    } catch (error) {
      console.error('[IndexedDBAdapter] Failed to get all entries:', error);
      throw error;
    }
  }

  /**
   * Get All Keys
   * 
   * Retrieves all cache entry keys.
   * 
   * @returns Array of cache keys
   */
  async getAllKeys(): Promise<string[]> {
    try {
      const db = getCacheDB();
      const keys = await db.getAllKeys('cache_entries');
      return keys;
    } catch (error) {
      console.error('[IndexedDBAdapter] Failed to get all keys:', error);
      throw error;
    }
  }

  /**
   * Get Entries by Type
   * 
   * Retrieves all cache entries matching a specific type prefix.
   * 
   * @param type - Cache entry type (e.g., 'news', 'brands')
   * @returns Array of matching cache entries
   */
  async getByType<T = unknown>(type: string): Promise<CacheEntry<T>[]> {
    try {
      const db = getCacheDB();
      
      // Get all entries and filter by type prefix
      const allEntries = await db.getAll('cache_entries');
      const typePrefix = `${type}:`;
      
      const filteredEntries = allEntries.filter(entry => 
        entry.key.startsWith(typePrefix)
      );
      
      return filteredEntries as CacheEntry<T>[];
    } catch (error) {
      console.error(`[IndexedDBAdapter] Failed to get entries by type "${type}":`, error);
      throw error;
    }
  }

  /**
   * Delete Entries by Type
   * 
   * Removes all cache entries matching a specific type prefix.
   * 
   * @param type - Cache entry type to delete
   * @returns Number of entries deleted
   */
  async deleteByType(type: string): Promise<number> {
    try {
      const db = getCacheDB();
      const typePrefix = `${type}:`;
      
      // Get all keys matching type
      const allKeys = await db.getAllKeys('cache_entries');
      const keysToDelete = allKeys.filter(key => key.startsWith(typePrefix));
      
      // Delete matching entries
      await Promise.all(
        keysToDelete.map(key => db.delete('cache_entries', key))
      );
      
      return keysToDelete.length;
    } catch (error) {
      console.error(`[IndexedDBAdapter] Failed to delete entries by type "${type}":`, error);
      throw error;
    }
  }

  /**
   * Get Entries by Index
   * 
   * Queries entries using an index (e.g., by_expires, by_accessed).
   * 
   * @param indexName - Index name ('by_expires' | 'by_accessed' | 'by_type')
   * @param query - Query value or range
   * @returns Array of matching cache entries
   */
  async getByIndex<T = unknown>(
    indexName: 'by_expires' | 'by_accessed' | 'by_type',
    query?: IDBValidKey | IDBKeyRange
  ): Promise<CacheEntry<T>[]> {
    try {
      const db = getCacheDB();
      const entries = await db.getAllFromIndex('cache_entries', indexName, query);
      return entries as CacheEntry<T>[];
    } catch (error) {
      console.error(`[IndexedDBAdapter] Failed to query index "${indexName}":`, error);
      throw error;
    }
  }

  /**
   * Count Entries
   * 
   * Returns the total number of cache entries.
   * 
   * @returns Entry count
   */
  async count(): Promise<number> {
    try {
      const db = getCacheDB();
      const count = await db.count('cache_entries');
      return count;
    } catch (error) {
      console.error('[IndexedDBAdapter] Failed to count entries:', error);
      throw error;
    }
  }
}


























