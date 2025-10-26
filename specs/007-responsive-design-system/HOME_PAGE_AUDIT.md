# Home Page Audit - Hardcoded Values

**Date**: 2025-10-20  
**Phase**: 4 (T025)  
**Files Audited**: 7 files in `frontend/src/pages/home/ui/`

---

## Summary

| Category | Instances Found | Files Affected |
|----------|----------------|----------------|
| **Spacing** | 32 instances | 6 files |
| **Colors** | 28 instances | 6 files |
| **Typography** | 15 instances | 5 files |
| **Border Radius** | 12 instances | 5 files |
| **Shadows** | 4 instances | 4 files |

**Total Hardcoded Values**: **91 instances**

---

## 1. Spacing Issues (32 instances)

### HomePage.tsx
```typescript
// LINE 188: gap-6 should use gap-lg (24px token)
<div className="absolute top-1/2 left-4 transform -translate-y-1/2 flex flex-col gap-6 z-20">

// LINE 205: gap-6 should use gap-lg (24px token)
<div className="absolute top-1/2 right-4 transform -translate-y-1/2 flex flex-col gap-6 z-20">
```

**Fix**: Replace `gap-6` (24px) with `gap-lg` (design token)

---

### HomeHeader.tsx
```typescript
// LINE 27: p-[70px_20px] - hardcoded padding
className="top-bar w-full fixed top-0 left-0 flex justify-between items-center p-[70px_20px] box-border z-10"

// LINE 44: gap-2.5 - not a standard token (2.5 = 10px)
className="right-section flex items-center gap-2.5"

// LINE 30: transform translate-y-5 - hardcoded (20px)
className="avatar-wrapper relative grid transform translate-y-5 items-center justify-center"

// LINE 36: -bottom-[30px] - hardcoded spacing
className="username-pill absolute -bottom-[30px] left-1/2 transform -translate-x-1/2..."

// LINE 39: w-7 h-7 - hardcoded (28px), text-xs - hardcoded (12px)
className="level-circle w-7 h-7 bg-black rounded-full flex items-center justify-center text-white font-bold z-2 ml-auto text-xs -mt-5"

// LINE 47: -top-4 - hardcoded spacing
className="absolute -top-4 right-0 text-xs text-gray-500 animate-pulse"

// LINE 54: px-3 py-0 h-8 - mixed units
className="money-pill flex items-center gap-1 bg-black text-white rounded-full px-3 py-0 h-8 font-bold text-sm relative cursor-pointer"

// LINE 63: px-3 py-0 h-8 - mixed units
className="money-pill flex items-center gap-1 bg-black text-white rounded-full px-3 py-0 h-8 font-bold text-sm relative cursor-pointer"

// LINE 72: w-12 h-12 - hardcoded (48px)
className="settings-icon w-12 h-12 bg-black rounded-full flex justify-center items-center translate-y-1 cursor-pointer shadow-md"
```

**Major Issues**:
- `p-[70px_20px]` - custom arbitrary padding (should use spacing tokens)
- `gap-2.5` - 10px is not in spacing scale (should use `gap-sm` 8px or `gap-md` 16px)
- Multiple arbitrary values for spacing

---

### ClaimButton.tsx
```typescript
// LINE 21: pb-32 - hardcoded (128px)
className={`flex flex-col items-center cursor-pointer pb-32 ${!canClaim ? 'opacity-70' : ''}`}

// LINE 25: w-14 h-14 - hardcoded (56px)
className={`w-14 h-14 bg-white rounded-full flex flex-col justify-center items-center ml-12 shadow-md border-2...`}

// LINE 25: ml-12 - hardcoded (48px), border-2 - hardcoded
// LINE 28: w-10 h-10 - hardcoded (40px)
className={`w-10 h-10 ${isLoading ? 'animate-pulse' : ''}`}

// LINE 33: mt-1 ml-12 text-[16px] - hardcoded values
className="mt-1 ml-12 text-[#515151] text-[16px] font-gill-bold px-2 font-bold rounded-full"
```

**Fix**: Replace with spacing tokens

---

### IconWithLabel.tsx
```typescript
// LINE 33: w-14 h-14 - hardcoded (56px), p-2 - hardcoded (8px)
className={`w-14 h-14 bg-black rounded-full flex justify-center items-center shadow-md ${!fillCircle ? 'p-2' : ''}`}

// LINE 35: w-10 h-10 - hardcoded (40px), w-14 h-14 - hardcoded (56px)
<img src={icon} alt={label} className={`${fillCircle ? 'w-14 h-14' : 'w-10 h-10'}`} />

// LINE 37: mt-1 - hardcoded (4px), text-xs - hardcoded (12px)
<span className="mt-1 text-white text-xs">{label}</span>
```

