const sequelize = require('../config/db');
const migration = require('../migrations/20250628_add_referral_system');

const runMigration = async () => {
  try {
    console.log('Запуск миграции для реферальной системы...');
    
    await sequelize.authenticate();
    console.log('Подключение к базе данных установлено');
    
    await migration.up(sequelize.getQueryInterface(), sequelize);
    console.log('Миграция успешно выполнена!');
    
    process.exit(0);
  } catch (error) {
    console.error('Ошибка при выполнении миграции:', error);
    process.exit(1);
  }
};

runMigration();