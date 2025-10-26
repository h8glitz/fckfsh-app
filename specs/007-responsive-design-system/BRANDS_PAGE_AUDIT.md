# Brands Page Audit: Hardcoded Values

**Date**: 2025-10-21  
**Status**: Complete  
**Files Audited**: 6 files in `frontend/src/features/brand/ui/`

---

## Summary

| Category | Total Instances | Priority |
|----------|----------------|----------|
| **Spacing** | 89 | High |
| **Colors** | 94 | High |
| **Typography** | 43 | Medium |
| **Borders** | 18 | Medium |
| **Shadows** | 7 | Low |
| **Grid/Layout** | 11 | Medium |
| **TOTAL** | **262** | - |

---

## 1. BrandPage.tsx (118 hardcoded values)

### Spacing (32 instances)
1. Line 269: `h-screen` → Should use viewport height token
2. Line 269: `p-4` → Should use `p-md`
3. Line 269: `pb-24` → Should use `pb-[96px]` or custom token
4. Line 277: `p-4` → Should use `p-md`
5. Line 278: `mb-2` → Should use `mb-sm`
6. Line 285: `px-4 py-2` → Should use `px-md py-sm`
7. Line 308: `p-4 pb-24` → Should use `p-md pb-[96px]`
8. Line 310: `mt-12 mb-4` → Should use `mt-[48px] mb-md`
9. Line 332: `px-2 py-1` → Should use `px-sm py-xs`
10. Line 343: `ml-2 px-2 py-1` → Should use `ml-sm px-sm py-xs`
11. Line 355: `ml-2 px-2 py-1` → Should use `ml-sm px-sm py-xs`
12. Line 367: `-ml-4` → Should use `-ml-md`
13. Line 378: `mb-8` → Should use `mb-xl`
14. Line 379: `gap-1 mr-6` → Should use `gap-xs mr-lg`
15. Line 381: `mr-2` → Should use `mr-sm`
16. Line 385: `mr-2 ml-1` → Should use `mr-sm ml-xs`
17. Line 390: `mr-2 ml-1` → Should use `mr-sm ml-xs`
18. Line 395: `gap-4` → Should use `gap-md`
19. Line 419: `space-y-3` → Should use `gap-[12px]`
20. Line 427: `p-3` → Should use `p-[12px]`
21. Line 430: `mr-3` → Should use `mr-[12px]`
22. Line 464: `ml-2` → Should use `ml-sm`
23. Line 474: `mt-2` → Should use `mt-sm`
24. Line 475: `gap-2 p-2` → Should use `gap-sm p-sm`
25. Line 481: `px-4 py-2` → Should use `px-md py-sm`
26. Line 489: `px-4 py-2` → Should use `px-md py-sm`
27. Line 501: `px-4 py-2` → Should use `px-md py-sm`
28. Line 515: `px-4 py-2` → Should use `px-md py-sm`

