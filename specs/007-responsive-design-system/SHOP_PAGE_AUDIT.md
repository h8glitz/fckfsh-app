# Shop Page Audit - Hardcoded Values

**Date**: 2025-10-20  
**Phase**: 5 (T031)  
**Files Audited**: 2 files in `frontend/src/features/shop/ui/` and `frontend/src/entities/shop/ui/`

---

## Summary

| Category | Instances Found | Files Affected |
|----------|----------------|----------------|
| **Spacing** | 48 instances | 2 files |
| **Colors** | 52 instances | 2 files |
| **Typography** | 18 instances | 2 files |
| **Border Radius** | 15 instances | 2 files |
| **Shadows** | 3 instances | 2 files |
| **Grid** | 2 instances | 1 file |

**Total Hardcoded Values**: **138 instances**

---

## 1. Spacing Issues (48 instances)

### ShopPage.tsx (Timer Component)

```typescript
// LINE 36: text-sm mb-4 - hardcoded spacing
<div className="text-center text-sm text-gray-600 mb-4">
```

**Fix**: `mb-4` (16px) → `mb-md`

---

### ShopPage.tsx (ItemCard Component)

```typescript
// LINE 66: w-[calc(100%-40px)] mx-auto my-3 h-[155px] - hardcoded values
<div className="flex items-stretch justify-between bg-[#f9f9f9] rounded-2xl shadow-md w-[calc(100%-40px)] mx-auto my-3 h-[155px]">

// LINE 71: p-3 - hardcoded padding
<div className="flex flex-col w-2/3 p-3">

// LINE 72: mb-2 - hardcoded margin
<div className="mb-2">

// LINE 78: text-sm mt-1 - hardcoded spacing
<p className="text-sm font-light text-gray-600 mt-1 flex-shrink overflow-y-auto">

// LINE 94: px-3 py-1 - hardcoded padding
className="flex items-center bg-[#555] text-white hover:bg-[#424242] px-3 py-1 rounded-full font-bold transition-transform duration-200 hover:scale-105"

// LINE 99: w-5 h-5 mr-1 - hardcoded spacing
className="w-5 h-5 mr-1"
```

---

### ShopPage.tsx (SapphireCard Component)

```typescript
// LINE 110: px-[20px] py-[20px] pb-6 - hardcoded padding
<div className="bg-white rounded-xl shadow-md px-[20px] py-[20px] flex flex-col items-center justify-between relative pb-6 w-full h-full">

// LINE 114: w-16 h-16 mb-1 - hardcoded spacing
className="w-16 h-16 object-contain mb-1"

// LINE 116: text-sm - hardcoded
<p className="text-sm font-semibold text-gray-800">

// LINE 117: -bottom-3 py-1.5 px-3 - hardcoded spacing
className="absolute -bottom-3 left-0 right-0 w-full bg-indigo-500 hover:bg-indigo-600 text-white font-bold py-1.5 px-3 rounded-2xl leading-4 flex items-center justify-center"

// LINE 119: w-4 h-4 ml-1 - hardcoded spacing
<img src="/icons/stars.svg" alt="Звезды" className="w-4 h-4 ml-1" />
```

---

### ShopPage.tsx (HeaderShop Component)

```typescript
// LINE 127: py-4 px-4 - hardcoded padding
<header className="sticky top-0 z-50 flex bg-[#525252] items-center justify-between w-full py-4 px-4 backdrop-blur-md backdrop-saturate-150">

// LINE 128: w-10 h-10 - hardcoded size
<div className="w-10 h-10"></div>

// LINE 129: text-[28px] pt-[50px] - hardcoded values
<h1 className="text-[28px] font-gill-bold text-white flex-grow text-center pt-[50px]">

// LINE 132: w-10 - hardcoded
<div className="w-10"></div>
```

---

### ShopPage.tsx (Main Page)

```typescript
// LINE 336: max-w-[600px] pb-28 pt-4 - hardcoded values
<div className="w-full max-w-[600px] flex-1 overflow-y-auto pb-28 pt-4"

// LINE 355: ml-2 p-1 - hardcoded spacing
className={`ml-2 p-1 rounded-full ${...}`}

// LINE 363: w-5 h-5 - hardcoded size
className={`w-5 h-5 ${isRefreshing ? 'animate-spin' : ''}`}

// LINE 372: mt-8 mb-4 - hardcoded margins
<div className="mt-8">
<h2 className="text-2xl font-bold text-center text-gray-800 mb-4">

// LINE 394: mt-8 mb-4 - hardcoded margins
<div className="mt-8">
<h2 className="text-2xl font-bold text-center text-gray-800 mb-4">

// LINE 415: mt-16 px-[20px] pb-8 mb-4 - hardcoded spacing
<div className="mt-16 px-[20px] pb-8">
<h2 className="text-2xl font-bold text-center text-gray-800 mb-4">

// LINE 419: grid-cols-3 gap - hardcoded grid
<div className="grid grid-cols-3" style={{ gap: '1.75rem 0.75rem' }}>

// LINE 427: my-4 p-4 - hardcoded spacing
<div className="my-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
```

