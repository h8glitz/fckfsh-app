/**
 * Theme Integration: Telegram WebApp Theme
 * 
 * This module provides hooks and utilities for accessing Telegram's native
 * theme parameters within React components.
 * 
 * @module shared/lib/theme
 * @see specs/007-responsive-design-system/plan.md
 */

import { useEffect, useState } from 'react';

// ============================================================================
// TYPES
// ============================================================================

/**
 * Telegram theme parameters interface
 * Based on Telegram WebApp SDK v8.0 theme params
 */
export interface TelegramTheme {
  bg_color?: string;
  text_color?: string;
  hint_color?: string;
  link_color?: string;
  button_color?: string;
  button_text_color?: string;
  secondary_bg_color?: string;
}

/**
 * Theme shape returned by useTheme hook
 */
export interface Theme {
  colorScheme: 'light' | 'dark';
  telegram: TelegramTheme;
  isDarkMode: boolean;
  isLightMode: boolean;
}

// ============================================================================
// CONSTANTS
// ============================================================================

/**
 * Default fallback theme for non-Telegram environments
 * Provides light theme values
 */
const DEFAULT_THEME: TelegramTheme = {
  bg_color: '#ffffff',
  text_color: '#000000',
  hint_color: '#999999',
  link_color: '#007aff',
  button_color: '#007aff',
  button_text_color: '#ffffff',
  secondary_bg_color: '#f5f5f5',
};

// ============================================================================
// TELEGRAM THEME ACCESS
// ============================================================================

/**
 * Safely access Telegram WebApp theme parameters
 * Returns default theme if Telegram is unavailable
 * 
 * @returns {TelegramTheme} Current Telegram theme or fallback
 */
export function getTelegramTheme(): TelegramTheme {
  if (typeof window === 'undefined') {
    return DEFAULT_THEME;
  }

  const telegram = window.Telegram?.WebApp;
  if (!telegram || !telegram.themeParams) {
    return DEFAULT_THEME;
  }

  return {
    bg_color: telegram.themeParams.bg_color || DEFAULT_THEME.bg_color,
    text_color: telegram.themeParams.text_color || DEFAULT_THEME.text_color,
    hint_color: telegram.themeParams.hint_color || DEFAULT_THEME.hint_color,
    link_color: telegram.themeParams.link_color || DEFAULT_THEME.link_color,
    button_color: telegram.themeParams.button_color || DEFAULT_THEME.button_color,
    button_text_color: telegram.themeParams.button_text_color || DEFAULT_THEME.button_text_color,
    secondary_bg_color: telegram.themeParams.secondary_bg_color || DEFAULT_THEME.secondary_bg_color,
  };
}

/**
 * Get current Telegram color scheme (light or dark)
 * 
 * @returns {'light' | 'dark'} Current color scheme
 */
export function getTelegramColorScheme(): 'light' | 'dark' {
  if (typeof window === 'undefined') {
    return 'light';
  }

  const telegram = window.Telegram?.WebApp;
  return telegram?.colorScheme === 'dark' ? 'dark' : 'light';
}

/**
 * Check if Telegram WebApp is available
 * 
 * @returns {boolean} True if Telegram WebApp SDK is loaded
 */
export function isTelegramAvailable(): boolean {
  return typeof window !== 'undefined' && !!window.Telegram?.WebApp;
}

// ============================================================================
// REACT HOOKS
// ============================================================================

/**
 * React hook to access current theme state
 * Subscribes to Telegram theme changes and updates automatically
 * 
 * @returns {Theme} Current theme object with Telegram params
 * 
 * @example
 * ```tsx
 * function MyComponent() {
 *   const theme = useTheme();
 *   
 *   return (
 *     <div style={{ backgroundColor: theme.telegram.bg_color }}>
 *       {theme.isDarkMode ? 'Dark Mode' : 'Light Mode'}
 *     </div>
 *   );
 * }
 * ```
 */