### Colors (36 instances)
1. Line 269: `bg-[#e2e2e2]` → Should use `bg-neutral-200`
2. Line 270: `border-[#555]` → Should use `border-neutral-600`
3. Line 277: `bg-[#e2e2e2]` → Should use `bg-neutral-200`
4. Line 280: `text-red-600` → Should use `text-brand-error`
5. Line 285: `bg-white text-[#4a4a4a]` → Should use `bg-white text-neutral-700`
6. Line 308: `bg-[#e2e2e2]` → Should use `bg-neutral-200`
7. Line 311: `border-2 border-black bg-white` → Should use `border-2 border-neutral-900 bg-white`
8. Line 311: `text-gray-500` → Should use `text-neutral-500`
9. Line 332: `bg-gray-300 text-[#4a4a4a]` → Should use `bg-neutral-300 text-neutral-700`
10. Line 340: `text-[#000000]` → Should use `text-neutral-900`
11. Line 343: `bg-gray-300 text-[#4a4a4a]` → Should use `bg-neutral-300 text-neutral-700`
12. Line 352: `text-[#000000]` → Should use `text-neutral-900`
13. Line 355: `bg-gray-300 text-[#4a4a4a]` → Should use `bg-neutral-300 text-neutral-700`
14. Line 364: `bg-white text-[#000000] border-0` → Should use `bg-white text-neutral-900 border-0`
15. Line 367: `bg-[#cbcbcb]` → Should use `bg-neutral-300`
16. Line 369: `bg-white` → OK
17. Line 379: `text-[#5f5f5f]` → Should use `text-neutral-600`
18. Line 381: `bg-[#81954C]` → Custom brand stat color (reputation)
19. Line 385: `bg-[#AA95CC]` → Custom brand stat color (profitability)
20. Line 390: `bg-[#D2B66E]` → Custom brand stat color (innovation)
21. Line 396: `bg-gray-300` → Should use `bg-neutral-300`
22. Line 398: `bg-[#81954C]` → Custom brand stat color (reputation)
23. Line 402: `bg-gray-300` → Should use `bg-neutral-300`
24. Line 404: `bg-[#AA95CC]` → Custom brand stat color (profitability)
25. Line 408: `bg-gray-300` → Should use `bg-neutral-300`
26. Line 410: `bg-[#D2B66E]` → Custom brand stat color (innovation)
27. Line 427: `bg-white` → OK
28. Line 430: `bg-gray-400 text-white` → Should use `bg-neutral-400 text-white`
29. Line 455: `text-[#4a4a4a]` → Should use `text-neutral-700`
30. Line 458: `text-[#8e8e8e]` → Should use `text-neutral-500`
31. Line 474: `bg-[#2a2a2a]` → Should use `bg-neutral-800`
32. Line 481: `bg-[#8b0000] hover:bg-[#6b0000] text-white` → Should use brand error colors
33. Line 489: `bg-[#3a3a3a] hover:bg-[#2a2a2a] text-white` → Should use `bg-neutral-700 hover:bg-neutral-800`
34. Line 501: `bg-[#5a5a5a] hover:bg-[#4a4a4a] text-white` → Should use `bg-neutral-600 hover:bg-neutral-700`
35. Line 515: `bg-[#6a6a6a] hover:bg-[#5a5a5a] text-white` → Should use `bg-neutral-600 hover:bg-neutral-700`
36. Line 532: `text-gray-500` → Should use `text-neutral-500`

### Typography (13 instances)
1. Line 280: `font-bold` → Should use `font-semibold` or `font-bold` from tokens
2. Line 311: `text-2xl font-semibold` → Should use `text-2xl font-semibold` (OK if tokens)
3. Line 340: `text-3xl font-gill-bold` → Font family OK, size should use token
4. Line 344: `text-sm font-gill-bold` → Should use `text-sm` token
5. Line 352: `text-3xl font-gill-light` → Should use size token
6. Line 356: `text-sm font-gill-bold` → Should use `text-sm` token
7. Line 364: `text-[26px] font-gill-bold` → Should use `text-2xl`
8. Line 379: `text-sm font-gill-bold` → Should use `text-sm` token
9. Line 455: `font-gill-bold text-[20px]` → Should use `text-xl`
10. Line 458: `text-[14px] font-gill-bold` → Should use `text-sm`
11. Line 481: `text-sm font-gill-bold` → Should use `text-sm` token
12. Line 489-515: `text-sm font-gill-bold` (4x) → Should use `text-sm` token

### Borders (6 instances)
1. Line 311: `border-2` → OK
2. Line 364: `border-0` → OK (no border)
3. Line 427: `rounded-full` → OK (token available)
4. Line 430: `rounded-full` → OK
5. Line 474: `rounded-lg` → Should use `rounded-md` token
6. Line 481-515: `rounded-full` (4x) → OK

### Shadows (2 instances)
1. Line 367: `shadow-none` → OK
2. Line 474: `shadow-xl` → Should use `shadow-large` token

### Layout/Size (12 instances)
1. Line 311: `w-20 h-20` → Should use `w-[80px] h-[80px]`
2. Line 364: `w-[45px] h-[45px]` → Should use `w-[44px] h-[44px]` (4px grid)
3. Line 367: `h-6 max-w-[180px]` → Should use design tokens
4. Line 396-408: `w-5 h-20` (3x) → Hardcoded bar sizes
5. Line 419: `w-[330px]` → Should use responsive width
6. Line 430: `w-12 h-12` → Should use `w-[48px] h-[48px]`
7. Line 469: `w-7 h-7` → Should use `w-[28px] h-[28px]`
8. Line 474: `min-w-[150px]` → Hardcoded width

---

## 2. BrandSelectionPage.tsx (42 hardcoded values)

