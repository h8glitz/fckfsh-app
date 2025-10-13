/**
 * Request Deduplication Utility
 * Prevents duplicate requests in development mode
 */

interface PendingRequest {
  promise: Promise<any>;
  timestamp: number;
}

class RequestDeduplicator {
  private pendingRequests: Map<string, PendingRequest> = new Map();
  private readonly CACHE_DURATION = 100; // ms

  /**
   * Execute a request with deduplication
   * If the same request is already pending, return the existing promise
   */
  async deduplicate<T>(
    key: string,
    requestFn: () => Promise<T>,
    options: { ttl?: number } = {}
  ): Promise<T> {
    const now = Date.now();
    const ttl = options.ttl || this.CACHE_DURATION;

    // Check if there's a pending request
    const pending = this.pendingRequests.get(key);
    if (pending && now - pending.timestamp < ttl) {
      console.log(`🔄 [Dedup] Reusing pending request for: ${key}`);
      return pending.promise;
    }

    // Create new request
    console.log(`✨ [Dedup] Creating new request for: ${key}`);
    const promise = requestFn()
      .finally(() => {
        // Clean up after request completes
        setTimeout(() => {
          this.pendingRequests.delete(key);
        }, ttl);
      });

    this.pendingRequests.set(key, {
      promise,
      timestamp: now
    });

    return promise;
  }

  /**
   * Clear all pending requests
   */
  clear() {
    this.pendingRequests.clear();
  }

  /**
   * Clear specific request
   */
  clearRequest(key: string) {
    this.pendingRequests.delete(key);
  }
}

export const requestDeduplicator = new RequestDeduplicator();