---

### ShopItemCard.tsx

```typescript
// LINE 21: rounded-lg shadow-md - hardcoded
<div className={`bg-white rounded-lg shadow-md overflow-hidden ${className}`}>

// LINE 23: w-full h-48 - hardcoded height
<img src={item.image} alt={item.name} className="w-full h-48 object-cover" />

// LINE 26: top-2 left-2 gap-1 - hardcoded spacing
<div className="absolute top-2 left-2 flex flex-col gap-1">

// LINE 28: text-xs px-2 py-1 - hardcoded spacing
<span className="bg-blue-500 text-white text-xs px-2 py-1 rounded">NEW</span>

// LINE 31: px-2 py-1 - hardcoded spacing
<span className="bg-red-500 text-white text-xs px-2 py-1 rounded">LIMITED</span>

// LINE 34: px-2 py-1 - hardcoded spacing
<span className="bg-green-500 text-white text-xs px-2 py-1 rounded">

// LINE 42: top-2 right-2 px-2 py-1 - hardcoded spacing
<div className="absolute top-2 right-2 bg-black bg-opacity-60 text-white text-xs px-2 py-1 rounded">

// LINE 48: p-4 - hardcoded padding
<div className="p-4">

// LINE 49: text-lg mb-1 - hardcoded spacing
<h3 className="font-bold text-lg mb-1">{item.name}</h3>

// LINE 50: text-sm mb-3 - hardcoded spacing
<p className="text-sm text-gray-600 mb-3">{item.description}</p>

// LINE 62: px-4 py-2 text-sm - hardcoded spacing
className={`px-4 py-2 rounded font-semibold text-sm transition-colors

// LINE 75: mt-2 text-xs - hardcoded spacing
<div className="mt-2 text-xs text-red-500">
```

**Major Issues**:
- `w-[calc(100%-40px)]` - custom calculation for card width
- `h-[155px]` - fixed height for item card
- `px-[20px]` - custom padding (not in 4px scale)
- `pt-[50px]` - large custom padding
- `gap: '1.75rem 0.75rem'` - inline style with custom gap values
- `max-w-[600px]` - custom max-width

---

## 2. Color Issues (52 instances)

### ShopPage.tsx (Timer)

```typescript
// LINE 36: text-gray-600 - Tailwind default
<div className="text-center text-sm text-gray-600 mb-4">
```

---

### ShopPage.tsx (ItemCard - Rarity Gradients)

```typescript
// LINE 46-54: Hardcoded gradient colors
return 'bg-gradient-to-r from-gray-400 to-gray-600'; // COMMON
return 'bg-gradient-to-r from-blue-400 to-blue-600'; // RARE
return 'bg-gradient-to-r from-purple-500 to-indigo-800'; // EPIC
return 'bg-gradient-to-r from-red-500 to-red-700'; // MYTHIC
```

**Fix**: Create rarity color tokens in design system

---

### ShopPage.tsx (ItemCard Component)

```typescript
// LINE 66: bg-[#f9f9f9] - hardcoded background
<div className="flex items-stretch justify-between bg-[#f9f9f9] rounded-2xl shadow-md...">

// LINE 67: bg-[#dededf] - hardcoded background
<div className="w-1/3 rounded-l-2xl rounded-r-xl bg-[#dededf] overflow-hidden">

// LINE 73: text-[#353535] - hardcoded text color
<h2 className="flex items-center text-lg font-extrabold text-[#353535]">

// LINE 78: text-gray-600 - Tailwind default
<p className="text-sm font-light text-gray-600 mt-1...">

// LINE 94: bg-[#555] text-white hover:bg-[#424242] - hardcoded colors
className="flex items-center bg-[#555] text-white hover:bg-[#424242] px-3 py-1 rounded-full..."
```

---

### ShopPage.tsx (SapphireCard)

```typescript
// LINE 110: bg-white - hardcoded
<div className="bg-white rounded-xl shadow-md...">

