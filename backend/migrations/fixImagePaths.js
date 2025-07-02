require('dotenv').config();
const { News } = require('../models');
const sequelize = require('../config/db');

/**
 * Миграция для исправления путей к изображениям в базе данных.
 * Добавляет префикс /uploads к путям, начинающимся с /news/
 */
async function fixImagePaths() {
  try {
    // Проверка соединения с базой данных
    await sequelize.authenticate();
    console.log('Соединение с базой данных установлено успешно.');

    // Получение всех новостей
    const news = await News.findAll();
    console.log(`Всего новостей в базе: ${news.length}`);
    
    let updatedCount = 0;
    
    // Обновление путей к изображениям
    for (const item of news) {
      if (item.image && item.image.startsWith('/news/')) {
        const newPath = `/uploads${item.image}`;
        console.log(`Новость #${item.id}: изменение пути с ${item.image} на ${newPath}`);
        
        item.image = newPath;
        await item.save();
        updatedCount++;
      }
    }
    
    console.log(`Миграция завершена. Обновлено записей: ${updatedCount}`);
    process.exit(0);
  } catch (error) {
    console.error('Ошибка при выполнении миграции:', error);
    process.exit(1);
  }
}

// Запуск миграции
fixImagePaths(); 