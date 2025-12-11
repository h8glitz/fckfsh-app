/**
 * Theme Token System - Contract Tests
 * 
 * These tests define the contract for the theme tokenization system.
 * They MUST fail until implementation is complete (TDD approach).
 * 
 * @module tests/contract/theme-tokens
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import {
  getTokenValue,
  getTokensByCategory,
  getTailwindClass,
  isValidToken,
  getCSSVariable,
  getAllTokenNames,
  generateTailwindTheme,
  injectCSSVariables,
  removeCSSVariables,
  getActiveTheme,
  switchTheme,
  validateTokenDefinition,
  validateTokenName,
} from '@/shared/lib/token-utils';

describe('Theme Token System - Contract Tests', () => {
  describe('getTokenValue', () => {
    it('should return valid CSS color value for valid token', () => {
      const value = getTokenValue('text-primary');
      expect(value).toMatch(/^#[0-9A-Fa-f]{6}$/); // Valid hex color
      expect(typeof value).toBe('string');
    });

    it('should throw error for invalid token', () => {
      expect(() => getTokenValue('invalid-token')).toThrow();
      expect(() => getTokenValue('')).toThrow();
    });

    it('should return consistent value for same token', () => {
      const value1 = getTokenValue('text-primary');
      const value2 = getTokenValue('text-primary');
      expect(value1).toBe(value2);
    });
  });

  describe('getTokensByCategory', () => {
    it('should return all text tokens', () => {
      const tokens = getTokensByCategory('text');
      expect(Object.keys(tokens).length).toBeGreaterThan(0);
      expect(Object.keys(tokens).every(key => key.startsWith('text-'))).toBe(true);
      
      // Verify token structure
      const firstToken = Object.values(tokens)[0];
      expect(firstToken).toHaveProperty('value');
      expect(firstToken).toHaveProperty('description');
      expect(firstToken).toHaveProperty('category');
      expect(firstToken.category).toBe('text');
    });

    it('should return all background tokens', () => {
      const tokens = getTokensByCategory('background');
      expect(Object.keys(tokens).length).toBeGreaterThan(0);
      expect(Object.keys(tokens).every(key => key.startsWith('bg-'))).toBe(true);
    });

    it('should return empty object for category with no tokens', () => {
      // Assuming 'nonexistent' is not a category
      const tokens = getTokensByCategory('nonexistent' as any);
      expect(tokens).toEqual({});
    });

    it('should include all required properties in TokenDefinition', () => {
      const tokens = getTokensByCategory('text');
      const firstToken = Object.values(tokens)[0];
      
      expect(firstToken).toHaveProperty('value');
      expect(firstToken).toHaveProperty('description');
      expect(firstToken).toHaveProperty('category');
      expect(typeof firstToken.value).toBe('string');
      expect(typeof firstToken.description).toBe('string');
    });
  });

  describe('getTailwindClass', () => {
    it('should generate correct Tailwind class for text token', () => {
      const className = getTailwindClass('text-primary');
      expect(className).toBe('text-text-primary');
    });

    it('should generate correct Tailwind class for background token', () => {
      const className = getTailwindClass('bg-surface');
      expect(className).toBe('bg-bg-surface');
    });

    it('should generate correct Tailwind class for border token', () => {
      const className = getTailwindClass('border-default');
      expect(className).toBe('border-border-default');
    });

    it('should throw error for non-existent token', () => {
      expect(() => getTailwindClass('nonexistent-token')).toThrow();
    });

    it('should return consistent class for same token', () => {
      const class1 = getTailwindClass('text-primary');
      const class2 = getTailwindClass('text-primary');
      expect(class1).toBe(class2);
    });
  });

  describe('isValidToken', () => {
    it('should return true for valid tokens', () => {
      expect(isValidToken('text-primary')).toBe(true);
      expect(isValidToken('bg-surface')).toBe(true);
      expect(isValidToken('border-default')).toBe(true);
    });

    it('should return false for invalid tokens', () => {
      expect(isValidToken('nonexistent-token')).toBe(false);
      expect(isValidToken('')).toBe(false);
      expect(isValidToken('invalid token with spaces')).toBe(false);
    });

    it('should handle edge cases', () => {
      expect(isValidToken(null as any)).toBe(false);
      expect(isValidToken(undefined as any)).toBe(false);
      expect(isValidToken(123 as any)).toBe(false);
    });
  });

  describe('getCSSVariable', () => {
    it('should generate correct CSS variable name for text token', () => {
      const cssVar = getCSSVariable('text-primary');
      expect(cssVar).toBe('--color-text-primary');
    });

    it('should generate correct CSS variable name for background token', () => {
      const cssVar = getCSSVariable('bg-surface');
      expect(cssVar).toBe('--color-bg-surface');
    });

    it('should throw error for non-existent token', () => {
      expect(() => getCSSVariable('nonexistent-token')).toThrow();
    });

    it('should follow naming pattern consistently', () => {
      const cssVar = getCSSVariable('border-default');
      expect(cssVar).toMatch(/^--color-/);
      expect(cssVar).toBe('--color-border-default');
    });
  });

  describe('getAllTokenNames', () => {
    it('should return array of all token names', () => {
      const names = getAllTokenNames();
      expect(Array.isArray(names)).toBe(true);
      expect(names.length).toBeGreaterThan(0);
    });

    it('should include core required tokens', () => {
      const names = getAllTokenNames();
      expect(names).toContain('text-primary');
      expect(names).toContain('bg-surface');
      expect(names).toContain('border-default');
    });

    it('should return unique token names only', () => {
      const names = getAllTokenNames();
      const uniqueNames = [...new Set(names)];
      expect(names.length).toBe(uniqueNames.length);
    });

    it('should return only valid token names', () => {
      const names = getAllTokenNames();
      names.forEach(name => {
        expect(typeof name).toBe('string');
        expect(name.length).toBeGreaterThan(0);
        expect(isValidToken(name)).toBe(true);
      });
    });
  });

  describe('generateTailwindTheme', () => {
    it('should return object with colors property', () => {
      const theme = generateTailwindTheme();
      expect(theme).toHaveProperty('colors');
      expect(typeof theme.colors).toBe('object');
    });

    it('should include all tokens in theme', () => {
      const theme = generateTailwindTheme();
      const tokenNames = getAllTokenNames();
      
      tokenNames.forEach(name => {
        expect(theme.colors).toHaveProperty(name);
      });
    });

    it('should generate valid Tailwind color configuration', () => {
      const theme = generateTailwindTheme();
      expect(theme.colors).toHaveProperty('text-primary');
      expect(theme.colors).toHaveProperty('bg-surface');
      expect(theme.colors).toHaveProperty('border-default');
      
      // Verify color values are valid CSS colors
      Object.values(theme.colors).forEach(value => {
        expect(typeof value).toBe('string');
        expect(value.length).toBeGreaterThan(0);
      });
    });

    it('should be serializable to JSON', () => {
      const theme = generateTailwindTheme();
      expect(() => JSON.stringify(theme)).not.toThrow();
      
      const json = JSON.stringify(theme);
      const parsed = JSON.parse(json);
      expect(parsed).toEqual(theme);
    });
  });

  describe('injectCSSVariables', () => {
    afterEach(() => {
      removeCSSVariables();
    });

    it('should inject CSS custom properties for light theme', () => {
      injectCSSVariables('light');
      
      const root = document.documentElement;
      const primaryText = root.style.getPropertyValue('--color-text-primary');
      
      expect(primaryText).toBeTruthy();
      expect(primaryText.length).toBeGreaterThan(0);
    });

    it('should set properties on document.documentElement', () => {
      injectCSSVariables('light');
      
      const root = document.documentElement;
      const bgSurface = root.style.getPropertyValue('--color-bg-surface');
      
      expect(bgSurface).toBeTruthy();
    });

    it('should override existing properties with same name', () => {
      const root = document.documentElement;
      root.style.setProperty('--color-text-primary', '#999999');
      
      injectCSSVariables('light');
      
      const newValue = root.style.getPropertyValue('--color-text-primary');
      expect(newValue).not.toBe('#999999');
    });

    it('should inject all tokens as CSS variables', () => {
      injectCSSVariables('light');
      
      const root = document.documentElement;
      const tokenNames = getAllTokenNames();
      
      tokenNames.forEach(name => {
        const cssVar = `--color-${name}`;
        const value = root.style.getPropertyValue(cssVar);
        expect(value).toBeTruthy();
      });
    });
  });

  describe('removeCSSVariables', () => {
    beforeEach(() => {
      injectCSSVariables('light');
    });

    it('should remove all --color-* custom properties', () => {
      const root = document.documentElement;
      
      // Verify variables exist
      expect(root.style.getPropertyValue('--color-text-primary')).toBeTruthy();
      
      removeCSSVariables();
      
      // Verify variables removed
      expect(root.style.getPropertyValue('--color-text-primary')).toBe('');
    });

    it('should not affect other CSS variables', () => {
      const root = document.documentElement;
      root.style.setProperty('--custom-var', 'test-value');
      
      removeCSSVariables();
      
      expect(root.style.getPropertyValue('--custom-var')).toBe('test-value');
    });

    it('should handle case where no variables exist', () => {
      removeCSSVariables();
      removeCSSVariables(); // Should not throw
      
      expect(true).toBe(true); // If we get here, it didn't throw
    });
  });

  describe('getActiveTheme', () => {
    it('should return light or dark', () => {
      const theme = getActiveTheme();
      expect(['light', 'dark']).toContain(theme);
    });

    it('should return light by default', () => {
      const theme = getActiveTheme();
      expect(theme).toBe('light');
    });

    it('should match theme used by getTokenValue', () => {
      const activeTheme = getActiveTheme();
      expect(activeTheme).toBe('light');
      
      // getTokenValue should use the same theme
      const value = getTokenValue('text-primary');
      expect(value).toBeTruthy();
    });
  });

  describe('switchTheme', () => {
    it('should throw error for dark theme (not implemented)', () => {
      expect(() => switchTheme('dark')).toThrow();
    });

    it('should succeed for light theme', () => {
      expect(() => switchTheme('light')).not.toThrow();
    });

    it('should update getActiveTheme return value', () => {
      switchTheme('light');
      expect(getActiveTheme()).toBe('light');
    });

    it('should inject new CSS variables when switching', () => {
      removeCSSVariables();
      
      switchTheme('light');
      
      const root = document.documentElement;
      const value = root.style.getPropertyValue('--color-text-primary');
      expect(value).toBeTruthy();
    });
  });

  describe('validateTokenDefinition', () => {
    it('should return true for valid TokenDefinition', () => {
      const valid = {
        value: '#000000',
        description: 'Primary text color',
        category: 'text' as const,
      };
      
      expect(validateTokenDefinition(valid)).toBe(true);
    });

    it('should return false if value is invalid CSS color', () => {
      const invalid = {
        value: 'not-a-color',
        description: 'Test',
        category: 'text' as const,
      };
      
      expect(validateTokenDefinition(invalid)).toBe(false);
    });

    it('should return false if category is invalid', () => {
      const invalid = {
        value: '#000000',
        description: 'Test',
        category: 'invalid-category' as any,
      };
      
      expect(validateTokenDefinition(invalid)).toBe(false);
    });

    it('should return false if description is empty', () => {
      const invalid = {
        value: '#000000',
        description: '',
        category: 'text' as const,
      };
      
      expect(validateTokenDefinition(invalid)).toBe(false);
    });
  });

  describe('validateTokenName', () => {
    it('should return true for valid flat semantic names', () => {
      expect(validateTokenName('text-primary')).toBe(true);
      expect(validateTokenName('bg-surface')).toBe(true);
      expect(validateTokenName('border-default')).toBe(true);
      expect(validateTokenName('text-secondary')).toBe(true);
    });

    it('should return false for hierarchical names', () => {
      expect(validateTokenName('color.text.primary')).toBe(false);
      expect(validateTokenName('theme/text/primary')).toBe(false);
    });

    it('should return false for prefixed names', () => {
      expect(validateTokenName('--text-primary')).toBe(false);
      expect(validateTokenName('$text-primary')).toBe(false);
    });

    it('should return false for invalid characters', () => {
      expect(validateTokenName('Text-Primary')).toBe(false); // Uppercase
      expect(validateTokenName('text primary')).toBe(false); // Space
      expect(validateTokenName('text_primary')).toBe(false); // Underscore
    });

    it('should return false for empty or malformed names', () => {
      expect(validateTokenName('')).toBe(false);
      expect(validateTokenName('-text')).toBe(false);
      expect(validateTokenName('text-')).toBe(false);
    });
  });
});
