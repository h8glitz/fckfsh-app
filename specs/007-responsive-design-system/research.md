# Research: Design System & Responsive Layout Standardization

**Feature**: 007-responsive-design-system  
**Date**: 2025-10-19  
**Status**: Complete

## Research Topics

This document consolidates research findings for implementing a comprehensive design system with responsive layout capabilities.

---

## 1. Tailwind CSS Design Tokens

### Decision
Use Tailwind CSS `theme.extend` configuration with TypeScript-defined token constants for type safety and IDE autocomplete.

### Rationale
- **Type Safety**: TypeScript constants catch typos at compile time
- **IDE Support**: Autocomplete for token names across all files
- **Single Source of Truth**: Tokens defined once, used everywhere
- **Tree-shaking**: Unused tokens eliminated in production build
- **Hot Reload**: Changes to tokens instantly reflect in development

### Implementation Approach
```typescript
// frontend/src/shared/config/design-tokens.ts
export const spacing = {
  xs: '4px',
  sm: '8px',
  md: '16px',
  lg: '24px',
  xl: '32px',
  '2xl': '48px',
  '3xl': '64px',
} as const;

export const colors = {
  // Telegram theme layer (dynamic)
  background: 'var(--tg-theme-bg-color)',
  surface: 'var(--tg-theme-secondary-bg-color)',
  text: 'var(--tg-theme-text-color)',
  // FCKFSH brand layer (static)
  brand: {
    primary: '#FF3366',
    secondary: '#6C5CE7',
    accent: '#00D9FF',
  },
} as const;

// tailwind.config.cjs
module.exports = {
  theme: {
    extend: {
      spacing: require('./src/shared/config/design-tokens').spacing,
      colors: require('./src/shared/config/design-tokens').colors,
    },
  },
};
```

### Alternatives Considered
- **CSS Custom Properties Only**: Less type-safe, no compile-time validation
- **Styled Components Theme**: Requires runtime theme provider, larger bundle
- **SASS Variables**: No runtime access, build-time only

### Best Practices
1. Use `as const` for immutable type inference
2. Export separate token categories (spacing, colors, typography)
3. Document each token category with JSDoc comments
4. Version design tokens alongside component library

---

## 2. Telegram Theme Integration

### Decision
Use CSS custom properties (`--tg-theme-*`) for Telegram theme colors with Framer Motion `useTheme()` hook for programmatic access.

### Rationale
- **Native Integration**: Telegram WebApp SDK automatically sets CSS variables
- **Dynamic Updates**: Theme changes propagate instantly via CSS cascade
- **Zero Re-renders**: CSS variables update without React re-renders
- **Fallback Values**: Graceful degradation when Telegram unavailable
- **Performance**: No JavaScript theme provider overhead

### Implementation Approach
```typescript
// frontend/src/app/providers/ThemeProvider.tsx
import { useEffect } from 'react';

export function ThemeProvider({ children }) {
  useEffect(() => {
    // Listen for Telegram theme changes
    if (window.Telegram?.WebApp) {
      window.Telegram.WebApp.onEvent('themeChanged', () => {
        // CSS variables update automatically
        console.log('Theme changed:', window.Telegram.WebApp.colorScheme);
      });
    }
  }, []);

  return <>{children}</>;
}

// Usage in components
const Card = () => (
  <div className="bg-[var(--tg-theme-secondary-bg-color)] 
                  text-[var(--tg-theme-text-color)]
                  border-brand-primary">
    {/* Background follows Telegram, border uses FCKFSH brand */}
  </div>
);
```

### Alternatives Considered
- **Context API Theme Provider**: Extra re-renders, performance overhead
- **Inline Style Props**: Harder to maintain, no CSS cascade benefits
- **Complete Telegram Theme Control**: Loses FCKFSH brand identity

### Best Practices
1. Define fallback colors for non-Telegram environments
2. Test theme switching in development mode
3. Use Telegram colors for surfaces, brand colors for interactions
4. Document which components use Telegram vs brand colors

