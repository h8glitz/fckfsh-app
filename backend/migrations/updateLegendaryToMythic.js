const { Sequelize } = require('sequelize');
const sequelize = require('../config/db');

async function updateRarity() {
  try {
    console.log('Выполняется миграция обновления редкости предметов с legendary на mythic...');
    
    // Шаг 1: Изменяем структуру таблицы, чтобы добавить новое значение 'mythic' в enum rarity
    await sequelize.query(`
      ALTER TABLE "Items"
      ALTER COLUMN "rarity" 
      TYPE VARCHAR(255);
    `);
    
    // Шаг 2: Обновляем все существующие записи с 'legendary' на 'mythic'
    const [updatedCount] = await sequelize.query(`
      UPDATE "Items"
      SET "rarity" = 'mythic'
      WHERE "rarity" = 'legendary'
    `);
    
    // Шаг 3: Добавляем ограничение CHECK (отдельно от изменения типа)
    // Примечание: этот шаг можно опустить, так как Sequelize будет контролировать 
    // допустимые значения через определение модели
    
    console.log(`Миграция завершена успешно. Обновлено ${updatedCount} предметов.`);
  } catch (error) {
    console.error('Ошибка при выполнении миграции:', error);
  } finally {
    await sequelize.close();
  }
}

updateRarity(); 