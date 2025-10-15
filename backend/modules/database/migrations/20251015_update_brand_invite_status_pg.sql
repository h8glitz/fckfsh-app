-- Миграция для PostgreSQL: Добавление новых статусов и поля expiresAt в BrandInvite
-- Дата: 2025-10-15
-- Описание: Добавляем статусы 'cancelled' и 'expired' для защиты от двойного членства

-- Проверка текущей структуры таблицы
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns
WHERE table_name = 'BrandInvites';

-- Добавляем поле expiresAt если его нет
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'BrandInvites' AND column_name = 'expiresAt'
    ) THEN
        ALTER TABLE "BrandInvites" 
        ADD COLUMN "expiresAt" TIMESTAMP NULL;
    END IF;
END $$;

-- Добавляем новые значения в ENUM для status
-- PostgreSQL требует ALTER TYPE для добавления значений в ENUM
DO $$ 
BEGIN
    -- Проверяем и добавляем 'cancelled'
    IF NOT EXISTS (
        SELECT 1 FROM pg_enum 
        WHERE enumlabel = 'cancelled' 
        AND enumtypid = (
            SELECT oid FROM pg_type WHERE typname = 'enum_BrandInvites_status'
        )
    ) THEN
        ALTER TYPE "enum_BrandInvites_status" ADD VALUE 'cancelled';
    END IF;
    
    -- Проверяем и добавляем 'expired'
    IF NOT EXISTS (
        SELECT 1 FROM pg_enum 
        WHERE enumlabel = 'expired' 
        AND enumtypid = (
            SELECT oid FROM pg_type WHERE typname = 'enum_BrandInvites_status'
        )
    ) THEN
        ALTER TYPE "enum_BrandInvites_status" ADD VALUE 'expired';
    END IF;
END $$;

-- Устанавливаем expiresAt для существующих pending заявок (7 дней от создания)
UPDATE "BrandInvites"
SET "expiresAt" = "createdAt" + INTERVAL '7 days'
WHERE "expiresAt" IS NULL AND "status" = 'pending';

-- Проверяем результат
SELECT 
  "id", 
  "userId", 
  "brandId", 
  "status", 
  "createdAt", 
  "expiresAt"
FROM "BrandInvites"
ORDER BY "createdAt" DESC
LIMIT 10;

