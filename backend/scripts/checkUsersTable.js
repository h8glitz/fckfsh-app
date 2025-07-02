const sequelize = require('../config/db');

async function checkUsersTable() {
  try {
    const [results] = await sequelize.query(`
      SELECT column_name, data_type, is_nullable, column_default
      FROM information_schema.columns
      WHERE table_name = 'Users'
      ORDER BY ordinal_position;
    `);
    console.log('Структура таблицы Users:');
    console.table(results);
    
    // Также проверим есть ли пользователи
    const [users] = await sequelize.query("SELECT * FROM \"Users\" LIMIT 5;");
    console.log('\nПример пользователей:');
    console.table(users);
    
    process.exit(0);
  } catch (error) {
    console.error('Ошибка:', error);
    process.exit(1);
  }
}

checkUsersTable();