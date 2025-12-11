'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Create daily_rewards table
    await queryInterface.createTable('daily_rewards', {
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
        type: Sequelize.STRING,
        allowNull: false,
      },
      days_required: {
        type: Sequelize.INTEGER,
        allowNull: false,
        unique: true,
      },
      glams_reward: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
      },
      sapphires_reward: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
      },
      is_active: {
        type: Sequelize.BOOLEAN,
        defaultValue: true,
      },
      created_at: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW,
      },
      updated_at: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW,
      },
    });

    // Create user_streaks table
    await queryInterface.createTable('user_streaks', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      user_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      selected_reward_id: {
        type: Sequelize.INTEGER,
        references: {
          model: 'daily_rewards',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      current_streak: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
      },
      last_checkin: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      total_checkins: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
      },
      forgive_used: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
      },
      reward_claimed: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
      },
      streak_started_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      created_at: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW,
      },
      updated_at: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW,
      },
    });

    // Add index for user_id
    await queryInterface.addIndex('user_streaks', {
      fields: ['user_id'],
      unique: true,
    });

    // Insert default rewards
    await queryInterface.bulkInsert('daily_rewards', [
      {
        name: '3 Day Streak',
        description: 'Complete 3 days in a row',
        days_required: 3,
        glams_reward: 150,
        sapphires_reward: 0,
        is_active: true,
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        name: '7 Day Streak',
        description: 'Complete 7 days in a row',
        days_required: 7,
        glams_reward: 0,
        sapphires_reward: 40,
        is_active: true,
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        name: '21 Day Streak',
        description: 'Complete 21 days in a row',
        days_required: 21,
        glams_reward: 150,
        sapphires_reward: 120,
        is_active: true,
        created_at: new Date(),
        updated_at: new Date(),
      },
    ]);
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('user_streaks');
    await queryInterface.dropTable('daily_rewards');
  },
};