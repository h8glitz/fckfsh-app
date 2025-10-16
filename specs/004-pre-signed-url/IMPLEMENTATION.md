# Pre-Signed URL Implementation

## Overview

Реализована система pre-signed URL для безопасного доступа к файлам в закрытом S3 хранилище Cloud.ru. Все файлы хранятся в приватном бакете и доступны только через временные подписанные URL.

## Cloud.ru S3 Configuration

### Параметры подключения
- **Endpoint**: `https://s3.cloud.ru`
- **Bucket**: `project-files`
- **Region**: `ru-central-1`
- **Tenant ID**: `6d985bc5-939e-4fc6-99e9-0c2a92c6a0f4`
- **Service Name**: `s3`

### Настройка .env
```env
S3_ENDPOINT=https://s3.cloud.ru
S3_REGION=ru-central-1
S3_TENANT_ID=6d985bc5-939e-4fc6-99e9-0c2a92c6a0f4
S3_KEY_ID=your-key-id-here
S3_ACCESS_KEY_ID=6d985bc5-939e-4fc6-99e9-0c2a92c6a0f4:your-key-id-here
S3_SECRET_ACCESS_KEY=your-secret-access-key-here
S3_BUCKET_NAME=project-files
```

**Важно**: Публичный хостинг отключен - все файлы доступны только через pre-signed URL!

## Backend Implementation

### S3StorageService

**Новые методы**:

```javascript
// Генерация pre-signed URL для одного файла
await S3StorageService.getPresignedUrl(s3Key, expiresIn = 3600);

// Генерация pre-signed URL для нескольких файлов (батч)
await S3StorageService.getPresignedUrls(s3Keys, expiresIn = 3600);
```

### API Endpoints

#### POST `/api/files/presigned-url`
Получить pre-signed URL для одного файла.

**Request**:
```json
{
  "s3Key": "avatars/user-123-abc.png",
  "expiresIn": 3600
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "url": "https://s3.cloud.ru/project-files/avatars/user-123-abc.png?X-Amz-Algorithm=...",
    "s3Key": "avatars/user-123-abc.png",
    "expiresIn": 3600
  }
}
```

#### POST `/api/files/presigned-urls`
Получить pre-signed URL для нескольких файлов (батч).

**Request**:
```json
{
  "s3Keys": [
    "avatars/user-1.png",
    "items/sword-1.glb",
    "news/banner-1.jpg"
  ],
  "expiresIn": 3600
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "urls": {
      "avatars/user-1.png": "https://s3.cloud.ru/...",
      "items/sword-1.glb": "https://s3.cloud.ru/...",
      "news/banner-1.jpg": "https://s3.cloud.ru/..."
    },
    "expiresIn": 3600,
    "foundCount": 3,
    "requestedCount": 3
  }
}
```

### Model Methods

Все модели теперь имеют методы для получения pre-signed URL:

**User**:
```javascript
const presignedUrl = await user.getAvatarPresignedUrl(expiresIn = 3600);
const s3Key = user.getAvatarS3Key();
```

**Brand**:
```javascript
const presignedUrl = await brand.getLogoPresignedUrl(expiresIn = 3600);
const s3Key = brand.getLogoS3Key();
```

**Item**:
```javascript
const modelUrl = await item.getModelPresignedUrl(expiresIn = 3600);
const imageUrl = await item.getImagePresignedUrl(expiresIn = 3600);
const modelS3Key = item.getModelS3Key();
const imageS3Key = item.getImageS3Key();
```

**News**:
```javascript
const presignedUrl = await news.getImagePresignedUrl(expiresIn = 3600);
const s3Key = news.getImageS3Key();
```

### Controllers

Контроллеры автоматически генерируют pre-signed URL при возврате данных:

- `authController.createUserResponse()` - async, генерирует pre-signed URL для аватара
- `fileController.getFileById()` - возвращает pre-signed URL
- `fileController.listFiles()` - батчевая генерация URL для всех файлов
- `fileController.uploadFile()` - возвращает pre-signed URL после загрузки

## Frontend Implementation

### File API

