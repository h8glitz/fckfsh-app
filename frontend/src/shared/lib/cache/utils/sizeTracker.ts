/**
 * Cache Size Tracker
 * 
 * Real-time monitoring of cache size with warning thresholds.
 * 
 * @see specs/008-app-state-caching/data-model.md - Size Limits
 */

import { CACHE_SIZE_LIMITS } from '@/shared/config/cache-config';

/**
 * Size Tracker Class
 * 
 * Tracks cache size and emits warnings when approaching limits.
 */
export class SizeTracker {
  private totalSize: number = 0;
  private maxSize: number = CACHE_SIZE_LIMITS.global;
  private warningThreshold: number = CACHE_SIZE_LIMITS.warningThreshold;
  private listeners: Array<(size: number, percent: number) => void> = [];

  /**
   * Add Entry
   * 
   * Records a new cache entry size.
   * 
   * @param size - Entry size in bytes
   */
  addEntry(size: number): void {
    this.totalSize += size;
    this.checkThreshold();
  }

  /**
   * Remove Entry
   * 
   * Records cache entry removal.
   * 
   * @param size - Entry size in bytes
   */
  removeEntry(size: number): void {
    this.totalSize -= size;
    this.totalSize = Math.max(0, this.totalSize); // Prevent negative
  }

  /**
   * Get Total Size
   * 
   * Returns current total cache size.
   * 
   * @returns Total size in bytes
   */
  getTotalSize(): number {
    return this.totalSize;
  }

  /**
   * Get Remaining Size
   * 
   * Returns available space before hitting limit.
   * 
   * @returns Remaining size in bytes
   */
  getRemainingSize(): number {
    return Math.max(0, this.maxSize - this.totalSize);
  }

  /**
   * Get Usage Percent
   * 
   * Returns cache usage as percentage (0-100).
   * 
   * @returns Usage percentage
   */
  getUsagePercent(): number {
    return (this.totalSize / this.maxSize) * 100;
  }

  /**
   * Is Near Limit
   * 
   * Checks if cache size is near the warning threshold.
   * 
   * @returns True if near limit
   */
  isNearLimit(): boolean {
    return this.totalSize >= this.warningThreshold;
  }

  /**
   * Is Over Limit
   * 
   * Checks if cache size exceeds max limit.
   * 
   * @returns True if over limit
   */
  isOverLimit(): boolean {
    return this.totalSize > this.maxSize;
  }

  /**
   * Reset
   * 
   * Resets size tracker to zero.
   */
  reset(): void {
    this.totalSize = 0;
  }

  /**
   * On Size Change
   * 
   * Registers a callback for size changes.
   * 
   * @param callback - Callback function (size, percent)
   */
  onSizeChange(callback: (size: number, percent: number) => void): void {
    this.listeners.push(callback);
  }

  /**
   * Check Threshold
   * 
   * Checks if threshold exceeded and emits warning.
   */
  private checkThreshold(): void {
    const percent = this.getUsagePercent();

    if (this.isNearLimit()) {
      console.warn(
        `[SizeTracker] Cache size approaching limit: ${percent.toFixed(2)}% ` +
        `(${this.totalSize} / ${this.maxSize} bytes)`
      );
    }

    if (this.isOverLimit()) {
      console.error(
        `[SizeTracker] Cache size exceeded limit: ${percent.toFixed(2)}% ` +
        `(${this.totalSize} / ${this.maxSize} bytes)`
      );
    }

    // Notify listeners
    this.listeners.forEach(callback => callback(this.totalSize, percent));
  }

  /**
   * Get Stats
   * 
   * Returns size tracker statistics.
   * 
   * @returns Stats object
   */
  getStats(): {
    totalSize: number;
    maxSize: number;
    remainingSize: number;
    usagePercent: number;
    isNearLimit: boolean;
    isOverLimit: boolean;
  } {
    return {
      totalSize: this.totalSize,
      maxSize: this.maxSize,
      remainingSize: this.getRemainingSize(),
      usagePercent: this.getUsagePercent(),
      isNearLimit: this.isNearLimit(),
      isOverLimit: this.isOverLimit(),
    };
  }
}


 * Cache Size Tracker
 * 
 * Real-time monitoring of cache size with warning thresholds.
 * 
 * @see specs/008-app-state-caching/data-model.md - Size Limits
 */

