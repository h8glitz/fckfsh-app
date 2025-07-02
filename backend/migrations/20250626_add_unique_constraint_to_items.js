'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Сначала удаляем дубликаты, если они есть
    await queryInterface.sequelize.query(`
      DELETE FROM "Items" 
      WHERE id NOT IN (
        SELECT MIN(id) 
        FROM "Items" 
        GROUP BY name
      );
    `);
    
    // Добавляем ограничение уникальности
    await queryInterface.addConstraint('Items', {
      fields: ['name'],
      type: 'unique',
      name: 'Items_name_unique'
    });
    
    // Добавляем проверку длины названия
    await queryInterface.addConstraint('Items', {
      fields: ['name'],
      type: 'check',
      name: 'Items_name_length_check',
      where: {
        [Sequelize.Op.and]: [
          Sequelize.where(Sequelize.fn('LENGTH', Sequelize.col('name')), '>', 0),
          Sequelize.where(Sequelize.fn('LENGTH', Sequelize.col('name')), '<=', 255)
        ]
      }
    });
  },

  down: async (queryInterface, Sequelize) => {
    // Удаляем ограничения
    await queryInterface.removeConstraint('Items', 'Items_name_unique');
    await queryInterface.removeConstraint('Items', 'Items_name_length_check');
  }
};