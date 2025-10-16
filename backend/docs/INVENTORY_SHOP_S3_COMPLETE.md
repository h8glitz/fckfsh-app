# ✅ Инвентарь и Магазин теперь используют S3

## Что сделано:

### 1. **Магазин (Shop)** ✅

#### `shopController.js`
- ✅ Добавлена функция `formatItemWithUrls()`
- ✅ `getShopItems` - возвращает items с pre-signed URLs для:
  - 3D моделей (`modelUrl`)
  - Изображений (`images[]` и `image`)

**Запрос:**
```javascript
GET /api/shop
```

**Ответ:**
```json
[
  {
    "id": 1,
    "itemId": 30,
    "priceType": "coins",
    "price": 1000,
    "item": {
      "id": 30,
      "name": "DICKIES",
      "description": "...",
      "modelUrl": "https://s3.cloud.ru/project-files/item_models/1750921163102-...?X-Amz-Algorithm=...",
      "images": ["https://s3.cloud.ru/project-files/item_images/1750921162561-...?X-Amz-Algorithm=..."],
      "image": "https://s3.cloud.ru/project-files/item_images/1750921162561-...?X-Amz-Algorithm=...",
      "rarity": "rare",
      "type": "clothing"
    }
  }
]
```

### 2. **Инвентарь (User Items)** ✅

#### `userItemController.js`
- ✅ Добавлена функция `formatItemWithUrls()`
- ✅ `getUserInventory` - возвращает инвентарь с pre-signed URLs
- ✅ `getUserInventoryByUser` - возвращает инвентарь другого пользователя с pre-signed URLs

**Запрос:**
```javascript
GET /api/user-items
GET /api/user-items/user/:userId
```

**Ответ:**
```json
[
  {
    "id": 123,
    "userId": 66,
    "itemId": 30,
    "isEquipped": true,
    "quantity": 1,
    "acquiredAt": "2025-10-15T10:00:00.000Z",
    "Item": {
      "id": 30,
      "name": "DICKIES",
      "modelUrl": "https://s3.cloud.ru/project-files/item_models/...?X-Amz-...",
      "images": ["https://s3.cloud.ru/project-files/item_images/...?X-Amz-..."],
      "rarity": "rare"
    }
  }
]
```

#### `itemController.js`
- ✅ `getUserItems` - возвращает предметы пользователя с pre-signed URLs

**Запрос:**
```javascript
GET /api/items/user
```

**Ответ:**
```json
[
  {
    "id": 123,
    "itemId": 30,
    "isEquipped": true,
    "quantity": 1,
    "acquiredAt": "2025-10-15T10:00:00.000Z",
    "item": {
      "id": 30,
      "name": "DICKIES",
      "modelUrl": "https://s3.cloud.ru/project-files/item_models/...?X-Amz-...",
      "images": ["https://s3.cloud.ru/project-files/item_images/...?X-Amz-..."]
    }
  }
]
```

### 3. **Items API** ✅

#### `itemController.js`
- ✅ `getAllItems` - возвращает все предметы с pre-signed URLs
- ✅ `getItemById` - возвращает предмет с pre-signed URLs

## Как это работает:

### Схема работы:

```
┌─────────────┐
│   Frontend  │
│             │
│ 1. Запрос   │────────────┐
│    GET /api │            │
│             │            ▼
└─────────────┘   ┌──────────────────┐
                  │     Backend      │
                  │                  │
                  │ 2. Load Item     │
                  │    + File assoc  │
                  │                  │
                  │ 3. Generate      │
                  │    pre-signed URL│◄───┐
                  │    (1 hour)      │    │
                  │                  │    │
                  │ 4. Return JSON   │    │
                  └────────┬─────────┘    │
                           │              │
                           ▼              │
┌─────────────┐   ┌──────────────────┐   │
│   Frontend  │   │  Pre-signed URL  │   │
│             │◄──┤  Valid for 1hr   │   │
│ 5. Display  │   └──────────────────┘   │
│    3D model │                           │
│    Image    │                           │
└─────────────┘                           │
       │                                  │
       │ 6. Load asset                    │
       │    from S3                       │
       ▼                                  │
┌──────────────────┐                      │
│   S3 Storage     │                      │
│   (Private)      │──────────────────────┘
│                  │
│ • Verify sig     │
│ • Check expiry   │
│ • Return file    │
└──────────────────┘
```

### Backend Code:

