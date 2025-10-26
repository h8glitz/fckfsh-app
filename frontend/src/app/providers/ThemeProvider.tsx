/**
 * ThemeProvider: Telegram WebApp Theme Integration
 * 
 * This provider component:
 * 1. Initializes Telegram theme on mount
 * 2. Listens for theme changes from Telegram
 * 3. Applies theme as CSS custom properties to document root
 * 4. Provides theme context to child components
 * 
 * @module app/providers/ThemeProvider
 * @see specs/007-responsive-design-system/plan.md - Phase 2: Telegram Theme Integration
 */

import React, { useEffect, useRef } from 'react';
import {
  getTelegramTheme,
  getTelegramColorScheme,
  applyThemeToCSS,
  isTelegramAvailable,
  type TelegramTheme,
} from '@/shared/lib/theme';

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
export function ThemeProvider({ children }: ThemeProviderProps): React.ReactElement {
  const initializedRef = useRef(false);

  useEffect(() => {
    // Prevent double initialization in React strict mode
    if (initializedRef.current) {
      return;
    }
    initializedRef.current = true;

    // ========================================================================
    // INITIAL THEME SETUP (T012, T013, T016)
    // ========================================================================

    // Get current Telegram theme
    const telegramTheme = getTelegramTheme();
    const colorScheme = getTelegramColorScheme();

    // Apply theme to CSS custom properties
    applyThemeToCSS(telegramTheme);

    // Log initial theme (development only)
    if (import.meta.env.DEV) {
      console.log('[ThemeProvider] Initial theme applied:', {
        colorScheme,
        telegram: telegramTheme,
        isTelegramAvailable: isTelegramAvailable(),
      });
    }

    // ========================================================================
    // THEME CHANGE LISTENER (T015)
    // ========================================================================

    if (!isTelegramAvailable()) {
      if (import.meta.env.DEV) {
        console.warn('[ThemeProvider] Telegram WebApp not available, using fallback theme');
      }
      return;
    }

    /**
     * Handler for Telegram theme changes
     * Updates CSS custom properties when user changes Telegram theme
     */
    const handleThemeChanged = () => {
      const newTheme = getTelegramTheme();
      const newColorScheme = getTelegramColorScheme();

      // Update CSS custom properties
      applyThemeToCSS(newTheme);

      // Log theme change (development only)
      if (import.meta.env.DEV) {
        console.log('[ThemeProvider] Theme changed:', {
          colorScheme: newColorScheme,
          telegram: newTheme,
        });
      }
    };

    // Subscribe to Telegram theme change events
    window.Telegram.WebApp.onEvent('themeChanged', handleThemeChanged);

    // Cleanup: Unsubscribe from theme changes
    return () => {
      if (isTelegramAvailable()) {
        window.Telegram.WebApp.offEvent('themeChanged', handleThemeChanged);
      }
    };
  }, []);

  // ========================================================================
  // RENDER
  // ========================================================================

  // ThemeProvider is purely functional - it only sets up CSS custom properties
  // and event listeners. It doesn't provide a React context because the theme
  // is accessed via CSS variables (zero re-renders on theme change).
  return <>{children}</>;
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


