/**
 * Token Utility Functions
 * 
 * Provides functions for accessing and using design tokens throughout the application.
 * All functions follow the contracts defined in contracts/theme-tokens.schema.ts
 * 
 * @module shared/lib/token-utils
 */

import {
  lightThemeTokens,
  darkThemeTokens,
  type TokenDefinition,
  type TokenCategory,
  type TokenName,
  type ThemeConfiguration,
} from '@/shared/config/theme-tokens';

// ============================================================================
// STATE MANAGEMENT
// ============================================================================

let activeThemeId: 'light' | 'dark' = 'light';

const themeConfigurations: Record<'light' | 'dark', ThemeConfiguration> = {
  light: {
    id: 'light',
    tokens: lightThemeTokens,
    isActive: true,
    metadata: {
      displayName: 'Light Theme',
      description: 'Default light theme for fckfsh application',
      createdAt: new Date('2025-10-29'),
      lastModified: new Date('2025-10-29'),
    },
  },
  dark: {
    id: 'dark',
    tokens: darkThemeTokens,
    isActive: false,
    metadata: {
      displayName: 'Dark Theme',
      description: 'Dark theme (infrastructure only - not implemented)',
      createdAt: new Date('2025-10-29'),
      lastModified: new Date('2025-10-29'),
    },
  },
};

// ============================================================================
// TOKEN ACCESS FUNCTIONS
// ============================================================================

/**
 * Get token value for current active theme
 * 
 * @param tokenName - Semantic token name
 * @returns CSS color value
 * @throws Error if token doesn't exist in active theme
 */
export function getTokenValue(tokenName: string): string {
  const activeTheme = themeConfigurations[activeThemeId];
  const token = activeTheme.tokens[tokenName];
  
  if (!token) {
    throw new Error(`Token "${tokenName}" not found in ${activeThemeId} theme`);
  }
  
  return token.value;
}

/**
 * Get all tokens for a specific category
 * 
 * @param category - Token category to filter by
 * @returns Record of token names to their definitions
 */
export function getTokensByCategory(category: TokenCategory): Record<string, TokenDefinition> {
  const activeTheme = themeConfigurations[activeThemeId];
  const result: Record<string, TokenDefinition> = {};
  
  Object.entries(activeTheme.tokens).forEach(([name, definition]) => {
    if (definition.category === category) {
      result[name] = definition;
    }
  });
  
  return result;
}

/**
 * Get Tailwind utility class name for a token
 * 
 * @param tokenName - Semantic token name
 * @returns Tailwind utility class
 * @throws Error if token doesn't exist
 */
export function getTailwindClass(tokenName: string): string {
  const activeTheme = themeConfigurations[activeThemeId];
  const token = activeTheme.tokens[tokenName];
  
  if (!token) {
    throw new Error(`Token "${tokenName}" not found in ${activeThemeId} theme`);
  }
  
  // Extract CSS property prefix from token name
  // e.g., "text-primary" → "text", "bg-surface" → "bg", "border-default" → "border"
  const prefix = tokenName.split('-')[0];
  
  return `${prefix}-${tokenName}`;
}

/**
 * Validate if token exists in current active theme
 * 
 * @param tokenName - Token name to validate
 * @returns true if token exists, false otherwise
 */
export function isValidToken(tokenName: string): boolean {
  if (typeof tokenName !== 'string' || !tokenName) {
    return false;
  }
  
  const activeTheme = themeConfigurations[activeThemeId];
  return tokenName in activeTheme.tokens;
}

/**
 * Get CSS custom property name for a token
 * 
 * @param tokenName - Semantic token name
 * @returns CSS custom property name
 * @throws Error if token doesn't exist
 */
export function getCSSVariable(tokenName: string): string {
  const activeTheme = themeConfigurations[activeThemeId];
  const token = activeTheme.tokens[tokenName];
  
  if (!token) {
    throw new Error(`Token "${tokenName}" not found in ${activeThemeId} theme`);
  }
  
  return token.cssVariable || `--color-${tokenName}`;
}

/**
 * Get all token names for current active theme
 * 
 * @returns Array of all token names
 */
export function getAllTokenNames(): string[] {
  const activeTheme = themeConfigurations[activeThemeId];
  return Object.keys(activeTheme.tokens);
}

// ============================================================================
// TAILWIND INTEGRATION
// ============================================================================

/**
 * Generate Tailwind CSS theme extension from current tokens
 * 
 * @returns Tailwind theme configuration object
 */
