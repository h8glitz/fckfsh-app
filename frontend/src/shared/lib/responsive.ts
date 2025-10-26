/**
 * Responsive Utilities: Breakpoint and Orientation Detection
 * 
 * Provides React hooks and utility functions for responsive behavior.
 * Detects screen size, breakpoints, and device orientation.
 * 
 * @module shared/lib/responsive
 * @see specs/007-responsive-design-system/tasks.md - T023
 */

import { useState, useEffect } from 'react';
import { breakpoints } from '@/shared/config/design-tokens';

// ============================================================================
// TYPES
// ============================================================================

export type Breakpoint = 'sm' | 'md' | 'lg' | 'xl' | '2xl';
export type Orientation = 'portrait' | 'landscape';

// ============================================================================
// BREAKPOINT CONSTANTS
// ============================================================================

/**
 * Breakpoint values in pixels (without 'px' suffix)
 */
const BREAKPOINT_VALUES = {
  sm: parseInt(breakpoints.sm),   // 320
  md: parseInt(breakpoints.md),   // 768
  lg: parseInt(breakpoints.lg),   // 1024
  xl: parseInt(breakpoints.xl),   // 1440
  '2xl': parseInt(breakpoints['2xl']), // 1600
};

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Get current window width
 * Safe for SSR (returns 0 on server)
 */
export function getWindowWidth(): number {
  if (typeof window === 'undefined') {
    return 0;
  }
  return window.innerWidth;
}

/**
 * Get current window height
 * Safe for SSR (returns 0 on server)
 */
export function getWindowHeight(): number {
  if (typeof window === 'undefined') {
    return 0;
  }
  return window.innerHeight;
}

/**
 * Get current device orientation
 * Safe for SSR (returns 'portrait' on server)
 */
export function getOrientation(): Orientation {
  if (typeof window === 'undefined') {
    return 'portrait';
  }
  return window.innerWidth > window.innerHeight ? 'landscape' : 'portrait';
}

/**
 * Get current active breakpoint
 * Returns the largest breakpoint that matches current screen width
 * 
 * @example
 * ```ts
 * const bp = getCurrentBreakpoint(); // 'md' for 768px screen
 * ```
 */
export function getCurrentBreakpoint(): Breakpoint {
  const width = getWindowWidth();
  
  if (width >= BREAKPOINT_VALUES['2xl']) return '2xl';
  if (width >= BREAKPOINT_VALUES.xl) return 'xl';
  if (width >= BREAKPOINT_VALUES.lg) return 'lg';
  if (width >= BREAKPOINT_VALUES.md) return 'md';
  return 'sm';
}

/**
 * Check if current screen width matches or exceeds a breakpoint
 * 
 * @example
 * ```ts
 * if (isBreakpoint('md')) {
 *   // Screen is at least 768px wide
 * }
 * ```
 */
export function isBreakpoint(breakpoint: Breakpoint): boolean {
  const width = getWindowWidth();
  return width >= BREAKPOINT_VALUES[breakpoint];
}

/**
 * Check if screen is mobile (<768px)
 */
export function isMobile(): boolean {
  return getWindowWidth() < BREAKPOINT_VALUES.md;
}

/**
 * Check if screen is tablet (768px-1023px)
 */
export function isTablet(): boolean {
  const width = getWindowWidth();
  return width >= BREAKPOINT_VALUES.md && width < BREAKPOINT_VALUES.lg;
}

/**
 * Check if screen is tablet in portrait orientation
 */
export function isTabletPortrait(): boolean {
  return isTablet() && getOrientation() === 'portrait';
}

/**
 * Check if screen is tablet in landscape orientation
 */
export function isTabletLandscape(): boolean {
  return isTablet() && getOrientation() === 'landscape';
}

/**
 * Check if screen is desktop (≥1024px)
 */
export function isDesktop(): boolean {
  return getWindowWidth() >= BREAKPOINT_VALUES.lg;
}

// ============================================================================
// REACT HOOKS
// ============================================================================

