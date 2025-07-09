'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    // Добавляем поле isDetailedView в таблицу NewsViews
    await queryInterface.addColumn('NewsViews', 'isDetailedView', {
      type: Sequelize.BOOLEAN,
      defaultValue: false,
      allowNull: false
    });
  },

  async down (queryInterface, Sequelize) {
    // Удаляем поле isDetailedView из таблицы NewsViews
    await queryInterface.removeColumn('NewsViews', 'isDetailedView');
  }
};
