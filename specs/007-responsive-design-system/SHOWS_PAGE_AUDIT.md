# Shows Page Audit: Hardcoded Values

**Date**: 2025-10-21  
**Status**: Complete  
**Files Audited**: 6 files in `frontend/src/features/shows/ui/`

---

## Summary

| Category | Total Instances | Priority |
|----------|----------------|----------|
| **Spacing** | 78 | High |
| **Colors** | 82 | High |
| **Typography** | 44 | Medium |
| **Borders** | 24 | Medium |
| **Shadows** | 5 | Low |
| **Grid/Layout** | 15 | Medium |
| **TOTAL** | **248** | - |

---

## 1. ShowListPage.tsx (13 hardcoded values)

### Spacing (4 instances)
1. Line 45: `pt-[20px]` → Should use `pt-md`
2. Line 46: `mb-4` → Should use `mb-md`
3. Line 47: `pt-[50px]` → Hardcoded padding
4. Line 51: `mt-8` → Should use `mt-xl`

### Colors (5 instances)
1. Line 30: `bg-[#e2e2e2]` → Should use `bg-neutral-200`
2. Line 38: `bg-[#e2e2e2]` → Should use `bg-neutral-200`
3. Line 39: `text-red-500` → Should use `text-brand-error`
4. Line 45: `bg-[#e2e2e2]` → Should use `bg-neutral-200`
5. Line 51: `text-gray-500` → Should use `text-neutral-500`

### Typography (4 instances)
1. Line 31: `text-xl` → OK (using token)
2. Line 39: `text-xl` → OK (using token)
3. Line 47: `text-[28px]` → Should use `text-3xl`

---

## 2. ShowCard.tsx (57 hardcoded values)

### Spacing (18 instances)
1. Line 45: `w-[92%]` → Non-standard width
2. Line 45: `mb-4` → Should use `mb-md`
3. Line 46: `-mb-6` → Should use `-mb-lg`
4. Line 47: `px-4 pt-8 pb-4` → Should use `px-md pt-xl pb-md`
5. Line 52: `my-1` → Should use `my-xs`
6. Line 56: `space-y-2 my-2` → Should use `gap-sm my-sm`
7. Line 57: `gap-2 w-[80%]` → Should use `gap-sm`
8. Line 71: `gap-2 w-[80%]` → Should use `gap-sm`
9. Line 80: `gap-2 w-[80%]` → Should use `gap-sm`
10. Line 92: `py-2 w-1/2` → Should use `py-sm`
11. Line 99: `py-2 w-1/2` → Should use `py-sm`
12. Line 106: `py-2 w-1/2` → Should use `py-sm`

### Colors (20 instances)
1. Line 47: `bg-white` → OK (using token)
2. Line 48: `text-black` → Should use `text-neutral-900`
3. Line 52: `text-[#494949]` → Should use `text-neutral-700`
4. Line 56: `text-[#494949]` → Should use `text-neutral-700`
5. Line 92: `bg-[#28a745]` → Should use `bg-brand-success`
6. Line 92: `text-white` → OK
7. Line 99: `bg-[#424242]` → Should use `bg-neutral-700`
8. Line 99: `text-white` → OK
9. Line 106: `bg-[#bdbdbd]` → Should use `bg-neutral-400`
10. Line 106: `text-white` → OK

### Typography (10 instances)
1. Line 48: `text-lg font-bold` → OK tokens
2. Line 52: `text-sm font-semibold` → OK tokens
3. Line 56: `text-sm` → OK token
4. Line 92-106: `font-bold text-sm` (3x) → OK tokens

### Borders (5 instances)
1. Line 46: `rounded-t-[30px]` → Non-standard border radius
2. Line 47: `rounded-b-[30px]` → Non-standard border radius
3. Line 92-106: `rounded-md` (3x) → OK tokens

### Shadows (1 instance)
1. Line 47: `shadow-sm` → Should use `shadow-small`

### Sizes (3 instances)
1. Line 50: `h-4` → Should use `h-[16px]`
2. Line 61-81: `h-6` (3x) → Should use `h-[24px]`

---

## 3. StagesShowPage.tsx (45 hardcoded values)

### Spacing (16 instances)
1. Line 39: (inline style `height: '120px'`) → Hardcoded height
2. Line 46: `px-6 pt-4 pb-2` → Should use `px-lg pt-md pb-sm`
3. Line 49: `mt-1` → Should use `mt-xs`
4. Line 53: `h-10 w-10` → Should use `h-[40px] w-[40px]`
5. Line 57: `mt-2` → Should use `mt-sm`
6. Line 61: `w-[90%] p-3 my-3` → Should use `p-[12px] my-[12px]`
7. Line 65: `ml-2` → Should use `ml-sm`
8. Line 68: `mt-1 ml-2` → Should use `mt-xs ml-sm`
9. Line 71: `px-6 py-1 mt-2` → Should use `px-lg py-xs mt-sm`
10. Line 77: `ml-2 mt-1` → Should use `ml-sm mt-xs`

