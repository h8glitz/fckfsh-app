/**
 * Integration Tests: Theme Toggle Component
 * 
 * Tests the ThemeToggle UI component and its interactions
 * 
 * @see specs/009-fix-theme-tokenization - Dark Theme Implementation
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ThemeProvider } from '@/shared/context/ThemeContext';
import { 
  ThemeToggle, 
  CompactThemeToggle, 
  ThemeToggleWithText 
} from '@/shared/ui/theme-toggle/ThemeToggle';
import React from 'react';

describe('ThemeToggle Component', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  describe('ThemeToggle (Default)', () => {
    it('should render toggle button', () => {
      render(
        <ThemeProvider>
          <ThemeToggle />
        </ThemeProvider>
      );
      
      expect(screen.getByLabelText('Переключить тему')).toBeInTheDocument();
    });

    it('should show label when showLabel is true', () => {
      render(
        <ThemeProvider>
          <ThemeToggle showLabel />
        </ThemeProvider>
      );
      
      expect(screen.getByText('Светлая тема')).toBeInTheDocument();
    });

    it('should toggle theme on click', async () => {
      render(
        <ThemeProvider>
          <ThemeToggle showLabel />
        </ThemeProvider>
      );
      
      const button = screen.getByLabelText('Переключить тему');
      
      // Initially light theme
      expect(screen.getByText('Светлая тема')).toBeInTheDocument();
      
      // Click to toggle
      fireEvent.click(button);
      
      // Should switch to dark theme
      await waitFor(() => {
        expect(screen.getByText('Темная тема')).toBeInTheDocument();
      });
    });

    it('should display sun icon in light mode', () => {
      render(
        <ThemeProvider>
          <ThemeToggle />
        </ThemeProvider>
      );
      
      const button = screen.getByLabelText('Переключить тему');
      const svg = button.querySelector('svg');
      
      expect(svg).toBeInTheDocument();
      // Sun icon has fillRule and clipRule
      expect(svg?.querySelector('path')).toHaveAttribute('fillRule');
    });

    it('should display moon icon in dark mode', async () => {
      render(
        <ThemeProvider defaultTheme="dark">
          <ThemeToggle />
        </ThemeProvider>
      );
      
      await waitFor(() => {
        const button = screen.getByLabelText('Переключить тему');
        const svg = button.querySelector('svg');
        expect(svg).toBeInTheDocument();
      });
    });

    it('should apply size classes correctly', () => {
      const { rerender } = render(
        <ThemeProvider>
          <ThemeToggle size="sm" />
        </ThemeProvider>
      );
      
      expect(screen.getByLabelText('Переключить тему')).toHaveClass('w-12');
      
      rerender(
        <ThemeProvider>
          <ThemeToggle size="lg" />
        </ThemeProvider>
      );
      
      expect(screen.getByLabelText('Переключить тему')).toHaveClass('w-16');
    });

    it('should apply custom className', () => {
      render(
        <ThemeProvider>
          <ThemeToggle className="custom-class" />
        </ThemeProvider>
      );
      
      expect(screen.getByLabelText('Переключить тему').parentElement).toHaveClass('custom-class');
    });

    it('should have proper ARIA attributes', () => {
      render(
        <ThemeProvider>
          <ThemeToggle />
        </ThemeProvider>
      );
      
      const button = screen.getByLabelText('Переключить тему');
      
      expect(button).toHaveAttribute('aria-label', 'Переключить тему');
      expect(button).toHaveAttribute('aria-pressed');
    });

    it('should update aria-pressed on theme change', async () => {
      render(
        <ThemeProvider>
          <ThemeToggle />
        </ThemeProvider>
      );
      
      const button = screen.getByLabelText('Переключить тему');
      
      // Initially light mode (aria-pressed="false")
      expect(button).toHaveAttribute('aria-pressed', 'false');
      
      // Click to toggle
      fireEvent.click(button);
      
      // Should update to aria-pressed="true" in dark mode
      await waitFor(() => {
        expect(button).toHaveAttribute('aria-pressed', 'true');
      });
    });
  });

  describe('CompactThemeToggle', () => {
    it('should render compact toggle button', () => {
      render(
        <ThemeProvider>
          <CompactThemeToggle />
        </ThemeProvider>
      );
      
      expect(screen.getByLabelText('Переключить тему')).toBeInTheDocument();
    });

    it('should toggle theme on click', async () => {
      render(
        <ThemeProvider>
          <CompactThemeToggle />
        </ThemeProvider>
      );
      
      const button = screen.getByLabelText('Переключить тему');
      
      // Initially light theme
      expect(document.documentElement.classList.contains('dark')).toBe(false);
      
      // Click to toggle
      fireEvent.click(button);
      
      // Should switch to dark theme
      await waitFor(() => {
        expect(document.documentElement.classList.contains('dark')).toBe(true);
      });
    });

    it('should apply custom className', () => {
      render(
        <ThemeProvider>
          <CompactThemeToggle className="custom-compact" />
        </ThemeProvider>
      );
      
      expect(screen.getByLabelText('Переключить тему')).toHaveClass('custom-compact');
    });
  });

  describe('ThemeToggleWithText', () => {
    it('should render both light and dark buttons', () => {
      render(
        <ThemeProvider>
          <ThemeToggleWithText />
        </ThemeProvider>
      );
      
      expect(screen.getByText(/Светлая/)).toBeInTheDocument();
      expect(screen.getByText(/Темная/)).toBeInTheDocument();
    });

    it('should highlight active theme button', () => {
      render(
        <ThemeProvider>
          <ThemeToggleWithText />
        </ThemeProvider>
      );
      
      const lightButton = screen.getByText(/Светлая/);
      const darkButton = screen.getByText(/Темная/);
      
      // Light should be active (has bg-action-primary)
      expect(lightButton).toHaveClass('bg-action-primary');
      expect(darkButton).not.toHaveClass('bg-action-primary');
    });

    it('should switch theme when clicking dark button', async () => {
      render(
        <ThemeProvider>
          <ThemeToggleWithText />
        </ThemeProvider>
      );
      
      const darkButton = screen.getByText(/Темная/);
      
      fireEvent.click(darkButton);
      
      await waitFor(() => {
        expect(darkButton).toHaveClass('bg-action-primary');
        expect(screen.getByText(/Светлая/)).not.toHaveClass('bg-action-primary');
      });
    });

    it('should switch theme when clicking light button', async () => {
      render(
        <ThemeProvider defaultTheme="dark">
          <ThemeToggleWithText />
        </ThemeProvider>
      );
      
      const lightButton = screen.getByText(/Светлая/);
      
      fireEvent.click(lightButton);
      
      await waitFor(() => {
        expect(lightButton).toHaveClass('bg-action-primary');
        expect(screen.getByText(/Темная/)).not.toHaveClass('bg-action-primary');
      });
    });
  });

  describe('Theme Persistence', () => {
    it('should persist theme choice to localStorage', async () => {
      render(
        <ThemeProvider>
          <ThemeToggle />
        </ThemeProvider>
      );
      
      const button = screen.getByLabelText('Переключить тему');
      fireEvent.click(button);
      
      await waitFor(() => {
        expect(localStorage.getItem('fckfsh-theme-mode')).toBe('dark');
      });
    });

    it('should restore persisted theme on mount', () => {
      localStorage.setItem('fckfsh-theme-mode', 'dark');
      
      render(
        <ThemeProvider>
          <ThemeToggle showLabel />
        </ThemeProvider>
      );
      
      expect(screen.getByText('Темная тема')).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('should be keyboard accessible', async () => {
      render(
        <ThemeProvider>
          <ThemeToggle />
        </ThemeProvider>
      );
      
      const button = screen.getByLabelText('Переключить тему');
      
      // Focus the button
      button.focus();
      expect(button).toHaveFocus();
      
      // Press Enter
      fireEvent.keyDown(button, { key: 'Enter', code: 'Enter' });
      
      await waitFor(() => {
        expect(document.documentElement.classList.contains('dark')).toBe(true);
      });
    });

    it('should have focus ring', () => {
      render(
        <ThemeProvider>
          <ThemeToggle />
        </ThemeProvider>
      );
      
      const button = screen.getByLabelText('Переключить тему');
      
      // Check for focus ring classes
      expect(button).toHaveClass('focus:outline-none');
      expect(button).toHaveClass('focus:ring-2');
    });
  });
});

