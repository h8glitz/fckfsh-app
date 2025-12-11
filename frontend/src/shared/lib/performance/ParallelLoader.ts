/**
 * Parallel Loader
 * 
 * Loads multiple resources in parallel with max 6 concurrent requests.
 * 
 * @see specs/008-app-state-caching/research.md - Parallel Loading Strategy
 */

import { PARALLEL_LOADING_CONFIG } from '@/shared/config/cache-config';

/**
 * Parallel Loader Class
 * 
 * Manages parallel data loading with concurrency limits.
 */
export class ParallelLoader {
  private maxConcurrent: number = PARALLEL_LOADING_CONFIG.maxConcurrentRequests;

  /**
   * Load All
   * 
   * Loads all URLs in parallel with concurrency limit.
   * 
   * @param urls - Array of URLs to load
   * @param options - Fetch options
   * @returns Array of responses
   */
  async loadAll(urls: string[], options?: RequestInit): Promise<Response[]> {
    const results: Response[] = [];
    const queue = [...urls];
    const inProgress = new Set<Promise<Response>>();

    while (queue.length > 0 || inProgress.size > 0) {
      // Fill up to maxConcurrent
      while (queue.length > 0 && inProgress.size < this.maxConcurrent) {
        const url = queue.shift()!;
        const promise = fetch(url, options)
          .catch(error => {
            console.error(`[ParallelLoader] Failed to load: ${url}`, error);
            return new Response(null, { status: 500, statusText: 'Load failed' });
          });
        
        inProgress.add(promise);

        promise.then(response => {
          results.push(response);
          inProgress.delete(promise);
        });
      }

      // Wait for any request to complete
      if (inProgress.size > 0) {
        await Promise.race(inProgress);
      }
    }

    return results;
  }

  /**
   * Load with Progress
   * 
   * Loads URLs with progress callback.
   * 
   * @param urls - Array of URLs to load
   * @param onProgress - Progress callback (0-100 percent)
   * @returns Array of responses
   */
  async loadWithProgress(
    urls: string[],
    onProgress: (percent: number) => void
  ): Promise<Response[]> {
    const results: Response[] = [];
    const total = urls.length;
    let completed = 0;

    const updateProgress = () => {
      const percent = (completed / total) * 100;
      onProgress(percent);
    };

    // Initial progress
    updateProgress();

    const queue = [...urls];
    const inProgress = new Set<Promise<Response>>();

    while (queue.length > 0 || inProgress.size > 0) {
      while (queue.length > 0 && inProgress.size < this.maxConcurrent) {
        const url = queue.shift()!;
        const promise = fetch(url)
          .catch(error => {
            console.error(`[ParallelLoader] Failed to load: ${url}`, error);
            return new Response(null, { status: 500, statusText: 'Load failed' });
          });
        
        inProgress.add(promise);

        promise.then(response => {
          results.push(response);
          inProgress.delete(promise);
          completed++;
          updateProgress();
        });
      }

      if (inProgress.size > 0) {
        await Promise.race(inProgress);
      }
    }

    // Final progress (100%)
    updateProgress();

    return results;
  }

  /**
   * Load Critical First
   * 
   * Loads critical resources first, then non-critical in parallel.
   * 
   * @param criticalUrls - Critical URLs (loaded first)
   * @param nonCriticalUrls - Non-critical URLs (loaded after)
   * @returns Object with critical and non-critical responses
   */
  async loadCriticalFirst(
    criticalUrls: string[],
    nonCriticalUrls: string[]
  ): Promise<{
    critical: Response[];
    nonCritical: Response[];
  }> {
    // Load critical first (sequential to prioritize)
    const critical: Response[] = [];
    for (const url of criticalUrls) {
      try {
        const response = await fetch(url);
        critical.push(response);
      } catch (error) {
        console.error(`[ParallelLoader] Critical load failed: ${url}`, error);
        critical.push(new Response(null, { status: 500 }));
      }
    }

    // Load non-critical in parallel
    const nonCritical = await this.loadAll(nonCriticalUrls);

    return { critical, nonCritical };
  }

  /**
   * Set Max Concurrent
   * 
   * Updates max concurrent requests limit.
   * 
   * @param max - New max concurrent limit
   */
  setMaxConcurrent(max: number): void {
    if (max < 1) {
      throw new Error('Max concurrent must be at least 1');
    }
    this.maxConcurrent = max;
  }

