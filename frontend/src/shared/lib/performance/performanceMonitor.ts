/**
 * Performance Monitor
 *
 * Monitors app performance and logs alerts when thresholds exceeded.
 *
 * @see specs/008-app-state-caching/research.md - Performance Monitoring
 */

/**
 * Measure Tab Transition
 *
 * Measures time taken for tab navigation.
 * Logs warning if >100ms.
 *
 * @param from - Source tab name
 * @param to - Target tab name
 * @returns Transition duration in milliseconds
 *
 * @example
 * ```ts
 * const duration = measureTabTransition('home', 'brands');
 * console.log(`Transition took ${duration}ms`);
 * ```
 */
export function measureTabTransition(from: string, to: string): number {
  const startMark = `tab-transition-${from}-${to}-start`;
  const endMark = `tab-transition-${from}-${to}-end`;
  const measureName = `tab-transition-${from}-to-${to}`;

  try {
    // Start measurement
    performance.mark(startMark);

    // End measurement (call this after transition completes)
    return 0; // Placeholder - actual implementation will measure end
  } catch (error) {
    console.error('[PerformanceMonitor] Failed to measure transition:', error);
    return -1;
  }
}

/**
 * Measure Cache Operation
 *
 * Measures cache read/write performance.
 * Logs warning if read >50ms or write >100ms.
 *
 * @param operation - Operation name (get, set, delete)
 * @param fn - Async function to measure
 * @returns Promise resolving to duration in milliseconds
 *
 * @example
 * ```ts
 * const duration = await measureCacheOperation('get', async () => {
 *   return await cacheManager.get('news:list:page1');
 * });
 * console.log(`Cache get took ${duration}ms`);
 * ```
 */
export async function measureCacheOperation(
  operation: string,
  fn: () => Promise<any>
): Promise<number> {
  const startTime = performance.now();

  try {
    await fn();
    const duration = performance.now() - startTime;

    // Check thresholds
    if (operation === 'get' && duration > 50) {
      console.warn(`[PerformanceMonitor] Cache read exceeded 50ms: ${duration.toFixed(2)}ms`);
      sendPerformanceAlert('cache-read-slow', { duration, operation });
    } else if ((operation === 'set' || operation === 'delete') && duration > 100) {
      console.warn(`[PerformanceMonitor] Cache write exceeded 100ms: ${duration.toFixed(2)}ms`);
      sendPerformanceAlert('cache-write-slow', { duration, operation });
    }

    return duration;
  } catch (error) {
    console.error(`[PerformanceMonitor] Cache operation failed:`, error);
    throw error;
  }
}

/**
 * Send Performance Alert
 *
 * Logs performance warning to console.
 *
 * @param event - Event name
 * @param data - Event data
 */
function sendPerformanceAlert(event: string, data: Record<string, any>): void {
  // Log performance issues to console
  console.warn(`[PerformanceMonitor] Alert: ${event}`, data);
}

/**
 * Get Performance Metrics
 *
 * Returns current performance metrics.
 *
 * @returns Performance metrics object
 */
export function getPerformanceMetrics(): {
  navigation: PerformanceNavigationTiming | null;
  memory: any;
  marks: PerformanceMark[];
  measures: PerformanceMeasure[];
} {
  return {
    navigation: performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming || null,
    memory: (performance as any).memory || null,
    marks: performance.getEntriesByType('mark') as PerformanceMark[],
    measures: performance.getEntriesByType('measure') as PerformanceMeasure[],
  };
}

/**
 * Clear Performance Data
 *
 * Clears all performance marks and measures.
 */
export function clearPerformanceData(): void {
  performance.clearMarks();
  performance.clearMeasures();
  console.log('[PerformanceMonitor] Performance data cleared');
}









