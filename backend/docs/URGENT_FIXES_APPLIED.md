# 🔴 СРОЧНЫЕ ИСПРАВЛЕНИЯ

## Дата: 2025-10-15 (13:20)

---

## ❌ Найденные проблемы:

### 1. **Магазин не показывает картинки**

**Проблема:** 
Фронтенд получает pre-signed URLs из S3, но потом преобразует их в локальные пути:

```javascript
// БЫЛО (НЕПРАВИЛЬНО):
let imageUrl = itemData.image;
if (imageUrl && !imageUrl.startsWith('/icons/')) {
  imageUrl = imageUrl.startsWith('/') ? imageUrl : `/${imageUrl}`;
  // ❌ Превращает https://s3.cloud.ru/... в /https://s3.cloud.ru/...
}
```

**Решение:**
```javascript
// СТАЛО (ПРАВИЛЬНО):
let imageUrl = itemData.image || (itemData.images && itemData.images[0]);

// Don't modify if it's already a full URL (pre-signed S3 URL)
if (imageUrl && !imageUrl.startsWith('http') && !imageUrl.startsWith('/icons/')) {
  imageUrl = imageUrl.startsWith('/') ? imageUrl : `/${imageUrl}`;
}
```

**Файл:** `frontend/src/features/shop/ui/ShopPage.tsx` строки 163-178

---

### 2. **Scene.glb не загружается** 

**Ошибка:**
```
Error loading model: Unable to load from /3D/Scene.glb: 
RuntimeError: Unexpected magic: 1868833084
```

**Проблема:**
BABYLON.SceneLoader разделял URL на basePath и fileName, что ломало pre-signed URLs:

```typescript
// БЫЛО (НЕПРАВИЛЬНО):
const sceneUrl = await preloadService.getSceneUrl();
const urlParts = sceneUrl.split('/');
const fileName = urlParts.pop() || 'Scene.glb';
const basePath = urlParts.length > 0 ? urlParts.join('/') + '/' : '/3D/';

BABYLON.SceneLoader.ImportMesh("", basePath, fileName, scene, ...);
// ❌ Разделяет https://s3.cloud.ru/project-files/scenes/scene-xxx.glb?X-Amz-...
//    на basePath: "https://s3.cloud.ru/project-files/scenes"
//    и fileName: "scene-xxx.glb?X-Amz-..."
//    Это ломает pre-signed URL!
```

**Решение:**
```typescript
// СТАЛО (ПРАВИЛЬНО):
const sceneUrl = await preloadService.getSceneUrl();
console.log('[Scene.glb] Loading from URL:', sceneUrl);

BABYLON.SceneLoader.ImportMesh(
  "",
  "",  // basePath пустой - используем полный URL в fileName
  sceneUrl,  // Полный URL (может быть pre-signed URL из S3 или локальный путь)
  scene,
  ...
);
```

**Файл:** `frontend/src/pages/home/model/useHomeScene.ts` строки 199-212

---

## ✅ Примененные исправления:

### 1. Scene.glb ✅
- Убрано разделение URL на basePath и fileName
- Полный URL передается напрямую в BABYLON.SceneLoader
- Добавлен console.log для отладки

### 2. Магазин ✅
- Проверка на `http` перед модификацией URL
- Поддержка `itemData.images[0]` как fallback
- Pre-signed URLs из S3 теперь не модифицируются

---

## 🔧 Что нужно сделать СЕЙЧАС:

### 1. Пересобрать фронтенд
```bash
# В frontend/
npm run build
```

### 2. Перезапустить сервер
```bash
stop-dev.bat
start-dev.bat
```

### 3. Проверить магазин
- Откройте `/shop`
- Картинки должны загружаться из S3
- DevTools → Network → изображения должны быть `https://s3.cloud.ru/...`

### 4. Проверить Scene.glb
- Откройте главную страницу
- Console должен показать: `[Scene.glb] Loading from URL: https://s3.cloud.ru/...`
- 3D сцена должна загрузиться

---

## 📊 Статус:

```
✅ Backend: Готов
✅ Scene.glb: Исправлен
✅ Магазин: Исправлен
⏳ Пересборка: Требуется
⏳ Тестирование: Требуется
```

---

## 🐛 Если проблемы остаются:

### Scene.glb всё ещё не работает:

**Проверка 1:** Console показывает правильный URL?
```javascript
[Scene.glb] Loading from URL: https://s3.cloud.ru/project-files/scenes/...?X-Amz-...
```

**Проверка 2:** Файл существует в S3?
```bash
# Backend:
node -e "const {File} = require('./models'); const S3 = require('./services/storage/S3StorageService'); File.findOne({where: {originalName: 'Scene.glb'}}).then(async f => { const exists = await S3.exists(f.s3Key); console.log('Scene.glb exists:', exists); process.exit(0); });"
```

**Проверка 3:** Pre-signed URL работает?
- Скопируйте URL из консоли
- Вставьте в браузер
- Должен скачаться файл .glb

### Магазин всё ещё не показывает картинки:

**Проверка 1:** API возвращает pre-signed URLs?
```bash
# DevTools → Network → /api/shop
# Response должен содержать:
{
  "item": {
    "image": "https://s3.cloud.ru/project-files/item_images/...?X-Amz-..."
  }
}
```

**Проверка 2:** Фронтенд не модифицирует URL?
```bash
# DevTools → Console
# Добавьте console.log в ShopPage.tsx:
console.log('Image URL:', imageUrl);
# Должно быть: https://s3.cloud.ru/...
# НЕ должно быть: /https://s3.cloud.ru/...
```

---

**Следующий шаг:** Пересоберите фронтенд и перезапустите сервер!

```bash
cd frontend
npm run build
cd ..
stop-dev.bat
start-dev.bat
```

