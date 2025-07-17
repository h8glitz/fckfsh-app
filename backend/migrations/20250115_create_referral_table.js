'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('Referrals', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      referrerId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'Users',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      referredUserId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'Users',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      status: {
        type: Sequelize.ENUM('active', 'inactive', 'blocked'),
        allowNull: false,
        defaultValue: 'active'
      },
      totalEarnings: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0
      },
      lastPayoutDate: {
        type: Sequelize.DATE,
        allowNull: true
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      }
    });

    // Добавляем индексы для оптимизации запросов
    await queryInterface.addIndex('Referrals', ['referrerId']);
    await queryInterface.addIndex('Referrals', ['referredUserId']);
    await queryInterface.addIndex('Referrals', ['status']);
    
    // Добавляем уникальный индекс для предотвращения дублирования
    await queryInterface.addIndex('Referrals', ['referredUserId'], {
      unique: true,
      name: 'unique_referred_user'
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('Referrals');
  }
};