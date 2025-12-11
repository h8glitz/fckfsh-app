/**
 * LRU Cache
 * 
 * Least Recently Used cache with size-based eviction.
 * Tracks access times and total size to enforce 200MB limit.
 * 
 * @see specs/008-app-state-caching/research.md - LRU Eviction Implementation
 */

import type { CacheEntry } from '@/shared/lib/storage/IndexedDBSchema';
import { CACHE_SIZE_LIMITS } from '@/shared/config/cache-config';

/**
 * LRU Cache Class
 * 
 * Manages cache entries with LRU eviction based on size limits.
 */
export class LRUCache {
  private entries: Map<string, CacheEntry> = new Map();
  private totalSize: number = 0;
  private maxSize: number = CACHE_SIZE_LIMITS.global;

  /**
   * Get Entry
   * 
   * Retrieves an entry and updates its access time (LRU tracking).
   * 
   * @param key - Cache key
   * @returns Cache entry or null
   */
  get<T = unknown>(key: string): CacheEntry<T> | null {
    const entry = this.entries.get(key);
    
    if (!entry) {
      return null;
    }

    // Update lastAccessedAt for LRU tracking
    entry.metadata.lastAccessedAt = new Date();
    
    return entry as CacheEntry<T>;
  }

  /**
   * Set Entry
   * 
   * Stores an entry and triggers eviction if size exceeds limit.
   * 
   * @param key - Cache key
   * @param entry - Cache entry to store
   * @returns Array of evicted keys
   */
  set<T = unknown>(key: string, entry: CacheEntry<T>): string[] {
    // Remove old entry if exists (to update size)
    if (this.entries.has(key)) {
      const oldEntry = this.entries.get(key)!;
      this.totalSize -= oldEntry.size;
    }

    // Add new entry
    this.entries.set(key, entry);
    this.totalSize += entry.size;

    // Evict if needed
    return this.evictIfNeeded();
  }

  /**
   * Delete Entry
   * 
   * Removes an entry from cache.
   * 
   * @param key - Cache key to delete
   * @returns True if deleted
   */
  delete(key: string): boolean {
    const entry = this.entries.get(key);
    
    if (!entry) {
      return false;
    }

    this.totalSize -= entry.size;
    return this.entries.delete(key);
  }

  /**
   * Clear All Entries
   * 
   * Removes all entries from cache.
   */
  clear(): void {
    this.entries.clear();
    this.totalSize = 0;
  }

  /**
   * Get Total Size
   * 
   * Returns current total cache size in bytes.
   * 
   * @returns Total size in bytes
   */
  getTotalSize(): number {
    return this.totalSize;
  }

  /**
   * Get Entry Count
   * 
   * Returns number of entries in cache.
   * 
   * @returns Entry count
   */
  getEntryCount(): number {
    return this.entries.size;
  }

  /**
   * Get Oldest Entries
   * 
   * Returns entries sorted by lastAccessedAt (oldest first).
   * 
   * @param limit - Max number of entries to return
   * @returns Array of entries sorted by access time
   */
  getOldestEntries(limit?: number): CacheEntry[] {
    const sorted = Array.from(this.entries.values()).sort(
      (a, b) => a.metadata.lastAccessedAt.getTime() - b.metadata.lastAccessedAt.getTime()
    );

    return limit ? sorted.slice(0, limit) : sorted;
  }

  /**
   * Evict If Needed
   * 
   * Evicts oldest entries if total size exceeds limit.
   * 
   * @returns Array of evicted keys
   */
  evictIfNeeded(): string[] {
    const evictedKeys: string[] = [];

    // No eviction needed if under limit
    if (this.totalSize <= this.maxSize) {
      return evictedKeys;
    }

    // Get entries sorted by lastAccessedAt (oldest first)
    const sorted = this.getOldestEntries();

    // Evict oldest until under limit
    for (const entry of sorted) {
      if (this.totalSize <= this.maxSize) {
        break; // Reached target size
      }

      this.entries.delete(entry.key);
      this.totalSize -= entry.size;
      evictedKeys.push(entry.key);
    }

    return evictedKeys;
  }

  /**
   * Get All Entries
   * 
   * Returns all entries in cache.
   * 
   * @returns Array of all cache entries
   */
  getAllEntries(): CacheEntry[] {
    return Array.from(this.entries.values());
  }

  /**
   * Has Entry
   * 
   * Checks if an entry exists in cache.
   * 
   * @param key - Cache key
   * @returns True if exists
   */
  has(key: string): boolean {
    return this.entries.has(key);
  }

  /**
   * Get Keys
   * 
   * Returns all cache keys.
   * 
   * @returns Array of cache keys
   */
  getKeys(): string[] {
    return Array.from(this.entries.keys());
  }

  /**
   * Get Stats
   * 
   * Returns cache statistics.
   * 
   * @returns Cache stats object
   */
  getStats(): {
    totalSize: number;
    entryCount: number;
    maxSize: number;
    usage: number; // Percentage
  } {
    return {
      totalSize: this.totalSize,
      entryCount: this.entries.size,
      maxSize: this.maxSize,
      usage: (this.totalSize / this.maxSize) * 100,
    };
  }
}


























