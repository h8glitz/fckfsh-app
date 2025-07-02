'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    // Добавляем поле lastClaimed в таблицу Users
    await queryInterface.addColumn('Users', 'lastClaimed', {
      type: Sequelize.DATE,
      allowNull: true,
      after: 'lastReferralPayoutDate'
    });
  },

  async down (queryInterface, Sequelize) {
    // Удаляем поле lastClaimed при откате миграции
    await queryInterface.removeColumn('Users', 'lastClaimed');
  }
};
