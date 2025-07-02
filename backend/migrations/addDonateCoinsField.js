const sequelize = require('../config/db');
const { QueryTypes } = require('sequelize');

async function runMigration() {
  try {
    // Проверяем и добавляем поле donateCoins
    const checkDonateCoinsColumn = await sequelize.query(
      `SELECT column_name 
       FROM information_schema.columns 
       WHERE table_name = 'Users' AND column_name = 'donate_coins'`,
      { type: QueryTypes.SELECT }
    );

    if (checkDonateCoinsColumn.length === 0) {
      await sequelize.query(
        `ALTER TABLE "Users" ADD COLUMN "donate_coins" INTEGER DEFAULT 0`
      );
      console.log('Столбец donate_coins успешно добавлен');
    } else {
      console.log('Столбец donate_coins уже существует');
    }
    
    // Альтернативное название поля в camelCase
    const checkDonateCoinsColumnCamel = await sequelize.query(
      `SELECT column_name 
       FROM information_schema.columns 
       WHERE table_name = 'Users' AND column_name = 'donateCoins'`,
      { type: QueryTypes.SELECT }
    );

    if (checkDonateCoinsColumnCamel.length === 0) {
      await sequelize.query(
        `ALTER TABLE "Users" ADD COLUMN "donateCoins" INTEGER DEFAULT 0`
      );
      console.log('Столбец donateCoins успешно добавлен');
    } else {
      console.log('Столбец donateCoins уже существует');
    }

    console.log('Миграция успешно выполнена');
  } catch (error) {
    console.error('Ошибка при выполнении миграции:', error);
  } finally {
    // Закрываем соединение с базой данных
    await sequelize.close();
  }
}

// Запускаем миграцию
runMigration(); 