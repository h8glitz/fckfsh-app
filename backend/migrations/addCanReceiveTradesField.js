const sequelize = require('../config/db');
const { QueryTypes } = require('sequelize');

async function runMigration() {
  try {
    const checkColumn = await sequelize.query(
      `SELECT column_name
       FROM information_schema.columns
       WHERE table_name = 'Users' AND column_name = 'canReceiveTrades'`,
      { type: QueryTypes.SELECT }
    );

    if (checkColumn.length === 0) {
      await sequelize.query(
        `ALTER TABLE "Users" ADD COLUMN "canReceiveTrades" BOOLEAN DEFAULT true NOT NULL`
      );
      console.log('Столбец canReceiveTrades успешно добавлен');
    } else {
      console.log('Столбец canReceiveTrades уже существует');
    }

    console.log('Миграция успешно выполнена');
  } catch (error) {
    console.error('Ошибка при выполнении миграции:', error);
  } finally {
    await sequelize.close();
  }
}

runMigration();