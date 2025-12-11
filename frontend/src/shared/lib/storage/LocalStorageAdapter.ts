/**
 * LocalStorage Adapter
 * 
 * Adapter for storing small metadata in LocalStorage.
 * Used for cache version and sync timestamps.
 * 
 * @see specs/008-app-state-caching/data-model.md - LocalStorage Schema
 */

import { LOCALSTORAGE_KEYS } from '@/shared/config/cache-config';

/**
 * LocalStorage Adapter Class
 * 
 * Wraps LocalStorage operations with error handling.
 */
export class LocalStorageAdapter {
  /**
   * Get Value
   * 
   * Retrieves a value from LocalStorage.
   * 
   * @param key - Storage key
   * @returns Stored value or null if not found
   */
  get(key: string): string | null {
    try {
      return localStorage.getItem(key);
    } catch (error) {
      console.error(`[LocalStorageAdapter] Failed to get key "${key}":`, error);
      return null;
    }
  }

  /**
   * Set Value
   * 
   * Stores a value in LocalStorage.
   * 
   * @param key - Storage key
   * @param value - Value to store
   */
  set(key: string, value: string): void {
    try {
      localStorage.setItem(key, value);
    } catch (error) {
      if (error instanceof DOMException && error.name === 'QuotaExceededError') {
        console.error('[LocalStorageAdapter] Storage quota exceeded');
        // Clear old data to free space
        this.clearOldData();
        // Retry
        try {
          localStorage.setItem(key, value);
        } catch (retryError) {
          console.error('[LocalStorageAdapter] Failed to set after clearing:', retryError);
          throw retryError;
        }
      } else {
        console.error(`[LocalStorageAdapter] Failed to set key "${key}":`, error);
        throw error;
      }
    }
  }

  /**
   * Delete Value
   * 
   * Removes a value from LocalStorage.
   * 
   * @param key - Storage key to delete
   */
  delete(key: string): void {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error(`[LocalStorageAdapter] Failed to delete key "${key}":`, error);
      throw error;
    }
  }

  /**
   * Get Cache Version
   * 
   * Retrieves the current cache schema version.
   * 
   * @returns Cache version or null
   */
  getCacheVersion(): string | null {
    return this.get(LOCALSTORAGE_KEYS.cacheVersion);
  }

  /**
   * Set Cache Version
   * 
   * Stores the cache schema version.
   * 
   * @param version - Version string (semver)
   */
  setCacheVersion(version: string): void {
    this.set(LOCALSTORAGE_KEYS.cacheVersion, version);
  }

  /**
   * Get Last Sync Time
   * 
   * Retrieves the last successful data sync timestamp.
   * 
   * @returns ISO timestamp string or null
   */
  getLastSync(): string | null {
    return this.get(LOCALSTORAGE_KEYS.lastSync);
  }

  /**
   * Set Last Sync Time
   * 
   * Stores the last successful data sync timestamp.
   * 
   * @param timestamp - ISO timestamp string or Date object
   */
  setLastSync(timestamp: string | Date): void {
    const isoString = typeof timestamp === 'string' ? timestamp : timestamp.toISOString();
    this.set(LOCALSTORAGE_KEYS.lastSync, isoString);
  }

  /**
   * Clear Old Data
   * 
   * Removes old cache metadata to free space.
   * Called when quota is exceeded.
   */
  private clearOldData(): void {
    try {
      // Clear only cache-related keys, preserve other app data
      const cacheKeys = Object.values(LOCALSTORAGE_KEYS);
      cacheKeys.forEach(key => {
        localStorage.removeItem(key);
      });
    } catch (error) {
      console.error('[LocalStorageAdapter] Failed to clear old data:', error);
    }
  }

  /**
   * Clear All Cache Metadata
   * 
   * Removes all cache-related metadata from LocalStorage.
   */
  clearAll(): void {
    this.clearOldData();
  }
}


























