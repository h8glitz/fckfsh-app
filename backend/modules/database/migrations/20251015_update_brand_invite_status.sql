-- Миграция: Добавление новых статусов и поля expiresAt в BrandInvite
-- Дата: 2025-10-15
-- Описание: Добавляем статусы 'cancelled' и 'expired' для защиты от двойного членства

-- Проверка текущей структуры таблицы
SELECT COLUMN_NAME, COLUMN_TYPE, IS_NULLABLE, COLUMN_DEFAULT
FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_SCHEMA = DATABASE()
  AND TABLE_NAME = 'BrandInvites';

-- Добавляем поле expiresAt если его нет
ALTER TABLE `BrandInvites` 
ADD COLUMN IF NOT EXISTS `expiresAt` DATETIME NULL AFTER `message`;

-- Обновляем ENUM для поля status (добавляем 'cancelled' и 'expired')
-- MySQL не позволяет напрямую изменять ENUM, поэтому используем ALTER COLUMN
ALTER TABLE `BrandInvites` 
MODIFY COLUMN `status` ENUM('pending', 'accepted', 'rejected', 'cancelled', 'expired') 
DEFAULT 'pending';

-- Устанавливаем expiresAt для существующих pending заявок (7 дней от создания)
UPDATE `BrandInvites`
SET `expiresAt` = DATE_ADD(`createdAt`, INTERVAL 7 DAY)
WHERE `expiresAt` IS NULL AND `status` = 'pending';

-- Проверяем результат
SELECT 
  `id`, 
  `userId`, 
  `brandId`, 
  `status`, 
  `createdAt`, 
  `expiresAt`
FROM `BrandInvites`
ORDER BY `createdAt` DESC
LIMIT 10;