import { CACHE_SIZE_LIMITS } from '@/shared/config/cache-config';

/**
 * Size Tracker Class
 * 
 * Tracks cache size and emits warnings when approaching limits.
 */
export class SizeTracker {
  private totalSize: number = 0;
  private maxSize: number = CACHE_SIZE_LIMITS.global;
  private warningThreshold: number = CACHE_SIZE_LIMITS.warningThreshold;
  private listeners: Array<(size: number, percent: number) => void> = [];

  /**
   * Add Entry
   * 
   * Records a new cache entry size.
   * 
   * @param size - Entry size in bytes
   */
  addEntry(size: number): void {
    this.totalSize += size;
    this.checkThreshold();
  }

  /**
   * Remove Entry
   * 
   * Records cache entry removal.
   * 
   * @param size - Entry size in bytes
   */
  removeEntry(size: number): void {
    this.totalSize -= size;
    this.totalSize = Math.max(0, this.totalSize); // Prevent negative
  }

  /**
   * Get Total Size
   * 
   * Returns current total cache size.
   * 
   * @returns Total size in bytes
   */
  getTotalSize(): number {
    return this.totalSize;
  }

  /**
   * Get Remaining Size
   * 
   * Returns available space before hitting limit.
   * 
   * @returns Remaining size in bytes
   */
  getRemainingSize(): number {
    return Math.max(0, this.maxSize - this.totalSize);
  }

  /**
   * Get Usage Percent
   * 
   * Returns cache usage as percentage (0-100).
   * 
   * @returns Usage percentage
   */
  getUsagePercent(): number {
    return (this.totalSize / this.maxSize) * 100;
  }

  /**
   * Is Near Limit
   * 
   * Checks if cache size is near the warning threshold.
   * 
   * @returns True if near limit
   */
  isNearLimit(): boolean {
    return this.totalSize >= this.warningThreshold;
  }

  /**
   * Is Over Limit
   * 
   * Checks if cache size exceeds max limit.
   * 
   * @returns True if over limit
   */
  isOverLimit(): boolean {
    return this.totalSize > this.maxSize;
  }

  /**
   * Reset
   * 
   * Resets size tracker to zero.
   */
  reset(): void {
    this.totalSize = 0;
  }

  /**
   * On Size Change
   * 
   * Registers a callback for size changes.
   * 
   * @param callback - Callback function (size, percent)
   */
  onSizeChange(callback: (size: number, percent: number) => void): void {
    this.listeners.push(callback);
  }

  /**
   * Check Threshold
   * 
   * Checks if threshold exceeded and emits warning.
   */
  private checkThreshold(): void {
    const percent = this.getUsagePercent();

    if (this.isNearLimit()) {
      console.warn(
        `[SizeTracker] Cache size approaching limit: ${percent.toFixed(2)}% ` +
        `(${this.totalSize} / ${this.maxSize} bytes)`
      );
    }

    if (this.isOverLimit()) {
      console.error(
        `[SizeTracker] Cache size exceeded limit: ${percent.toFixed(2)}% ` +
        `(${this.totalSize} / ${this.maxSize} bytes)`
      );
    }

    // Notify listeners
    this.listeners.forEach(callback => callback(this.totalSize, percent));
  }

  /**
   * Get Stats
   * 
   * Returns size tracker statistics.
   * 
   * @returns Stats object
   */
  getStats(): {
    totalSize: number;
    maxSize: number;
    remainingSize: number;
    usagePercent: number;
    isNearLimit: boolean;
    isOverLimit: boolean;
  } {
    return {
      totalSize: this.totalSize,
      maxSize: this.maxSize,
      remainingSize: this.getRemainingSize(),
      usagePercent: this.getUsagePercent(),
      isNearLimit: this.isNearLimit(),
      isOverLimit: this.isOverLimit(),
    };
  }
}




























