/**
 * Contract Test: CacheManager.clear()
 * 
 * Tests cache clearing functionality.
 * 
 * **Expected**: ❌ All tests FAIL (CacheManager.clear not implemented yet)
 * 
 * @see specs/008-app-state-caching/contracts/cache-manager.yaml
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { CacheManager } from '@/shared/lib/cache/CacheManager';
import { openCacheDB, closeCacheDB, deleteCacheDB } from '@/shared/lib/storage/IndexedDBSchema';

describe('CacheManager.clear() Contract', () => {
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
   * Test: Clear All Cache
   * 
   * Should delete all cache entries and free all space.
   */
  it('should clear all cache entries', async () => {
    // Arrange: Add multiple entries
    await cacheManager.set('news:list:page1', { items: [1, 2, 3] }, 'news');
    await cacheManager.set('brands:list:page1', { brands: ['Nike'] }, 'brands');
    await cacheManager.set('user:profile:123', { name: 'John' }, 'user');

    // Verify entries exist
    const statusBefore = await cacheManager.getStatus();
    expect(statusBefore.entryCount).toBe(3);
    expect(statusBefore.totalSize).toBeGreaterThan(0);

    // Act: Clear all cache
    const result = await cacheManager.clear();

    // Assert: All entries deleted
    expect(result.success).toBe(true);
    expect(result.deletedCount).toBe(3);
    expect(result.freedSize).toBeGreaterThan(0);

    // Verify cache is empty
    const statusAfter = await cacheManager.getStatus();
    expect(statusAfter.entryCount).toBe(0);
    expect(statusAfter.totalSize).toBe(0);
  });

  /**
   * Test: Clear Cache by Type
   * 
   * Should delete only entries of specified type, preserve others.
   */
  it('should clear only specified type entries', async () => {
    // Arrange: Add entries of different types
    await cacheManager.set('news:list:page1', { items: [1] }, 'news');
    await cacheManager.set('news:list:page2', { items: [2] }, 'news');
    await cacheManager.set('brands:list:page1', { brands: ['Nike'] }, 'brands');
    await cacheManager.set('user:profile:123', { name: 'John' }, 'user');

    // Act: Clear only news entries
    const result = await cacheManager.clearByType('news');

    // Assert: Only news entries deleted
    expect(result.success).toBe(true);
    expect(result.deletedCount).toBe(2);

    // Verify news entries deleted
    const news1 = await cacheManager.get('news:list:page1');
    const news2 = await cacheManager.get('news:list:page2');
    expect(news1).toBeNull();
    expect(news2).toBeNull();

    // Verify other types preserved
    const brands = await cacheManager.get('brands:list:page1');
    const user = await cacheManager.get('user:profile:123');
    expect(brands).toBeDefined();
    expect(user).toBeDefined();
  });

  /**
   * Test: Cache Status After Clear
   * 
   * Should report size=0, entryCount=0 after clearing.
   */
  it('should report correct status after clearing', async () => {
    // Arrange: Add entries
    await cacheManager.set('news:list:page1', { items: [1, 2, 3] }, 'news');
    await cacheManager.set('brands:list:page1', { brands: ['Nike'] }, 'brands');

    // Act: Clear all
    await cacheManager.clear();

    // Assert: Status reflects empty cache
    const status = await cacheManager.getStatus();
    expect(status.totalSize).toBe(0);
    expect(status.entryCount).toBe(0);
    expect(status.hitRate).toBe(0);
    expect(status.byType.news.entryCount).toBe(0);
    expect(status.byType.brands.entryCount).toBe(0);
  });

  /**
   * Test: Clear Empty Cache
   * 
   * Should handle clearing already empty cache gracefully.
   */
  it('should handle clearing empty cache', async () => {
    // Act: Clear empty cache
    const result = await cacheManager.clear();

    // Assert: Success with 0 deleted
    expect(result.success).toBe(true);
    expect(result.deletedCount).toBe(0);
    expect(result.freedSize).toBe(0);
  });

  /**
   * Test: Clear Non-Existent Type
   * 
   * Should handle clearing non-existent type gracefully.
   */
  it('should handle clearing non-existent type', async () => {
    // Arrange: Add some entries
    await cacheManager.set('news:list:page1', { items: [1] }, 'news');

    // Act: Clear type that has no entries
    const result = await cacheManager.clearByType('friends');

    // Assert: Success with 0 deleted
    expect(result.success).toBe(true);
    expect(result.deletedCount).toBe(0);

    // Verify news still exists
    const news = await cacheManager.get('news:list:page1');
    expect(news).toBeDefined();
  });
});


 * Contract Test: CacheManager.clear()
 * 
 * Tests cache clearing functionality.
 * 
 * **Expected**: ❌ All tests FAIL (CacheManager.clear not implemented yet)
 * 
 * @see specs/008-app-state-caching/contracts/cache-manager.yaml
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { CacheManager } from '@/shared/lib/cache/CacheManager';
import { openCacheDB, closeCacheDB, deleteCacheDB } from '@/shared/lib/storage/IndexedDBSchema';