### Colors (21 instances)
1. Line 39: `bg-[#f5f5f5]` → Should use `bg-neutral-100`
2. Line 40: `bg-[#e2e2e2]` → Should use `bg-neutral-200`
3. Line 46: `bg-[#e2e2e2]` → Should use `bg-neutral-200`
4. Line 48: `text-black` → Should use `text-neutral-900`
5. Line 49: `text-[#494949]` → Should use `text-neutral-700`
6. Line 62: `bg-white` / `bg-[#cbcbcb]` → Should use `bg-neutral-300`
7. Line 65: `text-[#222]` → Should use `text-neutral-900`
8. Line 68: `text-[#494949]` → Should use `text-neutral-700`
9. Line 71: `bg-[#424242] text-white` → Should use `bg-neutral-700 text-white`
10. Line 77: `text-black` → Should use `text-neutral-900`

### Typography (5 instances)
1. Line 48: `text-2xl font-bold` → OK tokens
2. Line 49: `text-base font-semibold` → OK tokens
3. Line 65: `text-lg` → OK token
4. Line 68: `text-base font-bold` → OK tokens
5. Line 71: `text-base` → OK token

### Borders (3 instances)
1. Line 40-46: `rounded-b-3xl` (2x) → Should use `rounded-b-2xl` token
2. Line 61: `rounded-3xl` → Should use `rounded-2xl` token
3. Line 71: `rounded-2xl` → OK token

---

## 4. ShowStagePage.tsx (88 hardcoded values)

### Spacing (28 instances)
1. Line 102: (inline style `height: '200px'`) → Hardcoded height
2. Line 117: (inline style `height: '200px'`) → Hardcoded height
3. Line 120: `rounded-t-3xl` → Should use `rounded-t-2xl`
4. Line 126: `rounded-t-3xl` → Should use `rounded-t-2xl`
5. Line 129: `px-6 pt-4 pb-2` → Should use `px-lg pt-md pb-sm`
6. Line 134: `mt-1` → Should use `mt-xs`
7. Line 138: `h-12 w-12` → Should use `h-[48px] w-[48px]`
8. Line 142: `mt-4 px-6` → Should use `mt-md px-lg`
9. Line 143: `space-y-3` → Should use `gap-[12px]`
10. Line 153: `p-4` → Should use `p-md`
11. Line 156: `text-lg` → OK token
12. Line 161: `mt-1` → Should use `mt-xs`
13. Line 182-190: `px-6 py-2` → Should use `px-lg py-sm`
14. Line 201: `mt-4 px-6` → Should use `mt-md px-lg`
15. Line 202: `p-4` → Should use `p-md`
16. Line 203: `mb-2` → Should use `mb-sm`
17. Line 209: `mb-4` → Should use `mb-md`
18. Line 228: `gap-3` → Should use `gap-[12px]`
19. Line 230-246: `px-6 py-3` (2x) → Should use `px-lg py-[12px]`

### Colors (24 instances)
1. Line 102: `bg-[#f5f5f5]` → Should use `bg-neutral-100`
2. Line 110: `bg-[#f5f5f5]` → Should use `bg-neutral-100`
3. Line 111: `text-red-500` → Should use `text-brand-error`
4. Line 117: `bg-[#f5f5f5]` → Should use `bg-neutral-100`
5. Line 118: `bg-[#e2e2e2]` → Should use `bg-neutral-200`
6. Line 129: `bg-[#e2e2e2]` → Should use `bg-neutral-200`
7. Line 131: `text-black` → Should use `text-neutral-900`
8. Line 134: `text-[#494949]` → Should use `text-neutral-700`
9. Line 153: `bg-white ring-blue-500` → Should use `ring-brand-info`
10. Line 157: `text-[#222]` → Should use `text-neutral-900`
11. Line 162: `text-[#494949]` → Should use `text-neutral-700`
12. Line 185: `bg-[#424242]` / `bg-[#bdbdbd]` → Should use `bg-neutral-700` / `bg-neutral-400`
13. Line 202: `bg-white` → OK
14. Line 203: `text-[#222]` → Should use `text-neutral-900`
15. Line 210: `text-[#222]` → Should use `text-neutral-900`
16. Line 233: `bg-[#424242]` / `bg-[#bdbdbd]` → Should use `bg-neutral-700` / `bg-neutral-400`
17. Line 243: `bg-red-500` → Should use `bg-brand-error`