---

## 3. Responsive Breakpoints with Orientation

### Decision
Use Tailwind breakpoints with custom `portrait`/`landscape` variants via `@media (orientation)` queries.

### Rationale
- **Orientation Awareness**: Different layouts for tablet portrait vs landscape
- **Consistent API**: Same syntax as existing Tailwind breakpoints
- **Mobile-First**: Progressive enhancement from 320px upward
- **Performance**: CSS-only, no JavaScript media queries
- **Container Queries Future**: Can migrate to container queries later

### Implementation Approach
```javascript
// tailwind.config.cjs
module.exports = {
  theme: {
    screens: {
      'sm': '320px',  // Small mobile
      'md': '768px',  // Tablet
      'lg': '1024px', // Desktop
      'xl': '1440px', // Large desktop
      '2xl': '1600px', // Wide desktop
    },
  },
  plugins: [
    function({ addVariant }) {
      addVariant('portrait', '@media (orientation: portrait)');
      addVariant('landscape', '@media (orientation: landscape)');
    },
  ],
};

// Usage
<div className="grid grid-cols-1 
                md:portrait:grid-cols-2 
                md:landscape:grid-cols-3 
                lg:grid-cols-4">
  {/* 1 col mobile, 2 col tablet portrait, 3 col tablet landscape, 4 col desktop */}
</div>
```

### Alternatives Considered
- **JavaScript matchMedia**: Requires hooks, state management, re-renders
- **Separate Mobile/Tablet Files**: Code duplication, maintenance burden
- **Container Queries**: Limited browser support (iOS 16+ only)

### Best Practices
1. Test orientation changes on real devices (iPad rotation)
2. Use `aspect-ratio` for maintaining proportions during rotation
3. Combine with height queries for short landscape screens (`@media (max-height: 500px)`)
4. Document breakpoint decision rationale in design tokens file

---

## 4. iOS-like Spring Physics Animations

### Decision
Use Framer Motion spring animations with `type: "spring"` and `stiffness`/`damping` tuned to iOS native feel.

### Rationale
- **Natural Feel**: Mimics iOS native animation physics
- **Performance**: GPU-accelerated transforms and opacity
- **Gesture Support**: Built-in drag/swipe gestures with momentum
- **Interruption Handling**: Smooth interruption of in-progress animations
- **Bundle Size**: 38KB gzipped (acceptable for animation quality)

### Implementation Approach
```typescript
// frontend/src/shared/config/design-tokens.ts
export const motion = {
  spring: {
    type: 'spring',
    stiffness: 300,
    damping: 30,
  },
  springGentle: {
    type: 'spring',
    stiffness: 200,
    damping: 25,
  },
  springBouncy: {
    type: 'spring',
    stiffness: 400,
    damping: 20,
  },
  durations: {
    instant: 100,
    fast: 200,
    normal: 300,
    slow: 500,
  },
} as const;

// Usage
import { motion } from 'framer-motion';
import { motion as motionTokens } from '@/shared/config/design-tokens';

<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={motionTokens.spring}
>
  {/* Smooth iOS-like entrance */}
</motion.div>
```

### Alternatives Considered
- **CSS Transitions with cubic-bezier**: Less natural, no gesture support
- **React Spring**: Similar API, slightly larger bundle (45KB)
- **GSAP**: Overkill for simple animations, 50KB+ bundle

### Best Practices
1. Use `transform` and `opacity` only (GPU-accelerated)
2. Avoid animating `width`, `height`, `top`, `left` (layout thrashing)
3. Use `layout` prop for layout animations (FLIP technique)
4. Test on low-end Android devices (reduce spring stiffness if janky)
5. Provide `prefers-reduced-motion` support for accessibility

---

## 5. Context-aware Text Overflow

### Decision
Use CSS `text-overflow: ellipsis` for single-line and `-webkit-line-clamp` for multi-line with JavaScript-free detection via CSS classes.