---

### AdminButton.tsx
```typescript
// LINE 23: left-4 - hardcoded (16px)
className="absolute top-1/2 left-4 transform -translate-y-1/2 z-10"

// LINE 25: w-12 h-12 - hardcoded (48px)
className="w-12 h-12 bg-red-600 rounded-full flex justify-center items-center shadow-md"

// LINE 26: w-6 h-6 - hardcoded (24px)
<img src="/icons/brand-invite.svg" alt="Admin" className="w-6 h-6 text-white" />

// LINE 28: mt-1 text-[12px] px-2 - hardcoded values
className="mt-1 text-[#515151] text-[12px] font-gill-bold px-2 font-bold rounded-full"
```

---

### AvatarEditor.tsx
```typescript
// LINE 19: py-4 pt-[80px] - mixed units
className="relative text-center w-full py-4 text-lg font-bold pt-[80px]"

// LINE 24: right-4 gap-6 - hardcoded values
className="absolute top-1/2 right-4 transform -translate-y-1/2 flex flex-col gap-6 z-20"

// LINE 30: w-14 h-14 - hardcoded (56px)
className={`w-14 h-14 bg-black rounded-full flex justify-center items-center shadow-md ${activeTool === 'light' ? 'ring-2 ring-white' : ''}`}

// LINE 32: w-10 h-10 - hardcoded (40px)
<img src="/icons/light.svg" alt={t('lighting')} className="w-10 h-10" />

// LINE 34: mt-1 text-xs - hardcoded values
<span className="mt-1 text-white text-xs">{label}</span>

// LINE 40: top-80px right-80px - arbitrary values
style={{ top: '80px', right: '80px' }}

// LINE 48: top-4 left-4 w-12 h-12 - hardcoded values
className="absolute top-4 left-4 z-30 w-12 h-12 bg-black rounded-full flex items-center justify-center shadow-md hover:bg-gray-800 transition-colors"

// LINE 50: text-2xl - hardcoded (24px)
<span className="text-white text-2xl">×</span>
```

---

## 2. Color Issues (28 instances)

### HomePage.tsx
```typescript
// LINE 135: bg-[#111] and bg-[#e1e1e1] - hardcoded colors
className={`flex flex-col relative overflow-hidden min-h-screen ${
  theme === 'dark' ? 'bg-[#111]' : 'bg-[#e1e1e1]'
}`}
```

**Fix**: Should use Telegram theme colors:
- `bg-telegram-background` (Telegram theme)
- `dark:bg-neutral-900` (brand neutral)

---

### HomeHeader.tsx
```typescript
// LINE 34: border-[#111] - hardcoded black
className="avatar w-20 h-20 rounded-full border-2 border-[#111] shadow-lg"

// LINE 36: bg-[#797979] - hardcoded gray
className="username-pill absolute -bottom-[30px] left-1/2 transform -translate-x-1/2 bg-[#797979] text-black..."

// LINE 39: bg-black, text-white - hardcoded
className="level-circle w-7 h-7 bg-black rounded-full flex items-center justify-center text-white font-bold z-2 ml-auto text-xs -mt-5"

// LINE 54: bg-black, text-white - hardcoded
className="money-pill flex items-center gap-1 bg-black text-white rounded-full px-3 py-0 h-8..."

// LINE 58: text-[#d1d1d1] - hardcoded light gray
<span className="text-xl font-bold text-[#d1d1d1]">{userCurrency.donateCoins}</span>

// LINE 63: bg-black, text-white - hardcoded
className="money-pill flex items-center gap-1 bg-black text-white rounded-full px-3 py-0 h-8..."

// LINE 67: text-[#d1d1d1] - hardcoded light gray
<span className="text-xl font-bold text-[#d1d1d1]">{userCurrency.coins}</span>

// LINE 72: bg-black - hardcoded
className="settings-icon w-12 h-12 bg-black rounded-full flex justify-center items-center translate-y-1 cursor-pointer shadow-md"

// LINE 47: text-gray-500 - Tailwind default, not token
className="absolute -top-4 right-0 text-xs text-gray-500 animate-pulse"
```

**Recommendations**:
- Pills should use `bg-neutral-900` (brand neutral) or `bg-telegram-surface`
- Text should use `text-neutral-200` or `text-telegram-text`
- Borders should use `border-neutral-700`

---

