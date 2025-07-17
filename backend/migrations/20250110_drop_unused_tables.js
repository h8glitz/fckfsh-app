'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Удаляем таблицы в правильном порядке (сначала зависимые, потом основные)
    
    // Удаление таблицы PackItems (зависит от Packs)
    await queryInterface.dropTable('PackItems');
    
    // Удаление таблицы Packs
    await queryInterface.dropTable('Packs');
    
    // Удаление таблицы GameParticipants (зависит от Games)
    await queryInterface.dropTable('GameParticipants');
    
    // Удаление таблицы Games
    await queryInterface.dropTable('Games');
    
    // Удаление таблицы Friends
    await queryInterface.dropTable('Friends');
    
    console.log('Таблицы Packs, PackItems, Games, GameParticipants, Friends успешно удалены');
  },

  down: async (queryInterface, Sequelize) => {
    // Восстановление таблиц (в обратном порядке)
    
    // Восстановление таблицы Friends
    await queryInterface.createTable('Friends', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      userId: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      friendId: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      status: {
        type: Sequelize.ENUM('pending', 'accepted', 'rejected', 'blocked'),
        defaultValue: 'accepted',
      },
      isReferral: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
      }
    });
    
    // Восстановление таблицы Games
    await queryInterface.createTable('Games', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      name: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      description: {
        type: Sequelize.TEXT,
      },
      image: {
        type: Sequelize.STRING,
      },
      type: {
        type: Sequelize.ENUM('match', 'minigame', 'tournament'),
        allowNull: false,
      },
      status: {
        type: Sequelize.ENUM('upcoming', 'live', 'completed'),
        defaultValue: 'upcoming',
      },
      startTime: {
        type: Sequelize.DATE,
      },
      endTime: {
        type: Sequelize.DATE,
      },
      reward: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
      },
      participantsCount: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
      },
      maxParticipants: {
        type: Sequelize.INTEGER,
        defaultValue: 100,
      },
      createdBy: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      brandId: {
        type: Sequelize.INTEGER,
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
      }
    });
    
    // Восстановление таблицы GameParticipants
    await queryInterface.createTable('GameParticipants', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      userId: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      gameId: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      score: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
      },
      position: {
        type: Sequelize.INTEGER,
      },
      status: {
        type: Sequelize.ENUM('registered', 'playing', 'completed'),
        defaultValue: 'registered',
      },
      joinedAt: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW,
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
      }
    });
    
    // Восстановление таблицы Packs
    await queryInterface.createTable('Packs', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      name: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      description: {
        type: Sequelize.TEXT,
      },
      image: {
        type: Sequelize.STRING,
      },
      price: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      originalPrice: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
      },
      discount: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
      },
      rarity: {
        type: Sequelize.ENUM('common', 'rare', 'epic', 'legendary'),
        defaultValue: 'common',
      },
      brandId: {
        type: Sequelize.INTEGER,
      },
      isAvailable: {
        type: Sequelize.BOOLEAN,
        defaultValue: true,
      },
      isLimited: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
      },
      totalAvailable: {
        type: Sequelize.INTEGER,
        defaultValue: null,
      },
      remainingStock: {
        type: Sequelize.INTEGER,
        defaultValue: null,
      },
      startSalesDate: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW,
      },
      endSalesDate: {
        type: Sequelize.DATE,
        defaultValue: null,
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
      }
    });
    
    // Восстановление таблицы PackItems
    await queryInterface.createTable('PackItems', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      packId: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      itemId: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      quantity: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 1,
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
      }
    });
    
    console.log('Таблицы восстановлены');
  }
};