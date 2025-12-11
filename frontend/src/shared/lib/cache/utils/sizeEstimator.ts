/**
 * Cache Size Estimator Utility
 * 
 * Provides functions to estimate the size of cached data in bytes
 * and format sizes for human-readable display.
 */

/**
 * Calculate Size
 * 
 * Estimates the size of data in bytes when serialized to JSON.
 * Uses UTF-16 encoding approximation (2 bytes per character).
 * 
 * @param data - Data to estimate size for (any JSON-serializable value)
 * @returns Size in bytes (approximate)
 * 
 * @example
 * ```ts
 * const data = { items: [1, 2, 3], name: 'test' };
 * const size = calculateSize(data); // ~40 bytes
 * ```
 */
export function calculateSize(data: unknown): number {
  try {
    // Handle undefined/null data
    if (data === undefined || data === null) {
      return 0;
    }
    
    // Serialize data to JSON
    const jsonString = JSON.stringify(data);
    
    // Handle case when stringify returns undefined (circular refs, etc.)
    if (!jsonString) {
      return 0;
    }
    
    // Calculate size in bytes (UTF-16 encoding = 2 bytes per character)
    // This is an approximation - actual size may vary based on encoding
    const sizeInBytes = jsonString.length * 2;
    
    return sizeInBytes;
  } catch (error) {
    // Silently return 0 for non-serializable data
    return 0;
  }
}

/**
 * Format Size
 * 
 * Converts bytes to human-readable format (KB, MB, GB).
 * 
 * @param bytes - Size in bytes
 * @param decimals - Number of decimal places (default: 2)
 * @returns Formatted size string
 * 
 * @example
 * ```ts
 * formatSize(1024);          // "1.00 KB"
 * formatSize(1536000);       // "1.46 MB"
 * formatSize(1536000, 0);    // "1 MB"
 * formatSize(1073741824);    // "1.00 GB"
 * ```
 */
export function formatSize(bytes: number, decimals: number = 2): string {
  // Handle zero and negative values
  if (bytes === 0) return '0 Bytes';
  if (bytes < 0) return 'Invalid size';
  
  // Define size units
  const units = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const k = 1024;
  
  // Clamp decimals to valid range
  const dm = decimals < 0 ? 0 : decimals;
  
  // Calculate unit index
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  // Prevent array out of bounds
  const unitIndex = Math.min(i, units.length - 1);
  
  // Calculate value in the target unit
  const value = bytes / Math.pow(k, unitIndex);
  
  // Format with specified decimals
  return `${value.toFixed(dm)} ${units[unitIndex]}`;
}

/**
 * Calculate Percentage
 * 
 * Calculates the percentage of used space relative to a limit.
 * 
 * @param used - Used space in bytes
 * @param limit - Maximum limit in bytes
 * @returns Percentage (0-100)
 * 
 * @example
 * ```ts
 * calculatePercentage(50 * 1024 * 1024, 200 * 1024 * 1024); // 25
 * ```
 */
export function calculatePercentage(used: number, limit: number): number {
  if (limit === 0) return 0;
  if (used < 0 || limit < 0) return 0;
  
  const percentage = (used / limit) * 100;
  
  // Clamp to 0-100 range
  return Math.min(100, Math.max(0, percentage));
}

/**
 * Estimate Array Size
 * 
 * Estimates the total size of an array of objects.
 * 
 * @param array - Array of items to estimate
 * @returns Total size in bytes
 * 
 * @example
 * ```ts
 * const items = [
 *   { id: 1, name: 'Item 1' },
 *   { id: 2, name: 'Item 2' },
 * ];
 * const size = estimateArraySize(items); // ~80 bytes
 * ```
 */
export function estimateArraySize(array: unknown[]): number {
  if (!Array.isArray(array)) {
    console.warn('[SizeEstimator] Expected array, got:', typeof array);
    return 0;
  }
  
  // Calculate size of entire array (more accurate than sum of individual items)
  return calculateSize(array);
}

/**
 * Get Remaining Space
 * 
 * Calculates remaining space before hitting the limit.
 * 
 * @param used - Used space in bytes
 * @param limit - Maximum limit in bytes
 * @returns Remaining space in bytes (0 if over limit)
 * 
 * @example
 * ```ts
 * const remaining = getRemainingSpace(50 * 1024 * 1024, 200 * 1024 * 1024);
 * console.log(formatSize(remaining)); // "150.00 MB"
 * ```
 */
export function getRemainingSpace(used: number, limit: number): number {
  const remaining = limit - used;
  return Math.max(0, remaining);
}

/**
 * Is Near Limit
 * 
 * Checks if used space is near the limit (>= 90% by default).
 * 
 * @param used - Used space in bytes
 * @param limit - Maximum limit in bytes
 * @param threshold - Warning threshold percentage (default: 0.9 = 90%)
 * @returns True if near limit
 * 
 * @example
 * ```ts
 * isNearLimit(180 * 1024 * 1024, 200 * 1024 * 1024); // true (90%)
 * isNearLimit(100 * 1024 * 1024, 200 * 1024 * 1024); // false (50%)
 * ```
 */
export function isNearLimit(used: number, limit: number, threshold: number = 0.9): boolean {
  if (limit === 0) return false;
  
  const percentage = used / limit;
  return percentage >= threshold;
}


