describe('CacheManager.clear() Contract', () => {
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
   * Test: Clear All Cache
   * 
   * Should delete all cache entries and free all space.
   */
  it('should clear all cache entries', async () => {
    // Arrange: Add multiple entries
    await cacheManager.set('news:list:page1', { items: [1, 2, 3] }, 'news');
    await cacheManager.set('brands:list:page1', { brands: ['Nike'] }, 'brands');
    await cacheManager.set('user:profile:123', { name: 'John' }, 'user');

    // Verify entries exist
    const statusBefore = await cacheManager.getStatus();
    expect(statusBefore.entryCount).toBe(3);
    expect(statusBefore.totalSize).toBeGreaterThan(0);

    // Act: Clear all cache
    const result = await cacheManager.clear();

    // Assert: All entries deleted
    expect(result.success).toBe(true);
    expect(result.deletedCount).toBe(3);
    expect(result.freedSize).toBeGreaterThan(0);

    // Verify cache is empty
    const statusAfter = await cacheManager.getStatus();
    expect(statusAfter.entryCount).toBe(0);
    expect(statusAfter.totalSize).toBe(0);
  });

  /**
   * Test: Clear Cache by Type
   * 
   * Should delete only entries of specified type, preserve others.
   */
  it('should clear only specified type entries', async () => {
    // Arrange: Add entries of different types
    await cacheManager.set('news:list:page1', { items: [1] }, 'news');
    await cacheManager.set('news:list:page2', { items: [2] }, 'news');
    await cacheManager.set('brands:list:page1', { brands: ['Nike'] }, 'brands');
    await cacheManager.set('user:profile:123', { name: 'John' }, 'user');

    // Act: Clear only news entries
    const result = await cacheManager.clearByType('news');

    // Assert: Only news entries deleted
    expect(result.success).toBe(true);
    expect(result.deletedCount).toBe(2);

    // Verify news entries deleted
    const news1 = await cacheManager.get('news:list:page1');
    const news2 = await cacheManager.get('news:list:page2');
    expect(news1).toBeNull();
    expect(news2).toBeNull();

    // Verify other types preserved
    const brands = await cacheManager.get('brands:list:page1');
    const user = await cacheManager.get('user:profile:123');
    expect(brands).toBeDefined();
    expect(user).toBeDefined();
  });

  /**
   * Test: Cache Status After Clear
   * 
   * Should report size=0, entryCount=0 after clearing.
   */
  it('should report correct status after clearing', async () => {
    // Arrange: Add entries
    await cacheManager.set('news:list:page1', { items: [1, 2, 3] }, 'news');
    await cacheManager.set('brands:list:page1', { brands: ['Nike'] }, 'brands');

    // Act: Clear all
    await cacheManager.clear();

    // Assert: Status reflects empty cache
    const status = await cacheManager.getStatus();
    expect(status.totalSize).toBe(0);
    expect(status.entryCount).toBe(0);
    expect(status.hitRate).toBe(0);
    expect(status.byType.news.entryCount).toBe(0);
    expect(status.byType.brands.entryCount).toBe(0);
  });

  /**
   * Test: Clear Empty Cache
   * 
   * Should handle clearing already empty cache gracefully.
   */
  it('should handle clearing empty cache', async () => {
    // Act: Clear empty cache
    const result = await cacheManager.clear();

    // Assert: Success with 0 deleted
    expect(result.success).toBe(true);
    expect(result.deletedCount).toBe(0);
    expect(result.freedSize).toBe(0);
  });

  /**
   * Test: Clear Non-Existent Type
   * 
   * Should handle clearing non-existent type gracefully.
   */
  it('should handle clearing non-existent type', async () => {
    // Arrange: Add some entries
    await cacheManager.set('news:list:page1', { items: [1] }, 'news');

    // Act: Clear type that has no entries
    const result = await cacheManager.clearByType('friends');

    // Assert: Success with 0 deleted
    expect(result.success).toBe(true);
    expect(result.deletedCount).toBe(0);

    // Verify news still exists
    const news = await cacheManager.get('news:list:page1');
    expect(news).toBeDefined();
  });
});




