```javascript
// Helper function (используется во всех контроллерах)
async function formatItemWithUrls(item) {
  const itemData = item.toJSON ? item.toJSON() : item;
  
  // Generate pre-signed URLs
  if (item.getModelPresignedUrl) {
    itemData.modelUrl = await item.getModelPresignedUrl();
  }
  if (item.getImagePresignedUrl) {
    const imageUrl = await item.getImagePresignedUrl();
    itemData.images = imageUrl ? [imageUrl] : [];
    itemData.image = imageUrl;
  }
  
  return itemData;
}

// Пример использования в контроллере
const items = await Item.findAll({
  include: [
    { model: File, as: 'modelFile', required: false },
    { model: File, as: 'imageFile', required: false }
  ]
});

const formattedItems = await Promise.all(
  items.map(item => formatItemWithUrls(item))
);

res.json(formattedItems);
```

## Проверка работы:

### 1. Магазин
```bash
# Откройте магазин
# URL: https://your-app.ru/shop

# Проверьте Network tab в DevTools:
# - Все изображения загружаются из S3
# - URLs содержат ?X-Amz-Algorithm=AWS4-HMAC-SHA256
```

### 2. Инвентарь
```bash
# Откройте инвентарь
# URL: https://your-app.ru/inventory

# Проверьте:
# - Изображения предметов загружаются из S3
# - 3D preview работает (при наличии)
```

### 3. API тесты
```bash
# Shop
curl https://your-app.ru/api/shop | jq '.[0].item.images[0]'
# Должен вернуть: "https://s3.cloud.ru/project-files/item_images/...?X-Amz-..."

# User Inventory
curl -H "Authorization: Bearer YOUR_TOKEN" \
  https://your-app.ru/api/user-items | jq '.[0].Item.modelUrl'
# Должен вернуть: "https://s3.cloud.ru/project-files/item_models/...?X-Amz-..."
```

## Обновлённые endpoints:

### Магазин
- ✅ `GET /api/shop` - все items с pre-signed URLs

### Инвентарь
- ✅ `GET /api/user-items` - инвентарь текущего пользователя
- ✅ `GET /api/user-items/user/:userId` - инвентарь другого пользователя
- ✅ `GET /api/items/user` - предметы пользователя (альтернативный endpoint)

### Items
- ✅ `GET /api/items` - все предметы с pre-signed URLs
- ✅ `GET /api/items/:id` - предмет по ID с pre-signed URLs

## Frontend интеграция:

Фронтенд уже готов! Обновления в `item.ts`:

```typescript
// Старый код (локальные пути):
getModelUrl(item: Item): string | null {
  if (!item.modelUrl) return null;
  return item.modelUrl.startsWith('http')
    ? item.modelUrl
    : `/uploads/items/models/${item.modelUrl}`;  // ❌ Больше не нужно
}

// Новый код (pre-signed URLs):
getModelUrl(item: Item): string | null {
  if (!item.modelUrl) return null;
  return item.modelUrl;  // ✅ Уже pre-signed URL!
}
```

## Security (Безопасность):

✅ **Все файлы приватные** - доступ только через pre-signed URLs  
✅ **URLs истекают через 1 час** - автоматическое обновление при новом запросе  
✅ **Нет прямого доступа** - невозможно угадать URL файла  
✅ **S3 Bucket закрыт** - публичный доступ отключён

## Performance:

⚡ **Кэширование**: Pre-signed URLs действуют 1 час  
⚡ **CDN-ready**: Можно добавить CloudFront перед S3  
⚡ **Batch generation**: Для списков генерируем URLs массово

## Troubleshooting:

### Изображения не загружаются:
1. Проверьте что pre-signed URL не истёк (1 час)
2. Проверьте консоль браузера на ошибки 403
3. Убедитесь что файл есть в S3:
   ```bash
   node backend/scripts/check-storage-usage.js
   ```

### 3D модель не отображается:
1. Проверьте что Item имеет `modelFile` association
2. Проверьте формат файла (должен быть .glb)
3. Проверьте Network tab на ошибки загрузки

### API возвращает пустые URLs:
1. Убедитесь что контроллер загружает File associations:
   ```javascript
   include: [
     { model: File, as: 'modelFile', required: false },
     { model: File, as: 'imageFile', required: false }
   ]
   ```
2. Проверьте что вызывается `formatItemWithUrls()`

## ✅ Готово!

- 🎉 **Магазин использует S3** для всех изображений и моделей
- 🎉 **Инвентарь использует S3** для всех предметов
- 🎉 **3 контроллера обновлены**: shopController, userItemController, itemController
- 🎉 **Pre-signed URLs** (срок: 1 час)
- 🎉 **Безопасность обеспечена**
- 🎉 **Готово к продакшену**

---

**Дата**: 2025-10-15  
**Контроллеры обновлены**: 3  
**Endpoints с S3**: 6+  
**Статус**: ✅ Production Ready

