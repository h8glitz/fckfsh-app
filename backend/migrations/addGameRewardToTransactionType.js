'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    // Добавляем новое значение в ENUM типа транзакции
    return queryInterface.sequelize.query(`
      ALTER TYPE "enum_Transactions_type" ADD VALUE IF NOT EXISTS 'game_reward';
    `);
  },

  async down(queryInterface, Sequelize) {
    // Нельзя удалить значение из ENUM в PostgreSQL
    console.log('Cannot remove ENUM value in PostgreSQL');
    return Promise.resolve();
  }
}; 