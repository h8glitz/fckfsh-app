/**
 * Differential TTL Strategy
 * 
 * Provides per-type TTL configuration (News:15min, Brands:30min, Friends:1hr).
 * 
 * @see specs/008-app-state-caching/research.md - TTL Expiration Mechanisms
 */

import { CACHE_TTL_CONFIG, type CacheDataType } from '@/shared/config/cache-config';
import type { CacheMetadata } from '@/shared/lib/storage/IndexedDBSchema';

/**
 * Differential TTL Class
 * 
 * Manages TTL calculation and expiration checks per data type.
 */
export class DifferentialTTL {
  /**
   * Get TTL
   * 
   * Returns TTL in milliseconds for a data type.
   * 
   * @param type - Data type (e.g., 'news', 'brands')
   * @returns TTL in milliseconds
   */
  getTTL(type: CacheDataType): number {
    return CACHE_TTL_CONFIG[type];
  }

  /**
   * Calculate Expires At
   * 
   * Calculates expiration timestamp based on type and creation time.
   * 
   * @param type - Data type
   * @param createdAt - Creation timestamp
   * @returns Expiration timestamp
   */
  calculateExpiresAt(type: CacheDataType, createdAt: Date): Date {
    const ttl = this.getTTL(type);
    return new Date(createdAt.getTime() + ttl);
  }

  /**
   * Is Expired
   * 
   * Checks if cache entry has expired based on TTL.
   * 
   * @param metadata - Cache metadata
   * @returns True if expired
   */
  isExpired(metadata: CacheMetadata): boolean {
    const now = Date.now();
    return now >= metadata.expiresAt.getTime();
  }

  /**
   * Is Near Expiration
   * 
   * Checks if entry is near expiration (within 10% of TTL).
   * 
   * @param metadata - Cache metadata
   * @param threshold - Threshold percentage (default 0.9 = 90%)
   * @returns True if near expiration
   */
  isNearExpiration(metadata: CacheMetadata, threshold: number = 0.9): boolean {
    const now = Date.now();
    const createdAt = metadata.createdAt.getTime();
    const expiresAt = metadata.expiresAt.getTime();
    const ttl = expiresAt - createdAt;
    const elapsed = now - createdAt;

    return elapsed >= ttl * threshold;
  }

  /**
   * Get Remaining TTL
   * 
   * Returns remaining time until expiration in milliseconds.
   * 
   * @param metadata - Cache metadata
   * @returns Remaining TTL in milliseconds (0 if expired)
   */
  getRemainingTTL(metadata: CacheMetadata): number {
    const now = Date.now();
    const remaining = metadata.expiresAt.getTime() - now;
    return Math.max(0, remaining);
  }

  /**
   * Should Refresh
   * 
   * Determines if cache should be refreshed based on TTL and staleness.
   * 
   * @param metadata - Cache metadata
   * @param allowStale - Allow stale data (stale-while-revalidate)
   * @returns True if should refresh
   */
  shouldRefresh(metadata: CacheMetadata, allowStale: boolean = true): boolean {
    if (!this.isExpired(metadata)) {
      return false; // Fresh, no refresh needed
    }

    if (allowStale) {
      // Refresh in background, but allow stale data
      return true;
    }

    // Hard expiration, must refresh before returning
    return true;
  }
}


























