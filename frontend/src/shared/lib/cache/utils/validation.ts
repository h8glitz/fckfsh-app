/**
 * Cache Validation Utility
 * 
 * Validates cache entries and metadata for integrity.
 * 
 * @see specs/008-app-state-caching/data-model.md - Validation Rules
 */

import type { CacheEntry, CacheMetadata } from '@/shared/lib/storage/IndexedDBSchema';
import { CACHE_SIZE_LIMITS } from '@/shared/config/cache-config';
import { validateCacheKey } from './cacheKey';

/**
 * Validate Cache Entry
 * 
 * Checks if a cache entry is valid and well-formed.
 * 
 * @param entry - Cache entry to validate
 * @returns True if valid
 * @throws Error if validation fails
 */
export function validateCacheEntry<T>(entry: CacheEntry<T>): boolean {
  // Key validation
  if (!entry.key || !validateCacheKey(entry.key)) {
    throw new Error(`Invalid cache key format: "${entry.key}"`);
  }

  // Data validation
  if (!entry.data || typeof entry.data !== 'object') {
    throw new Error('Invalid cache data: must be a non-null object');
  }

  // Metadata validation
  if (!validateCacheMetadata(entry.metadata)) {
    throw new Error('Invalid cache metadata');
  }

  // Size validation
  if (!entry.size || entry.size <= 0) {
    throw new Error('Invalid cache size: must be positive');
  }

  return true;
}

/**
 * Validate Cache Metadata
 * 
 * Checks if cache metadata is valid.
 * 
 * @param metadata - Cache metadata to validate
 * @returns True if valid
 * @throws Error if validation fails
 */
export function validateCacheMetadata(metadata: CacheMetadata): boolean {
  const now = Date.now();

  // Timestamps must be valid dates
  if (!(metadata.createdAt instanceof Date) || isNaN(metadata.createdAt.getTime())) {
    throw new Error('Invalid createdAt timestamp');
  }
  if (!(metadata.lastAccessedAt instanceof Date) || isNaN(metadata.lastAccessedAt.getTime())) {
    throw new Error('Invalid lastAccessedAt timestamp');
  }
  if (!(metadata.expiresAt instanceof Date) || isNaN(metadata.expiresAt.getTime())) {
    throw new Error('Invalid expiresAt timestamp');
  }

  // Timestamp ordering
  if (metadata.createdAt.getTime() > metadata.lastAccessedAt.getTime()) {
    throw new Error('createdAt must be ≤ lastAccessedAt');
  }
  if (metadata.lastAccessedAt.getTime() > now) {
    throw new Error('lastAccessedAt cannot be in the future');
  }
  if (metadata.expiresAt.getTime() <= metadata.createdAt.getTime()) {
    throw new Error('expiresAt must be > createdAt');
  }

  // Version format (semver)
  if (!metadata.version || !/^\d+\.\d+\.\d+$/.test(metadata.version)) {
    throw new Error('Invalid version format (must be semver)');
  }

  return true;
}

/**
 * Validate Global Cache Size
 * 
 * Checks if total cache size is within limits.
 * 
 * @param entries - Array of cache entries
 * @returns True if valid
 * @throws Error if validation fails
 */
export function validateGlobalCacheSize(entries: CacheEntry<unknown>[]): boolean {
  const totalSize = entries.reduce((sum, entry) => sum + entry.size, 0);

  if (totalSize > CACHE_SIZE_LIMITS.global) {
    throw new Error(
      `Cache size ${totalSize} bytes exceeds limit ${CACHE_SIZE_LIMITS.global} bytes`
    );
  }

  return true;
}


 * Cache Validation Utility
 * 
 * Validates cache entries and metadata for integrity.
 * 
 * @see specs/008-app-state-caching/data-model.md - Validation Rules
 */

import type { CacheEntry, CacheMetadata } from '@/shared/lib/storage/IndexedDBSchema';
import { CACHE_SIZE_LIMITS } from '@/shared/config/cache-config';
import { validateCacheKey } from './cacheKey';

/**
 * Validate Cache Entry
 * 
 * Checks if a cache entry is valid and well-formed.
 * 
 * @param entry - Cache entry to validate
 * @returns True if valid
 * @throws Error if validation fails
 */
export function validateCacheEntry<T>(entry: CacheEntry<T>): boolean {
  // Key validation
  if (!entry.key || !validateCacheKey(entry.key)) {
    throw new Error(`Invalid cache key format: "${entry.key}"`);
  }

  // Data validation
  if (!entry.data || typeof entry.data !== 'object') {
    throw new Error('Invalid cache data: must be a non-null object');
  }

  // Metadata validation
  if (!validateCacheMetadata(entry.metadata)) {
    throw new Error('Invalid cache metadata');
  }

  // Size validation
  if (!entry.size || entry.size <= 0) {
    throw new Error('Invalid cache size: must be positive');
  }

  return true;
}

/**
 * Validate Cache Metadata
 * 
 * Checks if cache metadata is valid.
 * 
 * @param metadata - Cache metadata to validate
 * @returns True if valid
 * @throws Error if validation fails
 */
export function validateCacheMetadata(metadata: CacheMetadata): boolean {
  const now = Date.now();

  // Timestamps must be valid dates
  if (!(metadata.createdAt instanceof Date) || isNaN(metadata.createdAt.getTime())) {
    throw new Error('Invalid createdAt timestamp');
  }
  if (!(metadata.lastAccessedAt instanceof Date) || isNaN(metadata.lastAccessedAt.getTime())) {
    throw new Error('Invalid lastAccessedAt timestamp');
  }
  if (!(metadata.expiresAt instanceof Date) || isNaN(metadata.expiresAt.getTime())) {
    throw new Error('Invalid expiresAt timestamp');
  }

  // Timestamp ordering
  if (metadata.createdAt.getTime() > metadata.lastAccessedAt.getTime()) {
    throw new Error('createdAt must be ≤ lastAccessedAt');
  }
  if (metadata.lastAccessedAt.getTime() > now) {
    throw new Error('lastAccessedAt cannot be in the future');
  }
  if (metadata.expiresAt.getTime() <= metadata.createdAt.getTime()) {
    throw new Error('expiresAt must be > createdAt');
  }

  // Version format (semver)
  if (!metadata.version || !/^\d+\.\d+\.\d+$/.test(metadata.version)) {
    throw new Error('Invalid version format (must be semver)');
  }

  return true;
}

/**
 * Validate Global Cache Size
 * 
 * Checks if total cache size is within limits.
 * 
 * @param entries - Array of cache entries
 * @returns True if valid
 * @throws Error if validation fails
 */
export function validateGlobalCacheSize(entries: CacheEntry<unknown>[]): boolean {
  const totalSize = entries.reduce((sum, entry) => sum + entry.size, 0);

  if (totalSize > CACHE_SIZE_LIMITS.global) {
    throw new Error(
      `Cache size ${totalSize} bytes exceeds limit ${CACHE_SIZE_LIMITS.global} bytes`
    );
  }

  return true;
}




