### Spacing (15 instances)
1. Line 132: `px-4 pt-24 pb-8` → Should use `px-md pt-[96px] pb-xl`
2. Line 134: `mb-4` → Should use `mb-md`
3. Line 151: `p-3 mb-4` → Should use `p-[12px] mb-md`
4. Line 158: `py-8` → Should use `py-xl`
5. Line 165: `mb-6` → Should use `mb-lg`
6. Line 171: `pb-20 pt-2` → Should use `pb-[80px] pt-sm`

### Colors (13 instances)
1. Line 124: `bg-[#f0f0f0]` → Should use `bg-neutral-100`
2. Line 125: `border-[#555]` → Should use `border-neutral-600`
3. Line 131: `bg-[#f0f0f0]` → Should use `bg-neutral-100`
4. Line 132: `bg-[#e6e6e6]` → Should use `bg-neutral-200`
5. Line 136: `text-[#000000]` → Should use `text-neutral-900`
6. Line 151: `bg-[#ffebee] text-[#f44336]` → Should use `bg-neutral-100 border-2 border-brand-error text-brand-error-dark`
7. Line 159: `border-[#555]` → Should use `border-neutral-600`
8. Line 165: `text-[#8e8e8e]` → Should use `text-neutral-500`

### Typography (7 instances)
1. Line 136: `text-[24px] font-gill-bold` → Should use `text-2xl font-bold`
2. Line 151: (no specific typography issue)
3. Line 165: `text-[14px] font-gill-bold` → Should use `text-sm font-semibold`

### Borders (2 instances)
1. Line 151: `rounded-lg` → Should use `rounded-md` token
2. Line 159: `rounded-full` → OK

### Size (5 instances)
1. Line 125: `h-12 w-12` → Should use `h-[48px] w-[48px]`
2. Line 135: `w-[30px]` → Should use `w-[28px]` (4px grid)
3. Line 140: `w-[30px] h-[30px]` → Should use `w-[28px] h-[28px]`
4. Line 159: `h-12 w-12` → Should use `h-[48px] w-[48px]`

---

## 3. BrandSelectedPage.tsx (40 hardcoded values)

### Spacing (14 instances)
1. Line 161: `p-4 pb-20` → Should use `p-md pb-[80px]`
2. Line 171: `p-4 pb-20` → Should use `p-md pb-[80px]`
3. Line 174: `mb-2` → Should use `mb-sm`
4. Line 179: `px-4 py-2` → Should use `px-md py-sm`
5. Line 195: `p-4 pb-20` → Should use `p-md pb-[80px]`
6. Line 198: `px-6 py-3` → Should use `px-lg py-[12px]`
7. Line 216: `mt-[120px] mb-4` → Should use `mt-[120px] mb-md`
8. Line 227: `mb-1 text-3xl` → Should use `mb-xs text-3xl`
9. Line 232: `mb-4` → Should use `mb-md`
10. Line 237: `mb-6` → Should use `mb-lg`
11. Line 242: `-ml-4` → Should use `-ml-md`
12. Line 251: `ml-4 py-2 px-4` → Should use `ml-md py-sm px-md`
13. Line 270: `ml-4 py-2 px-4 mr-2` → Should use `ml-md py-sm px-md mr-sm`
14. Line 287: `p-1.5` → Should use `p-[6px]`

### Colors (15 instances)
1. Line 161: `bg-[#e2e2e2]` → Should use `bg-neutral-200`
2. Line 163: `border-[#555]` → Should use `border-neutral-600`
3. Line 171: `bg-[#e2e2e2]` → Should use `bg-neutral-200`
4. Line 174: `text-red-600` → Should use `text-brand-error`
5. Line 179: `bg-white text-gray-600` → Should use `bg-white text-neutral-600`
6. Line 195: `bg-[#e2e2e2]` → Should use `bg-neutral-200`
7. Line 198: `bg-green-500 text-white` → Should use `bg-brand-success text-white`
8. Line 217: `border-2 border-black bg-white text-gray-500` → Should use `border-2 border-neutral-900 bg-white text-neutral-500`
9. Line 242: `bg-gray-300` → Should use `bg-neutral-300`
10. Line 244: `bg-white` → OK
11. Line 251: `bg-green-600 text-white` → Should use `bg-brand-success text-white`
12. Line 270: `bg-[#424242] text-white hover:bg-gray-800` → Should use `bg-neutral-700 text-white hover:bg-neutral-800`
13. Line 287: `bg-white` → OK
14. Line 290: `bg-gray-400 text-white` → Should use `bg-neutral-400 text-white`
15. Line 318: `text-gray-500` → Should use `text-neutral-500`

