/**
 * Contract Tests: Theme Manager
 * 
 * Tests the Theme Manager class and its integration
 * 
 * @see specs/009-fix-theme-tokenization - Dark Theme Implementation
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { getThemeManager, ThemeManager } from '@/shared/lib/theme-manager';

describe('ThemeManager', () => {
  let themeManager: ThemeManager;

  beforeEach(() => {
    // Reset localStorage before each test
    localStorage.clear();
    
    // Get fresh instance
    themeManager = getThemeManager();
    
    // Reset to light theme
    themeManager.setTheme('light', false);
  });

  afterEach(() => {
    localStorage.clear();
  });

  describe('Singleton Pattern', () => {
    it('should return the same instance', () => {
      const instance1 = getThemeManager();
      const instance2 = getThemeManager();
      
      expect(instance1).toBe(instance2);
    });
  });

  describe('getTheme()', () => {
    it('should return current theme', () => {
      expect(themeManager.getTheme()).toBe('light');
      
      themeManager.setTheme('dark');
      expect(themeManager.getTheme()).toBe('dark');
    });
  });

  describe('setTheme()', () => {
    it('should set theme to dark', () => {
      themeManager.setTheme('dark');
      
      expect(themeManager.getTheme()).toBe('dark');
      expect(document.documentElement.classList.contains('dark')).toBe(true);
    });

    it('should set theme to light', () => {
      themeManager.setTheme('dark');
      themeManager.setTheme('light');
      
      expect(themeManager.getTheme()).toBe('light');
      expect(document.documentElement.classList.contains('dark')).toBe(false);
    });

    it('should save theme to localStorage by default', () => {
      themeManager.setTheme('dark');
      
      expect(localStorage.getItem('fckfsh-theme-mode')).toBe('dark');
    });

    it('should not save theme when save=false', () => {
      themeManager.setTheme('dark', false);
      
      expect(localStorage.getItem('fckfsh-theme-mode')).toBeNull();
    });

    it('should apply dark class to document', () => {
      themeManager.setTheme('dark');
      
      expect(document.documentElement.classList.contains('dark')).toBe(true);
    });

    it('should remove dark class when setting light theme', () => {
      themeManager.setTheme('dark');
      themeManager.setTheme('light');
      
      expect(document.documentElement.classList.contains('dark')).toBe(false);
    });
  });

  describe('toggleTheme()', () => {
    it('should toggle from light to dark', () => {
      themeManager.setTheme('light');
      themeManager.toggleTheme();
      
      expect(themeManager.getTheme()).toBe('dark');
    });

    it('should toggle from dark to light', () => {
      themeManager.setTheme('dark');
      themeManager.toggleTheme();
      
      expect(themeManager.getTheme()).toBe('light');
    });
  });

  describe('isDark()', () => {
    it('should return true when dark theme is active', () => {
      themeManager.setTheme('dark');
      
      expect(themeManager.isDark()).toBe(true);
    });

    it('should return false when light theme is active', () => {
      themeManager.setTheme('light');
      
      expect(themeManager.isDark()).toBe(false);
    });
  });

  describe('isLight()', () => {
    it('should return true when light theme is active', () => {
      themeManager.setTheme('light');
      
      expect(themeManager.isLight()).toBe(true);
    });

    it('should return false when dark theme is active', () => {
      themeManager.setTheme('dark');
      
      expect(themeManager.isLight()).toBe(false);
    });
  });

  describe('subscribe()', () => {
    it('should notify listeners on theme change', () => {
      const listener = vi.fn();
      themeManager.subscribe(listener);
      
      themeManager.setTheme('dark');
      
      expect(listener).toHaveBeenCalledWith('dark');
    });

    it('should return unsubscribe function', () => {
      const listener = vi.fn();
      const unsubscribe = themeManager.subscribe(listener);
      
      themeManager.setTheme('dark');
      expect(listener).toHaveBeenCalledTimes(1);
      
      unsubscribe();
      themeManager.setTheme('light');
      
      // Should not be called again after unsubscribe
      expect(listener).toHaveBeenCalledTimes(1);
    });

    it('should handle multiple subscribers', () => {
      const listener1 = vi.fn();
      const listener2 = vi.fn();
      
      themeManager.subscribe(listener1);
      themeManager.subscribe(listener2);
      
      themeManager.setTheme('dark');
      
      expect(listener1).toHaveBeenCalledWith('dark');
      expect(listener2).toHaveBeenCalledWith('dark');
    });
  });

  describe('resetToSystem()', () => {
    it('should remove localStorage preference', () => {
      themeManager.setTheme('dark');
      expect(localStorage.getItem('fckfsh-theme-mode')).toBe('dark');
      
      themeManager.resetToSystem();
      expect(localStorage.getItem('fckfsh-theme-mode')).toBeNull();
    });
  });

  describe('DOM Manipulation', () => {
    it('should apply dark class on theme change', () => {
      themeManager.setTheme('dark');
      
      expect(document.documentElement.classList.contains('dark')).toBe(true);
    });

    it('should remove dark class when switching to light', () => {
      themeManager.setTheme('dark');
      themeManager.setTheme('light');
      
      expect(document.documentElement.classList.contains('dark')).toBe(false);
    });
  });

  describe('Persistence', () => {
    it('should restore theme from localStorage on init', () => {
      // Set theme in localStorage
      localStorage.setItem('fckfsh-theme-mode', 'dark');
      
      // Create new instance (simulates page reload)
      const newManager = new ThemeManager();
      
      expect(newManager.getTheme()).toBe('dark');
    });
  });
});

