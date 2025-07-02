const sequelize = require('../config/db');
const { QueryTypes } = require('sequelize');

async function runMigration() {
  try {
    // Проверяем и удаляем поле email
    const checkEmailColumn = await sequelize.query(
      `SELECT column_name 
       FROM information_schema.columns 
       WHERE table_name = 'Users' AND column_name = 'email'`,
      { type: QueryTypes.SELECT }
    );

    if (checkEmailColumn.length > 0) {
      await sequelize.query(`ALTER TABLE "Users" DROP COLUMN IF EXISTS "email"`);
      console.log('Столбец email успешно удален');
    } else {
      console.log('Столбец email не существует');
    }

    // Проверяем и удаляем поле password
    const checkPasswordColumn = await sequelize.query(
      `SELECT column_name 
       FROM information_schema.columns 
       WHERE table_name = 'Users' AND column_name = 'password'`,
      { type: QueryTypes.SELECT }
    );

    if (checkPasswordColumn.length > 0) {
      await sequelize.query(`ALTER TABLE "Users" DROP COLUMN IF EXISTS "password"`);
      console.log('Столбец password успешно удален');
    } else {
      console.log('Столбец password не существует');
    }

    // Проверяем и удаляем поле first_name
    const checkFirstNameColumn = await sequelize.query(
      `SELECT column_name 
       FROM information_schema.columns 
       WHERE table_name = 'Users' AND column_name = 'first_name'`,
      { type: QueryTypes.SELECT }
    );

    if (checkFirstNameColumn.length > 0) {
      await sequelize.query(`ALTER TABLE "Users" DROP COLUMN IF EXISTS "first_name"`);
      console.log('Столбец first_name успешно удален');
    } else {
      console.log('Столбец first_name не существует');
    }

    // Проверяем и удаляем поле last_name
    const checkLastNameColumn = await sequelize.query(
      `SELECT column_name 
       FROM information_schema.columns 
       WHERE table_name = 'Users' AND column_name = 'last_name'`,
      { type: QueryTypes.SELECT }
    );

    if (checkLastNameColumn.length > 0) {
      await sequelize.query(`ALTER TABLE "Users" DROP COLUMN IF EXISTS "last_name"`);
      console.log('Столбец last_name успешно удален');
    } else {
      console.log('Столбец last_name не существует');
    }

    // Проверяем и удаляем поле donatecoins (с маленькой буквы)
    const checkDonatecoinsLower = await sequelize.query(
      `SELECT column_name 
       FROM information_schema.columns 
       WHERE table_name = 'Users' AND column_name = 'donatecoins'`,
      { type: QueryTypes.SELECT }
    );

    if (checkDonatecoinsLower.length > 0) {
      await sequelize.query(`ALTER TABLE "Users" DROP COLUMN IF EXISTS "donatecoins"`);
      console.log('Столбец donatecoins успешно удален');
    } else {
      console.log('Столбец donatecoins не существует');
    }

    // Проверяем и удаляем поле donateCoins (в camelCase)
    const checkDonateCoins = await sequelize.query(
      `SELECT column_name 
       FROM information_schema.columns 
       WHERE table_name = 'Users' AND column_name = 'donateCoins'`,
      { type: QueryTypes.SELECT }
    );

    if (checkDonateCoins.length > 0) {
      await sequelize.query(`ALTER TABLE "Users" DROP COLUMN IF EXISTS "donateCoins"`);
      console.log('Столбец donateCoins успешно удален');
    } else {
      console.log('Столбец donateCoins не существует');
    }

    // Проверяем и добавляем правильное поле donate_coins, если оно не существует
    const checkDonateCoinsSnake = await sequelize.query(
      `SELECT column_name 
       FROM information_schema.columns 
       WHERE table_name = 'Users' AND column_name = 'donate_coins'`,
      { type: QueryTypes.SELECT }
    );

    if (checkDonateCoinsSnake.length === 0) {
      await sequelize.query(`ALTER TABLE "Users" ADD COLUMN "donate_coins" INTEGER DEFAULT 10`);
      console.log('Столбец donate_coins успешно добавлен');
    } else {
      // Обновляем значение по умолчанию для donate_coins
      await sequelize.query(`ALTER TABLE "Users" ALTER COLUMN "donate_coins" SET DEFAULT 10`);
      console.log('Значение по умолчанию для столбца donate_coins обновлено до 10');
    }
    
    // Обновляем значение по умолчанию для coins до 100
    await sequelize.query(`ALTER TABLE "Users" ALTER COLUMN "coins" SET DEFAULT 100`);
    console.log('Значение по умолчанию для столбца coins обновлено до 100');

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