'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.renameTable('Shops', 'Shop');
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.renameTable('Shop', 'shops');
  },
};