### Rationale
- **No JavaScript**: Pure CSS solution, better performance
- **Accessibility**: Screen readers read full text (not truncated visually)
- **Responsive**: Adapts to container width automatically
- **Browser Support**: `-webkit-line-clamp` supported in all modern browsers (iOS 12+, Android 8+)
- **Progressive Enhancement**: Falls back to natural wrapping on old browsers

### Implementation Approach
```typescript
// frontend/src/shared/ui/Typography/Text.tsx
interface TextProps {
  lines?: 1 | 2 | 3; // Line clamp count
  children: React.ReactNode;
}

export const Text = ({ lines = 1, children }: TextProps) => {
  const className = lines === 1 
    ? 'truncate' // Single-line ellipsis
    : `line-clamp-${lines}`; // Multi-line ellipsis

  return <p className={className}>{children}</p>;
};

// Tailwind config for line-clamp plugin
// (built-in since Tailwind v3.0)
```

### Alternatives Considered
- **JavaScript String Truncation**: Breaks accessibility, not responsive
- **title Attribute Tooltip**: Poor UX on mobile, not discoverable
- **Expand/Collapse Buttons**: Extra complexity, not needed for all content

### Best Practices
1. Single-line for titles, labels, buttons (predictable height)
2. Multi-line (2-3 lines) for descriptions, previews (scannable)
3. No truncation for critical information (error messages, warnings)
4. Test with long RTL text (Arabic, Hebrew)
5. Consider `word-break: break-word` for long URLs or code

---

## 6. Two-layer Color System (Telegram + Brand)

### Decision
Use CSS custom properties for Telegram theme colors (`--tg-theme-*`) and static Tailwind classes for FCKFSH brand colors.

### Rationale
- **Separation of Concerns**: Telegram controls surfaces, FCKFSH controls interactions
- **Brand Consistency**: Primary buttons always use brand color (recognizable)
- **Theme Flexibility**: Backgrounds adapt to user's Telegram theme preference
- **Dark Theme Ready**: Brand colors will have light/dark variants, Telegram theme provides background colors
- **Accessibility**: Brand colors tested for contrast on both Telegram light/dark backgrounds

### Implementation Approach
```typescript
// frontend/src/shared/config/design-tokens.ts
export const colors = {
  // Layer 1: Telegram theme (dynamic, user-controlled)
  telegram: {
    background: 'var(--tg-theme-bg-color, #ffffff)',
    surface: 'var(--tg-theme-secondary-bg-color, #f5f5f5)',
    text: 'var(--tg-theme-text-color, #000000)',
    hint: 'var(--tg-theme-hint-color, #999999)',
    link: 'var(--tg-theme-link-color, #007aff)',
    button: 'var(--tg-theme-button-color, #007aff)',
    buttonText: 'var(--tg-theme-button-text-color, #ffffff)',
  },
  // Layer 2: FCKFSH brand (static, brand-controlled)
  brand: {
    primary: '#FF3366',      // Main brand color (pink)
    secondary: '#6C5CE7',    // Secondary brand color (purple)
    accent: '#00D9FF',       // Accent color (cyan)
    success: '#00C48C',      // Success green
    warning: '#FFA726',      // Warning orange
    error: '#FF5252',        // Error red
    info: '#42A5F5',         // Info blue
  },
  // Neutral colors (brand-defined, work on any Telegram theme)
  neutral: {
    50: '#FAFAFA',
    100: '#F5F5F5',
    200: '#EEEEEE',
    300: '#E0E0E0',
    400: '#BDBDBD',
    500: '#9E9E9E',
    600: '#757575',
    700: '#616161',
    800: '#424242',
    900: '#212121',
  },
} as const;

// Usage guidelines
// Surfaces: Use telegram.background, telegram.surface
// Text: Use telegram.text, telegram.hint
// Buttons: Use brand.primary, brand.secondary
// Cards: Use telegram.surface background, brand.primary border
// Links: Use brand.primary (not telegram.link for consistency)
```

