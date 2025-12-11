/**
 * Database Module
 *
 * Owns all Sequelize models, migrations, and database configuration.
 * All other modules depend on this module for data access.
 *
 * Public Interface: Exports all models and Sequelize instance.
 */

const models = require('./models');
const sequelize = models.sequelize;

module.exports = {
  // All models object
  models,

  // Sequelize instance
  sequelize,

  // Individual model exports for convenience
  User: models.User,
  Brand: models.Brand,
  BrandMember: models.BrandMember,
  BrandInvite: models.BrandInvite,
  BrandNews: models.BrandNews,
  Item: models.Item,
  UserItem: models.UserItem,
  Shop: models.Shop,
  News: models.News,
  NewsLike: models.NewsLike,
  NewsView: models.NewsView,
  NewsNoApprove: models.NewsNoApprove,
  Comment: models.Comment,
  Show: models.Show,
  ShowParticipation: models.ShowParticipation,
  ShowStage: models.ShowStage,
  Trade: models.Trade,
  TradeItem: models.TradeItem,
  Exchange: models.Exchange,
  File: models.File,
  FileQueue: models.FileQueue,
  MigrationCheckpoint: models.MigrationCheckpoint,
  Referral: models.Referral,
  Transaction: models.Transaction,
  ItemHistory: models.ItemHistory,
  DailyReward: models.DailyReward,
  UserStreak: models.UserStreak,
};
