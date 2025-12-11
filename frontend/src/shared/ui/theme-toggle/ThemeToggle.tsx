/**
 * Theme Toggle Component
 * 
 * Beautiful animated theme switcher button
 * Toggles between light and dark modes
 * 
 * @module shared/ui/theme-toggle
 */

import React from 'react';
import { useTheme } from '../../context/ThemeContext';

interface ThemeToggleProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
}

/**
 * ThemeToggle Component
 * 
 * @example
 * ```tsx
 * // Simple toggle
 * <ThemeToggle />
 * 
 * // With label
 * <ThemeToggle showLabel />
 * 
 * // Large size
 * <ThemeToggle size="lg" />
 * ```
 */
export function ThemeToggle({ 
  className = '', 
  size = 'md',
  showLabel = false 
}: ThemeToggleProps) {
  const { theme, toggleTheme, isDark } = useTheme();

  const sizes = {
    sm: 'w-12 h-6',
    md: 'w-14 h-7',
    lg: 'w-16 h-8',
  };

  const iconSizes = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6',
  };

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {showLabel && (
        <span className="text-text-secondary text-sm font-medium">
          {isDark ? 'Темная' : 'Светлая'} тема
        </span>
      )}
      
      <button
        onClick={toggleTheme}
        className={`
          ${sizes[size]} 
          relative inline-flex items-center rounded-full
          transition-colors duration-300 ease-in-out
          focus:outline-none focus:ring-2 focus:ring-action-primary focus:ring-offset-2
          ${isDark ? 'bg-bg-active' : 'bg-bg-hover'}
          hover:shadow-lg
        `}
        aria-label="Переключить тему"
        aria-pressed={isDark}
      >
        {/* Toggle Track */}
        <span className="sr-only">Переключить тему</span>
        
        {/* Toggle Thumb */}
        <span
          className={`
            ${iconSizes[size]}
            inline-flex items-center justify-center
            transform transition-transform duration-300 ease-in-out
            rounded-full
            ${isDark ? 'translate-x-7 bg-bg-surface' : 'translate-x-1 bg-bg-surface'}
            shadow-lg
          `}
        >
          {isDark ? (
            // Moon Icon (Dark Mode)
            <svg
              className={`${iconSizes[size]} text-action-primary`}
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z"
                clipRule="evenodd"
              />
            </svg>
          ) : (
            // Sun Icon (Light Mode)
            <svg
              className={`${iconSizes[size]} text-semantic-warning`}
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z"
                clipRule="evenodd"
              />
            </svg>
          )}
        </span>
      </button>
    </div>
  );
}

/**
 * Compact Theme Toggle (Icon Only)
 * 
 * Minimal version without background track
 */
export function CompactThemeToggle({ className = '' }: { className?: string }) {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className={`
        p-2 rounded-lg
        bg-bg-hover hover:bg-bg-active
        text-text-secondary hover:text-text-primary
        transition-all duration-200
        focus:outline-none focus:ring-2 focus:ring-action-primary
        ${className}
      `}
      aria-label="Переключить тему"
    >
      {isDark ? (
        // Moon Icon
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
          <path
            fillRule="evenodd"
            d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z"
            clipRule="evenodd"
          />
        </svg>
      ) : (
        // Sun Icon
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
          <path
            fillRule="evenodd"
            d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z"
            clipRule="evenodd"
          />
        </svg>
      )}
    </button>
  );
}

/**
 * Theme Toggle with Text
 * 
 * Toggle with descriptive text labels
 */
export function ThemeToggleWithText({ className = '' }: { className?: string }) {
  const { theme, setTheme } = useTheme();

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <button
        onClick={() => setTheme('light')}
        className={`
          px-4 py-2 rounded-lg font-medium transition-all duration-200
          ${theme === 'light' 
            ? 'bg-action-primary text-text-inverse shadow-md' 
            : 'bg-bg-hover text-text-secondary hover:bg-bg-active'
          }
        `}
      >
        ☀️ Светлая
      </button>
      
      <button
        onClick={() => setTheme('dark')}
        className={`
          px-4 py-2 rounded-lg font-medium transition-all duration-200
          ${theme === 'dark' 
            ? 'bg-action-primary text-text-inverse shadow-md' 
            : 'bg-bg-hover text-text-secondary hover:bg-bg-active'
          }
        `}
      >
        🌙 Темная
      </button>
    </div>
  );
}

export default ThemeToggle;

