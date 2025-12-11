/**
 * Contract Test: CacheManager.set()
 * 
 * Tests the cache write functionality.
 * 
 * **Expected**: ❌ All tests FAIL (CacheManager.set not implemented yet)
 * 
 * @see specs/008-app-state-caching/contracts/cache-manager.yaml
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { CacheManager } from '@/shared/lib/cache/CacheManager';
import { openCacheDB, closeCacheDB, deleteCacheDB } from '@/shared/lib/storage/IndexedDBSchema';
import { CACHE_SIZE_LIMITS } from '@/shared/config/cache-config';

describe('CacheManager.set() Contract', () => {
  let cacheManager: CacheManager;

  beforeEach(async () => {
    await deleteCacheDB();
    await openCacheDB();
    cacheManager = CacheManager.getInstance();
  });

  afterEach(async () => {
    closeCacheDB();
    await deleteCacheDB();
  });

  /**
   * Test: Write New Entry
   * 
   * Should successfully write new cache entry and return size.
   */
  it('should write new entry and return size', async () => {
    // Arrange
    const testData = { items: [1, 2, 3], title: 'Test News' };
    const key = 'news:list:page1';

    // Act
    const result = await cacheManager.set(key, testData, 'news');

    // Assert
    expect(result).toBeDefined();
    expect(result.success).toBe(true);
    expect(result.size).toBeGreaterThan(0);
    expect(result.evicted).toEqual([]);

    // Verify data is actually stored
    const retrieved = await cacheManager.get(key);
    expect(retrieved?.data).toEqual(testData);
  });

  /**
   * Test: Overwrite Existing Entry
   * 
   * Should overwrite existing entry and update metadata.
   */
  it('should overwrite existing entry and update metadata', async () => {
    // Arrange: Write initial data
    const key = 'news:list:page1';
    const initialData = { items: [1, 2, 3] };
    await cacheManager.set(key, initialData, 'news');

    // Get original metadata
    const db = await openCacheDB();
    const entryBefore = await db.get('cache_entries', key);
    const createdAtBefore = entryBefore?.metadata.createdAt.getTime();

    // Wait to ensure time difference
    await new Promise(resolve => setTimeout(resolve, 10));

    // Act: Overwrite with new data
    const newData = { items: [4, 5, 6], title: 'Updated' };
    await cacheManager.set(key, newData, 'news');

    // Assert: Data updated
    const retrieved = await cacheManager.get(key);
    expect(retrieved?.data).toEqual(newData);

    // Metadata updated (createdAt stays same, lastAccessedAt updated)
    const entryAfter = await db.get('cache_entries', key);
    expect(entryAfter?.metadata.createdAt.getTime()).toBe(createdAtBefore);
    expect(entryAfter?.metadata.lastAccessedAt.getTime()).toBeGreaterThan(createdAtBefore!);
  });

  /**
   * Test: Invalid Key Format
   * 
   * Should throw error for invalid key format.
   */
  it('should throw error for invalid key format', async () => {
    // Act & Assert
    await expect(
      cacheManager.set('invalid_key', { data: 'test' }, 'news')
    ).rejects.toThrow(/invalid.*key/i);

    await expect(
      cacheManager.set('', { data: 'test' }, 'news')
    ).rejects.toThrow();
  });

  /**
   * Test: LRU Eviction Triggered
   * 
   * When cache size exceeds 200MB, should evict oldest entries.
   */
  it('should trigger LRU eviction when size exceeds 200MB', async () => {
    // Arrange: Fill cache to near limit
    const largeData = { data: 'x'.repeat(50 * 1024 * 1024) }; // ~50MB
    
    // Insert 4 entries (200MB total)
    await cacheManager.set('news:list:page1', largeData, 'news');
    await cacheManager.set('news:list:page2', largeData, 'news');
    await cacheManager.set('news:list:page3', largeData, 'news');
    await cacheManager.set('news:list:page4', largeData, 'news');

    // Act: Insert 5th entry (would exceed 200MB limit)
    const result = await cacheManager.set('news:list:page5', largeData, 'news');

    // Assert: Eviction occurred
    expect(result.evicted).toBeDefined();
    expect(result.evicted.length).toBeGreaterThan(0);

    // Verify total cache size <= 200MB
    const status = await cacheManager.getStatus();
    expect(status.totalSize).toBeLessThanOrEqual(CACHE_SIZE_LIMITS.global);
  });

  /**
   * Test: Different Data Types Cached Separately
   * 
   * Should cache different types (news, brands) independently.
   */
  it('should cache different data types separately', async () => {
    // Arrange & Act
    const newsData = { type: 'news', items: [1, 2, 3] };
    const brandsData = { type: 'brands', items: ['Nike', 'Adidas'] };

    await cacheManager.set('news:list:page1', newsData, 'news');
    await cacheManager.set('brands:list:page1', brandsData, 'brands');

    // Assert: Both types cached independently
    const news = await cacheManager.get('news:list:page1');
    const brands = await cacheManager.get('brands:list:page1');

    expect(news?.data).toEqual(newsData);
    expect(brands?.data).toEqual(brandsData);
  });

  /**
   * Test: TTL Set Correctly for Different Types
   * 
   * Should set correct TTL based on data type.
   */
  it('should set correct TTL based on data type', async () => {
    // Arrange
    const testData = { items: [1, 2, 3] };

    // Act: Set news (15 min TTL) and brands (30 min TTL)
    await cacheManager.set('news:list:page1', testData, 'news');
    await cacheManager.set('brands:list:page1', testData, 'brands');

    // Assert: TTL matches config
    const db = await openCacheDB();
    
    const newsEntry = await db.get('cache_entries', 'news:list:page1');
    const brandsEntry = await db.get('cache_entries', 'brands:list:page1');

    const newsTTL = newsEntry!.metadata.expiresAt.getTime() - newsEntry!.metadata.createdAt.getTime();
    const brandsTTL = brandsEntry!.metadata.expiresAt.getTime() - brandsEntry!.metadata.createdAt.getTime();

    expect(newsTTL).toBeCloseTo(15 * 60 * 1000, -3); // 15 minutes ±1 second
    expect(brandsTTL).toBeCloseTo(30 * 60 * 1000, -3); // 30 minutes ±1 second
  });
});


 * Contract Test: CacheManager.set()
 * 
 * Tests the cache write functionality.
 * 
 * **Expected**: ❌ All tests FAIL (CacheManager.set not implemented yet)
 * 
 * @see specs/008-app-state-caching/contracts/cache-manager.yaml
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { CacheManager } from '@/shared/lib/cache/CacheManager';
import { openCacheDB, closeCacheDB, deleteCacheDB } from '@/shared/lib/storage/IndexedDBSchema';
import { CACHE_SIZE_LIMITS } from '@/shared/config/cache-config';

