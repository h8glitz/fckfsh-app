const sequelize = require('../config/db');
const { QueryInterface } = require('sequelize');

async function removeIsAdminField() {
  try {
    console.log('Начинаем удаление поля isAdmin из таблицы Users...');
    
    // Проверяем, существует ли поле isAdmin
    const [columns] = await sequelize.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'Users' AND column_name = 'isAdmin';
    `);
    
    if (columns.length === 0) {
      console.log('Поле isAdmin не найдено в таблице Users. Миграция не требуется.');
      return;
    }
    
    console.log('Поле isAdmin найдено. Удаляем...');
    
    // Удаляем поле isAdmin
    await sequelize.query('ALTER TABLE "Users" DROP COLUMN IF EXISTS "isAdmin";');
    
    console.log('✅ Поле isAdmin успешно удалено из таблицы Users');
    
    // Проверяем результат
    const [updatedColumns] = await sequelize.query(`
      SELECT column_name, data_type, is_nullable, column_default
      FROM information_schema.columns
      WHERE table_name = 'Users'
      ORDER BY ordinal_position;
    `);
    
    console.log('\nОбновленная структура таблицы Users:');
    console.table(updatedColumns);
    
  } catch (error) {
    console.error('❌ Ошибка при удалении поля isAdmin:', error);
    throw error;
  } finally {
    await sequelize.close();
  }
}

// Запускаем миграцию, если файл вызван напрямую
if (require.main === module) {
  removeIsAdminField()
    .then(() => {
      console.log('Миграция завершена успешно');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Миграция завершилась с ошибкой:', error);
      process.exit(1);
    });
}

module.exports = removeIsAdminField;