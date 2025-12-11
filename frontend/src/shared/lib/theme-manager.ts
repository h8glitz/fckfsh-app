/**
 * Theme Manager
 * 
 * Centralized theme management system for light/dark mode switching
 * Handles theme persistence and Tailwind dark mode class toggling
 * CSS variables are managed via index.css (html.dark selector)
 * 
 * @module shared/lib/theme-manager
 */

export type ThemeMode = 'light' | 'dark';

const THEME_STORAGE_KEY = 'fckfsh-theme-mode';
const THEME_CLASS = 'dark';

/**
 * Theme Manager Class
 */
export class ThemeManager {
  private currentTheme: ThemeMode = 'light';
  private listeners: Set<(theme: ThemeMode) => void> = new Set();

  constructor() {
    this.initialize();
  }

  /**
   * Initialize theme from localStorage or system preference
   */
  private initialize(): void {
    if (typeof window === 'undefined') return;
    
    const savedTheme = this.getSavedTheme();
    const systemTheme = this.getSystemTheme();
    
    this.currentTheme = savedTheme || systemTheme;
    
    // Apply theme immediately (synchronous to prevent flash)
    this.applyTheme(this.currentTheme, false);
    
    // Listen for system theme changes
    this.watchSystemTheme();
  }

  /**
   * Get saved theme from localStorage
   */
  private getSavedTheme(): ThemeMode | null {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      return saved === 'dark' || saved === 'light' ? saved : null;
    } catch {
      return null;
    }
  }

  /**
   * Get system theme preference
   */
  private getSystemTheme(): ThemeMode {
    if (typeof window === 'undefined') return 'light';
    
    return window.matchMedia('(prefers-color-scheme: dark)').matches 
      ? 'dark' 
      : 'light';
  }

  /**
   * Watch for system theme changes
   */
  private watchSystemTheme(): void {
    if (typeof window === 'undefined') return;

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    
    const handleChange = (e: MediaQueryListEvent) => {
      // Only auto-switch if no user preference is saved
      if (!this.getSavedTheme()) {
        this.setTheme(e.matches ? 'dark' : 'light', false);
      }
    };

    // Modern browsers
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', handleChange);
    } else {
      // Legacy browsers
      mediaQuery.addListener(handleChange);
    }
  }

  /**
   * Apply theme to DOM
   */
  private applyTheme(theme: ThemeMode, save: boolean = true): void {
    if (typeof window === 'undefined') return;

    const root = document.documentElement;
    
    // Apply/remove dark class for Tailwind and CSS
    // CSS variables are defined in index.css for html.dark
    if (theme === 'dark') {
      root.classList.add(THEME_CLASS);
    } else {
      root.classList.remove(THEME_CLASS);
    }

    // Save to localStorage if requested
    if (save) {
      try {
        localStorage.setItem(THEME_STORAGE_KEY, theme);
      } catch (error) {
        console.warn('Failed to save theme preference:', error);
      }
    }

    // Notify listeners
    this.notifyListeners(theme);
  }


  /**
   * Notify all listeners of theme change
   */
  private notifyListeners(theme: ThemeMode): void {
    this.listeners.forEach(listener => {
      try {
        listener(theme);
      } catch (error) {
        console.error('Theme listener error:', error);
      }
    });
  }

  /**
   * Get current theme
   */
  getTheme(): ThemeMode {
    return this.currentTheme;
  }

  /**
   * Set theme mode
   */
  setTheme(theme: ThemeMode, save: boolean = true): void {
    if (this.currentTheme === theme) return;
    
    this.currentTheme = theme;
    this.applyTheme(theme, save);
  }

  /**
   * Toggle between light and dark themes
   */
  toggleTheme(): void {
    const newTheme: ThemeMode = this.currentTheme === 'light' ? 'dark' : 'light';
    this.setTheme(newTheme);
  }

  /**
   * Subscribe to theme changes
   */
  subscribe(listener: (theme: ThemeMode) => void): () => void {
    this.listeners.add(listener);
    
    // Return unsubscribe function
    return () => {
      this.listeners.delete(listener);
    };
  }

  /**
   * Check if dark mode is active
   */
  isDark(): boolean {
    return this.currentTheme === 'dark';
  }

  /**
   * Check if light mode is active
   */
  isLight(): boolean {
    return this.currentTheme === 'light';
  }

  /**
   * Reset theme to system preference
   */
  resetToSystem(): void {
    try {
      localStorage.removeItem(THEME_STORAGE_KEY);
    } catch (error) {
      console.warn('Failed to remove theme preference:', error);
    }
    
    const systemTheme = this.getSystemTheme();
    this.setTheme(systemTheme, false);
  }
}

// Singleton instance
let themeManagerInstance: ThemeManager | null = null;

/**
 * Get theme manager singleton instance
 */
export function getThemeManager(): ThemeManager {
  if (!themeManagerInstance) {
    themeManagerInstance = new ThemeManager();
  }
  return themeManagerInstance;
}

/**
 * Convenience function: Get current theme
 */
export function getCurrentTheme(): ThemeMode {
  return getThemeManager().getTheme();
}

/**
 * Convenience function: Set theme
 */
export function setTheme(theme: ThemeMode): void {
  getThemeManager().setTheme(theme);
}

/**
 * Convenience function: Toggle theme
 */
export function toggleTheme(): void {
  getThemeManager().toggleTheme();
}

/**
 * Convenience function: Subscribe to theme changes
 */
export function subscribeToTheme(listener: (theme: ThemeMode) => void): () => void {
  return getThemeManager().subscribe(listener);
}

export default getThemeManager;