### ClaimButton.tsx
```typescript
// LINE 25: border-[#111] and border-[#666] - hardcoded colors
className={`w-14 h-14 bg-white rounded-full flex flex-col justify-center items-center ml-12 shadow-md border-2 ${canClaim ? 'border-[#111]' : 'border-[#666]'}`}

// LINE 33: text-[#515151] and text-[16px] - hardcoded color and size
className="mt-1 ml-12 text-[#515151] text-[16px] font-gill-bold px-2 font-bold rounded-full"
```

**Fix**:
- `border-[#111]` → `border-neutral-900`
- `border-[#666]` → `border-neutral-500`
- `text-[#515151]` → `text-neutral-600`

---

### IconWithLabel.tsx
```typescript
// LINE 25: text-black, text-sm - hardcoded
className="flex flex-col items-center text-black text-sm"

// LINE 33: bg-black - hardcoded
className={`w-14 h-14 bg-black rounded-full flex justify-center items-center shadow-md...`}

// LINE 37: text-white, text-xs - hardcoded
<span className="mt-1 text-white text-xs">{label}</span>
```

---

### AdminButton.tsx
```typescript
// LINE 25: bg-red-600 - Tailwind color, not brand token
className="w-12 h-12 bg-red-600 rounded-full flex justify-center items-center shadow-md"

// LINE 26: text-white - hardcoded
<img src="/icons/brand-invite.svg" alt="Admin" className="w-6 h-6 text-white" />

// LINE 28: text-[#515151] and text-[12px] - hardcoded
className="mt-1 text-[#515151] text-[12px] font-gill-bold px-2 font-bold rounded-full"
```

**Fix**: `bg-red-600` → `bg-brand-error` (brand error color)

---

### AvatarEditor.tsx
```typescript
// LINE 20: text-black, text-[28px] - hardcoded
<span className="text-black text-[28px] font-gill-bold">{t('avatar')}</span>

// LINE 26: text-black, text-sm - hardcoded
className="flex flex-col items-center text-black text-sm cursor-pointer"

// LINE 30: bg-black, ring-white - hardcoded
className={`w-14 h-14 bg-black rounded-full flex justify-center items-center shadow-md ${activeTool === 'light' ? 'ring-2 ring-white' : ''}`}

// LINE 34: text-white, text-xs - hardcoded
<span className="mt-1 text-white text-xs">{label}</span>

// LINE 48: bg-black, hover:bg-gray-800 - hardcoded
className="absolute top-4 left-4 z-30 w-12 h-12 bg-black rounded-full flex items-center justify-center shadow-md hover:bg-gray-800 transition-colors"

// LINE 50: text-white, text-2xl - hardcoded
<span className="text-white text-2xl">×</span>
```

---

## 3. Typography Issues (15 instances)

### HomeHeader.tsx
```typescript
// LINE 36: text-base - hardcoded (16px)
className="username-pill absolute -bottom-[30px] left-1/2 transform -translate-x-1/2 bg-[#797979] text-black text-base px-2 py-0.5 rounded-xl shadow-sm"

// LINE 39: text-xs - hardcoded (12px)
className="level-circle w-7 h-7 bg-black rounded-full flex items-center justify-center text-white font-bold z-2 ml-auto text-xs -mt-5"

// LINE 47: text-xs - hardcoded (12px)
className="absolute -top-4 right-0 text-xs text-gray-500 animate-pulse"

// LINE 54: font-bold text-sm - hardcoded (14px)
className="money-pill flex items-center gap-1 bg-black text-white rounded-full px-3 py-0 h-8 font-bold text-sm relative cursor-pointer"

// LINE 58: text-xl font-bold - hardcoded (20px)
<span className="text-xl font-bold text-[#d1d1d1]">{userCurrency.donateCoins}</span>

// LINE 67: text-xl font-bold - hardcoded (20px)
<span className="text-xl font-bold text-[#d1d1d1]">{userCurrency.coins}</span>
```

**Fix**: 
- `text-base` (16px) → `text-base` (already in tokens)
- `text-xs` (12px) → `text-xs` (already in tokens)
- `text-sm` (14px) → `text-sm` (already in tokens)
- `text-xl` (20px) → `text-xl` (already in tokens)
- `font-bold` → `font-bold` (already in tokens)

**Note**: These are Tailwind defaults but should explicitly use design tokens to be future-proof.

---

### ClaimButton.tsx
```typescript
// LINE 33: text-[16px] - hardcoded arbitrary value
className="mt-1 ml-12 text-[#515151] text-[16px] font-gill-bold px-2 font-bold rounded-full"
```

**Fix**: `text-[16px]` → `text-base`

---

