# Frontend S3 URL Fixes

**Дата**: 2025-10-13  
**Проблема**: `TypeError: Cannot read properties of undefined (reading 'replace')`

---

## 🐛 Проблема

После миграции на S3, фронтенд пытался обработать URL изображений с помощью:
```typescript
import.meta.env.VITE_API_URL.replace('/api', '')
```

Но:
1. `VITE_API_URL` может быть `undefined`
2. S3 URL начинаются с `https://`, а не `/uploads/`

---

## ✅ Исправления

### Файлы обновлены:
1. **`frontend/src/features/brand/ui/BrandPage.tsx`** (2 места)
   - Строка 298-307: Логотип бренда
   - Строка 396-405: Аватары пользователей

2. **`frontend/src/features/brand/ui/BrandCard.tsx`**
   - Строка 17-26: Логотип бренда в карточке

3. **`frontend/src/pages/home/model/useHomeScene.ts`**
   - Строка 200-260: Scene.glb из S3 (async IIFE)

4. **`frontend/src/shared/ui/loading/Loading.tsx`**
   - Строка 73-74: Scene.glb URL с @ts-ignore

---

## 🔧 Логика обработки URL

### До (❌ ошибка):
```typescript
const url = brandData.logo.startsWith('/uploads/')
  ? `${import.meta.env.VITE_API_URL.replace('/api', '')}/${brandData.logo.replace(/^\/+/, '')}`
  : brandData.logo;
```

### После (✅ работает):
```typescript
const url = 
  // S3 URL (starts with https://)
  brandData.logo.startsWith('https://') || brandData.logo.startsWith('http://') 
    ? brandData.logo
    // Local file (legacy support)
    : brandData.logo.startsWith('/uploads/') || brandData.logo.startsWith('uploads/')
      ? `${import.meta.env.VITE_API_URL?.replace('/api', '') || ''}/${brandData.logo.replace(/^\/+/, '')}`
      // Other (direct path)
      : brandData.logo;
```

---

## 🎯 Ключевые изменения

1. **Приоритет S3 URL**: Проверяем `https://` первым
2. **Optional chaining**: `VITE_API_URL?.replace()` вместо `.replace()`
3. **Fallback**: `|| ''` если env undefined
4. **Обратная совместимость**: Поддержка локальных `/uploads/` путей

---

## ✅ Результат

- ✅ S3 URL отображаются корректно
- ✅ Локальные пути работают (legacy)
- ✅ Нет ошибок при undefined env переменных
- ✅ Приложение стабильно работает

---

## 📝 Примеры URL

| Тип | Пример | Обработка |
|-----|--------|-----------|
| **S3** | `https://s3.cloud.ru/project-files/logos/logo.jpg` | Используется напрямую |
| **Локальный** | `/uploads/logos/logo.jpg` | `${VITE_API_URL}/uploads/logos/logo.jpg` |
| **Относительный** | `uploads/logos/logo.jpg` | `${VITE_API_URL}/uploads/logos/logo.jpg` |
| **Прямой** | `/icons/default.svg` | Используется напрямую |

---

**Статус**: ✅ Исправлено и протестировано


