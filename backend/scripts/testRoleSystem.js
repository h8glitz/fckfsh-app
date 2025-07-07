const sequelize = require('../config/db');
const User = require('../models/User');

async function testRoleSystem() {
  try {
    console.log('🧪 Тестирование системы ролей...');
    
    // Подключаемся к базе данных
    await sequelize.authenticate();
    console.log('✅ Подключение к базе данных установлено');
    
    // Проверяем структуру таблицы Users
    const tableDescription = await sequelize.getQueryInterface().describeTable('Users');
    
    if (tableDescription.role) {
      console.log('✅ Поле role найдено в таблице Users');
      console.log('   Тип:', tableDescription.role.type);
      console.log('   Значение по умолчанию:', tableDescription.role.defaultValue);
    } else {
      console.log('❌ Поле role не найдено в таблице Users');
      return;
    }
    
    // Проверяем пользователей с ролями
    const users = await User.findAll({
      attributes: ['id', 'username', 'isAdmin', 'role'],
      limit: 10
    });
    
    console.log('\n👥 Пользователи и их роли:');
    users.forEach(user => {
      console.log(`   ${user.username} (ID: ${user.id}) - Роль: ${user.role}, isAdmin: ${user.isAdmin}`);
    });
    
    // Статистика по ролям
    const roleStats = await sequelize.query(`
      SELECT role, COUNT(*) as count 
      FROM "Users" 
      GROUP BY role 
      ORDER BY count DESC;
    `, { type: sequelize.QueryTypes.SELECT });
    
    console.log('\n📊 Статистика по ролям:');
    roleStats.forEach(stat => {
      console.log(`   ${stat.role}: ${stat.count} пользователей`);
    });
    
    console.log('\n✅ Тестирование системы ролей завершено успешно!');
    
  } catch (error) {
    console.error('❌ Ошибка при тестировании системы ролей:', error);
  } finally {
    await sequelize.close();
  }
}

testRoleSystem();