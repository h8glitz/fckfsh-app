const sequelize = require('../config/db');
const { QueryTypes } = require('sequelize');

async function runMigration() {
  try {
    // Проверяем и добавляем поле first_name
    const checkFirstNameColumn = await sequelize.query(
      `SELECT column_name 
       FROM information_schema.columns 
       WHERE table_name = 'Users' AND column_name = 'first_name'`,
      { type: QueryTypes.SELECT }
    );

    if (checkFirstNameColumn.length === 0) {
      await sequelize.query(
        `ALTER TABLE "Users" ADD COLUMN "first_name" VARCHAR(255)`
      );
      console.log('Столбец first_name успешно добавлен');
    } else {
      console.log('Столбец first_name уже существует');
    }

    // Проверяем и добавляем поле last_name
    const checkLastNameColumn = await sequelize.query(
      `SELECT column_name 
       FROM information_schema.columns 
       WHERE table_name = 'Users' AND column_name = 'last_name'`,
      { type: QueryTypes.SELECT }
    );

    if (checkLastNameColumn.length === 0) {
      await sequelize.query(
        `ALTER TABLE "Users" ADD COLUMN "last_name" VARCHAR(255)`
      );
      console.log('Столбец last_name успешно добавлен');
    } else {
      console.log('Столбец last_name уже существует');
    }

    // Проверяем и добавляем поле language_code
    const checkLanguageCodeColumn = await sequelize.query(
      `SELECT column_name 
       FROM information_schema.columns 
       WHERE table_name = 'Users' AND column_name = 'language_code'`,
      { type: QueryTypes.SELECT }
    );

    if (checkLanguageCodeColumn.length === 0) {
      await sequelize.query(
        `ALTER TABLE "Users" ADD COLUMN "language_code" VARCHAR(10)`
      );
      console.log('Столбец language_code успешно добавлен');
    } else {
      console.log('Столбец language_code уже существует');
    }

    // Проверяем и добавляем поле is_premium
    const checkIsPremiumColumn = await sequelize.query(
      `SELECT column_name 
       FROM information_schema.columns 
       WHERE table_name = 'Users' AND column_name = 'is_premium'`,
      { type: QueryTypes.SELECT }
    );

    if (checkIsPremiumColumn.length === 0) {
      await sequelize.query(
        `ALTER TABLE "Users" ADD COLUMN "is_premium" BOOLEAN DEFAULT false`
      );
      console.log('Столбец is_premium успешно добавлен');
    } else {
      console.log('Столбец is_premium уже существует');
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