/**
 * React hook to track current breakpoint
 * Updates when window is resized
 * 
 * @example
 * ```tsx
 * function MyComponent() {
 *   const breakpoint = useBreakpoint();
 *   
 *   return <div>Current breakpoint: {breakpoint}</div>;
 * }
 * ```
 */
export function useBreakpoint(): Breakpoint {
  const [breakpoint, setBreakpoint] = useState<Breakpoint>(getCurrentBreakpoint);

  useEffect(() => {
    const handleResize = () => {
      setBreakpoint(getCurrentBreakpoint());
    };

    // Set initial value
    handleResize();

    // Add event listener
    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return breakpoint;
}

/**
 * React hook to track device orientation
 * Updates when device is rotated
 * 
 * @example
 * ```tsx
 * function MyComponent() {
 *   const orientation = useOrientation();
 *   
 *   return <div>Orientation: {orientation}</div>;
 * }
 * ```
 */
export function useOrientation(): Orientation {
  const [orientation, setOrientation] = useState<Orientation>(getOrientation);

  useEffect(() => {
    const handleResize = () => {
      setOrientation(getOrientation());
    };

    // Set initial value
    handleResize();

    // Add event listener
    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return orientation;
}

/**
 * React hook to track window dimensions
 * Updates when window is resized
 * 
 * @example
 * ```tsx
 * function MyComponent() {
 *   const { width, height } = useWindowSize();
 *   
 *   return <div>Window: {width}x{height}</div>;
 * }
 * ```
 */
export function useWindowSize(): { width: number; height: number } {
  const [size, setSize] = useState({
    width: getWindowWidth(),
    height: getWindowHeight(),
  });

  useEffect(() => {
    const handleResize = () => {
      setSize({
        width: getWindowWidth(),
        height: getWindowHeight(),
      });
    };

    // Set initial value
    handleResize();

    // Add event listener
    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return size;
}

/**
 * React hook to check if a breakpoint is active
 * Updates when window is resized
 * 
 * @example
 * ```tsx
 * function MyComponent() {
 *   const isLargeScreen = useMediaQuery('lg');
 *   
 *   return (
 *     <div>
 *       {isLargeScreen ? 'Large Screen' : 'Small Screen'}
 *     </div>
 *   );
 * }
 * ```
 */
export function useMediaQuery(breakpoint: Breakpoint): boolean {
  const [matches, setMatches] = useState(isBreakpoint(breakpoint));

  useEffect(() => {
    const handleResize = () => {
      setMatches(isBreakpoint(breakpoint));
    };

    // Set initial value
    handleResize();

    // Add event listener
    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => window.removeEventListener('resize', handleResize);
  }, [breakpoint]);

  return matches;
}

/**
 * React hook to check if device is mobile
 * 
 * @example
 * ```tsx
 * function MyComponent() {
 *   const isMobileDevice = useIsMobile();
 *   
 *   if (isMobileDevice) {
 *     return <MobileView />;
 *   }
 *   return <DesktopView />;
 * }
 * ```
 */
export function useIsMobile(): boolean {
  return useMediaQuery('md') === false; // Not at md breakpoint = mobile
}

/**
 * React hook to check if device is desktop
 * 
 * @example
 * ```tsx
 * function MyComponent() {
 *   const isDesktopDevice = useIsDesktop();
 *   
 *   if (isDesktopDevice) {
 *     return <DesktopView />;
 *   }
 *   return <MobileView />;
 * }
 * ```
 */
export function useIsDesktop(): boolean {
  return useMediaQuery('lg');
}

// ============================================================================
// EXPORTS
// ============================================================================

export default {
  // Utility functions
  getWindowWidth,
  getWindowHeight,
  getOrientation,
  getCurrentBreakpoint,
  isBreakpoint,
  isMobile,
  isTablet,
  isTabletPortrait,
  isTabletLandscape,
  isDesktop,
  // React hooks
  useBreakpoint,
  useOrientation,
  useWindowSize,
  useMediaQuery,
  useIsMobile,
  useIsDesktop,
};


