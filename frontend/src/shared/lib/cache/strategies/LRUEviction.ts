/**
 * LRU Eviction Strategy
 * 
 * Implements Least Recently Used eviction with 200MB limit enforcement.
 * 
 * @see specs/008-app-state-caching/research.md - LRU Eviction Implementation
 */

import type { CacheEntry } from '@/shared/lib/storage/IndexedDBSchema';
import { CACHE_SIZE_LIMITS } from '@/shared/config/cache-config';

/**
 * LRU Eviction Class
 * 
 * Determines which entries to evict based on LRU policy.
 */
export class LRUEviction {
  private maxSize: number = CACHE_SIZE_LIMITS.global;

  /**
   * Should Evict
   * 
   * Checks if eviction is needed based on total size.
   * 
   * @param totalSize - Current total cache size in bytes
   * @returns True if eviction needed
   */
  shouldEvict(totalSize: number): boolean {
    return totalSize > this.maxSize;
  }

  /**
   * Select Entries for Eviction
   * 
   * Selects which entries to evict to reach target size.
   * 
   * @param entries - All cache entries
   * @param targetSize - Target size after eviction (defaults to maxSize)
   * @returns Array of keys to evict
   */
  selectEntriesForEviction(entries: CacheEntry[], targetSize?: number): string[] {
    const target = targetSize ?? this.maxSize;
    const keysToEvict: string[] = [];

    // Calculate current total size
    let currentSize = entries.reduce((sum, entry) => sum + entry.size, 0);

    // No eviction needed if under target
    if (currentSize <= target) {
      return keysToEvict;
    }

    // Sort by lastAccessedAt (oldest first)
    const sorted = [...entries].sort(
      (a, b) => a.metadata.lastAccessedAt.getTime() - b.metadata.lastAccessedAt.getTime()
    );

    // Evict oldest until reaching target size
    for (const entry of sorted) {
      if (currentSize <= target) {
        break;
      }

      keysToEvict.push(entry.key);
      currentSize -= entry.size;
    }

    return keysToEvict;
  }

  /**
   * Calculate Eviction Count
   * 
   * Estimates how many entries need to be evicted.
   * 
   * @param entries - All cache entries
   * @param targetSize - Target size after eviction
   * @returns Estimated number of entries to evict
   */
  calculateEvictionCount(entries: CacheEntry[], targetSize?: number): number {
    const keysToEvict = this.selectEntriesForEviction(entries, targetSize);
    return keysToEvict.length;
  }

  /**
   * Get Eviction Priority
   * 
   * Returns entries sorted by eviction priority (oldest first).
   * 
   * @param entries - All cache entries
   * @returns Sorted array of entries
   */
  getEvictionPriority(entries: CacheEntry[]): CacheEntry[] {
    return [...entries].sort(
      (a, b) => a.metadata.lastAccessedAt.getTime() - b.metadata.lastAccessedAt.getTime()
    );
  }

  /**
   * Is Near Limit
   * 
   * Checks if cache size is near the limit (>90% by default).
   * 
   * @param totalSize - Current total cache size
   * @param threshold - Warning threshold (default 0.9 = 90%)
   * @returns True if near limit
   */
  isNearLimit(totalSize: number, threshold: number = 0.9): boolean {
    return totalSize >= this.maxSize * threshold;
  }

  /**
   * Get Max Size
   * 
   * Returns the maximum cache size limit.
   * 
   * @returns Max size in bytes
   */
  getMaxSize(): number {
    return this.maxSize;
  }
}


