### IconWithLabel.tsx
```typescript
// LINE 25: text-sm - hardcoded (14px)
className="flex flex-col items-center text-black text-sm"

// LINE 37: text-xs - hardcoded (12px)
<span className="mt-1 text-white text-xs">{label}</span>
```

---

### AdminButton.tsx
```typescript
// LINE 28: text-[12px] - hardcoded arbitrary value
className="mt-1 text-[#515151] text-[12px] font-gill-bold px-2 font-bold rounded-full"
```

**Fix**: `text-[12px]` → `text-xs`

---

### AvatarEditor.tsx
```typescript
// LINE 19: text-lg - hardcoded (18px)
className="relative text-center w-full py-4 text-lg font-bold pt-[80px]"

// LINE 20: text-[28px] - hardcoded arbitrary value
<span className="text-black text-[28px] font-gill-bold">{t('avatar')}</span>

// LINE 26: text-sm - hardcoded (14px)
className="flex flex-col items-center text-black text-sm cursor-pointer"

// LINE 34: text-xs - hardcoded (12px)
<span className="mt-1 text-white text-xs">{label}</span>

// LINE 50: text-2xl - hardcoded (24px)
<span className="text-white text-2xl">×</span>
```

**Fix**: `text-[28px]` → `text-3xl` (32px) or create custom token for 28px

---

## 4. Border Radius Issues (12 instances)

### HomeHeader.tsx
```typescript
// LINE 34: rounded-full - OK (in tokens)
className="avatar w-20 h-20 rounded-full border-2 border-[#111] shadow-lg"

// LINE 36: rounded-xl - OK (16px, but not in current tokens)
className="username-pill absolute -bottom-[30px] left-1/2 transform -translate-x-1/2 bg-[#797979] text-black text-base px-2 py-0.5 rounded-xl shadow-sm"

// LINE 39: rounded-full - OK
className="level-circle w-7 h-7 bg-black rounded-full..."

// LINE 54: rounded-full - OK
className="money-pill flex items-center gap-1 bg-black text-white rounded-full px-3 py-0 h-8..."

// LINE 63: rounded-full - OK
className="money-pill flex items-center gap-1 bg-black text-white rounded-full px-3 py-0 h-8..."

// LINE 72: rounded-full - OK
className="settings-icon w-12 h-12 bg-black rounded-full..."
```

**Note**: `rounded-full` is in design tokens as `borderRadius.full`. `rounded-xl` (16px) should use `rounded-xl` token.

---

### ClaimButton.tsx
```typescript
// LINE 25: rounded-full - OK
className={`w-14 h-14 bg-white rounded-full...`}

// LINE 33: rounded-full - OK
className="mt-1 ml-12 text-[#515151] text-[16px] font-gill-bold px-2 font-bold rounded-full"
```

---

### IconWithLabel.tsx
```typescript
// LINE 33: rounded-full - OK
className={`w-14 h-14 bg-black rounded-full flex justify-center items-center shadow-md...`}
```

---

### AdminButton.tsx
```typescript
// LINE 25: rounded-full - OK
className="w-12 h-12 bg-red-600 rounded-full flex justify-center items-center shadow-md"

// LINE 28: rounded-full - OK
className="mt-1 text-[#515151] text-[12px] font-gill-bold px-2 font-bold rounded-full"
```

---

### AvatarEditor.tsx
```typescript
// LINE 30: rounded-full - OK
className={`w-14 h-14 bg-black rounded-full flex justify-center items-center shadow-md...`}

// LINE 48: rounded-full - OK
className="absolute top-4 left-4 z-30 w-12 h-12 bg-black rounded-full flex items-center justify-center shadow-md hover:bg-gray-800 transition-colors"
```

---

## 5. Shadow Issues (4 instances)

### HomeHeader.tsx
```typescript
// LINE 34: shadow-lg - OK (large shadow)
className="avatar w-20 h-20 rounded-full border-2 border-[#111] shadow-lg"

// LINE 36: shadow-sm - OK (small shadow)
className="username-pill absolute -bottom-[30px] left-1/2 transform -translate-x-1/2 bg-[#797979] text-black text-base px-2 py-0.5 rounded-xl shadow-sm"

// LINE 72: shadow-md - OK (medium shadow)
className="settings-icon w-12 h-12 bg-black rounded-full flex justify-center items-center translate-y-1 cursor-pointer shadow-md"
```

**Note**: Tailwind shadows (`shadow-sm`, `shadow-md`, `shadow-lg`) should be replaced with design token shadows:
- `shadow-sm` → `shadow-small`
- `shadow-md` → `shadow-medium`
- `shadow-lg` → `shadow-large`

---

