# Pre-Signed URL для закрытого S3 хранилища

## Быстрый старт

### 1. Настройка окружения

Добавьте в `backend/.env`:

```env
S3_ENDPOINT=https://s3.cloud.ru
S3_REGION=ru-central-1
S3_TENANT_ID=6d985bc5-939e-4fc6-99e9-0c2a92c6a0f4
S3_KEY_ID=your-key-id
S3_ACCESS_KEY_ID=6d985bc5-939e-4fc6-99e9-0c2a92c6a0f4:your-key-id
S3_SECRET_ACCESS_KEY=your-secret-key
S3_BUCKET_NAME=project-files
```

### 2. Установка зависимостей

```bash
cd backend
npm install @aws-sdk/s3-request-presigner
```

### 3. Использование на Backend

```javascript
// Модели
const avatarUrl = await user.getAvatarPresignedUrl(); // 1 час TTL
const logoUrl = await brand.getLogoPresignedUrl();
const imageUrl = await item.getImagePresignedUrl();

// S3 Service напрямую
const url = await S3StorageService.getPresignedUrl('avatars/user.png');
const urls = await S3StorageService.getPresignedUrls(['file1.png', 'file2.png']);
```

### 4. Использование на Frontend

```typescript
import { fileApi } from '@/shared/api/file';

// Загрузить файл
const { url, s3Key } = await fileApi.uploadFile({
  file: myFile,
  category: 'avatars'
});

// Получить pre-signed URL
const { url } = await fileApi.getPresignedUrl(s3Key);

// Батчевый запрос
const { urls } = await fileApi.getPresignedUrls([key1, key2, key3]);
```

## Ключевые изменения

### ✅ Что работает автоматически

- **Контроллеры**: Все API эндпоинты автоматически возвращают pre-signed URL
- **Загрузка файлов**: POST `/api/files/upload` возвращает готовый URL
- **Профиль пользователя**: GET `/api/auth/profile` возвращает аватар с pre-signed URL
- **Списки**: Батчевая генерация URL для оптимальной производительности

### ⚠️ Что нужно помнить

1. **URL истекает через 1 час** - кэшируйте с учетом TTL
2. **403 Forbidden** - запросите новый URL
3. **Публичное хостинг отключено** - все файлы только через pre-signed URL
4. **Приватный бакет** - прямой доступ к файлам невозможен

## API Endpoints

| Метод | Endpoint | Описание |
|-------|----------|----------|
| POST | `/api/files/upload` | Загрузить файл (возвращает pre-signed URL) |
| GET | `/api/files/:id` | Получить файл по ID (с pre-signed URL) |
| POST | `/api/files/presigned-url` | Получить pre-signed URL для одного файла |
| POST | `/api/files/presigned-urls` | Получить pre-signed URL для нескольких файлов |
| GET | `/api/files/system/:filename` | Системные файлы (Scene.glb) с pre-signed URL |

## Проверка работы

```bash
# 1. Проверить, что прямой доступ заблокирован
curl https://s3.cloud.ru/project-files/avatars/test.png
# Ожидается: 403 Forbidden

# 2. Загрузить файл через API
curl -X POST http://localhost:3001/api/files/upload \
  -H "Authorization: Bearer TOKEN" \
  -F "file=@test.png" \
  -F "category=avatars"

# 3. Файл доступен по pre-signed URL из ответа
```

## Troubleshooting

**Ошибка 403 при загрузке**:
- URL истек → запросите новый
- Неверные credentials → проверьте .env

**Медленная загрузка списков**:
- Используйте `getPresignedUrls()` вместо множества `getPresignedUrl()`

**Файлы не загружаются**:
- Проверьте S3 credentials в .env
- Убедитесь, что bucket существует и доступен

## Документация

См. [IMPLEMENTATION.md](./IMPLEMENTATION.md) для полной документации.

