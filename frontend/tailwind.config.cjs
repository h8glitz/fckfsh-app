/** @type {import('tailwindcss').Config} */

// Import design tokens for type-safe theme configuration
const designTokens = require('./src/shared/config/design-tokens.ts');

// Import theme tokens for color system
const { lightThemeTokens, darkThemeTokens } = require('./src/shared/config/theme-tokens.ts');

// Convert theme tokens to CSS variable references for dynamic theming
// This allows colors to change when theme switches without page reload
const themeColors = {};
Object.entries(lightThemeTokens).forEach(([name, definition]) => {
  // Use CSS variable reference instead of static value
  themeColors[name] = `var(${definition.cssVariable})`;
});

module.exports = {
  // Enable dark mode via class strategy
  darkMode: 'class',
  
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    // Override default breakpoints with design tokens
    screens: {
      sm: designTokens.breakpoints.sm,   // 320px
      md: designTokens.breakpoints.md,   // 768px
      lg: designTokens.breakpoints.lg,   // 1024px
      xl: designTokens.breakpoints.xl,   // 1440px
      '2xl': designTokens.breakpoints['2xl'], // 1600px
    },
    extend: {
      // ======================================================================
      // DESIGN SYSTEM TOKENS (from design-tokens.ts)
      // ======================================================================
      
      // Spacing tokens (p-md, m-lg, gap-sm, etc.)
      spacing: {
        xs: designTokens.spacing.xs,     // 4px
        sm: designTokens.spacing.sm,     // 8px
        md: designTokens.spacing.md,     // 16px
        lg: designTokens.spacing.lg,     // 24px
        xl: designTokens.spacing.xl,     // 32px
        '2xl': designTokens.spacing['2xl'], // 48px
        '3xl': designTokens.spacing['3xl'], // 64px
      },
      
      // Typography tokens (text-lg, font-semibold, leading-normal)
      fontSize: designTokens.typography.fontSize,
      fontWeight: designTokens.typography.fontWeight,
      lineHeight: designTokens.typography.lineHeight,
      
      // Color tokens (bg-brand-primary, border-neutral-300)
      colors: {
        // Theme tokens (NEW - semantic color system)
        ...themeColors,
        // FCKFSH brand colors (static)
        brand: designTokens.brandColors,
        // Neutral colors
        neutral: designTokens.neutralColors,
        // Rarity colors (for shop items)
        rarity: designTokens.rarityColors,
        // Brand stats colors (reputation, profitability, innovation)
        'brand-stats': designTokens.brandStatsColors,
      },
      
      // Shadow tokens (shadow-medium, shadow-large)
      boxShadow: designTokens.shadows,
      
      // Border radius tokens (rounded-md, rounded-lg, rounded-full)
      borderRadius: designTokens.borderRadius,
      
      // Container max-widths (responsive)
      maxWidth: {
        'container-sm': designTokens.containerMaxWidth.sm,
        'container-md': designTokens.containerMaxWidth.md,
        'container-lg': designTokens.containerMaxWidth.lg,
        'container-xl': designTokens.containerMaxWidth.xl,
      },
      
      // ======================================================================
      // EXISTING CUSTOM TOKENS (preserved)
      // ======================================================================
      
      fontFamily: {
        'gill-light': ['gill-light', 'sans-serif'],
        'gill-semibold': ['gill-semibold', 'sans-serif'],
        'gill-bold': ['gill-bold', 'sans-serif'],
        'gill-condensed-black': ['gill-condensed-black', 'sans-serif'],
      },
      animation: {
        drop: 'drop 2.5s linear forwards',
        'fade-in-out': 'fade-in-out 1s ease-out forwards',
        'screen-shake': 'screen-shake 0.5s ease-out forwards',
      },
      keyframes: {
        drop: {
          to: { transform: 'translateY(calc(100vh + 25vw))' },
        },
        'fade-in-out': {
          '0%': { opacity: 0, transform: 'scale(1)' },
          '20%': { opacity: 1, transform: 'scale(1.02)' },
          '80%': { opacity: 1, transform: 'scale(1.02)' },
          '100%': { opacity: 0, transform: 'scale(1)' },
        },
        'screen-shake': {
          '0%, 100%': { transform: 'translateX(0)' },
          '10%, 30%, 50%, 70%, 90%': { transform: 'translateX(-5px)' },
          '20%, 40%, 60%, 80%': { transform: 'translateX(5px)' },
        },
      },
    },
  },
  plugins: [
    // Custom plugin for orientation-aware responsive utilities
    function({ addVariant }) {
      // Add portrait/landscape variants (md:portrait:, md:landscape:)
      addVariant('portrait', '@media (orientation: portrait)');
      addVariant('landscape', '@media (orientation: landscape)');
    },
  ],
} 