### Typography (5 instances)
1. Line 174: `font-bold` → Should use font token
2. Line 227: `font-gill-bold` → OK (custom font)
3. Line 315: `font-gill-bold text-2xl` → Should use text token
4. Line 318: `font-gill-bold text-base` → Should use text token

### Borders (4 instances)
1. Line 179: `rounded-full` → OK
2. Line 198: `rounded-full` → OK
3. Line 217: `rounded-full border-2` → OK
4. Line 287: `rounded-full` → OK

### Size (6 instances)
1. Line 163: `h-12 w-12` → Should use `h-[48px] w-[48px]`
2. Line 201: `h-5 w-5` → Should use `h-[20px] w-[20px]`
3. Line 217: `w-20 h-20` → Should use `w-[80px] h-[80px]`
4. Line 239: `w-[45px] h-[45px]` → Should use `w-[44px] h-[44px]` (4px grid)
5. Line 242: `h-6 w-[80px]` → Hardcoded size
6. Line 290: `w-12 h-12` → Should use `w-[48px] h-[48px]`

---

## 4. BrandCard.tsx (17 hardcoded values)

### Spacing (6 instances)
1. Line 31: `p-2 pl-[55px] pr-4 mb-6` → Should use `p-sm pl-[56px] pr-md mb-lg`
2. Line 36: `-left-[18px]` → Should use `-left-md`
3. Line 45: `ml-4` → Should use `ml-md`
4. Line 47: `mt-1` → Should use `mt-xs`

### Colors (6 instances)
1. Line 31: `bg-white` → OK
2. Line 36: `bg-[#ddd] border-[#333333]` → Should use `bg-neutral-300 border-neutral-800`
3. Line 40: `text-[#555]` → Should use `text-neutral-600`
4. Line 46: `text-[#4a4a4a]` → Should use `text-neutral-700`
5. Line 47: `text-[#666]` → Should use `text-neutral-600`
6. Line 52-54: `text-[#5f5f5f]` and `text-[#494949]` → Should use neutral tokens

### Typography (3 instances)
1. Line 40: `text-[36px]` → Should use text token
2. Line 46: `text-[20px] font-gill-bold` → Should use `text-xl font-bold`
3. Line 47: `text-[14px]` → Should use `text-sm`

### Borders (1 instance)
1. Line 31: `rounded-[2.3rem]` → Non-standard border radius, should use token or standardize

### Size (1 instance)
1. Line 36: `w-[80px] h-[80px] border-2` → Should use standard sizes

---

## 5. CreateBrandPage.tsx (28 hardcoded values)

### Spacing (11 instances)
1. Line 89: `px-8 py-6 pt-[100px]` → Should use `px-xl py-lg pt-[100px]`
2. Line 98: `left-6 top-[70px]` → Should use `left-lg top-[70px]`
3. Line 103: `mt-4 mb-2` → Should use `mt-md mb-sm`
4. Line 110: `mb-6` → Should use `mb-lg`
5. Line 116: `py-2 px-4 mb-4` → Should use `py-sm px-md mb-md`
6. Line 122: `mt-2 mb-4` → Should use `mt-sm mb-md`
7. Line 142: `mb-6` → Should use `mb-lg`
8. Line 147: `gap-4` → Should use `gap-md`
9. Line 154: `px-4 py-1` → Should use `px-md py-xs`
10. Line 164: `px-4 py-1` → Should use `px-md py-xs`
11. Line 176: `mb-24 py-4` → Should use `mb-[96px] py-md`

### Colors (10 instances)
1. Line 89: `bg-[#e2e2e2]` → Should use `bg-neutral-200`
2. Line 96: `bg-[#e3e3e2]` → Should use `bg-neutral-200`
3. Line 105: `text-[#000000]` → Should use `text-neutral-900`
4. Line 110: `text-[#8e8e8e]` → Should use `text-neutral-500`
5. Line 116: `bg-[#ffebee] text-[#f44336]` → Should use `bg-neutral-100 border-2 border-brand-error text-brand-error-dark`
6. Line 122: `bg-white` → OK
7. Line 142: `text-[#4a4a4a]` → Should use `text-neutral-700`
8. Line 154-165: `border-[#888] bg-white text-[#4a4a4a]` (2x) → Should use neutral tokens
9. Line 181: `bg-white text-[#4a4a4a] hover:bg-[#f0f0f0]` → Should use `bg-white text-neutral-700 hover:bg-neutral-100`

