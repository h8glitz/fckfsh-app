/**
 * ThemeProvider: Custom Theme Management
 * 
 * This provider component:
 * 1. Provides React Context for theme state management
 * 2. Integrates with Theme Manager for dark/light mode
 * 3. Applies custom light/dark themes (NOT Telegram theme)
 * 4. Provides theme context to child components
 * 
 * @module app/providers/ThemeProvider
 * @see specs/009-fix-theme-tokenization - Dark Theme Implementation
 */

import React, { useEffect, useRef } from 'react';
import { ThemeProvider as ThemeContextProvider } from '@/shared/context/ThemeContext';
import { getThemeManager } from '@/shared/lib/theme-manager';

// ============================================================================
// TYPES
// ============================================================================

interface ThemeProviderProps {
  children: React.ReactNode;
}

// ============================================================================
// THEME PROVIDER COMPONENT
// ============================================================================

/**
 * ThemeProvider component
 * 
 * Wraps the application to provide Telegram theme integration.
 * This provider:
 * - Sets CSS custom properties for Telegram theme colors
 * - Listens for theme changes and updates CSS accordingly
 * - Works gracefully when Telegram is not available (fallback colors)
 * 
 * @param {ThemeProviderProps} props - Component props
 * @returns {React.ReactElement} Provider component
 * 
 * @example
 * ```tsx
 * import { ThemeProvider } from '@/app/providers/ThemeProvider';
 * 
 * function App() {
 *   return (
 *     <ThemeProvider>
 *       <YourApp />
 *     </ThemeProvider>
 *   );
 * }
 * ```
 */
/**
 * Custom ThemeProvider Component
 * 
 * Provides:
 * 1. Theme Manager (dark/light mode)
 * 2. Theme Context (React state)
 */
export function ThemeProvider({ children }: ThemeProviderProps): React.ReactElement {
  const initializedRef = useRef(false);

  useEffect(() => {
    // Initialize theme manager on mount
    if (initializedRef.current) {
      return;
    }
    initializedRef.current = true;

    // Initialize theme manager (applies CSS variables, dark class, etc.)
    const themeManager = getThemeManager();
    
    if (import.meta.env.DEV) {
      console.log('[ThemeProvider] Theme Manager initialized:', {
        currentTheme: themeManager.getTheme(),
      });
    }
  }, []);

  // ========================================================================
  // RENDER
  // ========================================================================

  return (
    <ThemeContextProvider>
      {children}
    </ThemeContextProvider>
  );
}

// ============================================================================
// UTILITY: WITH THEME PROVIDER HOC
// ============================================================================

/**
 * Higher-Order Component that wraps a component with ThemeProvider
 * Useful for testing or wrapping specific component trees
 * 
 * @param {React.ComponentType<P>} Component - Component to wrap
 * @returns {React.ComponentType<P>} Wrapped component
 * 
 * @example
 * ```tsx
 * const ThemedApp = withThemeProvider(App);
 * 
 * export default ThemedApp;
 * ```
 */
export function withThemeProvider<P extends object>(
  Component: React.ComponentType<P>
): React.ComponentType<P> {
  return function ThemedComponent(props: P) {
    return (
      <ThemeProvider>
        <Component {...props} />
      </ThemeProvider>
    );
  };
}

// ============================================================================
// EXPORTS
// ============================================================================

export default ThemeProvider;


