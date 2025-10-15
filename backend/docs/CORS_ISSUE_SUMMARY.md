# 🚨 CORS Проблема - S3 Bucket

## Дата: 2025-10-15 (16:25)

---

## ❌ **Обнаруженная проблема:**

```
Access to fetch at 'https://s3.cloud.ru/project-files/scenes/scene-1760531873656-2ec51a42.glb?...' 
from origin 'https://asdajfjasdasldal.ru' 
has been blocked by CORS policy: 
No 'Access-Control-Allow-Origin' header is present on the requested resource.

GET https://s3.cloud.ru/... 503 (Service Unavailable)
```

---

## ✅ **Что работает:**

1. ✅ **Backend генерирует правильные pre-signed URLs:**
   ```
   https://s3.cloud.ru/project-files/scenes/scene-1760531873656-2ec51a42.glb?X-Amz-...
   ```

2. ✅ **Frontend правильно запрашивает файлы:**
   ```
   [Scene.glb] Got URL from preloadService: https://s3.cloud.ru/...
   [Scene.glb] Starting to load from URL: https://s3.cloud.ru/...
   ```

3. ✅ **Файлы существуют в S3:**
   - Scene.glb ✅
   - 35 item_models ✅
   - 34 item_images ✅
   - 14 show files ✅

4. ✅ **API работает корректно:**
   - `/api/files/system/Scene.glb` возвращает pre-signed URL
   - `/api/shop` возвращает pre-signed URLs для картинок

---

## ❌ **Что НЕ работает:**

### **CORS не настроен на S3 бакете `project-files`**

**Симптомы:**
- Браузер блокирует запросы к S3 из-за отсутствия заголовка `Access-Control-Allow-Origin`
- Ошибка 503 (может быть из-за CORS preflight)

**Причина:**
- S3 бакет не настроен на разрешение CORS запросов с домена `https://asdajfjasdasldal.ru`

---

## 🔧 **Решения:**

### **Вариант 1: Автоматическая настройка (если есть права)**

```bash
cd backend
node scripts/setup-s3-cors.js
```

**Что делает скрипт:**
1. Проверяет текущие настройки CORS
2. Применяет новую конфигурацию CORS
3. Разрешает запросы с:
   - `https://asdajfjasdasldal.ru` (продакшн)
   - `http://localhost:*` (разработка)
4. Разрешает только методы `GET` и `HEAD` (безопасно)

**Если получите ошибку `AccessDenied`:**
- У вас недостаточно прав для настройки CORS
- Используйте **Вариант 2** (ручная настройка)

---

### **Вариант 2: Ручная настройка через Cloud.ru Console**

Полная инструкция: **`backend/docs/S3_CORS_SETUP.md`**

**Краткие шаги:**

1. Откройте https://console.cloud.ru
2. Перейдите в **Object Storage** → **project-files**
3. Найдите раздел **"CORS"**
4. Добавьте следующую конфигурацию:

```json
[
  {
    "AllowedOrigins": [
      "https://asdajfjasdasldal.ru",
      "http://localhost:3000",
      "http://localhost:5173"
    ],
    "AllowedMethods": ["GET", "HEAD"],
    "AllowedHeaders": ["*"],
    "ExposeHeaders": [
      "ETag",
      "Content-Length",
      "Content-Type"
    ],
    "MaxAgeSeconds": 3600
  }
]
```

5. Сохраните

---

## 🧪 **Проверка после настройки:**

### **1. Проверьте CORS через curl:**

```bash
curl -I \
  -H "Origin: https://asdajfjasdasldal.ru" \
  -H "Access-Control-Request-Method: GET" \
  "https://s3.cloud.ru/project-files/scenes/scene-1760531873656-2ec51a42.glb?X-Amz-..."
```

**Ожидаемый ответ:**
```
HTTP/1.1 200 OK
Access-Control-Allow-Origin: https://asdajfjasdasldal.ru
Access-Control-Allow-Methods: GET, HEAD
...
```

---

### **2. Проверьте в браузере:**

1. Откройте приложение: `https://asdajfjasdasldal.ru`
2. Откройте **DevTools → Console**
3. Должны увидеть:
   ```
   ✅ [Scene.glb] Starting to load from URL: https://s3.cloud.ru/...
   ✅ BJS - Babylon.js v6.49.0 - WebGL2
   ```
4. **НЕ должно быть** ошибок CORS

---

### **3. Проверьте магазин:**

1. Откройте `/shop`
2. Картинки должны загружаться
3. **DevTools → Network** → изображения должны быть `200 OK`

---

## 📊 **Текущий статус:**

```
✅ Backend готов
✅ Frontend готов
✅ Файлы в S3
✅ Pre-signed URLs генерируются
❌ CORS не настроен ← КРИТИЧНО!
⏳ Ожидает настройки CORS
```

---

## 🚀 **Что сделать СЕЙЧАС:**

### **1. Настройте CORS (выберите один вариант):**

**Если у вас есть права на PutBucketCors:**
```bash
cd backend
node scripts/setup-s3-cors.js
```

**Если нет прав (AccessDenied):**
- Откройте консоль Cloud.ru
- Настройте CORS вручную (см. `S3_CORS_SETUP.md`)

---

### **2. Проверьте что всё работает:**

```bash
# 1. Обновите страницу (сбросьте кэш)
Ctrl+F5

# 2. Проверьте console - не должно быть ошибок CORS

# 3. Проверьте что:
#    - Scene.glb загружается (главная страница)
#    - Картинки в магазине показываются
#    - Инвентарь работает
```

---

## 🎯 **После настройки CORS:**

```
✅ Scene.glb загрузится из S3
✅ Магазин покажет картинки из S3
✅ Инвентарь покажет картинки из S3
✅ Миграция на S3 завершена полностью!
```

---

**Следующий шаг:** Настройте CORS на бакете `project-files`! 🚀

**Документация:**
- Автоматическая настройка: `backend/scripts/setup-s3-cors.js`
- Ручная настройка: `backend/docs/S3_CORS_SETUP.md`

