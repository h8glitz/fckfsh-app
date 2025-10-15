# Миграция: Защита от двойного членства в брендах

## Быстрый старт

### 1. Применить SQL миграцию

```bash
# Для MySQL
mysql -u root -p fckfsh < backend/migrations/20251015_update_brand_invite_status.sql

# Или через приложение (если есть миграционный скрипт)
node backend/initDb.js
```

### 2. Перезапустить сервер

```bash
# Windows
stop-dev.bat
start-dev.bat

# Linux/Mac
npm run dev
```

## Что изменилось

### База данных

✅ **Таблица `BrandInvites`**:
- Добавлено поле `expiresAt` (DATETIME)
- Расширен ENUM `status`: добавлены `'cancelled'`, `'expired'`

### Бэкенд

✅ **Модель `BrandInvite.js`**:
```javascript
status: ENUM('pending', 'accepted', 'rejected', 'cancelled', 'expired')
expiresAt: DATE
```

✅ **BrandService.createBrand()**:
- Проверка: пользователь не состоит в другом бренде
- Автоматическая отмена всех pending заявок

✅ **BrandInviteService.approveMemberRequest()**:
- Проверка: пользователь не состоит в другом бренде
- Автоматическая отмена всех других pending заявок

✅ **BrandInviteService.acceptInvite()**:
- Проверка: пользователь не состоит в другом бренде
- Автоматическая отмена всех других pending приглашений

## Проверка после миграции

Выполните SQL запрос для проверки:

```sql
-- Проверить структуру таблицы
DESCRIBE BrandInvites;

-- Проверить статусы заявок
SELECT status, COUNT(*) as count
FROM BrandInvites
GROUP BY status;

-- Проверить заявки с expiresAt
SELECT id, userId, brandId, status, createdAt, expiresAt
FROM BrandInvites
WHERE expiresAt IS NOT NULL
LIMIT 10;
```

Ожидаемый результат:
- Поле `expiresAt` присутствует в таблице
- ENUM `status` содержит 5 значений
- У pending заявок установлен `expiresAt`

## Откат миграции (если нужно)

```sql
-- Удалить новые статусы из ENUM (ОСТОРОЖНО: удалит данные)
UPDATE BrandInvites SET status = 'rejected' WHERE status IN ('cancelled', 'expired');

-- Вернуть старый ENUM
ALTER TABLE BrandInvites 
MODIFY COLUMN status ENUM('pending', 'accepted', 'rejected') DEFAULT 'pending';

-- Удалить поле expiresAt
ALTER TABLE BrandInvites DROP COLUMN expiresAt;
```

## Документация

Подробная документация: `backend/docs/BRAND_INVITE_PROTECTION.md`

