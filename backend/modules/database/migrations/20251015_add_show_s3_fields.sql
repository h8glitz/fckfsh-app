-- Миграция для PostgreSQL: Добавление S3 полей в Show
-- Дата: 2025-10-15
-- Описание: Добавляем backgroundImageFileId и brandIconFileId для поддержки S3

-- Добавляем поля для связи с Files таблицей
ALTER TABLE "Shows" 
ADD COLUMN IF NOT EXISTS "backgroundImageFileId" INTEGER NULL,
ADD COLUMN IF NOT EXISTS "brandIconFileId" INTEGER NULL;

-- Добавляем внешние ключи (если нужно)
DO $$ 
BEGIN
    -- Добавляем FK для backgroundImageFileId
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'Shows_backgroundImageFileId_fkey'
        AND table_name = 'Shows'
    ) THEN
        ALTER TABLE "Shows" 
        ADD CONSTRAINT "Shows_backgroundImageFileId_fkey" 
        FOREIGN KEY ("backgroundImageFileId") 
        REFERENCES "Files"("id") 
        ON DELETE SET NULL;
    END IF;
    
    -- Добавляем FK для brandIconFileId
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'Shows_brandIconFileId_fkey'
        AND table_name = 'Shows'
    ) THEN
        ALTER TABLE "Shows" 
        ADD CONSTRAINT "Shows_brandIconFileId_fkey" 
        FOREIGN KEY ("brandIconFileId") 
        REFERENCES "Files"("id") 
        ON DELETE SET NULL;
    END IF;
END $$;

-- Проверяем результат
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'Shows' 
  AND column_name IN ('backgroundImageFileId', 'brandIconFileId');

