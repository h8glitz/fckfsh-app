/**
 * Theme Context
 * 
 * React Context for theme management
 * Provides theme state and controls to all child components
 * 
 * @module shared/context/ThemeContext
 */

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { ThemeMode, getThemeManager } from '../lib/theme-manager';

interface ThemeContextValue {
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  isDark: boolean;
  isLight: boolean;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

interface ThemeProviderProps {
  children: ReactNode;
  defaultTheme?: ThemeMode;
}

/**
 * Theme Provider Component
 * 
 * Wraps the app and provides theme context to all children
 */
export function ThemeProvider({ children, defaultTheme }: ThemeProviderProps) {
  const themeManager = getThemeManager();
  const [theme, setThemeState] = useState<ThemeMode>(
    defaultTheme || themeManager.getTheme()
  );

  useEffect(() => {
    // Subscribe to theme changes
    const unsubscribe = themeManager.subscribe((newTheme) => {
      setThemeState(newTheme);
    });

    // Sync initial state
    setThemeState(themeManager.getTheme());

    return () => {
      unsubscribe();
    };
  }, [themeManager]);

  const setTheme = (newTheme: ThemeMode) => {
    themeManager.setTheme(newTheme);
  };

  const toggleTheme = () => {
    themeManager.toggleTheme();
  };

  const value: ThemeContextValue = {
    theme,
    setTheme,
    toggleTheme,
    isDark: theme === 'dark',
    isLight: theme === 'light',
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

/**
 * useTheme Hook
 * 
 * Access theme context from any component
 * 
 * @example
 * ```tsx
 * function MyComponent() {
 *   const { theme, toggleTheme, isDark } = useTheme();
 *   
 *   return (
 *     <div className={isDark ? 'dark-mode' : 'light-mode'}>
 *       <button onClick={toggleTheme}>
 *         Current theme: {theme}
 *       </button>
 *     </div>
 *   );
 * }
 * ```
 */
export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  
  return context;
}

/**
 * withTheme HOC
 * 
 * Higher-order component that injects theme props
 * 
 * @example
 * ```tsx
 * const MyComponent = withTheme(({ theme, toggleTheme }) => {
 *   return <button onClick={toggleTheme}>{theme}</button>;
 * });
 * ```
 */
export function withTheme<P extends object>(
  Component: React.ComponentType<P & ThemeContextValue>
): React.ComponentType<P> {
  return function ThemedComponent(props: P) {
    const themeContext = useTheme();
    
    return <Component {...props} {...themeContext} />;
  };
}

export default ThemeContext;

