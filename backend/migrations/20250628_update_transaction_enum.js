'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Обновляем enum для типов транзакций, добавляя show_reward
    await queryInterface.sequelize.query(`
      ALTER TYPE "enum_Transactions_type" ADD VALUE 'show_reward';
    `);
  },

  down: async (queryInterface, Sequelize) => {
    // Откат невозможен для enum в PostgreSQL без пересоздания типа
    // В случае необходимости отката нужно будет пересоздать таблицу
    console.log('Rollback for enum modification is not supported');
  }
};