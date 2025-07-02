const { DataTypes } = require('sequelize');

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Создаем таблицу Shows
    await queryInterface.createTable('Shows', {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      brand: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      description: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      requiredLevel: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1,
      },
      totalStages: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 5,
      },
      stageTimeMinutes: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 3,
      },
      waitTimeMinutes: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1,
      },
      rewardCoins: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      backgroundImage: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      brandIcon: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      isActive: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },
      maxAttemptsPerStage: {
        type: DataTypes.INTEGER,
        defaultValue: 3,
      },
      cooldownHours: {
        type: DataTypes.INTEGER,
        defaultValue: 24,
      },
      createdAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      updatedAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
    });

    // Создаем таблицу ShowStages
    await queryInterface.createTable('ShowStages', {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      showId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: 'Shows',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      stageNumber: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      title: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      hasCaptcha: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      captchaType: {
        type: DataTypes.ENUM('button_color', 'math', 'image_select'),
        defaultValue: 'button_color',
      },
      timeMinutes: {
        type: DataTypes.INTEGER,
        defaultValue: 3,
      },
      waitTimeMinutes: {
        type: DataTypes.INTEGER,
        defaultValue: 1,
      },
      createdAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      updatedAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
    });

    // Создаем таблицу ShowParticipations
    await queryInterface.createTable('ShowParticipations', {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: 'Users',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      showId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: 'Shows',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      currentStage: {
        type: DataTypes.INTEGER,
        defaultValue: 1,
      },
      status: {
        type: DataTypes.ENUM('active', 'completed', 'failed', 'abandoned'),
        defaultValue: 'active',
      },
      stageStartTime: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      stageEndTime: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      completedStages: {
        type: DataTypes.JSON,
        defaultValue: '[]',
      },
      totalTimeSpent: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
      },
      rewardClaimed: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      lastActivityTime: {
        type: DataTypes.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      attemptsCount: {
        type: DataTypes.INTEGER,
        defaultValue: 1,
      },
      createdAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      updatedAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
    });

    // Добавляем индексы
    await queryInterface.addIndex('ShowStages', ['showId', 'stageNumber'], {
      unique: true,
      name: 'show_stage_unique',
    });

    await queryInterface.addIndex('ShowParticipations', ['userId', 'showId'], {
      name: 'user_show_participation',
    });

    await queryInterface.addIndex('ShowParticipations', ['status'], {
      name: 'participation_status',
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('ShowParticipations');
    await queryInterface.dropTable('ShowStages');
    await queryInterface.dropTable('Shows');
  },
};