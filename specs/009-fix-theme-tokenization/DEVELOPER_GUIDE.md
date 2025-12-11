# Theme Tokens - Developer Quick Reference

**Last Updated**: October 29, 2025

---

## Table of Contents

1. [Quick Start](#quick-start)
2. [Token Reference](#token-reference)
3. [Usage Examples](#usage-examples)
4. [Utility Functions](#utility-functions)
5. [Best Practices](#best-practices)
6. [Migration Patterns](#migration-patterns)
7. [Troubleshooting](#troubleshooting)

---

## Quick Start

### Using Tokens in Tailwind Classes

```tsx
import React from 'react';

function MyComponent() {
  return (
    <div className="bg-bg-surface text-text-primary border border-border-default">
      <h1 className="text-text-secondary">Hello World</h1>
      <p className="text-text-muted">Subtitle text</p>
      <button className="bg-action-primary text-text-inverse hover:bg-action-hover">
        Click me
      </button>
    </div>
  );
}
```

### Programmatic Access

```typescript
import { getTokenValue } from '@/shared/lib/token-utils';

const primaryColor = getTokenValue('bg-primary'); // '#121212'
const errorColor = getTokenValue('semantic-error'); // '#ff3b30'
```

---

## Token Reference

### Background Tokens

| Token | Value | Usage |
|-------|-------|-------|
| `bg-primary` | #121212 | Main app background |
| `bg-surface` | #ffffff | Cards, modals, panels |
| `bg-secondary` | #f5f5f5 | Secondary backgrounds |
| `bg-hover` | #e0e0e0 | Hover states |
| `bg-active` | #d0d0d0 | Active/pressed states |
| `bg-muted` | #c0c0c0 | Muted backgrounds |
| `bg-overlay` | rgba(0,0,0,0.5) | Modal overlays |
| `bg-disabled` | #f0f0f0 | Disabled elements |

**Example**:
```tsx
<div className="bg-bg-surface hover:bg-bg-hover active:bg-bg-active">
  Interactive card
</div>
```

---

### Text Tokens

| Token | Value | Usage |
|-------|-------|-------|
| `text-primary` | #121212 | Primary content |
| `text-secondary` | #4a4a4a | Secondary content |
| `text-muted` | #666666 | Less important text |
| `text-hint` | #999999 | Hints, placeholders |
| `text-subtle` | #5f5f5f | Subtle information |
| `text-inverse` | #ffffff | Text on dark backgrounds |
| `text-disabled` | #a0a0a0 | Disabled text |

**Example**:
```tsx
<article>
  <h1 className="text-text-primary">Main Title</h1>
  <h2 className="text-text-secondary">Subtitle</h2>
  <p className="text-text-muted">Body text</p>
  <span className="text-text-hint">Hint text</span>
</article>
```

---

### Border Tokens

| Token | Value | Usage |
|-------|-------|-------|
| `border-default` | #333333 | Default borders |
| `border-subtle` | #e0e0e0 | Subtle dividers |
| `border-strong` | #000000 | Strong emphasis |

**Example**:
```tsx
<div className="border border-border-default hover:border-border-strong">
  Card with border
</div>
```

---

### Semantic Tokens

| Token | Value | Usage |
|-------|-------|-------|
| `semantic-error` | #ff3b30 | Error states |
| `semantic-warning` | #ff9500 | Warning states |
| `semantic-success` | #34c759 | Success states |
| `semantic-info` | #007aff | Info states |

**Example**:
```tsx
<div className="bg-semantic-error text-text-inverse">
  Error message
</div>
<div className="bg-semantic-success text-text-inverse">
  Success message
</div>
```

---

### Action Tokens

| Token | Value | Usage |
|-------|-------|-------|
| `action-primary` | #007aff | Primary actions |
| `action-secondary` | #5856d6 | Secondary actions |
| `action-hover` | #e5f0ff | Action hover |
| `action-active` | #0056b3 | Action active |

**Example**:
```tsx
<button className="bg-action-primary text-text-inverse hover:bg-action-active">
  Primary Action
</button>
<button className="bg-action-secondary text-text-inverse">
  Secondary Action
</button>
```

---

## Usage Examples

### Cards

```tsx
function Card({ title, content }) {
  return (
    <div className="bg-bg-surface border border-border-subtle rounded-lg p-4 hover:shadow-lg">
      <h3 className="text-text-primary font-bold mb-2">{title}</h3>
      <p className="text-text-muted">{content}</p>
    </div>
  );
}
```

### Buttons

```tsx
function Button({ variant = 'primary', children, onClick }) {
  const variants = {
    primary: 'bg-action-primary hover:bg-action-active text-text-inverse',
    secondary: 'bg-action-secondary hover:bg-action-active text-text-inverse',
    danger: 'bg-semantic-error hover:bg-semantic-error text-text-inverse',
  };

  return (
    <button
      className={`px-4 py-2 rounded-lg font-medium ${variants[variant]}`}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
```

### Modals

```tsx
function Modal({ isOpen, onClose, children }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-bg-overlay flex items-center justify-center">
      <div className="bg-bg-surface rounded-xl p-6 max-w-md w-full border border-border-default">
        {children}
        <button
          className="mt-4 bg-action-primary text-text-inverse px-4 py-2 rounded-lg"
          onClick={onClose}
        >
          Close
        </button>
      </div>
    </div>
  );
}
```

### Forms

```tsx
function Input({ label, error, ...props }) {
  return (
    <div className="mb-4">
      <label className="block text-text-secondary font-medium mb-2">
        {label}
      </label>
      <input
        className={`
          w-full px-4 py-2 rounded-lg border
          ${error ? 'border-semantic-error' : 'border-border-default'}
          bg-bg-surface text-text-primary
          focus:border-action-primary outline-none
        `}
        {...props}
      />
      {error && (
        <p className="text-semantic-error text-sm mt-1">{error}</p>
      )}
    </div>
  );
}
```

---

## Utility Functions

### `getTokenValue(tokenName: string): string`

Get the value of a single token.

```typescript
import { getTokenValue } from '@/shared/lib/token-utils';

const bgColor = getTokenValue('bg-primary'); // '#121212'
const textColor = getTokenValue('text-primary'); // '#121212'
```

---

### `getThemeColor(tokenName: string, fallback?: string): string`

Get token value with fallback support.

```typescript
import { getThemeColor } from '@/shared/lib/token-utils';

const color = getThemeColor('custom-token', '#000000'); // '#000000' if not found
```

---

### `applyThemeToCSS(rootElement?: HTMLElement): void`

Apply all theme tokens as CSS custom properties.

```typescript
import { applyThemeToCSS } from '@/shared/lib/token-utils';

// Apply to document root
applyThemeToCSS();

// Apply to specific element
const container = document.getElementById('app');
applyThemeToCSS(container);
```

---

### `getTokensByCategory(category: string): Record<string, DesignToken>`

Get all tokens matching a category prefix.

```typescript
import { getTokensByCategory } from '@/shared/lib/token-utils';

const bgTokens = getTokensByCategory('bg-'); // All background tokens
const textTokens = getTokensByCategory('text-'); // All text tokens
const semanticTokens = getTokensByCategory('semantic-'); // All semantic tokens
```

---

### `isValidToken(tokenName: string): boolean`

Check if a token exists.

```typescript
import { isValidToken } from '@/shared/lib/token-utils';

if (isValidToken('bg-primary')) {
  // Token exists
}
```

---

## Best Practices

### 1. Always Use Semantic Tokens

❌ **Don't**:
```tsx
<div className="bg-[#ffffff] text-[#000000]">
```

✅ **Do**:
```tsx
<div className="bg-bg-surface text-text-primary">
```

---

### 2. Use Appropriate Token Categories

❌ **Don't**:
```tsx
<button className="bg-bg-surface text-text-primary">
  Submit
</button>
```

✅ **Do**:
```tsx
<button className="bg-action-primary text-text-inverse">
  Submit
</button>
```

---

### 3. Leverage Semantic Tokens for States

❌ **Don't**:
```tsx
<div className={hasError ? 'bg-[#ff0000]' : 'bg-[#00ff00]'}>
```

✅ **Do**:
```tsx
<div className={hasError ? 'bg-semantic-error' : 'bg-semantic-success'}>
```

---

### 4. Combine Tokens with Opacity

```tsx
// Use built-in opacity modifier
<div className="bg-bg-overlay opacity-50">

// Or use predefined overlay token
<div className="bg-bg-overlay">
```

---

### 5. Document Custom Token Usage

```tsx
/**
 * UserCard Component
 * 
 * Tokens used:
 * - bg-bg-surface: Card background
 * - text-text-primary: User name
 * - text-text-muted: User bio
 * - border-border-subtle: Card border
 */
function UserCard({ user }) {
  // ...
}
```

---

## Migration Patterns

### Pattern 1: Simple Color Replacement

```tsx
// Before
<div className="bg-white text-black">

// After
<div className="bg-bg-surface text-text-primary">
```

---

### Pattern 2: Conditional Colors

```tsx
// Before
<div className={active ? 'bg-[#007aff]' : 'bg-[#ffffff]'}>

// After
<div className={active ? 'bg-action-primary' : 'bg-bg-surface'}>
```

---

### Pattern 3: Hover/Active States

```tsx
// Before
<button className="bg-[#007aff] hover:bg-[#0056b3] active:bg-[#004085]">

// After
<button className="bg-action-primary hover:bg-action-active active:bg-action-active">
```

---

### Pattern 4: Semantic States

```tsx
// Before
<div className={
  error ? 'bg-[#ff0000]' :
  warning ? 'bg-[#ff9500]' :
  success ? 'bg-[#00ff00]' :
  'bg-[#ffffff]'
}>

// After
<div className={
  error ? 'bg-semantic-error' :
  warning ? 'bg-semantic-warning' :
  success ? 'bg-semantic-success' :
  'bg-bg-surface'
}>
```

---

### Pattern 5: Inline Styles (Programmatic)

```tsx
// Before
<div style={{ backgroundColor: '#ffffff', color: '#000000' }}>

// After
import { getTokenValue } from '@/shared/lib/token-utils';

<div style={{
  backgroundColor: getTokenValue('bg-surface'),
  color: getTokenValue('text-primary')
}}>
```

---

## Troubleshooting

### Problem: Token class not applying styles

**Cause**: Token not properly registered in Tailwind config

**Solution**: Verify `frontend/tailwind.config.cjs` includes token import:
```javascript
const { lightThemeTokens } = require('./src/shared/config/theme-tokens.ts');
```

---

### Problem: Token value returns `undefined`

**Cause**: Token name typo or doesn't exist

**Solution**: Use `isValidToken()` to check before accessing:
```typescript
import { isValidToken, getTokenValue } from '@/shared/lib/token-utils';

if (isValidToken('bg-custom')) {
  const value = getTokenValue('bg-custom');
}
```

---

### Problem: Visual differences after migration

**Cause**: Incorrect token selection for use case

**Solution**: Review token categories and select appropriate semantic token:
- Backgrounds → `bg-*`
- Text → `text-*`
- Actions → `action-*`
- States → `semantic-*`

---

### Problem: Build fails after adding tokens

**Cause**: Syntax error in `theme-tokens.ts` or Tailwind config

**Solution**:
1. Check `theme-tokens.ts` for valid TypeScript syntax
2. Verify all tokens have `value` and `description` fields
3. Run `npm run build` to validate Tailwind compilation

---

### Problem: Need to add new tokens

**Solution**:
1. Add token to `frontend/src/shared/config/theme-tokens.ts`:
   ```typescript
   export const lightThemeTokens = {
     // ... existing tokens
     'new-token-name': {
       value: '#hexvalue',
       description: 'Token description',
     },
   };
   ```
2. Rebuild Tailwind: `npm run build`
3. Use in components: `className="new-token-name"`

---

## FAQ

**Q: Can I use opacity modifiers with tokens?**

A: Yes! Use Tailwind's opacity utilities:
```tsx
<div className="bg-bg-primary opacity-50">
```

**Q: How do I find the right token for my use case?**

A: Follow this decision tree:
1. Text color? → Use `text-*`
2. Background color? → Use `bg-*`
3. Border color? → Use `border-*`
4. Action (button, link)? → Use `action-*`
5. State (error, success)? → Use `semantic-*`

**Q: Can I use tokens in CSS files?**

A: Yes, after applying them with `applyThemeToCSS()`:
```css
.my-class {
  background-color: var(--bg-primary);
  color: var(--text-primary);
}
```

**Q: What if I need a color not in the token system?**

A: 
1. First, check if an existing token can work
2. If unique use case, add a new semantic token
3. Document why the custom token is needed

---

## Resources

- **Token Definitions**: `frontend/src/shared/config/theme-tokens.ts`
- **Utilities**: `frontend/src/shared/lib/token-utils.ts`
- **Contract Tests**: `frontend/tests/contract/theme-tokens.test.ts`
- **Integration Tests**: `frontend/tests/integration/theme-migration.test.tsx`
- **Implementation Report**: `specs/009-fix-theme-tokenization/IMPLEMENTATION_REPORT.md`

---

**Questions or Issues?**

Contact the frontend team or open an issue in the project repository.

**Last Updated**: October 29, 2025

