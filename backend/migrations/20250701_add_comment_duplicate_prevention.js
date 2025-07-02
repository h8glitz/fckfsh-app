'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Добавляем составной индекс для предотвращения дублирования комментариев
    // Индекс на комбинацию: newsId, userId, content (первые 255 символов), parentId, createdAt
    await queryInterface.addIndex('Comments', {
      fields: [
        'newsId',
        'userId', 
        { name: 'content', length: 255 }, // Ограничиваем длину для индекса
        'parentId',
        'createdAt'
      ],
      name: 'comments_duplicate_prevention_idx',
      unique: false // Не делаем уникальным, так как пользователь может написать одинаковые комментарии через время
    });

    // Добавляем индекс для быстрого поиска недавних комментариев пользователя
    await queryInterface.addIndex('Comments', {
      fields: ['userId', 'newsId', 'createdAt'],
      name: 'comments_user_news_time_idx'
    });
  },

  down: async (queryInterface, Sequelize) => {
    // Удаляем созданные индексы
    await queryInterface.removeIndex('Comments', 'comments_duplicate_prevention_idx');
    await queryInterface.removeIndex('Comments', 'comments_user_news_time_idx');
  }
};