  /**
   * Get Max Concurrent
   * 
   * Returns current max concurrent limit.
   * 
   * @returns Max concurrent requests
   */
  getMaxConcurrent(): number {
    return this.maxConcurrent;
  }
}


 * Parallel Loader
 * 
 * Loads multiple resources in parallel with max 6 concurrent requests.
 * 
 * @see specs/008-app-state-caching/research.md - Parallel Loading Strategy
 */

import { PARALLEL_LOADING_CONFIG } from '@/shared/config/cache-config';

/**
 * Parallel Loader Class
 * 
 * Manages parallel data loading with concurrency limits.
 */
export class ParallelLoader {
  private maxConcurrent: number = PARALLEL_LOADING_CONFIG.maxConcurrentRequests;

  /**
   * Load All
   * 
   * Loads all URLs in parallel with concurrency limit.
   * 
   * @param urls - Array of URLs to load
   * @param options - Fetch options
   * @returns Array of responses
   */
  async loadAll(urls: string[], options?: RequestInit): Promise<Response[]> {
    const results: Response[] = [];
    const queue = [...urls];
    const inProgress = new Set<Promise<Response>>();

    while (queue.length > 0 || inProgress.size > 0) {
      // Fill up to maxConcurrent
      while (queue.length > 0 && inProgress.size < this.maxConcurrent) {
        const url = queue.shift()!;
        const promise = fetch(url, options)
          .catch(error => {
            console.error(`[ParallelLoader] Failed to load: ${url}`, error);
            return new Response(null, { status: 500, statusText: 'Load failed' });
          });
        
        inProgress.add(promise);

        promise.then(response => {
          results.push(response);
          inProgress.delete(promise);
        });
      }

      // Wait for any request to complete
      if (inProgress.size > 0) {
        await Promise.race(inProgress);
      }
    }

    return results;
  }

  /**
   * Load with Progress
   * 
   * Loads URLs with progress callback.
   * 
   * @param urls - Array of URLs to load
   * @param onProgress - Progress callback (0-100 percent)
   * @returns Array of responses
   */
  async loadWithProgress(
    urls: string[],
    onProgress: (percent: number) => void
  ): Promise<Response[]> {
    const results: Response[] = [];
    const total = urls.length;
    let completed = 0;

    const updateProgress = () => {
      const percent = (completed / total) * 100;
      onProgress(percent);
    };

    // Initial progress
    updateProgress();

    const queue = [...urls];
    const inProgress = new Set<Promise<Response>>();

    while (queue.length > 0 || inProgress.size > 0) {
      while (queue.length > 0 && inProgress.size < this.maxConcurrent) {
        const url = queue.shift()!;
        const promise = fetch(url)
          .catch(error => {
            console.error(`[ParallelLoader] Failed to load: ${url}`, error);
            return new Response(null, { status: 500, statusText: 'Load failed' });
          });
        
        inProgress.add(promise);

        promise.then(response => {
          results.push(response);
          inProgress.delete(promise);
          completed++;
          updateProgress();
        });
      }

      if (inProgress.size > 0) {
        await Promise.race(inProgress);
      }
    }

    // Final progress (100%)
    updateProgress();

    return results;
  }

  /**
   * Load Critical First
   * 
   * Loads critical resources first, then non-critical in parallel.
   * 
   * @param criticalUrls - Critical URLs (loaded first)
   * @param nonCriticalUrls - Non-critical URLs (loaded after)
   * @returns Object with critical and non-critical responses
   */
  async loadCriticalFirst(
    criticalUrls: string[],
    nonCriticalUrls: string[]
  ): Promise<{
    critical: Response[];
    nonCritical: Response[];
  }> {
    // Load critical first (sequential to prioritize)
    const critical: Response[] = [];
    for (const url of criticalUrls) {
      try {
        const response = await fetch(url);
        critical.push(response);
      } catch (error) {
        console.error(`[ParallelLoader] Critical load failed: ${url}`, error);
        critical.push(new Response(null, { status: 500 }));
      }
    }

    // Load non-critical in parallel
    const nonCritical = await this.loadAll(nonCriticalUrls);

    return { critical, nonCritical };
  }

  /**
   * Set Max Concurrent
   * 
   * Updates max concurrent requests limit.
   * 
   * @param max - New max concurrent limit
   */
  setMaxConcurrent(max: number): void {
    if (max < 1) {
      throw new Error('Max concurrent must be at least 1');
    }
    this.maxConcurrent = max;
  }

  /**
   * Get Max Concurrent
   * 
   * Returns current max concurrent limit.
   * 
   * @returns Max concurrent requests
   */
  getMaxConcurrent(): number {
    return this.maxConcurrent;
  }
}




