export function generateTailwindTheme(): { colors: Record<string, string>; extend?: any } {
  const activeTheme = themeConfigurations[activeThemeId];
  const colors: Record<string, string> = {};
  
  Object.entries(activeTheme.tokens).forEach(([name, definition]) => {
    colors[name] = definition.value;
  });
  
  return {
    colors,
    extend: {},
  };
}

/**
 * Inject CSS custom properties into document root
 * 
 * @param themeId - Theme to inject ('light' or 'dark')
 */
export function injectCSSVariables(themeId: 'light' | 'dark'): void {
  if (typeof document === 'undefined') {
    return; // SSR safety
  }
  
  const theme = themeConfigurations[themeId];
  const root = document.documentElement;
  
  Object.entries(theme.tokens).forEach(([name, definition]) => {
    const cssVar = definition.cssVariable || `--color-${name}`;
    root.style.setProperty(cssVar, definition.value);
  });
}

/**
 * Remove all CSS custom properties from document root
 */
export function removeCSSVariables(): void {
  if (typeof document === 'undefined') {
    return; // SSR safety
  }
  
  const root = document.documentElement;
  const allTokens = getAllTokenNames();
  
  allTokens.forEach(name => {
    const cssVar = `--color-${name}`;
    root.style.removeProperty(cssVar);
  });
}

// ============================================================================
// THEME SWITCHING
// ============================================================================

/**
 * Get currently active theme ID
 * 
 * @returns Active theme identifier
 */
export function getActiveTheme(): 'light' | 'dark' {
  return activeThemeId;
}

/**
 * Switch active theme
 * 
 * @param themeId - Theme to activate
 * @throws Error if theme doesn't exist or is not fully implemented
 */
export function switchTheme(themeId: 'light' | 'dark'): void {
  if (themeId === 'dark') {
    throw new Error('Dark theme is not yet implemented. Use switchTheme("light") only.');
  }
  
  if (!themeConfigurations[themeId]) {
    throw new Error(`Theme "${themeId}" does not exist`);
  }
  
  // Update active theme
  activeThemeId = themeId;
  
  // Update theme configurations
  Object.values(themeConfigurations).forEach(config => {
    config.isActive = config.id === themeId;
  });
  
  // Inject new CSS variables
  injectCSSVariables(themeId);
}

// ============================================================================
// VALIDATION
// ============================================================================

/**
 * Validate token definition structure
 * 
 * @param token - Token definition to validate
 * @returns true if valid, false otherwise
 */
export function validateTokenDefinition(token: TokenDefinition): boolean {
  // Check required properties
  if (!token.value || !token.description || !token.category) {
    return false;
  }
  
  // Validate description is not empty
  if (token.description.trim().length === 0) {
    return false;
  }
  
  // Validate category
  const validCategories: TokenCategory[] = ['text', 'background', 'border', 'surface', 'semantic', 'opacity'];
  if (!validCategories.includes(token.category)) {
    return false;
  }
  
  // Validate color value (basic check)
  if (!isValidCSSColor(token.value)) {
    return false;
  }
  
  return true;
}

/**
 * Validate token name follows naming convention
 * 
 * @param tokenName - Token name to validate
 * @returns true if follows convention, false otherwise
 */
export function validateTokenName(tokenName: string): boolean {
  if (!tokenName || typeof tokenName !== 'string') {
    return false;
  }
  
  // Pattern: lowercase letters and hyphens only, must start and end with letter
  const pattern = /^[a-z]+(-[a-z]+)+$/;
  
  if (!pattern.test(tokenName)) {
    return false;
  }
  
  // Should not contain dots (hierarchical), underscores, or special prefixes
  if (tokenName.includes('.') || tokenName.includes('_') || tokenName.startsWith('--') || tokenName.startsWith('$')) {
    return false;
  }
  
  return true;
}

/**
 * Check if a string is a valid CSS color
 * 
 * @param color - Color string to validate
 * @returns true if valid CSS color, false otherwise
 */
function isValidCSSColor(color: string): boolean {
  // Basic validation for hex, rgb, rgba
  const hexPattern = /^#[0-9A-Fa-f]{6}$/;
  const rgbPattern = /^rgb\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*\)$/;
  const rgbaPattern = /^rgba\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*,\s*[\d.]+\s*\)$/;
  
  return hexPattern.test(color) || rgbPattern.test(color) || rgbaPattern.test(color);
}

// ============================================================================
// EXPORTS
// ============================================================================

export default {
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
};
