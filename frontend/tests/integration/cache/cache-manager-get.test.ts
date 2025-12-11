/**
 * Contract Test: CacheManager.get()
 * 
 * Tests the cache retrieval functionality.
 * 
 * **Expected**: ❌ All tests FAIL (CacheManager not implemented yet)
 * 
 * @see specs/008-app-state-caching/contracts/cache-manager.yaml
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { CacheManager } from '@/shared/lib/cache/CacheManager';
import { openCacheDB, closeCacheDB, deleteCacheDB } from '@/shared/lib/storage/IndexedDBSchema';
import type { CacheEntry } from '@/shared/lib/storage/IndexedDBSchema';

describe('CacheManager.get() Contract', () => {
  let cacheManager: CacheManager;

  beforeEach(async () => {
    // Clean slate for each test
    await deleteCacheDB();
    await openCacheDB();
    
    // Create CacheManager instance
    cacheManager = CacheManager.getInstance();
  });

  afterEach(async () => {
    // Cleanup
    closeCacheDB();
    await deleteCacheDB();
  });

  /**
   * Test: Cache Hit
   * 
   * When entry exists in cache, should return data + metadata.
   */
  it('should return data and metadata on cache hit', async () => {
    // Arrange: Insert test data
    const testData = { items: [1, 2, 3], title: 'Test News' };
    await cacheManager.set('news:list:page1', testData, 'news');

    // Act: Retrieve data
    const result = await cacheManager.get<typeof testData>('news:list:page1');

    // Assert: Data returned with metadata
    expect(result).toBeDefined();
    expect(result?.data).toEqual(testData);
    expect(result?.metadata).toBeDefined();
    expect(result?.metadata.createdAt).toBeInstanceOf(Date);
    expect(result?.metadata.expiresAt).toBeInstanceOf(Date);
    expect(result?.metadata.version).toBe('1.0.0');
  });

  /**
   * Test: Cache Miss
   * 
   * When entry doesn't exist, should return null.
   */
  it('should return null on cache miss', async () => {
    // Act: Try to get non-existent entry
    const result = await cacheManager.get('news:list:nonexistent');

    // Assert: Returns null
    expect(result).toBeNull();
  });

  /**
   * Test: TTL Expired - Stale Data Returned
   * 
   * When TTL expired, should return stale data immediately
   * and trigger background refresh.
   */
  it('should return stale data when TTL expired', async () => {
    // Arrange: Insert data with expired TTL
    const testData = { items: [1, 2, 3] };
    const key = 'news:list:page1';
    
    // Insert data with manual expiration date (1 minute ago)
    await cacheManager.set(key, testData, 'news');
    
    // Manually expire the entry by modifying expiresAt
    const db = await openCacheDB();
    const entry = await db.get('cache_entries', key);
    if (entry) {
      entry.metadata.expiresAt = new Date(Date.now() - 60 * 1000); // 1 minute ago
      await db.put('cache_entries', entry);
    }

    // Act: Get expired entry
    const result = await cacheManager.get(key);

    // Assert: Returns stale data immediately
    expect(result).toBeDefined();
    expect(result?.data).toEqual(testData);
    
    // Note: Background refresh is tested separately (not in this unit test)
  });

  /**
   * Test: lastAccessedAt Updated on Read
   * 
   * When entry is accessed, lastAccessedAt should be updated (for LRU).
   */
  it('should update lastAccessedAt timestamp on read', async () => {
    // Arrange: Insert test data
    const testData = { items: [1, 2, 3] };
    const key = 'news:list:page1';
    await cacheManager.set(key, testData, 'news');

    // Get original lastAccessedAt
    const db = await openCacheDB();
    const entryBefore = await db.get('cache_entries', key);
    const lastAccessedBefore = entryBefore?.metadata.lastAccessedAt.getTime();

    // Wait 10ms to ensure time difference
    await new Promise(resolve => setTimeout(resolve, 10));

    // Act: Access the entry
    await cacheManager.get(key);

    // Assert: lastAccessedAt updated
    const entryAfter = await db.get('cache_entries', key);
    const lastAccessedAfter = entryAfter?.metadata.lastAccessedAt.getTime();

    expect(lastAccessedAfter).toBeGreaterThan(lastAccessedBefore!);
  });

  /**
   * Test: Invalid Key Format
   * 
   * When key format is invalid, should handle gracefully.
   */
  it('should handle invalid key format gracefully', async () => {
    // Act & Assert: Try invalid keys
    const result1 = await cacheManager.get('invalid_key');
    expect(result1).toBeNull();

    const result2 = await cacheManager.get('');
    expect(result2).toBeNull();
  });

  /**
   * Test: Database Connection Error
   * 
   * When database is not available, should handle error.
   */
  it('should handle database connection errors', async () => {
    // Arrange: Close database
    closeCacheDB();

    // Act & Assert: Should not throw, return null
    await expect(cacheManager.get('news:list:page1')).rejects.toThrow();
  });
});


 * Contract Test: CacheManager.get()
 * 
 * Tests the cache retrieval functionality.
 * 
 * **Expected**: ❌ All tests FAIL (CacheManager not implemented yet)
 * 
 * @see specs/008-app-state-caching/contracts/cache-manager.yaml
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { CacheManager } from '@/shared/lib/cache/CacheManager';
import { openCacheDB, closeCacheDB, deleteCacheDB } from '@/shared/lib/storage/IndexedDBSchema';
import type { CacheEntry } from '@/shared/lib/storage/IndexedDBSchema';

