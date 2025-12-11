/**
 * Cache Key Utility
 * 
 * Provides functions to generate and validate cache keys
 * for consistent cache entry identification.
 * 
 * Cache Key Format: `{type}:{subtype}:{id}`
 * Examples:
 * - `news:list:page1`
 * - `brands:detail:123`
 * - `user:profile:user456`
 */

/**
 * Cache Key Validation Regex
 * 
 * Pattern: `{type}:{subtype}:{id}`
 * - type: lowercase letters only
 * - subtype: lowercase letters only
 * - id: lowercase letters and numbers
 */
const CACHE_KEY_REGEX = /^[a-z]+:[a-z]+:[a-z0-9]+$/;

/**
 * Generate Cache Key
 * 
 * Creates a cache key in the standard format: `{type}:{subtype}:{id}`.
 * All inputs are converted to lowercase and validated.
 * 
 * @param type - Data type (e.g., 'news', 'brands', 'user')
 * @param subtype - Data subtype (e.g., 'list', 'detail', 'profile')
 * @param id - Unique identifier (e.g., 'page1', '123', 'user456')
 * @returns Cache key string
 * @throws Error if any parameter is invalid
 * 
 * @example
 * ```ts
 * generateCacheKey('news', 'list', 'page1');   // "news:list:page1"
 * generateCacheKey('user', 'profile', '123');  // "user:profile:123"
 * ```
 */
export function generateCacheKey(type: string, subtype: string, id: string): string {
  // Validate inputs
  if (!type || typeof type !== 'string') {
    throw new Error('Cache key type must be a non-empty string');
  }
  if (!subtype || typeof subtype !== 'string') {
    throw new Error('Cache key subtype must be a non-empty string');
  }
  if (!id || typeof id !== 'string') {
    throw new Error('Cache key id must be a non-empty string');
  }
  
  // Convert to lowercase and sanitize
  const sanitizedType = type.toLowerCase().trim();
  const sanitizedSubtype = subtype.toLowerCase().trim();
  const sanitizedId = id.toLowerCase().trim();
  
  // Generate key
  const key = `${sanitizedType}:${sanitizedSubtype}:${sanitizedId}`;
  
  // Validate generated key
  if (!validateCacheKey(key)) {
    throw new Error(
      `Invalid cache key format: "${key}". ` +
      `Expected format: {type}:{subtype}:{id} with lowercase letters and numbers only.`
    );
  }
  
  return key;
}

/**
 * Validate Cache Key
 * 
 * Checks if a cache key matches the expected format.
 * 
 * @param key - Cache key to validate
 * @returns True if key is valid, false otherwise
 * 
 * @example
 * ```ts
 * validateCacheKey('news:list:page1');   // true
 * validateCacheKey('invalid_key');       // false
 * validateCacheKey('news:list:Page1');   // false (uppercase not allowed)
 * ```
 */
export function validateCacheKey(key: string): boolean {
  if (!key || typeof key !== 'string') {
    return false;
  }
  
  return CACHE_KEY_REGEX.test(key);
}

/**
 * Parse Cache Key
 * 
 * Extracts type, subtype, and id from a cache key.
 * 
 * @param key - Cache key to parse
 * @returns Parsed cache key components
 * @throws Error if key format is invalid
 * 
 * @example
 * ```ts
 * parseCacheKey('news:list:page1');
 * // { type: 'news', subtype: 'list', id: 'page1' }
 * ```
 */
export function parseCacheKey(key: string): {
  type: string;
  subtype: string;
  id: string;
} {
  if (!validateCacheKey(key)) {
    throw new Error(`Invalid cache key format: "${key}"`);
  }
  
  const [type, subtype, id] = key.split(':');
  
  return { type, subtype, id };
}

/**
 * Get Cache Key Type
 * 
 * Extracts the type prefix from a cache key.
 * Useful for filtering cache entries by type.
 * 
 * @param key - Cache key
 * @returns Cache key type
 * @throws Error if key format is invalid
 * 
 * @example
 * ```ts
 * getCacheKeyType('news:list:page1');  // "news"
 * getCacheKeyType('user:profile:123'); // "user"
 * ```
 */
export function getCacheKeyType(key: string): string {
  const { type } = parseCacheKey(key);
  return type;
}

/**
 * Match Cache Keys by Type
 * 
 * Filters an array of cache keys by type prefix.
 * 
 * @param keys - Array of cache keys
 * @param type - Type to filter by
 * @returns Filtered array of cache keys
 * 
 * @example
 * ```ts
 * const keys = ['news:list:page1', 'user:profile:123', 'news:detail:456'];
 * matchCacheKeysByType(keys, 'news');
 * // ['news:list:page1', 'news:detail:456']
 * ```
 */
export function matchCacheKeysByType(keys: string[], type: string): string[] {
  const prefix = `${type.toLowerCase()}:`;
  return keys.filter(key => key.startsWith(prefix));
}

/**
 * Generate List Cache Key
 * 
 * Convenience function for generating paginated list cache keys.
 * 
 * @param type - Data type (e.g., 'news', 'brands')
 * @param page - Page number (1-indexed)
 * @param filters - Optional filters object (serialized to key)
 * @returns Cache key string
 * 
 * @example
 * ```ts
 * generateListCacheKey('news', 1);                    // "news:list:page1"
 * generateListCacheKey('news', 2, { category: 'fashion' });
 * // "news:list:page2_category-fashion"
 * ```
 */
export function generateListCacheKey(
  type: string,
  page: number,
  filters?: Record<string, unknown>
): string {
  // Base id with page number
  let id = `page${page}`;
  
  // Append filters to id if provided
  if (filters && Object.keys(filters).length > 0) {
    const filterStr = Object.entries(filters)
      .sort(([a], [b]) => a.localeCompare(b)) // Sort for consistency
      .map(([key, value]) => `${key}-${value}`)
      .join('_');
    
    id = `${id}_${filterStr}`.toLowerCase().replace(/[^a-z0-9_-]/g, '');
  }
  
  return generateCacheKey(type, 'list', id);
}

/**
 * Generate Detail Cache Key
 * 
 * Convenience function for generating detail page cache keys.
 * 
 * @param type - Data type (e.g., 'news', 'brands')
 * @param id - Entity ID
 * @returns Cache key string
 * 
 * @example
 * ```ts
 * generateDetailCacheKey('news', '123');   // "news:detail:123"
 * generateDetailCacheKey('brand', 'nike'); // "brand:detail:nike"
 * ```
 */
export function generateDetailCacheKey(type: string, id: string | number): string {
  return generateCacheKey(type, 'detail', String(id));
}

/**
 * Generate Profile Cache Key
 * 
 * Convenience function for generating user profile cache keys.
 * 
 * @param userId - User ID
 * @returns Cache key string
 * 
 * @example
 * ```ts
 * generateProfileCacheKey('user123'); // "user:profile:user123"
 * generateProfileCacheKey('456');     // "user:profile:456"
 * ```
 */
export function generateProfileCacheKey(userId: string | number): string {
  return generateCacheKey('user', 'profile', String(userId));
}


