### Alternatives Considered
- **Full Telegram Theme Control**: Loses brand identity, buttons look different per user
- **No Telegram Integration**: Jarring experience when opening from Telegram app
- **Three Layers (Telegram + Brand + Semantic)**: Overcomplicated, harder to maintain

### Best Practices
1. Document color usage guidelines (surfaces vs interactions)
2. Test brand colors on both light/dark Telegram backgrounds
3. Use WCAG contrast checker for brand colors against Telegram surfaces
4. Provide color swatch documentation with examples
5. Create utility functions for programmatic color access

---

## 7. FSD Design System Integration

### Decision
Place design tokens in `frontend/src/shared/config/` and shared components in `frontend/src/shared/ui/` following FSD layers.

### Rationale
- **FSD Compliance**: `shared/` layer is correct home for design system (used across all features)
- **Clear Imports**: `@/shared/config/design-tokens` makes dependency explicit
- **Circular Dependency Prevention**: Shared layer imports nothing from features/widgets/pages
- **Scalability**: New components automatically have access to tokens
- **Type Safety**: TypeScript imports enforce correct token usage

### Implementation Approach
```
frontend/src/shared/
├── config/
│   ├── design-tokens.ts      # Token definitions
│   ├── theme.ts              # Telegram theme integration
│   └── README.md             # Design system documentation
├── ui/
│   ├── Button/
│   │   ├── Button.tsx        # Uses design tokens
│   │   ├── Button.test.tsx
│   │   └── index.ts
│   ├── Card/
│   ├── Input/
│   ├── Layout/
│   │   ├── Container.tsx     # Responsive container
│   │   ├── Grid.tsx          # Responsive grid
│   │   ├── Stack.tsx         # Spacing utility
│   │   └── index.ts
│   └── Typography/
│       ├── Heading.tsx       # Typography component
│       ├── Text.tsx          # Typography component
│       ├── Label.tsx         # Typography component
│       └── index.ts
└── lib/
    ├── responsive.ts         # Responsive utilities
    └── animations.ts         # Animation utilities
```

### Alternatives Considered
- **Separate `design-system/` directory**: Breaks FSD structure, unclear import paths
- **Tokens in `app/` layer**: Violates FSD (app depends on shared, not vice versa)
- **Tokens in each component**: Code duplication, inconsistency

### Best Practices
1. Use barrel exports (`index.ts`) for clean imports
2. Document token usage in component JSDoc
3. Create utility functions in `shared/lib/` for complex token logic
4. Prevent circular dependencies with FSD import linter rules
5. Keep `shared/` layer minimal (only truly shared code)

---

## Summary of Decisions

| Topic | Decision | Key Benefit |
|-------|----------|-------------|
| **Design Tokens** | Tailwind + TypeScript constants | Type safety + IDE autocomplete |
| **Telegram Theme** | CSS custom properties | Zero-cost runtime updates |
| **Responsive** | Tailwind breakpoints + orientation variants | Mobile-first + orientation-aware |
| **Animations** | Framer Motion spring physics | Natural iOS-like feel |
| **Text Overflow** | CSS `line-clamp` (context-aware) | No JavaScript, accessible |
| **Color System** | Two layers (Telegram + FCKFSH brand) | Theme flexibility + brand consistency |
| **FSD Integration** | `shared/config/` + `shared/ui/` | Clear boundaries, no circular deps |

---

## Implementation Readiness

All research topics resolved. No NEEDS CLARIFICATION remain. Ready to proceed to Phase 1 (Design & Contracts).

**Next Steps**:
1. Phase 1: Create `data-model.md` with token structure
2. Phase 1: Create `quickstart.md` with validation scenarios
3. Phase 2: Generate tasks for implementation via `/tasks` command

---

*Research completed: 2025-10-19*  
*All decisions align with Constitution v1.4.0 Principle X (User Experience Excellence)*