describe('CacheManager.get() Contract', () => {
  let cacheManager: CacheManager;

  beforeEach(async () => {
    // Clean slate for each test
    await deleteCacheDB();
    await openCacheDB();
    
    // Create CacheManager instance
    cacheManager = CacheManager.getInstance();
  });

  afterEach(async () => {
    // Cleanup
    closeCacheDB();
    await deleteCacheDB();
  });

  /**
   * Test: Cache Hit
   * 
   * When entry exists in cache, should return data + metadata.
   */
  it('should return data and metadata on cache hit', async () => {
    // Arrange: Insert test data
    const testData = { items: [1, 2, 3], title: 'Test News' };
    await cacheManager.set('news:list:page1', testData, 'news');

    // Act: Retrieve data
    const result = await cacheManager.get<typeof testData>('news:list:page1');

    // Assert: Data returned with metadata
    expect(result).toBeDefined();
    expect(result?.data).toEqual(testData);
    expect(result?.metadata).toBeDefined();
    expect(result?.metadata.createdAt).toBeInstanceOf(Date);
    expect(result?.metadata.expiresAt).toBeInstanceOf(Date);
    expect(result?.metadata.version).toBe('1.0.0');
  });

  /**
   * Test: Cache Miss
   * 
   * When entry doesn't exist, should return null.
   */
  it('should return null on cache miss', async () => {
    // Act: Try to get non-existent entry
    const result = await cacheManager.get('news:list:nonexistent');

    // Assert: Returns null
    expect(result).toBeNull();
  });

  /**
   * Test: TTL Expired - Stale Data Returned
   * 
   * When TTL expired, should return stale data immediately
   * and trigger background refresh.
   */
  it('should return stale data when TTL expired', async () => {
    // Arrange: Insert data with expired TTL
    const testData = { items: [1, 2, 3] };
    const key = 'news:list:page1';
    
    // Insert data with manual expiration date (1 minute ago)
    await cacheManager.set(key, testData, 'news');
    
    // Manually expire the entry by modifying expiresAt
    const db = await openCacheDB();
    const entry = await db.get('cache_entries', key);
    if (entry) {
      entry.metadata.expiresAt = new Date(Date.now() - 60 * 1000); // 1 minute ago
      await db.put('cache_entries', entry);
    }

    // Act: Get expired entry
    const result = await cacheManager.get(key);

    // Assert: Returns stale data immediately
    expect(result).toBeDefined();
    expect(result?.data).toEqual(testData);
    
    // Note: Background refresh is tested separately (not in this unit test)
  });

  /**
   * Test: lastAccessedAt Updated on Read
   * 
   * When entry is accessed, lastAccessedAt should be updated (for LRU).
   */
  it('should update lastAccessedAt timestamp on read', async () => {
    // Arrange: Insert test data
    const testData = { items: [1, 2, 3] };
    const key = 'news:list:page1';
    await cacheManager.set(key, testData, 'news');

    // Get original lastAccessedAt
    const db = await openCacheDB();
    const entryBefore = await db.get('cache_entries', key);
    const lastAccessedBefore = entryBefore?.metadata.lastAccessedAt.getTime();

    // Wait 10ms to ensure time difference
    await new Promise(resolve => setTimeout(resolve, 10));

    // Act: Access the entry
    await cacheManager.get(key);

    // Assert: lastAccessedAt updated
    const entryAfter = await db.get('cache_entries', key);
    const lastAccessedAfter = entryAfter?.metadata.lastAccessedAt.getTime();

    expect(lastAccessedAfter).toBeGreaterThan(lastAccessedBefore!);
  });

  /**
   * Test: Invalid Key Format
   * 
   * When key format is invalid, should handle gracefully.
   */
  it('should handle invalid key format gracefully', async () => {
    // Act & Assert: Try invalid keys
    const result1 = await cacheManager.get('invalid_key');
    expect(result1).toBeNull();

    const result2 = await cacheManager.get('');
    expect(result2).toBeNull();
  });

  /**
   * Test: Database Connection Error
   * 
   * When database is not available, should handle error.
   */
  it('should handle database connection errors', async () => {
    // Arrange: Close database
    closeCacheDB();

    // Act & Assert: Should not throw, return null
    await expect(cacheManager.get('news:list:page1')).rejects.toThrow();
  });
});




























