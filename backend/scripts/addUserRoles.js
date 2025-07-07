const sequelize = require('../config/db');
const { QueryInterface, DataTypes } = require('sequelize');

async function addUserRoles() {
  try {
    console.log('🔄 Добавление поля role в таблицу Users...');
    
    // Подключаемся к базе данных
    await sequelize.authenticate();
    console.log('✅ Подключение к базе данных установлено');
    
    const queryInterface = sequelize.getQueryInterface();
    
    // Проверяем, существует ли уже поле role
    const tableDescription = await queryInterface.describeTable('Users');
    
    if (tableDescription.role) {
      console.log('⚠️  Поле role уже существует в таблице Users');
      return;
    }
    
    // Создаем ENUM тип
    await sequelize.query(`
      DO $$ BEGIN
        CREATE TYPE "enum_Users_role" AS ENUM ('admin', 'moderator', 'editor', 'user');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);
    
    // Добавляем поле role
    await queryInterface.addColumn('Users', 'role', {
      type: DataTypes.ENUM('admin', 'moderator', 'editor', 'user'),
      allowNull: false,
      defaultValue: 'user'
    });
    
    console.log('✅ Поле role успешно добавлено в таблицу Users');
    
    // Обновляем существующих администраторов
    const [results] = await sequelize.query(`
      UPDATE "Users" 
      SET role = 'admin' 
      WHERE "isAdmin" = true;
    `);
    
    console.log(`✅ Обновлено ${results} администраторов с новой ролью`);
    
  } catch (error) {
    console.error('❌ Ошибка при добавлении поля role:', error);
  } finally {
    await sequelize.close();
  }
}

addUserRoles();