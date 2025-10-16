const {sequelize} = require('../models');

async function checkTables() {
  try {
    await sequelize.authenticate();
    
    const [tables] = await sequelize.query(`
      SELECT tablename 
      FROM pg_tables 
      WHERE schemaname = 'public' 
      ORDER BY tablename;
    `);
    
    console.log('📋 Таблицы в базе данных:');
    console.table(tables);
    
    // Проверяем File таблицу
    const [fileTable] = await sequelize.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name LIKE '%ile%'
      ORDER BY table_name, ordinal_position;
    `);
    
    if (fileTable.length > 0) {
      console.log('\n📁 Таблицы с "ile" в названии:');
      console.table(fileTable);
    }
    
    await sequelize.close();
  } catch (error) {
    console.error('Ошибка:', error.message);
    process.exit(1);
  }
}

checkTables();