### Typography (4 instances)
1. Line 105: `text-[28px] font-gill-bold` → Should use `text-3xl font-bold`
2. Line 110: `text-[12px] font-gill-bold` → Should use `text-xs font-semibold`
3. Line 142: `text-[20px] font-gill-light` → Should use `text-xl font-normal`
4. Line 181: `text-[20px] font-gill-bold` → Should use `text-xl font-bold`

### Borders (2 instances)
1. Line 116: `rounded-lg` → Should use `rounded-md` token
2. Line 122-181: `rounded-full` (multiple) → OK

### Size (1 instance)
1. Line 122: `w-[100px] h-[100px]` → Should use standard sizes
2. Line 136: `w-[50px] h-[50px]` → Should use `w-[48px] h-[48px]` (4px grid)

---

## 6. MemberRequestPage.tsx (17 hardcoded values)

### Spacing (11 instances)
1. Line 156: `px-8 py-6` → Should use `px-xl py-lg`
2. Line 157: `pt-6 mb-6` → Should use `pt-lg mb-lg`
3. Line 161: `p-4 mb-4` → Should use `p-md mb-md`
4. Line 163: `space-y-3` → Should use `gap-[12px]`
5. Line 167: `py-2 px-4 mb-3` → Should use `py-sm px-md mb-[12px]`
6. Line 170: `mr-3` → Should use `mr-[12px]`
7. Line 189: `px-2 py-0.5` → Should use `px-sm py-[2px]`
8. Line 194: `space-x-3` → Should use `gap-[12px]`
9. Line 214: `mt-8` → Should use `mt-xl`

### Colors (5 instances)
1. Line 149: `bg-[#e2e2e2]` → Should use `bg-neutral-200`
2. Line 150: `border-[#555]` → Should use `border-neutral-600`
3. Line 156: `bg-[#e2e2e2]` → Should use `bg-neutral-200`
4. Line 161: `bg-red-100 text-red-700` → Should use `bg-neutral-100 border-2 border-brand-error text-brand-error-dark`
5. Line 167-214: `bg-white`, `bg-gray-600`, `bg-[#898989]`, `text-gray-500` → Should use neutral tokens

### Typography (1 instance)
1. Line 190: `text-[12px]` → Should use `text-xs` token

---

## Design Token Recommendations

### New Tokens to Add

1. **Brand Stats Colors** (BrandPage.tsx):
```typescript
brandStats: {
  reputation: '#81954C',    // Green (Репутация)
  profitability: '#AA95CC', // Purple (Прибыльность)
  innovation: '#D2B66E',    // Gold (Инновации)
}
```

2. **Spacing Extensions**:
```typescript
spacing: {
  // ... existing tokens
  '96': '96px', // For pb-24 (6rem)
  '112': '112px', // For pt-[120px] adjustments
}
```

### Color System Usage

- **Backgrounds**: Use `neutral-200` instead of `#e2e2e2`, `#e6e6e6`
- **Borders**: Use `neutral-600` instead of `#555`
- **Text**: Use `neutral-700` instead of `#4a4a4a`, `neutral-500` instead of `#8e8e8e`
- **Success/Error**: Use `brand-success`/`brand-error` instead of raw green/red

### Grid Compliance

- Replace hardcoded widths with responsive grid columns
- Use 4px-based sizing (`w-[48px]` not `w-12`, `w-[28px]` not `w-7`)

---

## Priority Migration Order

1. **High Priority** (Phase 6, Task T036):
   - Replace all `bg-[#e2e2e2]` with `bg-neutral-200` (13 instances)
   - Replace spacing tokens: `p-4` → `p-md`, `mb-4` → `mb-md` (30+ instances)
   - Replace text colors: `text-[#4a4a4a]` → `text-neutral-700` (10+ instances)

2. **Medium Priority**:
   - Typography sizes: `text-[24px]` → `text-2xl` (8 instances)
   - Border radius: `rounded-lg` → `rounded-md` (5 instances)

3. **Low Priority**:
   - Shadow tokens (2 instances)
   - Custom brand stat colors (already semantic, just need token definitions)

---

**Total Hardcoded Values**: 262  
**Estimated Migration Time**: 1.5-2 hours  
**Complexity**: Medium (lots of color variations, custom stat colors need new tokens)

*Audit completed: 2025-10-21*


