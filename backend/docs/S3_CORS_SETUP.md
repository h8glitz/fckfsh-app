# 🔧 Настройка CORS для S3 Bucket (Cloud.ru)

## ❌ **Текущая проблема:**

```
Access to fetch at 'https://s3.cloud.ru/project-files/...' 
from origin 'https://asdajfjasdasldal.ru' 
has been blocked by CORS policy: 
No 'Access-Control-Allow-Origin' header is present on the requested resource.
```

**Причина:** S3 бакет не настроен на разрешение CORS запросов из браузера.

---

## ✅ **Решение: Настроить CORS на S3 бакете**

### **Шаг 1: Откройте Cloud.ru Console**

1. Перейдите на https://console.cloud.ru
2. Войдите в аккаунт
3. Откройте **Object Storage** (S3)
4. Выберите бакет **`project-files`**

---

### **Шаг 2: Настройте CORS**

1. В меню бакета найдите **"CORS"** или **"Настройки CORS"**
2. Нажмите **"Добавить правило CORS"** или **"Edit CORS configuration"**
3. Вставьте следующую конфигурацию:

```json
[
  {
    "AllowedOrigins": [
      "https://asdajfjasdasldal.ru",
      "http://localhost:3000",
      "http://localhost:5173"
    ],
    "AllowedMethods": [
      "GET",
      "HEAD"
    ],
    "AllowedHeaders": [
      "*"
    ],
    "ExposeHeaders": [
      "ETag",
      "Content-Length",
      "Content-Type",
      "x-amz-request-id",
      "x-amz-id-2"
    ],
    "MaxAgeSeconds": 3600
  }
]
```

**Или в XML формате:**

```xml
<?xml version="1.0" encoding="UTF-8"?>
<CORSConfiguration>
  <CORSRule>
    <AllowedOrigin>https://asdajfjasdasldal.ru</AllowedOrigin>
    <AllowedOrigin>http://localhost:3000</AllowedOrigin>
    <AllowedOrigin>http://localhost:5173</AllowedOrigin>
    <AllowedMethod>GET</AllowedMethod>
    <AllowedMethod>HEAD</AllowedMethod>
    <AllowedHeader>*</AllowedHeader>
    <ExposeHeader>ETag</ExposeHeader>
    <ExposeHeader>Content-Length</ExposeHeader>
    <ExposeHeader>Content-Type</ExposeHeader>
    <MaxAgeSeconds>3600</MaxAgeSeconds>
  </CORSRule>
</CORSConfiguration>
```

4. Сохраните конфигурацию

---

## 🔍 **Объяснение параметров:**

- **AllowedOrigins**: Список доменов, которым разрешен доступ
  - `https://asdajfjasdasldal.ru` - ваш продакшн домен
  - `http://localhost:*` - для локальной разработки

- **AllowedMethods**: Разрешенные HTTP методы
  - `GET` - для скачивания файлов
  - `HEAD` - для проверки существования файлов

- **AllowedHeaders**: Разрешенные заголовки запросов
  - `*` - разрешить все заголовки

- **ExposeHeaders**: Заголовки, которые браузер может прочитать
  - `ETag`, `Content-Length`, etc.

- **MaxAgeSeconds**: Время кэширования CORS preflight запросов
  - `3600` = 1 час

---

## 🧪 **Проверка CORS после настройки:**

### **Шаг 1: Проверьте через curl**

```bash
curl -I -H "Origin: https://asdajfjasdasldal.ru" \
     -H "Access-Control-Request-Method: GET" \
     "https://s3.cloud.ru/project-files/scenes/scene-1760531873656-2ec51a42.glb?X-Amz-..."
```

**Ожидаемый результат:**
```
HTTP/1.1 200 OK
Access-Control-Allow-Origin: https://asdajfjasdasldal.ru
Access-Control-Allow-Methods: GET, HEAD
...
```

### **Шаг 2: Проверьте в браузере**

1. Откройте главную страницу приложения
2. Откройте **DevTools → Console**
3. Должны увидеть:
   ```
   [Scene.glb] Starting to load from URL: https://s3.cloud.ru/...
   BJS - Babylon.js v6.49.0 - WebGL2
   ```
4. 3D сцена должна загрузиться

---

## 📋 **Альтернативный метод: AWS CLI**

Если у вас установлен AWS CLI:

```bash
# Создайте файл cors.json
cat > cors.json << 'EOF'
{
  "CORSRules": [
    {
      "AllowedOrigins": ["https://asdajfjasdasldal.ru", "http://localhost:3000", "http://localhost:5173"],
      "AllowedMethods": ["GET", "HEAD"],
      "AllowedHeaders": ["*"],
      "ExposeHeaders": ["ETag", "Content-Length", "Content-Type"],
      "MaxAgeSeconds": 3600
    }
  ]
}
EOF

# Примените CORS
aws s3api put-bucket-cors \
  --bucket project-files \
  --cors-configuration file://cors.json \
  --endpoint-url https://s3.cloud.ru
```

---

## 🔐 **Безопасность:**

### ✅ **Рекомендуемая конфигурация (текущая):**
- Только разрешенные домены (`https://asdajfjasdasldal.ru`)
- Только методы `GET` и `HEAD` (чтение)
- Никакие `PUT`, `POST`, `DELETE` не разрешены

### ❌ **НЕ используйте:**
```json
{
  "AllowedOrigins": ["*"],  // ❌ Разрешает все домены
  "AllowedMethods": ["*"]   // ❌ Разрешает все методы (включая DELETE!)
}
```

---

## 🚀 **После настройки CORS:**

1. ✅ Обновите страницу в браузере (Ctrl+F5)
2. ✅ Scene.glb должен загрузиться из S3
3. ✅ Магазин должен показывать картинки из S3
4. ✅ Инвентарь должен показывать картинки из S3

---

## 🐛 **Если проблемы остаются:**

### **Ошибка: 403 Forbidden**
- Проверьте права доступа к бакету
- Убедитесь что `S3_ACCESS_KEY_ID` и `S3_SECRET_ACCESS_KEY` правильные
- Проверьте что файл существует в бакете

### **Ошибка: 503 Service Unavailable**
- Cloud.ru S3 временно недоступен
- Подождите несколько минут и попробуйте снова

### **CORS всё ещё блокирует:**
- Очистите кэш браузера (Ctrl+Shift+Delete)
- Проверьте что CORS применился: `aws s3api get-bucket-cors --bucket project-files --endpoint-url https://s3.cloud.ru`
- Подождите 1-2 минуты (CORS может применяться не мгновенно)

---

## 📞 **Поддержка Cloud.ru:**

Если у вас возникли проблемы с настройкой CORS:
- Документация: https://cloud.ru/docs/storage/
- Поддержка: support@cloud.ru

---

**Следующий шаг:** Настройте CORS на бакете `project-files` в консоли Cloud.ru! 🎯