describe('CacheManager.set() Contract', () => {
  let cacheManager: CacheManager;

  beforeEach(async () => {
    await deleteCacheDB();
    await openCacheDB();
    cacheManager = CacheManager.getInstance();
  });

  afterEach(async () => {
    closeCacheDB();
    await deleteCacheDB();
  });

  /**
   * Test: Write New Entry
   * 
   * Should successfully write new cache entry and return size.
   */
  it('should write new entry and return size', async () => {
    // Arrange
    const testData = { items: [1, 2, 3], title: 'Test News' };
    const key = 'news:list:page1';

    // Act
    const result = await cacheManager.set(key, testData, 'news');

    // Assert
    expect(result).toBeDefined();
    expect(result.success).toBe(true);
    expect(result.size).toBeGreaterThan(0);
    expect(result.evicted).toEqual([]);

    // Verify data is actually stored
    const retrieved = await cacheManager.get(key);
    expect(retrieved?.data).toEqual(testData);
  });

  /**
   * Test: Overwrite Existing Entry
   * 
   * Should overwrite existing entry and update metadata.
   */
  it('should overwrite existing entry and update metadata', async () => {
    // Arrange: Write initial data
    const key = 'news:list:page1';
    const initialData = { items: [1, 2, 3] };
    await cacheManager.set(key, initialData, 'news');

    // Get original metadata
    const db = await openCacheDB();
    const entryBefore = await db.get('cache_entries', key);
    const createdAtBefore = entryBefore?.metadata.createdAt.getTime();

    // Wait to ensure time difference
    await new Promise(resolve => setTimeout(resolve, 10));

    // Act: Overwrite with new data
    const newData = { items: [4, 5, 6], title: 'Updated' };
    await cacheManager.set(key, newData, 'news');

    // Assert: Data updated
    const retrieved = await cacheManager.get(key);
    expect(retrieved?.data).toEqual(newData);

    // Metadata updated (createdAt stays same, lastAccessedAt updated)
    const entryAfter = await db.get('cache_entries', key);
    expect(entryAfter?.metadata.createdAt.getTime()).toBe(createdAtBefore);
    expect(entryAfter?.metadata.lastAccessedAt.getTime()).toBeGreaterThan(createdAtBefore!);
  });

  /**
   * Test: Invalid Key Format
   * 
   * Should throw error for invalid key format.
   */
  it('should throw error for invalid key format', async () => {
    // Act & Assert
    await expect(
      cacheManager.set('invalid_key', { data: 'test' }, 'news')
    ).rejects.toThrow(/invalid.*key/i);

    await expect(
      cacheManager.set('', { data: 'test' }, 'news')
    ).rejects.toThrow();
  });

  /**
   * Test: LRU Eviction Triggered
   * 
   * When cache size exceeds 200MB, should evict oldest entries.
   */
  it('should trigger LRU eviction when size exceeds 200MB', async () => {
    // Arrange: Fill cache to near limit
    const largeData = { data: 'x'.repeat(50 * 1024 * 1024) }; // ~50MB
    
    // Insert 4 entries (200MB total)
    await cacheManager.set('news:list:page1', largeData, 'news');
    await cacheManager.set('news:list:page2', largeData, 'news');
    await cacheManager.set('news:list:page3', largeData, 'news');
    await cacheManager.set('news:list:page4', largeData, 'news');

    // Act: Insert 5th entry (would exceed 200MB limit)
    const result = await cacheManager.set('news:list:page5', largeData, 'news');

    // Assert: Eviction occurred
    expect(result.evicted).toBeDefined();
    expect(result.evicted.length).toBeGreaterThan(0);

    // Verify total cache size <= 200MB
    const status = await cacheManager.getStatus();
    expect(status.totalSize).toBeLessThanOrEqual(CACHE_SIZE_LIMITS.global);
  });

  /**
   * Test: Different Data Types Cached Separately
   * 
   * Should cache different types (news, brands) independently.
   */
  it('should cache different data types separately', async () => {
    // Arrange & Act
    const newsData = { type: 'news', items: [1, 2, 3] };
    const brandsData = { type: 'brands', items: ['Nike', 'Adidas'] };

    await cacheManager.set('news:list:page1', newsData, 'news');
    await cacheManager.set('brands:list:page1', brandsData, 'brands');

    // Assert: Both types cached independently
    const news = await cacheManager.get('news:list:page1');
    const brands = await cacheManager.get('brands:list:page1');

    expect(news?.data).toEqual(newsData);
    expect(brands?.data).toEqual(brandsData);
  });

  /**
   * Test: TTL Set Correctly for Different Types
   * 
   * Should set correct TTL based on data type.
   */
  it('should set correct TTL based on data type', async () => {
    // Arrange
    const testData = { items: [1, 2, 3] };

    // Act: Set news (15 min TTL) and brands (30 min TTL)
    await cacheManager.set('news:list:page1', testData, 'news');
    await cacheManager.set('brands:list:page1', testData, 'brands');

    // Assert: TTL matches config
    const db = await openCacheDB();
    
    const newsEntry = await db.get('cache_entries', 'news:list:page1');
    const brandsEntry = await db.get('cache_entries', 'brands:list:page1');

    const newsTTL = newsEntry!.metadata.expiresAt.getTime() - newsEntry!.metadata.createdAt.getTime();
    const brandsTTL = brandsEntry!.metadata.expiresAt.getTime() - brandsEntry!.metadata.createdAt.getTime();

    expect(newsTTL).toBeCloseTo(15 * 60 * 1000, -3); // 15 minutes ±1 second
    expect(brandsTTL).toBeCloseTo(30 * 60 * 1000, -3); // 30 minutes ±1 second
  });
});




























