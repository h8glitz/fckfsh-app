'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    // Проверяем, есть ли уже столбцы lastTyperGame, lastMatchGame и lastGemFeverGame в таблице Users
    const tableInfo = await queryInterface.describeTable('Users');
    
    const columnsToAdd = {};
    
    if (!tableInfo.lastTyperGame) {
      columnsToAdd.lastTyperGame = {
        type: Sequelize.DATE,
        allowNull: true,
      };
    }
    
    if (!tableInfo.lastMatchGame) {
      columnsToAdd.lastMatchGame = {
        type: Sequelize.DATE,
        allowNull: true,
      };
    }
    
    if (!tableInfo.lastGemFeverGame) {
      columnsToAdd.lastGemFeverGame = {
        type: Sequelize.DATE,
        allowNull: true,
      };
    }
    
    // Добавляем столбцы только если их нет
    if (Object.keys(columnsToAdd).length > 0) {
      return queryInterface.addColumn('Users', Object.keys(columnsToAdd)[0], columnsToAdd[Object.keys(columnsToAdd)[0]])
        .then(() => {
          if (Object.keys(columnsToAdd).length > 1) {
            return queryInterface.addColumn('Users', Object.keys(columnsToAdd)[1], columnsToAdd[Object.keys(columnsToAdd)[1]]);
          }
          return Promise.resolve();
        })
        .then(() => {
          if (Object.keys(columnsToAdd).length > 2) {
            return queryInterface.addColumn('Users', Object.keys(columnsToAdd)[2], columnsToAdd[Object.keys(columnsToAdd)[2]]);
          }
          return Promise.resolve();
        });
    }
    
    return Promise.resolve();
  },

  async down(queryInterface, Sequelize) {
    // Проверяем, есть ли столбцы, которые нужно удалить
    const tableInfo = await queryInterface.describeTable('Users');
    
    const columnsToDrop = [];
    
    if (tableInfo.lastTyperGame) {
      columnsToDrop.push('lastTyperGame');
    }
    
    if (tableInfo.lastMatchGame) {
      columnsToDrop.push('lastMatchGame');
    }
    
    if (tableInfo.lastGemFeverGame) {
      columnsToDrop.push('lastGemFeverGame');
    }
    
    // Удаляем столбцы если они есть
    if (columnsToDrop.length > 0) {
      return queryInterface.removeColumn('Users', columnsToDrop[0])
        .then(() => {
          if (columnsToDrop.length > 1) {
            return queryInterface.removeColumn('Users', columnsToDrop[1]);
          }
          return Promise.resolve();
        })
        .then(() => {
          if (columnsToDrop.length > 2) {
            return queryInterface.removeColumn('Users', columnsToDrop[2]);
          }
          return Promise.resolve();
        });
    }
    
    return Promise.resolve();
  }
}; 