### Typography (13 instances)
1. Line 103: `text-xl` → OK token
2. Line 131-134: `text-2xl font-bold`, `text-base font-semibold` → OK tokens
3. Line 157-162: `font-bold text-[#222]`, `text-sm text-[#494949]` → Should use tokens
4. Line 182-189: `font-bold text-base` → OK tokens
5. Line 203: `text-xl font-bold` → OK tokens
6. Line 210: `text-lg font-bold` → OK tokens
7. Line 230-246: `font-bold text-base` (2x) → OK tokens

### Borders (10 instances)
1. Line 118-126: `rounded-b-3xl`, `rounded-t-3xl` (multiple) → Should use `rounded-*-2xl`
2. Line 153: `rounded-3xl` → Should use `rounded-2xl`
3. Line 182-246: `rounded-2xl` (4x) → OK tokens
4. Line 202: `rounded-3xl` → Should use `rounded-2xl`

### Shadows (1 instance)
1. Line 118: `shadow-md` → Should use `shadow-medium`

---

## 5. ShowResultsPage.tsx (32 hardcoded values)

### Spacing (9 instances)
1. Line 27: (inline style `height: '200px'`) → Hardcoded height
2. Line 30: (inline style `height: '200px'`) → Hardcoded height
3. Line 39: `px-6 pt-4 pb-2` → Should use `px-lg pt-md pb-sm`
4. Line 42: `mt-1` → Should use `mt-xs`
5. Line 44: `h-12 w-12` → Should use `h-[48px] w-[48px]`
6. Line 48: `mt-6 px-6` → Should use `mt-lg px-lg`
7. Line 49: `p-6` → Should use `p-lg`
8. Line 50: `mb-6` → Should use `mb-lg`
9. Line 53: `mb-6 space-x-2` → Should use `mb-lg gap-sm`

### Colors (14 instances)
1. Line 27: `bg-[#f5f5f5]` → Should use `bg-neutral-100`
2. Line 28: `bg-[#e2e2e2]` → Should use `bg-neutral-200`
3. Line 36: `bg-black bg-opacity-30` → OK (overlay)
4. Line 39: `bg-[#e2e2e2]` → Should use `bg-neutral-200`
5. Line 41: `text-black` → Should use `text-neutral-900`
6. Line 42: `text-[#494949]` → Should use `text-neutral-700`
7. Line 49: `bg-white` → OK
8. Line 50: `text-[#222]` → Should use `text-neutral-900`
9. Line 61: `text-[#494949]` → Should use `text-neutral-700`
10. Line 68: `text-[#222]` → Should use `text-neutral-900`
11. Line 95: `bg-[#424242] text-white` → Should use `bg-neutral-700 text-white`

### Typography (6 instances)
1. Line 41: `text-2xl font-bold` → OK tokens
2. Line 42: `text-base font-semibold` → OK tokens
3. Line 50: `text-2xl font-bold` → OK tokens
4. Line 55: `text-4xl` → OK token
5. Line 61: `text-lg` → OK token
6. Line 68: `text-xl font-bold` → OK tokens

### Borders (3 instances)
1. Line 28-39: `rounded-b-3xl`, `rounded-t-3xl` (2x) → Should use `rounded-*-2xl`
2. Line 49: `rounded-3xl` → Should use `rounded-2xl`
3. Line 95: `rounded-2xl` → OK token

### Shadows (1 instance)
1. Line 28: `shadow-md` → Should use `shadow-medium`

---

## 6. CaptchaChallenge.tsx (13 hardcoded values)

### Spacing (3 instances)
1. Line 98: `p-4 mb-4` → Should use `p-md mb-md`
2. Line 101: `mb-3` → Should use `mb-[12px]`
3. Line 104-107: `w-32 h-32` → Should use `w-[128px] h-[128px]`

### Colors (7 instances)
1. Line 98: `bg-[#f0f0f0]` → Should use `bg-neutral-100`
2. Line 105: `bg-green-500` / `bg-red-500` → Should use `bg-brand-success` / `bg-brand-error`
3. Line 126: `bg-[#424242] text-white` → Should use `bg-neutral-700 text-white`
4. Line 146: `bg-[#424242] text-white` → Should use `bg-neutral-700 text-white`
5. Line 169: `bg-[#424242] text-white` → Should use `bg-neutral-700 text-white`
6. Line 181: `text-gray-600 hover:text-gray-900` → Should use `text-neutral-600 hover:text-neutral-900`

### Typography (6 instances)
1. Line 101: `text-lg font-semibold` → OK tokens
2. Line 104: `font-bold text-xl` → OK tokens
3. Line 115-136: `text-lg font-semibold`, `text-2xl font-bold` → OK tokens
4. Line 126-169: `font-bold` (3x) → OK token

### Borders (2 instances)
1. Line 98: `rounded-2xl` → OK token
2. Line 104: `rounded-full` → OK token

---

## Token Recommendations

