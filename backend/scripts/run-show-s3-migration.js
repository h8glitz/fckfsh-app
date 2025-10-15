/**
 * Скрипт для добавления S3 полей в Show модель
 */

const { sequelize } = require('../models');

async function runMigration() {
  console.log('🚀 Начинаем миграцию Show для S3...\n');

  try {
    await sequelize.authenticate();
    console.log('✅ Соединение с PostgreSQL установлено\n');

    // 0. Удаляем старые INTEGER поля если они существуют
    console.log('⚙️  Шаг 0: Очистка старых полей...');
    try {
      await sequelize.query(`
        ALTER TABLE "Shows" 
        DROP COLUMN IF EXISTS "backgroundImageFileId",
        DROP COLUMN IF EXISTS "brandIconFileId";
      `);
      console.log('✅ Старые поля удалены\n');
    } catch (error) {
      console.log('⚠️  Старые поля не найдены или уже удалены\n');
    }

    // 1. Добавляем backgroundImageFileId
    console.log('⚙️  Шаг 1: Добавление поля backgroundImageFileId...');
    try {
      await sequelize.query(`
        ALTER TABLE "Shows" 
        ADD COLUMN IF NOT EXISTS "backgroundImageFileId" UUID NULL;
      `);
      console.log('✅ Поле backgroundImageFileId добавлено\n');
    } catch (error) {
      if (error.message.includes('already exists')) {
        console.log('⚠️  Поле backgroundImageFileId уже существует\n');
      } else {
        throw error;
      }
    }

    // 2. Добавляем brandIconFileId
    console.log('⚙️  Шаг 2: Добавление поля brandIconFileId...');
    try {
      await sequelize.query(`
        ALTER TABLE "Shows" 
        ADD COLUMN IF NOT EXISTS "brandIconFileId" UUID NULL;
      `);
      console.log('✅ Поле brandIconFileId добавлено\n');
    } catch (error) {
      if (error.message.includes('already exists')) {
        console.log('⚠️  Поле brandIconFileId уже существует\n');
      } else {
        throw error;
      }
    }

    // 3. Добавляем Foreign Keys
    console.log('⚙️  Шаг 3: Добавление Foreign Keys...');
    try {
      await sequelize.query(`
        DO $$ 
        BEGIN
            -- FK для backgroundImageFileId
            IF NOT EXISTS (
                SELECT 1 FROM information_schema.table_constraints 
                WHERE constraint_name = 'Shows_backgroundImageFileId_fkey'
                AND table_name = 'Shows'
            ) THEN
                ALTER TABLE "Shows" 
                ADD CONSTRAINT "Shows_backgroundImageFileId_fkey" 
                FOREIGN KEY ("backgroundImageFileId") 
                REFERENCES "files"("id") 
                ON DELETE SET NULL;
            END IF;
            
            -- FK для brandIconFileId
            IF NOT EXISTS (
                SELECT 1 FROM information_schema.table_constraints 
                WHERE constraint_name = 'Shows_brandIconFileId_fkey'
                AND table_name = 'Shows'
            ) THEN
                ALTER TABLE "Shows" 
                ADD CONSTRAINT "Shows_brandIconFileId_fkey" 
                FOREIGN KEY ("brandIconFileId") 
                REFERENCES "files"("id") 
                ON DELETE SET NULL;
            END IF;
        END $$;
      `);
      console.log('✅ Foreign Keys добавлены\n');
    } catch (error) {
      if (error.message.includes('already exists')) {
        console.log('⚠️  Foreign Keys уже существуют\n');
      } else {
        throw error;
      }
    }

    // Проверяем результат
    console.log('📊 Проверяем результат миграции...\n');
    
    const [columns] = await sequelize.query(`
      SELECT column_name, data_type, is_nullable 
      FROM information_schema.columns 
      WHERE table_name = 'Shows' 
        AND column_name IN ('backgroundImageFileId', 'brandIconFileId', 'backgroundImage', 'brandIcon')
      ORDER BY ordinal_position;
    `);
    
    console.log('📋 Структура таблицы Shows (S3 поля):');
    console.table(columns);

    // Статистика Show
    const [showStats] = await sequelize.query(`
      SELECT COUNT(*) as total_shows
      FROM "Shows";
    `);
    
    console.log('\n📊 Статистика:');
    console.table(showStats);

    console.log('\n✅ МИГРАЦИЯ УСПЕШНО ЗАВЕРШЕНА! 🎉\n');
    console.log('Изменения:');
    console.log('  ✅ Добавлено поле backgroundImageFileId');
    console.log('  ✅ Добавлено поле brandIconFileId');
    console.log('  ✅ Добавлены Foreign Keys к Files\n');
    console.log('⚠️  ВАЖНО: Перезапустите сервер для применения изменений в модели!\n');

  } catch (error) {
    console.error('\n❌ ОШИБКА ПРИ ВЫПОЛНЕНИИ МИГРАЦИИ:', error);
    console.error('Детали:', error.message);
    process.exit(1);
  } finally {
    await sequelize.close();
    console.log('🔌 Соединение с БД закрыто');
  }
}

runMigration();