// LINE 116: text-gray-800 - Tailwind default
<p className="text-sm font-semibold text-gray-800">

// LINE 117: bg-indigo-500 hover:bg-indigo-600 text-white - hardcoded
className="absolute -bottom-3 left-0 right-0 w-full bg-indigo-500 hover:bg-indigo-600 text-white..."
```

---

### ShopPage.tsx (HeaderShop)

```typescript
// LINE 127: bg-[#525252] - hardcoded background
<header className="sticky top-0 z-50 flex bg-[#525252] items-center justify-between...">

// LINE 129: text-white - hardcoded
<h1 className="text-[28px] font-gill-bold text-white flex-grow text-center...">
```

---

### ShopPage.tsx (Main Page)

```typescript
// LINE 333: bg-[#e6e6e6] - hardcoded background
<div className="h-screen w-full bg-[#e6e6e6] flex flex-col items-center">

// LINE 355-356: bg-gray-300/200/300 - Tailwind defaults
className={`ml-2 p-1 rounded-full ${
  isRefreshing ? 'bg-gray-300 cursor-not-allowed' : 'bg-gray-200 hover:bg-gray-300'
}`}

// LINE 374: text-gray-800 - Tailwind default
<h2 className="text-2xl font-bold text-center text-gray-800 mb-4">

// LINE 396: text-gray-800 - Tailwind default
<h2 className="text-2xl font-bold text-center text-gray-800 mb-4">

// LINE 417: text-gray-800 - Tailwind default
<h2 className="text-2xl font-bold text-center text-gray-800 mb-4">

// LINE 427: bg-red-100 border-red-400 text-red-700 - error colors
<div className="my-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
```

---

### ShopItemCard.tsx

```typescript
// LINE 21: bg-white - hardcoded
<div className={`bg-white rounded-lg shadow-md overflow-hidden ${className}`}>

// LINE 28: bg-blue-500 text-white - hardcoded badge
<span className="bg-blue-500 text-white text-xs px-2 py-1 rounded">NEW</span>

// LINE 31: bg-red-500 text-white - hardcoded badge
<span className="bg-red-500 text-white text-xs px-2 py-1 rounded">LIMITED</span>

// LINE 34: bg-green-500 text-white - hardcoded badge
<span className="bg-green-500 text-white text-xs px-2 py-1 rounded">

// LINE 42: bg-black bg-opacity-60 text-white - hardcoded
<div className="absolute top-2 right-2 bg-black bg-opacity-60 text-white text-xs px-2 py-1 rounded">

// LINE 50: text-gray-600 - Tailwind default
<p className="text-sm text-gray-600 mb-3">{item.description}</p>

// LINE 64-66: bg-blue-500 hover:bg-blue-600 text-white / bg-gray-300 text-gray-500
${canPurchase
  ? 'bg-blue-500 hover:bg-blue-600 text-white'
  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
}