```typescript
import { fileApi } from '@/shared/api/file';

// Загрузка файла (вернет pre-signed URL)
const response = await fileApi.uploadFile({
  file: selectedFile,
  category: 'avatars',
  ownerType: 'user',
  ownerId: userId
});
// response.data.url - pre-signed URL, действителен 1 час

// Получить pre-signed URL для одного файла
const { url } = await fileApi.getPresignedUrl('avatars/user-123.png');

// Получить pre-signed URL для нескольких файлов
const { urls } = await fileApi.getPresignedUrls([
  'avatars/user-1.png',
  'items/sword-1.glb'
]);
```

## Security

### Преимущества pre-signed URL

1. **Приватное хранилище**: Файлы недоступны напрямую, только через подписанные URL
2. **Временный доступ**: URL действителен ограниченное время (по умолчанию 1 час)
3. **Контроль доступа**: Бэкенд контролирует, кто может получить доступ к файлу
4. **Логирование**: Все запросы на генерацию URL логируются
5. **Нет утечки credentials**: Access keys не передаются клиенту

### Рекомендации

1. **Время жизни URL**: Используйте минимально необходимое время (по умолчанию 3600 сек = 1 час)
2. **Кэширование на фронте**: URL можно кэшировать, но учитывайте время истечения
3. **Обработка 403**: Если URL истек, запросите новый через API
4. **Батчевые запросы**: Для списков используйте `getPresignedUrls()` вместо множества одиночных запросов

## Migration Notes

### Обратная совместимость

- Старые файлы с `localPath` продолжают работать
- Старые публичные URL постепенно заменяются на pre-signed
- В переходный период поддерживаются оба формата

### Структура хранения

**Старая структура** (публичная):
```
public/avatars/user-123.png
public/items/sword-1.glb
```

**Новая структура** (приватная):
```
avatars/user-123.png
items/sword-1.glb
news/banner-1.jpg
logos/brand-1.png
```

## Testing

### Проверка pre-signed URL

```bash
# 1. Загрузить файл
curl -X POST http://localhost:3001/api/files/upload \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "file=@avatar.png" \
  -F "category=avatars"

# 2. Получить pre-signed URL
curl -X POST http://localhost:3001/api/files/presigned-url \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"s3Key": "avatars/avatar-1234567890-abcd.png"}'

# 3. Скачать файл по pre-signed URL
curl -X GET "PRESIGNED_URL"
```

### Проверка доступа без pre-signed URL

```bash
# Должен вернуть 403 Forbidden
curl -X GET https://s3.cloud.ru/project-files/avatars/test.png
```

## Troubleshooting

### 403 Forbidden при загрузке файла

**Причины**:
1. URL истек (прошло > 1 час)
2. Попытка доступа к приватному файлу без pre-signed URL
3. Неверные S3 credentials

**Решение**:
```javascript
// На фронтенде: запросить новый URL
try {
  await loadImage(oldUrl);
} catch (error) {
  if (error.status === 403) {
    const { url } = await fileApi.getPresignedUrl(s3Key);
    await loadImage(url);
  }
}
```

### Медленная загрузка списков с множеством файлов

**Проблема**: Генерация pre-signed URL для каждого файла по отдельности

**Решение**: Используйте батчевую генерацию
```javascript
// ❌ Медленно
for (const item of items) {
  item.imageUrl = await fileApi.getPresignedUrl(item.imageS3Key);
}

// ✅ Быстро
const s3Keys = items.map(item => item.imageS3Key);
const { urls } = await fileApi.getPresignedUrls(s3Keys);
items.forEach(item => {
  item.imageUrl = urls[item.imageS3Key];
});
```

## Performance Optimization

### Backend
- Батчевая генерация URL в `getPresignedUrls()` (параллельные Promise)
- Контроллеры используют батчевую генерацию для списков
- Время жизни URL = 1 час (баланс между безопасностью и производительностью)

### Frontend
- Кэширование pre-signed URL с учетом времени истечения
- Ленивая загрузка изображений
- Использование батчевых запросов для списков

## Future Improvements

1. **URL Caching**: Кэширование pre-signed URL в Redis с TTL
2. **CDN Integration**: Интеграция с CDN для pre-signed URL
3. **Smart Refresh**: Автоматическое обновление URL перед истечением
4. **Analytics**: Отслеживание использования pre-signed URL
5. **Rate Limiting**: Ограничение частоты генерации URL

