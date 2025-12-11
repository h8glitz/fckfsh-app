'use strict';

/**
 * Migration: Add Promotion Fields to BrandNews
 * Adds fields for promoting brand news to general news feed
 */

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Add isPromoted field
    await queryInterface.addColumn('BrandNews', 'isPromoted', {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      comment: 'Whether this news is promoted to general feed',
    });

    // Add promotedAt field
    await queryInterface.addColumn('BrandNews', 'promotedAt', {
      type: Sequelize.DATE,
      allowNull: true,
      comment: 'When this news was promoted',
    });

    // Add promotedBy field
    await queryInterface.addColumn('BrandNews', 'promotedBy', {
      type: Sequelize.INTEGER,
      allowNull: true,
      comment: 'Admin user ID who promoted this news',
    });

    // Add index for faster queries on promoted news
    await queryInterface.addIndex('BrandNews', ['isPromoted', 'promotedAt'], {
      name: 'idx_brandnews_promoted',
    });
  },

  down: async (queryInterface, Sequelize) => {
    // Remove index first
    await queryInterface.removeIndex('BrandNews', 'idx_brandnews_promoted');

    // Remove columns
    await queryInterface.removeColumn('BrandNews', 'promotedBy');
    await queryInterface.removeColumn('BrandNews', 'promotedAt');
    await queryInterface.removeColumn('BrandNews', 'isPromoted');
  },
};
