/**
 * Упрощённый скрипт миграции BrandInvite
 * Добавляет статусы 'cancelled', 'expired' и поле expiresAt
 */

const { sequelize } = require('../models');

async function runMigration() {
  console.log('🚀 Начинаем миграцию BrandInvite...\n');

  try {
    await sequelize.authenticate();
    console.log('✅ Соединение с PostgreSQL установлено\n');

    // 1. Добавляем поле expiresAt
    console.log('⚙️  Шаг 1: Добавление поля expiresAt...');
    try {
      await sequelize.query(`
        ALTER TABLE "BrandInvites" 
        ADD COLUMN IF NOT EXISTS "expiresAt" TIMESTAMP NULL;
      `);
      console.log('✅ Поле expiresAt добавлено\n');
    } catch (error) {
      if (error.message.includes('already exists') || error.message.includes('duplicate')) {
        console.log('⚠️  Поле expiresAt уже существует\n');
      } else {
        throw error;
      }
    }

    // 2. Добавляем статус 'cancelled'
    console.log('⚙️  Шаг 2: Добавление статуса "cancelled"...');
    try {
      await sequelize.query(`
        DO $$ 
        BEGIN
          IF NOT EXISTS (
            SELECT 1 FROM pg_enum 
            WHERE enumlabel = 'cancelled' 
            AND enumtypid = (
              SELECT oid FROM pg_type WHERE typname = 'enum_BrandInvites_status'
            )
          ) THEN
            ALTER TYPE "enum_BrandInvites_status" ADD VALUE 'cancelled';
          END IF;
        END $$;
      `);
      console.log('✅ Статус "cancelled" добавлен\n');
    } catch (error) {
      if (error.message.includes('already exists') || error.message.includes('already added')) {
        console.log('⚠️  Статус "cancelled" уже существует\n');
      } else {
        throw error;
      }
    }

    // 3. Добавляем статус 'expired'
    console.log('⚙️  Шаг 3: Добавление статуса "expired"...');
    try {
      await sequelize.query(`
        DO $$ 
        BEGIN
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
      `);
      console.log('✅ Статус "expired" добавлен\n');
    } catch (error) {
      if (error.message.includes('already exists') || error.message.includes('already added')) {
        console.log('⚠️  Статус "expired" уже существует\n');
      } else {
        throw error;
      }
    }

    // 4. Устанавливаем expiresAt для существующих pending заявок
    console.log('⚙️  Шаг 4: Установка expiresAt для pending заявок...');
    const [results] = await sequelize.query(`
      UPDATE "BrandInvites"
      SET "expiresAt" = "createdAt" + INTERVAL '7 days'
      WHERE "expiresAt" IS NULL AND "status" = 'pending'
      RETURNING id;
    `);
    console.log(`✅ Обновлено ${results.length} заявок\n`);

    // Проверяем результат
    console.log('📊 Проверяем результат миграции...\n');
    
    // Структура таблицы
    const [columns] = await sequelize.query(`
      SELECT column_name, data_type, is_nullable 
      FROM information_schema.columns 
      WHERE table_name = 'BrandInvites'
      ORDER BY ordinal_position;
    `);
    
    console.log('📋 Структура таблицы BrandInvites:');
    console.table(columns);

    // ENUM значения
    const [enumValues] = await sequelize.query(`
      SELECT enumlabel 
      FROM pg_enum 
      WHERE enumtypid = (
        SELECT oid FROM pg_type WHERE typname = 'enum_BrandInvites_status'
      )
      ORDER BY enumsortorder;
    `);
    
    console.log('\n✅ Доступные статусы:');
    enumValues.forEach(val => console.log(`   - ${val.enumlabel}`));

    // Статистика
    const [stats] = await sequelize.query(`
      SELECT status, COUNT(*) as count
      FROM "BrandInvites"
      GROUP BY status
      ORDER BY status;
    `);
    
    if (stats.length > 0) {
      console.log('\n📊 Статистика заявок:');
      console.table(stats);
    } else {
      console.log('\n📊 Заявок в базе нет');
    }

    // Последние заявки
    const [recent] = await sequelize.query(`
      SELECT id, "userId", "brandId", status, "createdAt", "expiresAt"
      FROM "BrandInvites"
      ORDER BY "createdAt" DESC
      LIMIT 5;
    `);
    
    if (recent.length > 0) {
      console.log('\n📋 Последние заявки:');
      console.table(recent);
    }

    console.log('\n✅ МИГРАЦИЯ УСПЕШНО ЗАВЕРШЕНА! 🎉\n');
    console.log('Изменения:');
    console.log('  ✅ Добавлено поле expiresAt');
    console.log('  ✅ Добавлен статус "cancelled"');
    console.log('  ✅ Добавлен статус "expired"');
    console.log('  ✅ Для pending заявок установлен expiresAt\n');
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

