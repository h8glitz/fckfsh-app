/**
 * Скрипт для выполнения миграции BrandInvite
 * Добавляет статусы 'cancelled', 'expired' и поле expiresAt
 */

const { sequelize } = require('../models');
const fs = require('fs');
const path = require('path');

async function runMigration() {
  console.log('🚀 Начинаем миграцию BrandInvite...\n');

  try {
    // Подключаемся к БД
    await sequelize.authenticate();
    console.log('✅ Соединение с PostgreSQL установлено\n');

    // Читаем SQL файл миграции
    const migrationPath = path.join(__dirname, '../migrations/20251015_update_brand_invite_status_pg.sql');
    const migrationSQL = fs.readFileSync(migrationPath, 'utf8');

    // Разбиваем на отдельные команды (по блокам DO $$)
    const commands = migrationSQL
      .split(/;(?=\s*(?:--|$|\n\n|DO))/g)
      .map(cmd => cmd.trim())
      .filter(cmd => cmd && !cmd.startsWith('--') && cmd !== '');

    console.log(`📋 Найдено ${commands.length} команд для выполнения\n`);

    // Выполняем команды по очереди
    for (let i = 0; i < commands.length; i++) {
      const command = commands[i];
      
      // Пропускаем SELECT запросы (они только для проверки)
      if (command.startsWith('SELECT')) {
        console.log(`⏭️  Пропускаем SELECT запрос ${i + 1}\n`);
        continue;
      }

      try {
        console.log(`⚙️  Выполняем команду ${i + 1}...`);
        await sequelize.query(command);
        console.log(`✅ Команда ${i + 1} выполнена успешно\n`);
      } catch (error) {
        // Игнорируем ошибки "already exists"
        if (error.message.includes('already exists') || 
            error.message.includes('already added') ||
            error.message.includes('duplicate')) {
          console.log(`⚠️  Команда ${i + 1} - элемент уже существует (пропускаем)\n`);
        } else {
          console.error(`❌ Ошибка при выполнении команды ${i + 1}:`, error.message);
          throw error;
        }
      }
    }

    // Проверяем результат
    console.log('\n📊 Проверяем результат миграции...\n');
    
    // Проверяем структуру таблицы
    const [columns] = await sequelize.query(`
      SELECT column_name, data_type, is_nullable 
      FROM information_schema.columns 
      WHERE table_name = 'BrandInvites'
      ORDER BY ordinal_position;
    `);
    
    console.log('📋 Структура таблицы BrandInvites:');
    console.table(columns);

    // Проверяем ENUM значения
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

    // Показываем статистику заявок
    const [stats] = await sequelize.query(`
      SELECT status, COUNT(*) as count
      FROM "BrandInvites"
      GROUP BY status
      ORDER BY status;
    `);
    
    console.log('\n📊 Статистика заявок:');
    console.table(stats);

    // Показываем последние заявки с expiresAt
    const [recent] = await sequelize.query(`
      SELECT id, "userId", "brandId", status, "createdAt", "expiresAt"
      FROM "BrandInvites"
      ORDER BY "createdAt" DESC
      LIMIT 5;
    `);
    
    if (recent.length > 0) {
      console.log('\n📋 Последние заявки:');
      console.table(recent);
    } else {
      console.log('\n📋 Заявок в базе пока нет');
    }

    console.log('\n✅ МИГРАЦИЯ УСПЕШНО ЗАВЕРШЕНА! 🎉\n');
    console.log('Изменения:');
    console.log('  ✅ Добавлено поле expiresAt');
    console.log('  ✅ Добавлен статус "cancelled"');
    console.log('  ✅ Добавлен статус "expired"');
    console.log('  ✅ Для pending заявок установлен expiresAt\n');

  } catch (error) {
    console.error('\n❌ ОШИБКА ПРИ ВЫПОЛНЕНИИ МИГРАЦИИ:', error);
    console.error('Детали:', error.message);
    process.exit(1);
  } finally {
    await sequelize.close();
    console.log('🔌 Соединение с БД закрыто');
  }
}

// Запускаем миграцию
runMigration();