export function useTheme(): Theme {
  const [telegram, setTelegram] = useState<TelegramTheme>(getTelegramTheme);
  const [colorScheme, setColorScheme] = useState<'light' | 'dark'>(getTelegramColorScheme);

  useEffect(() => {
    if (!isTelegramAvailable()) {
      return;
    }

    // Handler for theme changes
    const handleThemeChanged = () => {
      setTelegram(getTelegramTheme());
      setColorScheme(getTelegramColorScheme());
      
      // Log theme change in development
      if (import.meta.env.DEV) {
        console.log('[Theme] Theme changed:', {
          colorScheme: getTelegramColorScheme(),
          themeParams: getTelegramTheme(),
        });
      }
    };

    // Subscribe to theme change events
    window.Telegram?.WebApp?.onEvent('themeChanged', handleThemeChanged);

    // Cleanup subscription
    return () => {
      window.Telegram?.WebApp?.offEvent('themeChanged', handleThemeChanged);
    };
  }, []);

  return {
    colorScheme,
    telegram,
    isDarkMode: colorScheme === 'dark',
    isLightMode: colorScheme === 'light',
  };
}

/**
 * React hook to access only Telegram theme parameters
 * Lighter alternative to useTheme when you only need theme params
 * 
 * @returns {TelegramTheme} Current Telegram theme parameters
 * 
 * @example
 * ```tsx
 * function Card() {
 *   const theme = useTelegramTheme();
 *   
 *   return (
 *     <div style={{
 *       backgroundColor: theme.secondary_bg_color,
 *       color: theme.text_color
 *     }}>
 *       Card content
 *     </div>
 *   );
 * }
 * ```
 */
export function useTelegramTheme(): TelegramTheme {
  const { telegram } = useTheme();
  return telegram;
}

/**
 * React hook to check if dark mode is active
 * Useful for conditional rendering based on theme
 * 
 * @returns {boolean} True if dark mode is active
 * 
 * @example
 * ```tsx
 * function Icon() {
 *   const isDark = useIsDarkMode();
 *   
 *   return (
 *     <img src={isDark ? '/icon-dark.svg' : '/icon-light.svg'} />
 *   );
 * }
 * ```
 */
export function useIsDarkMode(): boolean {
  const { isDarkMode } = useTheme();
  return isDarkMode;
}

// ============================================================================
// CSS CUSTOM PROPERTIES
// ============================================================================

/**
 * Apply Telegram theme as CSS custom properties to document root
 * This enables using theme colors in CSS without JavaScript
 * 
 * @param {TelegramTheme} theme - Theme parameters to apply
 * 
 * @example
 * ```ts
 * const theme = getTelegramTheme();
 * applyThemeToCSS(theme);
 * 
 * // Now you can use in CSS:
 * // background-color: var(--tg-theme-bg-color);
 * ```
 */
export function applyThemeToCSS(theme: TelegramTheme): void {
  if (typeof document === 'undefined') {
    return;
  }

  const root = document.documentElement;

  // Set CSS custom properties for Telegram theme
  if (theme.bg_color) {
    root.style.setProperty('--tg-theme-bg-color', theme.bg_color);
  }
  if (theme.text_color) {
    root.style.setProperty('--tg-theme-text-color', theme.text_color);
  }
  if (theme.hint_color) {
    root.style.setProperty('--tg-theme-hint-color', theme.hint_color);
  }
  if (theme.link_color) {
    root.style.setProperty('--tg-theme-link-color', theme.link_color);
  }
  if (theme.button_color) {
    root.style.setProperty('--tg-theme-button-color', theme.button_color);
  }
  if (theme.button_text_color) {
    root.style.setProperty('--tg-theme-button-text-color', theme.button_text_color);
  }
  if (theme.secondary_bg_color) {
    root.style.setProperty('--tg-theme-secondary-bg-color', theme.secondary_bg_color);
  }
}

/**
 * Remove Telegram theme CSS custom properties from document root
 * Useful for cleanup or testing
 */
export function removeThemeFromCSS(): void {
  if (typeof document === 'undefined') {
    return;
  }

  const root = document.documentElement;
  const themeProps = [
    '--tg-theme-bg-color',
    '--tg-theme-text-color',
    '--tg-theme-hint-color',
    '--tg-theme-link-color',
    '--tg-theme-button-color',
    '--tg-theme-button-text-color',
    '--tg-theme-secondary-bg-color',
  ];

  themeProps.forEach(prop => root.style.removeProperty(prop));
}

// ============================================================================
// EXPORTS
// ============================================================================

export default {
  getTelegramTheme,
  getTelegramColorScheme,
  isTelegramAvailable,
  useTheme,
  useTelegramTheme,
  useIsDarkMode,
  applyThemeToCSS,
  removeThemeFromCSS,
};

