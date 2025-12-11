# Migration Guide: Adopting the Design System

**Version**: 1.1.0  
**Last Updated**: 2025-10-26  
**Audience**: Frontend developers migrating existing components to the design system

---

## Purpose

This guide provides a **step-by-step process** for migrating existing components to use the FCKFSH design system. Follow these steps to ensure consistency, accessibility, and responsiveness.

---

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Migration Workflow](#migration-workflow)
3. [Step 1: Audit Component](#step-1-audit-component)
4. [Step 2: Replace Spacing](#step-2-replace-spacing)
5. [Step 3: Replace Colors](#step-3-replace-colors)
6. [Step 4: Replace Typography](#step-4-replace-typography)
7. [Step 5: Add Responsiveness](#step-5-add-responsiveness)
8. [Step 6: Add Animations](#step-6-add-animations)
9. [Step 7: Test](#step-7-test)
10. [Common Patterns](#common-patterns)
11. [Before/After Examples](#beforeafter-examples)
12. [Troubleshooting](#troubleshooting)

---

## Prerequisites

Before migrating a component:

- ✅ Design system installed (`frontend/src/shared/config/design-tokens.ts`)
- ✅ Tailwind configured with design token plugins
- ✅ ThemeProvider wrapping the app (`frontend/src/app/providers/ThemeProvider.tsx`)
- ✅ Development server running (`npm run dev`)

---

## Migration Workflow

```
┌─────────────────────┐
│  1. Audit Component │
│  (Find hardcoded)   │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  2. Replace Spacing │
│  (p-md, m-lg, ...)  │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  3. Replace Colors  │
│  (bg-*, text-*, ...) │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ 4. Replace Typography│
│  (text-*, font-*)   │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ 5. Add Responsiveness│
│  (sm:, md:, lg:)    │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ 6. Add Animations   │
│  (motion, springs)  │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  7. Test Component  │
│  (6 device sizes)   │
└─────────────────────┘
```

---

## Step 1: Audit Component

### Automated Scan

Run these commands from `frontend/` directory to find hardcoded values:

```bash
# Scan for hardcoded spacing
grep -rn "padding: [0-9]" src/components/YourComponent.tsx
grep -rn "margin: [0-9]" src/components/YourComponent.tsx
grep -rn "gap: [0-9]" src/components/YourComponent.tsx

# Scan for hardcoded colors
grep -rn "color: #" src/components/YourComponent.tsx
grep -rn "background: #" src/components/YourComponent.tsx
grep -rn "border.*: #" src/components/YourComponent.tsx

# Scan for hardcoded font sizes
grep -rn "font-size: [0-9]" src/components/YourComponent.tsx
grep -rn "fontSize: [0-9]" src/components/YourComponent.tsx
```

### Manual Inspection

Open the component in VS Code and look for:

- [ ] Inline styles with pixel values (`style={{ padding: '16px' }}`)
- [ ] Arbitrary Tailwind classes (`p-[16px]`, `text-[#FF3366]`)
- [ ] Hardcoded hex colors (`#FF3366`, `#ffffff`)
- [ ] Fixed widths/heights (`width: 300px`)
- [ ] CSS classes with hardcoded values

### Create Audit Checklist

```markdown
## Component: YourComponent

**Hardcoded Values Found**:
- [ ] Padding: 16px (line 45)
- [ ] Margin: 24px (line 52)
- [ ] Background: #f5f5f5 (line 60)
- [ ] Font size: 18px (line 72)
- [ ] Border radius: 8px (line 85)

**Total**: 5 hardcoded values
```

---

## Step 2: Replace Spacing

### Spacing Scale Reference

| Old Value | Token | Tailwind Class |
|-----------|-------|---------------|
| `4px` | `xs` | `p-xs`, `m-xs`, `gap-xs` |
| `8px` | `sm` | `p-sm`, `m-sm`, `gap-sm` |
| `16px` | `md` | `p-md`, `m-md`, `gap-md` |
| `24px` | `lg` | `p-lg`, `m-lg`, `gap-lg` |
| `32px` | `xl` | `p-xl`, `m-xl`, `gap-xl` |
| `48px` | `2xl` | `p-2xl`, `m-2xl`, `gap-2xl` |
| `64px` | `3xl` | `p-3xl`, `m-3xl`, `gap-3xl` |

### Replacement Process

**Before**:
```tsx
<div style={{ padding: '16px', marginBottom: '24px' }}>
  Content
</div>
```

**After**:
```tsx
<div className="p-md mb-lg">
  Content
</div>
```

### Direction-Specific Spacing

```tsx
// Horizontal + Vertical
<div className="px-md py-lg">  {/* padding-left/right: 16px, top/bottom: 24px */}

// Individual sides
<div className="pt-sm pr-md pb-lg pl-xl">  {/* top, right, bottom, left */}

// Margin auto (centering)
<div className="mx-auto">  {/* margin-left: auto, margin-right: auto */}
```

### Gap (Flexbox/Grid Spacing)

```tsx
// Before
<div style={{ display: 'flex', gap: '16px' }}>

// After
<div className="flex gap-md">
```

---

## Step 3: Replace Colors

### Color System Reference

#### Layer 1: Telegram Theme (Surfaces, Text)

| Old Value | Token | Tailwind Class |
|-----------|-------|---------------|
| `#ffffff` (page bg) | `telegram-background` | `bg-telegram-background` |
| `#f5f5f5` (card) | `telegram-surface` | `bg-telegram-surface` |
| `#000000` (text) | `telegram-text` | `text-telegram-text` |
| `#999999` (hint) | `telegram-hint` | `text-telegram-hint` |

#### Layer 2: FCKFSH Brand (Interactions)

| Old Value | Token | Tailwind Class |
|-----------|-------|---------------|
| `#FF3366` | `brand-primary` | `bg-brand-primary`, `text-brand-primary` |
| `#6C5CE7` | `brand-secondary` | `bg-brand-secondary`, `text-brand-secondary` |
| `#00D9FF` | `brand-accent` | `bg-brand-accent`, `text-brand-accent` |
| `#00C48C` | `brand-success` | `bg-brand-success`, `text-brand-success` |
| `#FFA726` | `brand-warning` | `bg-brand-warning`, `text-brand-warning` |
| `#FF5252` | `brand-error` | `bg-brand-error`, `text-brand-error` |

#### Neutral Colors (Borders, Dividers)

| Old Value | Token | Tailwind Class |
|-----------|-------|---------------|
| `#f9fafb` | `neutral-50` | `bg-neutral-50` |
| `#e5e7eb` | `neutral-200` | `border-neutral-200` |
| `#9ca3af` | `neutral-400` | `text-neutral-400` |
| `#4b5563` | `neutral-600` | `text-neutral-600` |
| `#1f2937` | `neutral-800` | `bg-neutral-800` |

### Replacement Process

**Before**:
```tsx
<div style={{ 
  backgroundColor: '#f5f5f5', 
  color: '#000000',
  borderColor: '#e5e7eb'
}}>
  <button style={{ backgroundColor: '#FF3366', color: '#ffffff' }}>
    Click Me
  </button>
</div>
```

**After**:
```tsx
<div className="bg-telegram-surface text-telegram-text border-neutral-200">
  <button className="bg-brand-primary text-white">
    Click Me
  </button>
</div>
```

### Usage Guidelines

| Element Type | Color Layer | Example |
|-------------|-------------|---------|
| **Page Background** | Telegram | `bg-telegram-background` |
| **Card Surface** | Telegram | `bg-telegram-surface` |
| **Body Text** | Telegram | `text-telegram-text` |
| **Hint/Secondary Text** | Telegram | `text-telegram-hint` |
| **Primary Button** | Brand | `bg-brand-primary` |
| **Links** | Brand | `text-brand-primary` |
| **Success Badge** | Brand | `bg-brand-success` |
| **Borders/Dividers** | Neutral | `border-neutral-200` |

---

## Step 4: Replace Typography

### Typography Scale Reference

| Old Value | Token | Tailwind Class | Use Case |
|-----------|-------|---------------|----------|
| `12px` | `xs` | `text-xs` | Labels, captions |
| `14px` | `sm` | `text-sm` | Body small, buttons |
| `16px` | `base` | `text-base` | Body default |
| `18px` | `lg` | `text-lg` | Body large |
| `20px` | `xl` | `text-xl` | Subheadings |
| `24px` | `2xl` | `text-2xl` | Section headings |
| `32px` | `3xl` | `text-3xl` | Page titles |
| `40px` | `4xl` | `text-4xl` | Hero titles |

### Font Weights

| Old Value | Token | Tailwind Class |
|-----------|-------|---------------|
| `400` | `normal` | `font-normal` |
| `500` | `medium` | `font-medium` |
| `600` | `semibold` | `font-semibold` |
| `700` | `bold` | `font-bold` |

### Line Heights

| Token | Value | Tailwind Class | Use Case |
|-------|-------|---------------|----------|
| `tight` | 1.2 | `leading-tight` | Headings |
| `snug` | 1.375 | `leading-snug` | Subheadings |
| `normal` | 1.5 | `leading-normal` | Body text |
| `relaxed` | 1.625 | `leading-relaxed` | Long-form content |

### Replacement Process

**Before**:
```tsx
<div style={{ fontSize: '24px', fontWeight: '700', lineHeight: '1.2' }}>
  Heading
</div>
<p style={{ fontSize: '16px', fontWeight: '400', lineHeight: '1.5' }}>
  Body paragraph
</p>
```

**After**:
```tsx
<div className="text-2xl font-bold leading-tight">
  Heading
</div>
<p className="text-base font-normal leading-normal">
  Body paragraph
</p>
```

---

## Step 5: Add Responsiveness

### Breakpoint Reference

| Breakpoint | Min-Width | Tailwind Prefix | Device Type |
|-----------|-----------|----------------|-------------|
| `sm` | 320px | `sm:` | Small mobile |
| `md` | 768px | `md:` | Tablet |
| `lg` | 1024px | `lg:` | Desktop |
| `xl` | 1440px | `xl:` | Large desktop |
| `2xl` | 1600px | `2xl:` | Wide desktop |

### Mobile-First Approach

Always start with mobile styles, then add breakpoints:

```tsx
<div className="
  text-2xl        {/* Mobile: 24px */}
  md:text-3xl     {/* Tablet: 32px */}
  lg:text-4xl     {/* Desktop: 40px */}
">
  Responsive Heading
</div>
```

### Orientation Variants

```tsx
<div className="
  grid-cols-1                {/* Mobile: 1 column */}
  md:portrait:grid-cols-2    {/* Tablet portrait: 2 columns */}
  md:landscape:grid-cols-3   {/* Tablet landscape: 3 columns */}
  lg:grid-cols-4             {/* Desktop: 4 columns */}
">
  {items.map(item => <div key={item.id}>{item.content}</div>)}
</div>
```

### Responsive Spacing

```tsx
<div className="
  p-md          {/* Mobile: 16px padding */}
  md:p-lg       {/* Tablet: 24px padding */}
  lg:p-xl       {/* Desktop: 32px padding */}
">
  Content
</div>
```

### Common Responsive Patterns

#### 1. Responsive Grid

```tsx
<div className="
  grid
  grid-cols-1
  md:portrait:grid-cols-2
  md:landscape:grid-cols-3
  lg:grid-cols-4
  gap-md
  md:gap-lg
  lg:gap-xl
">
  {/* Cards */}
</div>
```

#### 2. Responsive Typography

```tsx
<article>
  <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold">
    Title
  </h1>
  <p className="text-base md:text-lg leading-normal">
    Body
  </p>
</article>
```

#### 3. Show/Hide Elements

```tsx
{/* Mobile menu (visible on mobile, hidden on desktop) */}
<div className="block lg:hidden">
  Mobile Menu
</div>

{/* Desktop menu (hidden on mobile, visible on desktop) */}
<div className="hidden lg:block">
  Desktop Menu
</div>
```

---

## Step 6: Add Animations

### Import Animation Helpers

```tsx
import { motion } from 'framer-motion';
import { 
  springStandard, 
  fadeVariants, 
  hoverScale, 
  tapScale,
  getAccessibleTransition 
} from '@/shared/lib/animations';
```

### Button Animations

**Before**:
```tsx
<button className="px-md py-sm bg-brand-primary text-white rounded-md">
  Click Me
</button>
```

**After**:
```tsx
<motion.button
  className="px-md py-sm bg-brand-primary text-white rounded-md"
  whileHover={hoverScale}
  whileTap={tapScale}
  transition={getAccessibleTransition(transitionInstant)}
>
  Click Me
</motion.button>
```

### Modal Animations

**Before**:
```tsx
{isOpen && (
  <div className="fixed inset-0 z-50">
    <div className="absolute inset-0 bg-black bg-opacity-50" />
    <div className="bg-white rounded-lg p-lg">
      Modal Content
    </div>
  </div>
)}
```

**After**:
```tsx
<AnimatePresence>
  {isOpen && (
    <div className="fixed inset-0 z-50">
      <motion.div
        className="absolute inset-0 bg-black bg-opacity-50"
        variants={fadeVariants}
        initial="hidden"
        animate="visible"
        exit="hidden"
        transition={getAccessibleTransition(springStandard)}
      />
      <motion.div
        className="bg-white rounded-lg p-lg"
        variants={scaleVariants}
        initial="hidden"
        animate="visible"
        exit="hidden"
        transition={getAccessibleTransition(springStandard)}
      >
        Modal Content
      </motion.div>
    </div>
  )}
</AnimatePresence>
```

### Card Hover Animations

```tsx
<motion.div
  className="bg-telegram-surface rounded-lg shadow-medium p-md"
  whileHover={hoverScale}
  whileTap={tapScale}
  transition={getAccessibleTransition(transitionFast)}
  onClick={handleClick}
>
  Card Content
</motion.div>
```

### Accessibility Note

**ALWAYS** wrap transitions with `getAccessibleTransition()` to respect `prefers-reduced-motion`:

```tsx
// ❌ BAD (ignores accessibility)
<motion.div transition={springStandard}>

// ✅ GOOD (respects reduced motion)
<motion.div transition={getAccessibleTransition(springStandard)}>
```

---

## Step 7: Test

### Test Checklist

After migration, test the component:

- [ ] **Visual Inspection**: Component looks correct in browser
- [ ] **Responsive Test**: Test at 6 device sizes:
  - [ ] 320px (iPhone SE)
  - [ ] 375px (iPhone 12/13)
  - [ ] 768px portrait (iPad portrait)
  - [ ] 1024px landscape (iPad landscape)
  - [ ] 1440px (Desktop)
  - [ ] 1920px (Wide desktop)
- [ ] **Spacing Consistency**: All spacing uses tokens (no hardcoded values)
- [ ] **Color Consistency**: All colors use tokens (Telegram or brand)
- [ ] **Typography**: All text uses design token classes
- [ ] **Animations**: Smooth 60fps, respects reduced motion
- [ ] **Accessibility**:
  - [ ] Keyboard navigation works
  - [ ] Focus indicators visible
  - [ ] Contrast ratios ≥4.5:1 (use Axe DevTools)
  - [ ] Screen reader friendly (test with NVDA/VoiceOver)

### Automated Validation

Run these scans to verify no hardcoded values remain:

```bash
cd frontend

# Check component file specifically
grep -n "padding: [0-9]" src/components/YourComponent.tsx
grep -n "margin: [0-9]" src/components/YourComponent.tsx
grep -n "color: #" src/components/YourComponent.tsx
grep -n "font-size: [0-9]" src/components/YourComponent.tsx

# Expected: 0 results
```

---

## Common Patterns

### Pattern 1: Page Container

**Before**:
```tsx
<div style={{ 
  maxWidth: '1280px', 
  margin: '0 auto', 
  padding: '32px 16px' 
}}>
  Page Content
</div>
```

**After**:
```tsx
<div className="max-w-container-lg mx-auto px-md py-xl lg:px-xl">
  Page Content
</div>
```

### Pattern 2: Card Component

**Before**:
```tsx
<div style={{
  backgroundColor: '#f5f5f5',
  borderRadius: '12px',
  padding: '16px',
  boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
}}>
  Card Content
</div>
```

**After**:
```tsx
<div className="bg-telegram-surface rounded-lg p-md shadow-medium">
  Card Content
</div>
```

### Pattern 3: Button Component

**Before**:
```tsx
<button style={{
  backgroundColor: '#FF3366',
  color: '#ffffff',
  padding: '8px 16px',
  borderRadius: '8px',
  fontSize: '14px',
  fontWeight: '600',
  border: 'none',
  cursor: 'pointer'
}}>
  Click Me
</button>
```

**After**:
```tsx
<motion.button
  className="bg-brand-primary text-white px-sm py-xs rounded-md text-sm font-semibold"
  whileHover={hoverScale}
  whileTap={tapScale}
  transition={getAccessibleTransition(transitionInstant)}
>
  Click Me
</motion.button>
```

### Pattern 4: Flex Layout

**Before**:
```tsx
<div style={{
  display: 'flex',
  gap: '16px',
  alignItems: 'center',
  justifyContent: 'space-between'
}}>
  <span>Left</span>
  <span>Right</span>
</div>
```

**After**:
```tsx
<div className="flex gap-md items-center justify-between">
  <span>Left</span>
  <span>Right</span>
</div>
```

### Pattern 5: Grid Layout

**Before**:
```tsx
<div style={{
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
  gap: '24px'
}}>
  {items.map(item => <div key={item.id}>{item.content}</div>)}
</div>
```

**After**:
```tsx
<div className="
  grid
  grid-cols-1
  md:portrait:grid-cols-2
  md:landscape:grid-cols-3
  lg:grid-cols-4
  gap-lg
">
  {items.map(item => <div key={item.id}>{item.content}</div>)}
</div>
```

---

## Before/After Examples

### Example 1: Product Card

**Before** (140 characters, hardcoded values):
```tsx
<div style={{ 
  backgroundColor: '#ffffff', 
  borderRadius: '8px', 
  padding: '16px', 
  boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  border: '1px solid #e5e7eb'
}}>
  <img 
    src={product.image} 
    alt={product.name} 
    style={{ width: '100%', borderRadius: '4px', marginBottom: '12px' }}
  />
  <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '8px', color: '#000000' }}>
    {product.name}
  </h3>
  <p style={{ fontSize: '14px', color: '#6b7280', marginBottom: '12px' }}>
    {product.description}
  </p>
  <button style={{
    backgroundColor: '#FF3366',
    color: '#ffffff',
    padding: '8px 16px',
    borderRadius: '6px',
    fontSize: '14px',
    fontWeight: '600',
    border: 'none',
    cursor: 'pointer',
    width: '100%'
  }}>
    Add to Cart
  </button>
</div>
```

**After** (95 characters, design tokens):
```tsx
<motion.div
  className="bg-telegram-surface rounded-lg p-md shadow-medium border border-neutral-200"
  whileHover={hoverScale}
  transition={getAccessibleTransition(transitionFast)}
>
  <img 
    src={product.image} 
    alt={product.name} 
    className="w-full rounded-sm mb-sm"
  />
  <h3 className="text-lg font-semibold mb-xs text-telegram-text">
    {product.name}
  </h3>
  <p className="text-sm text-neutral-600 mb-sm">
    {product.description}
  </p>
  <motion.button
    className="bg-brand-primary text-white px-sm py-xs rounded-md text-sm font-semibold w-full"
    whileHover={hoverScale}
    whileTap={tapScale}
    transition={getAccessibleTransition(transitionInstant)}
  >
    Add to Cart
  </motion.button>
</motion.div>
```

**Benefits**:
- ✅ 32% fewer characters (more maintainable)
- ✅ Responsive (adapts to Telegram theme)
- ✅ Animated (hover/tap feedback)
- ✅ Accessible (respects reduced motion)
- ✅ Consistent (uses design tokens)

### Example 2: Modal Dialog

**Before** (Inline styles, no animation):
```tsx
function Modal({ isOpen, onClose, title, children }) {
  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      zIndex: 50,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    }}>
      <div style={{
        position: 'absolute',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.5)'
      }} onClick={onClose} />
      <div style={{
        position: 'relative',
        backgroundColor: '#ffffff',
        borderRadius: '12px',
        padding: '24px',
        maxWidth: '500px',
        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)'
      }}>
        <h2 style={{ fontSize: '20px', fontWeight: '600', marginBottom: '16px' }}>
          {title}
        </h2>
        <div>{children}</div>
      </div>
    </div>
  );
}
```

**After** (Design tokens + animations):
```tsx
import { motion, AnimatePresence } from 'framer-motion';
import { 
  springStandard, 
  fadeVariants, 
  scaleVariants, 
  getAccessibleTransition 
} from '@/shared/lib/animations';

function Modal({ isOpen, onClose, title, children }) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <motion.div
            className="absolute inset-0 bg-black bg-opacity-50"
            variants={fadeVariants}
            initial="hidden"
            animate="visible"
            exit="hidden"
            transition={getAccessibleTransition(springStandard)}
            onClick={onClose}
          />
          <motion.div
            className="relative bg-telegram-surface rounded-lg p-lg max-w-lg shadow-xl"
            variants={scaleVariants}
            initial="hidden"
            animate="visible"
            exit="hidden"
            transition={getAccessibleTransition(springStandard)}
          >
            <h2 className="text-xl font-semibold mb-md text-telegram-text">
              {title}
            </h2>
            <div className="text-telegram-text">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
```

**Benefits**:
- ✅ Smooth enter/exit animations (iOS-like spring physics)
- ✅ Adapts to Telegram theme (light/dark mode)
- ✅ Accessible (reduced motion support)
- ✅ Consistent styling (design tokens)

---

## Troubleshooting

### Issue 1: Styles not applying

**Symptom**: Tailwind classes not working

**Solution**: Check Tailwind content paths in `tailwind.config.cjs`:

```js
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  // ...
}
```

Restart dev server after config changes.

### Issue 2: Telegram colors showing fallback

**Symptom**: Seeing `#ffffff` instead of Telegram theme color

**Solution**: Verify ThemeProvider is wrapping app:

```tsx
// App.tsx or main.tsx
import { ThemeProvider } from '@/app/providers/ThemeProvider';

<ThemeProvider>
  <App />
</ThemeProvider>
```

### Issue 3: Animations not smooth on mobile

**Symptom**: Janky animations, low FPS

**Solution**: Only animate GPU-accelerated properties:

```tsx
// ❌ BAD (triggers layout reflow)
<motion.div animate={{ width: 300, marginLeft: 20 }} />

// ✅ GOOD (GPU accelerated)
<motion.div animate={{ scale: 1.5, x: 20, opacity: 1 }} />
```

### Issue 4: Orientation variants not working

**Symptom**: `portrait:` and `landscape:` classes ignored

**Solution**: Add orientation plugin to `tailwind.config.cjs`:

```js
module.exports = {
  // ...
  plugins: [
    function({ addVariant }) {
      addVariant('portrait', '@media (orientation: portrait)');
      addVariant('landscape', '@media (orientation: landscape)');
    },
  ],
}
```

### Issue 5: Import errors for animations

**Symptom**: `Cannot find module '@/shared/lib/animations'`

**Solution**: Check path alias in `tsconfig.json` or `vite.config.js`:

```json
{
  "compilerOptions": {
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

---

## Resources

- **Design Tokens**: `frontend/src/shared/config/design-tokens.ts`
- **Animation Helpers**: `frontend/src/shared/lib/animations.ts`
- **Documentation**: `frontend/src/shared/config/README.md`
- **Validation Scenarios**: `specs/007-responsive-design-system/quickstart.md`
- **Tailwind Config**: `frontend/tailwind.config.cjs`

---

## Quick Reference

### Spacing
```tsx
p-xs (4px)  p-sm (8px)  p-md (16px)  p-lg (24px)  p-xl (32px)
```

### Colors
```tsx
bg-telegram-{background|surface}  text-telegram-{text|hint}
bg-brand-{primary|secondary|accent|success|warning|error}
```

### Typography
```tsx
text-{xs|sm|base|lg|xl|2xl|3xl|4xl}  font-{normal|medium|semibold|bold}
```

### Responsive
```tsx
sm: (320px+)  md: (768px+)  lg: (1024px+)  xl: (1440px+)  2xl: (1600px+)
```

### Animations
```tsx
import { springStandard, hoverScale, tapScale, getAccessibleTransition } from '@/shared/lib/animations';
```

---

**Last Updated**: 2025-10-26  
**Questions?**: See `frontend/src/shared/config/README.md` for comprehensive documentation










