/**
 * Contract Tests: Theme Context
 * 
 * Tests the ThemeProvider and useTheme hook
 * 
 * @see specs/009-fix-theme-tokenization - Dark Theme Implementation
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { renderHook, act } from '@testing-library/react';
import { ThemeProvider, useTheme } from '@/shared/context/ThemeContext';
import React from 'react';

describe('ThemeContext', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  describe('ThemeProvider', () => {
    it('should render children', () => {
      render(
        <ThemeProvider>
          <div data-testid="child">Child</div>
        </ThemeProvider>
      );
      
      expect(screen.getByTestId('child')).toBeInTheDocument();
    });

    it('should provide default theme (light)', () => {
      const TestComponent = () => {
        const { theme } = useTheme();
        return <div data-testid="theme">{theme}</div>;
      };

      render(
        <ThemeProvider>
          <TestComponent />
        </ThemeProvider>
      );
      
      expect(screen.getByTestId('theme')).toHaveTextContent('light');
    });

    it('should accept custom default theme', () => {
      const TestComponent = () => {
        const { theme } = useTheme();
        return <div data-testid="theme">{theme}</div>;
      };

      render(
        <ThemeProvider defaultTheme="dark">
          <TestComponent />
        </ThemeProvider>
      );
      
      expect(screen.getByTestId('theme')).toHaveTextContent('dark');
    });
  });

  describe('useTheme Hook', () => {
    it('should throw error when used outside ThemeProvider', () => {
      // Suppress console.error for this test
      const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
      
      expect(() => {
        renderHook(() => useTheme());
      }).toThrow('useTheme must be used within a ThemeProvider');
      
      consoleError.mockRestore();
    });

    it('should provide theme state', () => {
      const { result } = renderHook(() => useTheme(), {
        wrapper: ThemeProvider,
      });
      
      expect(result.current.theme).toBe('light');
    });

    it('should provide setTheme function', () => {
      const { result } = renderHook(() => useTheme(), {
        wrapper: ThemeProvider,
      });
      
      expect(typeof result.current.setTheme).toBe('function');
    });

    it('should provide toggleTheme function', () => {
      const { result } = renderHook(() => useTheme(), {
        wrapper: ThemeProvider,
      });
      
      expect(typeof result.current.toggleTheme).toBe('function');
    });

    it('should provide isDark boolean', () => {
      const { result } = renderHook(() => useTheme(), {
        wrapper: ThemeProvider,
      });
      
      expect(typeof result.current.isDark).toBe('boolean');
    });

    it('should provide isLight boolean', () => {
      const { result } = renderHook(() => useTheme(), {
        wrapper: ThemeProvider,
      });
      
      expect(typeof result.current.isLight).toBe('boolean');
    });
  });

  describe('Theme Switching', () => {
    it('should switch to dark theme', async () => {
      const { result } = renderHook(() => useTheme(), {
        wrapper: ThemeProvider,
      });
      
      act(() => {
        result.current.setTheme('dark');
      });
      
      await waitFor(() => {
        expect(result.current.theme).toBe('dark');
      });
    });

    it('should switch to light theme', async () => {
      const { result } = renderHook(() => useTheme(), {
        wrapper: ({ children }) => (
          <ThemeProvider defaultTheme="dark">{children}</ThemeProvider>
        ),
      });
      
      act(() => {
        result.current.setTheme('light');
      });
      
      await waitFor(() => {
        expect(result.current.theme).toBe('light');
      });
    });

    it('should toggle theme', async () => {
      const { result } = renderHook(() => useTheme(), {
        wrapper: ThemeProvider,
      });
      
      expect(result.current.theme).toBe('light');
      
      act(() => {
        result.current.toggleTheme();
      });
      
      await waitFor(() => {
        expect(result.current.theme).toBe('dark');
      });
      
      act(() => {
        result.current.toggleTheme();
      });
      
      await waitFor(() => {
        expect(result.current.theme).toBe('light');
      });
    });
  });

  describe('Theme State Flags', () => {
    it('should update isDark when theme changes', async () => {
      const { result } = renderHook(() => useTheme(), {
        wrapper: ThemeProvider,
      });
      
      expect(result.current.isDark).toBe(false);
      
      act(() => {
        result.current.setTheme('dark');
      });
      
      await waitFor(() => {
        expect(result.current.isDark).toBe(true);
      });
    });

    it('should update isLight when theme changes', async () => {
      const { result } = renderHook(() => useTheme(), {
        wrapper: ({ children }) => (
          <ThemeProvider defaultTheme="dark">{children}</ThemeProvider>
        ),
      });
      
      expect(result.current.isLight).toBe(false);
      
      act(() => {
        result.current.setTheme('light');
      });
      
      await waitFor(() => {
        expect(result.current.isLight).toBe(true);
      });
    });
  });

  describe('Integration with DOM', () => {
    it('should apply dark class to document root', async () => {
      const { result } = renderHook(() => useTheme(), {
        wrapper: ThemeProvider,
      });
      
      act(() => {
        result.current.setTheme('dark');
      });
      
      await waitFor(() => {
        expect(document.documentElement.classList.contains('dark')).toBe(true);
      });
    });

    it('should remove dark class when switching to light', async () => {
      const { result } = renderHook(() => useTheme(), {
        wrapper: ({ children }) => (
          <ThemeProvider defaultTheme="dark">{children}</ThemeProvider>
        ),
      });
      
      act(() => {
        result.current.setTheme('light');
      });
      
      await waitFor(() => {
        expect(document.documentElement.classList.contains('dark')).toBe(false);
      });
    });
  });
});