// LINE 75: text-red-500 - Tailwind default
<div className="mt-2 text-xs text-red-500">
```

**Recommendations**:
- Replace all hex colors with design tokens
- `bg-[#f9f9f9]` → `bg-neutral-50`
- `bg-[#e6e6e6]` → `bg-neutral-200`
- `bg-[#525252]` → `bg-neutral-600`
- `text-[#353535]` → `text-neutral-800`
- Rarity gradients → create brand color gradients

---

## 3. Typography Issues (18 instances)

### ShopPage.tsx

```typescript
// LINE 36: text-sm - hardcoded (14px)
<div className="text-center text-sm text-gray-600 mb-4">

// LINE 73: text-lg font-extrabold - hardcoded
<h2 className="flex items-center text-lg font-extrabold text-[#353535]">

// LINE 78: text-sm font-light - hardcoded
<p className="text-sm font-light text-gray-600 mt-1...">

// LINE 94: font-bold - hardcoded
className="flex items-center bg-[#555] text-white hover:bg-[#424242] px-3 py-1 rounded-full font-bold..."

// LINE 116: text-sm font-semibold - hardcoded
<p className="text-sm font-semibold text-gray-800">

// LINE 117: font-bold leading-4 - hardcoded
className="...text-white font-bold py-1.5 px-3 rounded-2xl leading-4..."

// LINE 129: text-[28px] font-gill-bold - hardcoded arbitrary font size
<h1 className="text-[28px] font-gill-bold text-white flex-grow text-center pt-[50px]">

// LINE 374: text-2xl font-bold - hardcoded (24px)
<h2 className="text-2xl font-bold text-center text-gray-800 mb-4">

// LINE 396: text-2xl font-bold - hardcoded
<h2 className="text-2xl font-bold text-center text-gray-800 mb-4">

// LINE 417: text-2xl font-bold - hardcoded
<h2 className="text-2xl font-bold text-center text-gray-800 mb-4">
```

---

### ShopItemCard.tsx

```typescript
// LINE 28: text-xs - hardcoded (12px)
<span className="bg-blue-500 text-white text-xs px-2 py-1 rounded">NEW</span>

// LINE 31: text-xs - hardcoded
<span className="bg-red-500 text-white text-xs px-2 py-1 rounded">LIMITED</span>

// LINE 34: text-xs - hardcoded
<span className="bg-green-500 text-white text-xs px-2 py-1 rounded">

// LINE 42: text-xs - hardcoded
<div className="absolute top-2 right-2 bg-black bg-opacity-60 text-white text-xs px-2 py-1 rounded">

// LINE 49: font-bold text-lg - hardcoded (18px)
<h3 className="font-bold text-lg mb-1">{item.name}</h3>

// LINE 50: text-sm - hardcoded (14px)
<p className="text-sm text-gray-600 mb-3">{item.description}</p>

// LINE 62: font-semibold text-sm - hardcoded
className={`px-4 py-2 rounded font-semibold text-sm transition-colors

// LINE 75: text-xs - hardcoded
<div className="mt-2 text-xs text-red-500">
```

**Note**: Most typography is Tailwind defaults which are already in design tokens. Need to ensure explicit token usage.

---

## 4. Border Radius Issues (15 instances)

### ShopPage.tsx

```typescript
// LINE 66: rounded-2xl - hardcoded (24px, matches borderRadius.2xl)
<div className="flex items-stretch justify-between bg-[#f9f9f9] rounded-2xl shadow-md...">

// LINE 67: rounded-l-2xl rounded-r-xl - mixed radii
<div className="w-1/3 rounded-l-2xl rounded-r-xl bg-[#dededf] overflow-hidden">

// LINE 75: rounded - hardcoded (8px, matches borderRadius.md)
<span className={`flex-grow h-1 ml-2 rounded ${getRarityClass(rarity)}`} />

// LINE 94: rounded-full - OK (in tokens)
className="flex items-center bg-[#555] text-white hover:bg-[#424242] px-3 py-1 rounded-full..."

// LINE 110: rounded-xl - hardcoded (16px, matches borderRadius.xl)
<div className="bg-white rounded-xl shadow-md...">

// LINE 117: rounded-2xl - hardcoded (24px)
className="...bg-indigo-500 hover:bg-indigo-600 text-white font-bold py-1.5 px-3 rounded-2xl..."

// LINE 355: rounded-full - OK
className={`ml-2 p-1 rounded-full ${...}`}

// LINE 427: rounded - hardcoded (8px)
<div className="my-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
```

---

### ShopItemCard.tsx

```typescript
// LINE 21: rounded-lg - hardcoded (12px, matches borderRadius.lg)
<div className={`bg-white rounded-lg shadow-md overflow-hidden ${className}`}>

// LINE 28: rounded - hardcoded (8px)
<span className="bg-blue-500 text-white text-xs px-2 py-1 rounded">NEW</span>

// LINE 31: rounded - hardcoded
<span className="bg-red-500 text-white text-xs px-2 py-1 rounded">LIMITED</span>

// LINE 34: rounded - hardcoded
<span className="bg-green-500 text-white text-xs px-2 py-1 rounded">

// LINE 42: rounded - hardcoded
<div className="absolute top-2 right-2 bg-black bg-opacity-60 text-white text-xs px-2 py-1 rounded">

// LINE 62: rounded - hardcoded
className={`px-4 py-2 rounded font-semibold text-sm...
```

**Note**: Most border-radius values are Tailwind defaults that match design tokens. Good! Just need to ensure explicit token usage.

---

## 5. Shadow Issues (3 instances)

### ShopPage.tsx

```typescript
// LINE 66: shadow-md - Tailwind default (should use shadow-medium)
<div className="flex items-stretch justify-between bg-[#f9f9f9] rounded-2xl shadow-md...">

// LINE 110: shadow-md - Tailwind default
<div className="bg-white rounded-xl shadow-md...">
```

---

### ShopItemCard.tsx

```typescript
// LINE 21: shadow-md - Tailwind default
<div className={`bg-white rounded-lg shadow-md overflow-hidden ${className}`}>
```

**Fix**: `shadow-md` → `shadow-medium` (design token)

---

## 6. Grid Issues (2 instances)

### ShopPage.tsx

```typescript
// LINE 419: grid-cols-3 - hardcoded 3 columns
<div className="grid grid-cols-3" style={{ gap: '1.75rem 0.75rem' }}>

// LINE 419: inline style with custom gap - should use design tokens
style={{ gap: '1.75rem 0.75rem' }} // 28px 12px
```

**Fix**:
- Replace with `<Grid>` component from design system
- Or use responsive grid classes with design token gaps
- `gap: '1.75rem 0.75rem'` → `gap-lg` (24px) or `gap-xl` (32px) for row gap, `gap-sm` (8px) or `gap-md` (16px) for column gap

---

## Migration Priority

### High Priority (Critical for Token Compliance)
1. **Colors** (52 instances) - Replace all hardcoded hex and Tailwind default colors
2. **Spacing** (48 instances) - Replace arbitrary spacing values with token classes
3. **Grid** (2 instances) - Apply responsive Grid component with design tokens

### Medium Priority (Improve Consistency)
4. **Typography** (18 instances) - Replace arbitrary font sizes with token classes
5. **Shadows** (3 instances) - Replace Tailwind defaults with design token shadows

### Low Priority (Already Mostly Compliant)
6. **Border Radius** (15 instances) - Most already match tokens, just ensure explicit usage

---

## Special Considerations

### Rarity Gradients
Need to add rarity color system to design tokens:
```typescript
export const rarityColors = {
  common: {
    from: '#9CA3AF', // gray-400
    to: '#4B5563',   // gray-600
  },
  rare: {
    from: '#60A5FA', // blue-400
    to: '#2563EB',   // blue-600
  },
  epic: {
    from: '#A78BFA', // purple-500
    to: '#3730A3',   // indigo-800
  },
  mythic: {
    from: '#EF4444', // red-500
    to: '#B91C1C',   // red-700
  },
} as const;
```

### Responsive Grid
Shop page has a 3-column grid for sapphire packs. Should use responsive Grid:
- Mobile: 2 columns
- Tablet: 3 columns
- Desktop: 3 columns (or 4?)

### Item Cards
Currently use fixed height (`h-[155px]`). Consider:
- Auto height with min-height
- Or use design token heights if this is a standard card size

---

## Action Items for T032

### T032: Apply Tokens and Responsive Grid

#### Spacing (48 instances)
- [ ] **ShopPage.tsx**:
  - Replace `mb-4`, `my-3`, `p-3`, `mb-2`, `mt-1`, etc. with tokens
  - Replace `w-[calc(100%-40px)]`, `h-[155px]`, `px-[20px]`, `pt-[50px]` with tokens or rationale for custom values
  - Replace `max-w-[600px]` with container token or custom token
- [ ] **ShopItemCard.tsx**:
  - Replace `px-2`, `py-1`, `p-4`, `mb-1`, `mb-3`, etc. with tokens
  - Replace `h-48` with appropriate height token

#### Colors (52 instances)
- [ ] **ShopPage.tsx**:
  - Replace `bg-[#f9f9f9]` → `bg-neutral-50`
  - Replace `bg-[#e6e6e6]` → `bg-neutral-200`
  - Replace `bg-[#525252]` → `bg-neutral-600`
  - Replace `bg-[#dededf]` → `bg-neutral-200`
  - Replace `text-[#353535]` → `text-neutral-800`
  - Replace `bg-[#555]` → `bg-neutral-700`
  - Replace `hover:bg-[#424242]` → `hover:bg-neutral-800`
  - Add rarity gradient tokens to design system
- [ ] **ShopItemCard.tsx**:
  - Replace Tailwind color defaults with explicit design tokens
  - Badge colors → brand colors (info, warning, success)

#### Grid (2 instances)
- [ ] **ShopPage.tsx**:
  - Replace `grid grid-cols-3` with responsive Grid component
  - Remove inline `style={{ gap: '1.75rem 0.75rem' }}`
  - Use design token gaps

#### Typography (18 instances)
- [ ] Replace all arbitrary font sizes with design tokens
- [ ] `text-[28px]` → `text-3xl` (32px) or create custom token for 28px

#### Shadows (3 instances)
- [ ] Replace `shadow-md` → `shadow-medium`

---

**Audit Complete**: ✅  
**Next Step**: T032 - Begin applying design tokens to Shop page  
**Estimated Effort**: 4-6 hours for complete migration  
**Special Note**: Need to add rarity color gradients to design tokens first