### ClaimButton.tsx
```typescript
// LINE 25: shadow-md - OK (medium shadow)
className={`w-14 h-14 bg-white rounded-full flex flex-col justify-center items-center ml-12 shadow-md border-2...`}
```

---

### IconWithLabel.tsx
```typescript
// LINE 33: shadow-md - OK (medium shadow)
className={`w-14 h-14 bg-black rounded-full flex justify-center items-center shadow-md...`}
```

---

### AdminButton.tsx
```typescript
// LINE 25: shadow-md - OK (medium shadow)
className="w-12 h-12 bg-red-600 rounded-full flex justify-center items-center shadow-md"
```

---

### AvatarEditor.tsx
```typescript
// LINE 30: shadow-md - OK (medium shadow)
className={`w-14 h-14 bg-black rounded-full flex justify-center items-center shadow-md...`}

// LINE 48: shadow-md - OK (medium shadow)
className="absolute top-4 left-4 z-30 w-12 h-12 bg-black rounded-full flex items-center justify-center shadow-md hover:bg-gray-800 transition-colors"
```

---

## Migration Priority

### High Priority (Critical for Token Compliance)
1. **Colors** (28 instances) - Replace all hardcoded hex colors with design tokens
2. **Spacing** (32 instances) - Replace arbitrary spacing values with token classes

### Medium Priority (Improve Consistency)
3. **Typography** (15 instances) - Replace arbitrary font sizes with token classes
4. **Shadows** (4 instances) - Replace Tailwind defaults with design token shadows

### Low Priority (Already Compliant)
5. **Border Radius** (12 instances) - Already using `rounded-full` from tokens

---

## Action Items for T026-T027

### T026: Replace Spacing with Token Classes
- [ ] **HomePage.tsx**: Replace `gap-6` with `gap-lg`
- [ ] **HomeHeader.tsx**: 
  - Replace `p-[70px_20px]` with token-based padding (challenge: 70px not in scale)
  - Replace `gap-2.5` with `gap-sm` or `gap-md`
  - Replace `translate-y-5`, `-bottom-[30px]`, etc. with tokens
- [ ] **ClaimButton.tsx**: Replace `pb-32`, `ml-12`, `w-14`, `h-14` with tokens
- [ ] **IconWithLabel.tsx**: Replace `w-14`, `h-14`, `p-2`, `w-10`, `h-10` with tokens
- [ ] **AdminButton.tsx**: Replace `left-4`, `w-12`, `h-12`, `w-6`, `h-6` with tokens
- [ ] **AvatarEditor.tsx**: Replace `py-4`, `pt-[80px]`, `right-4`, `gap-6` with tokens

### T027: Replace Colors with Token Classes
- [ ] **HomePage.tsx**: Replace `bg-[#111]` and `bg-[#e1e1e1]` with Telegram theme colors
- [ ] **HomeHeader.tsx**:
  - Replace `border-[#111]` with `border-neutral-900`
  - Replace `bg-[#797979]` with `bg-neutral-500`
  - Replace `text-[#d1d1d1]` with `text-neutral-200`
  - Replace hardcoded `bg-black`, `text-white` with token classes
- [ ] **ClaimButton.tsx**:
  - Replace `border-[#111]`, `border-[#666]`, `text-[#515151]` with neutral tokens
- [ ] **IconWithLabel.tsx**: Replace `bg-black`, `text-white` with tokens
- [ ] **AdminButton.tsx**: Replace `bg-red-600` with `bg-brand-error`, `text-[#515151]` with `text-neutral-600`
- [ ] **AvatarEditor.tsx**: Replace `bg-black`, `text-white`, `hover:bg-gray-800` with tokens

---

## Recommendations

### Custom Spacing Needs
Some spacing values don't fit the 4px scale:
- **70px** (header padding) - Closest token: `spacing.3xl` (64px) or create custom token
- **80px** (avatar editor top) - Not in scale, consider creating custom token or rounding to 64px/96px

### Design Token Additions Needed
Consider adding these tokens if they're used frequently:
- **28px** spacing (currently `spacing.lg` is 24px, `spacing.xl` is 32px)
- **28px** font size (currently `fontSize.2xl` is 24px, `fontSize.3xl` is 32px)

### Telegram Theme Integration
- Background should use `bg-telegram-background`
- Surfaces (cards, pills) should use `bg-telegram-surface` or `bg-neutral-900`
- Text should use `text-telegram-text` or `text-neutral-200`
- Interactive elements (buttons) should use brand colors

---

**Audit Complete**: ✅  
**Next Step**: T026 - Begin replacing spacing values with design tokens  
**Estimated Effort**: 4-6 hours for complete migration