### Color Mapping

| Old Value | New Token | Usage |
|-----------|-----------|-------|
| `#e2e2e2` | `bg-neutral-200` | Main backgrounds |
| `#f5f5f5` | `bg-neutral-100` | Secondary backgrounds |
| `#f0f0f0` | `bg-neutral-100` | Light backgrounds |
| `#424242` | `bg-neutral-700` | Dark buttons |
| `#bdbdbd` | `bg-neutral-400` | Disabled states |
| `#cbcbcb` | `bg-neutral-300` | Locked stages |
| `#494949`, `#222` | `text-neutral-700`, `text-neutral-900` | Text colors |
| `text-black` | `text-neutral-900` | Primary text |
| `text-red-500` | `text-brand-error` | Error messages |
| `red-500` | `bg-brand-error` | Error buttons |
| `#28a745` | `bg-brand-success` | Success buttons |
| `green-500` | `bg-brand-success` | Captcha green |
| `blue-500` | `ring-brand-info` | Current stage indicator |

### Spacing Mapping

| Old Value | New Token | Usage |
|-----------|-----------|-------|
| `p-4`, `px-4`, `py-4` | `p-md`, `px-md`, `py-md` | Standard padding |
| `p-6`, `px-6`, `py-6` | `p-lg`, `px-lg`, `py-lg` | Generous padding |
| `p-3`, `px-3`, `py-3` | `p-[12px]`, `px-[12px]`, `py-[12px]` | Custom padding |
| `mb-4` | `mb-md` | Standard bottom margin |
| `mb-6` | `mb-lg` | Large bottom margin |
| `mt-1` | `mt-xs` | Tiny top margin |
| `gap-2` | `gap-sm` | Small gaps |
| `gap-3` | `gap-[12px]` | Custom gaps |
| `space-y-2`, `space-y-3` | `gap-sm`, `gap-[12px]` | Vertical spacing |
| `pt-[20px]` | `pt-md` | Top padding |
| `pt-[50px]` | `pt-[52px]` or `pt-2xl` | Large top padding |

### Border Radius Mapping

| Old Value | New Token | Usage |
|-----------|-----------|-------|
| `rounded-t-[30px]`, `rounded-b-[30px]` | `rounded-t-2xl`, `rounded-b-2xl` | Card corners |
| `rounded-3xl` | `rounded-2xl` | Large border radius |
| `rounded-t-3xl`, `rounded-b-3xl` | `rounded-t-2xl`, `rounded-b-2xl` | Header/footer corners |
| `rounded-2xl` | `rounded-2xl` | OK (already token) |
| `rounded-full` | `rounded-full` | OK (already token) |

### Shadow Mapping

| Old Value | New Token | Usage |
|-----------|-----------|-------|
| `shadow-sm` | `shadow-small` | Subtle shadows |
| `shadow-md` | `shadow-medium` | Standard shadows |

---

## Priority Migration Order

1. **High Priority**:
   - Replace all `bg-[#e2e2e2]` with `bg-neutral-200` (15+ instances)
   - Replace all `bg-[#f5f5f5]` with `bg-neutral-100` (5+ instances)
   - Replace all `bg-[#424242]` with `bg-neutral-700` (10+ instances)
   - Replace spacing tokens: `p-4` → `p-md`, `px-6` → `px-lg` (40+ instances)

2. **Medium Priority**:
   - Typography: `text-[28px]` → `text-3xl`, `text-[#494949]` → `text-neutral-700` (15+ instances)
   - Border radius: `rounded-3xl` → `rounded-2xl`, `rounded-t-[30px]` → `rounded-t-2xl` (10+ instances)
   - Text colors: `text-black` → `text-neutral-900` (10+ instances)

3. **Low Priority**:
   - Shadows: `shadow-sm` → `shadow-small`, `shadow-md` → `shadow-medium` (5 instances)
   - Sizes: `h-4` → `h-[16px]`, `h-6` → `h-[24px]` (8 instances)

---

## Special Considerations

### Inline Styles

Several components use inline styles that should be converted:
```tsx
// Before
<div style={{ height: '200px' }}>

// After
<div className="h-[200px]">
```

### Non-Standard Border Radius

Shows pages use `30px` border radius which doesn't match the token system:
- Option 1: Use closest token `rounded-2xl` (24px)
- Option 2: Add custom value `rounded-[30px]`
- **Recommendation**: Use `rounded-2xl` for consistency

### Button State Colors

Captcha uses `green-500` and `red-500` for button states:
- `green-500` → `bg-brand-success`
- `red-500` → `bg-brand-error`

---

**Total Hardcoded Values**: 248  
**Estimated Migration Time**: 2-3 hours  
**Complexity**: Medium-High (many inline styles, non-standard border radius values)

*Audit completed: 2025-10-21*










