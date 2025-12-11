const sequelize = require('../config/db');
const User = require('./User');
const Brand = require('./Brand');
const BrandMember = require('./BrandMember');
const BrandInvite = require('./BrandInvite');
const BrandNews = require('./BrandNews');
const BrandNewsView = require('./BrandNewsView');
const BrandSubscription = require('./BrandSubscription');

const News = require('./News');
const NewsNoApprove = require('./NewsNoApprove');
const Item = require('./Item');
const UserItem = require('./UserItem');

const Exchange = require('./Exchange');
const Transaction = require('./Transaction');

const ItemHistory = require('./ItemHistory');
const Trade = require('./Trade');
const TradeItem = require('./TradeItem');
const Comment = require('./Comment');
const NewsLike = require('./NewsLike');
const Show = require('./Show');
const ShowParticipation = require('./ShowParticipation');
const ShowStage = require('./ShowStage');
const NewsView = require('./NewsView');
const Referral = require('./Referral');
const Shop = require('./Shop');

// Daily Rewards models
const DailyReward = require('./DailyReward');
const UserStreak = require('./UserStreak');

// S3 Storage models (added for S3 migration)
const File = require('./File');
const MigrationCheckpoint = require('./MigrationCheckpoint');
const FileQueue = require('./FileQueue');

// Связи между User и Brand через BrandMember
User.belongsToMany(Brand, { through: BrandMember, foreignKey: 'userId' });
Brand.belongsToMany(User, { through: BrandMember, foreignKey: 'brandId' });
Brand.hasMany(BrandMember, { foreignKey: 'brandId' });
BrandMember.belongsTo(Brand, { foreignKey: 'brandId' });
User.hasMany(BrandMember, { foreignKey: 'userId' });
BrandMember.belongsTo(User, { foreignKey: 'userId' });

// Связи для BrandInvite
Brand.hasMany(BrandInvite, { foreignKey: 'brandId' });
BrandInvite.belongsTo(Brand, { foreignKey: 'brandId' });
User.hasMany(BrandInvite, { foreignKey: 'userId', as: 'receivedInvites' });
BrandInvite.belongsTo(User, { foreignKey: 'userId', as: 'invitedUser' });
User.hasMany(BrandInvite, { foreignKey: 'inviterId', as: 'sentInvites' });
BrandInvite.belongsTo(User, { foreignKey: 'inviterId', as: 'inviter' });

// Связи для News
User.hasMany(News, { foreignKey: 'createdBy' });
News.belongsTo(User, { foreignKey: 'createdBy', as: 'creator' });
News.belongsTo(Brand, { foreignKey: 'brandId' });
News.hasMany(NewsLike, { foreignKey: 'newsId' });
News.hasMany(NewsView, { foreignKey: 'newsId' });

// Связи для NewsNoApprove
User.hasMany(NewsNoApprove, { foreignKey: 'createdBy' });
NewsNoApprove.belongsTo(User, { foreignKey: 'createdBy', as: 'creator' });
Brand.hasMany(NewsNoApprove, { foreignKey: 'brandId' });
NewsNoApprove.belongsTo(Brand, { foreignKey: 'brandId' });

// Связи для BrandNews
Brand.hasMany(BrandNews, { foreignKey: 'brandId' });
BrandNews.belongsTo(Brand, { foreignKey: 'brandId', as: 'brand' });
User.hasMany(BrandNews, { foreignKey: 'createdBy', as: 'createdBrandNews' });
BrandNews.belongsTo(User, { foreignKey: 'createdBy', as: 'creator' });
User.hasMany(BrandNews, { foreignKey: 'approvedBy', as: 'approvedBrandNews' });
BrandNews.belongsTo(User, { foreignKey: 'approvedBy', as: 'approver' });

// Связи для BrandSubscription
User.hasMany(BrandSubscription, { foreignKey: 'userId' });
BrandSubscription.belongsTo(User, { foreignKey: 'userId' });
Brand.hasMany(BrandSubscription, { foreignKey: 'brandId' });
BrandSubscription.belongsTo(Brand, { foreignKey: 'brandId' });

// Связи для Comment
User.hasMany(Comment, { foreignKey: 'userId' });
Comment.belongsTo(User, { foreignKey: 'userId' });
News.hasMany(Comment, { foreignKey: 'newsId' });
Comment.belongsTo(News, { foreignKey: 'newsId' });
Comment.hasMany(Comment, { foreignKey: 'parentId', as: 'replies' });
Comment.belongsTo(Comment, { foreignKey: 'parentId', as: 'parentComment' });

// Связи для NewsLike
User.hasMany(NewsLike, { foreignKey: 'userId' });
NewsLike.belongsTo(User, { foreignKey: 'userId' });
News.hasMany(NewsLike, { foreignKey: 'newsId' });
NewsLike.belongsTo(News, { foreignKey: 'newsId' });

// Связи для Item
// Связи с брендами удалены
// Brand.hasMany(Item, { foreignKey: 'brandId' });
// Item.belongsTo(Brand, { foreignKey: 'brandId' });

// Связи между User и Item через UserItem
User.belongsToMany(Item, { through: UserItem, foreignKey: 'userId' });
Item.belongsToMany(User, { through: UserItem, foreignKey: 'itemId' });
User.hasMany(UserItem, { foreignKey: 'userId' });
UserItem.belongsTo(User, { foreignKey: 'userId' });
Item.hasMany(UserItem, { foreignKey: 'itemId' });
UserItem.belongsTo(Item, { foreignKey: 'itemId' });

// Связи для реферальной системы
User.hasMany(User, { as: 'referrals', foreignKey: 'referredBy' });
User.belongsTo(User, { as: 'referrer', foreignKey: 'referredBy' });

// Связи для Referral
User.hasMany(Referral, { foreignKey: 'referrerId', as: 'myReferrals' });
Referral.belongsTo(User, { foreignKey: 'referrerId', as: 'referrer' });
User.hasMany(Referral, { foreignKey: 'referredUserId', as: 'referralRecord' });
Referral.belongsTo(User, { foreignKey: 'referredUserId', as: 'referredUser' });

// Связи для Exchange
User.hasMany(Exchange, { foreignKey: 'sellerId' });
Exchange.belongsTo(User, { foreignKey: 'sellerId' });
Item.hasMany(Exchange, { foreignKey: 'itemId' });
Exchange.belongsTo(Item, { foreignKey: 'itemId' });

// Связи для Transaction
User.hasMany(Transaction, { foreignKey: 'userId' });
Transaction.belongsTo(User, { foreignKey: 'userId' });
User.hasMany(Transaction, { foreignKey: 'targetUserId', as: 'receivedTransactions' });
Transaction.belongsTo(User, { foreignKey: 'targetUserId', as: 'targetUser' });
Item.hasMany(Transaction, { foreignKey: 'itemId' });
Transaction.belongsTo(Item, { foreignKey: 'itemId' });
Brand.hasMany(Transaction, { foreignKey: 'brandId' });
Transaction.belongsTo(Brand, { foreignKey: 'brandId' });

// Связи для ItemHistory
Item.hasMany(ItemHistory, { foreignKey: 'itemId' });
ItemHistory.belongsTo(Item, { foreignKey: 'itemId' });
User.hasMany(ItemHistory, { foreignKey: 'userId' });
ItemHistory.belongsTo(User, { foreignKey: 'userId' });
User.hasMany(ItemHistory, { foreignKey: 'relatedUserId', as: 'relatedItemHistories' });
ItemHistory.belongsTo(User, { foreignKey: 'relatedUserId', as: 'relatedUser' });
Item.hasMany(ItemHistory, { foreignKey: 'relatedItemId', as: 'relatedItemHistories' });
ItemHistory.belongsTo(Item, { foreignKey: 'relatedItemId', as: 'relatedItem' });
Transaction.hasMany(ItemHistory, { foreignKey: 'transactionId' });
ItemHistory.belongsTo(Transaction, { foreignKey: 'transactionId' });

// Связи для Trade
User.hasMany(Trade, { foreignKey: 'initiatorId', as: 'initiatedTrades' });
Trade.belongsTo(User, { foreignKey: 'initiatorId', as: 'initiator' });
User.hasMany(Trade, { foreignKey: 'receiverId', as: 'receivedTrades' });
Trade.belongsTo(User, { foreignKey: 'receiverId', as: 'receiver' });

// Связи для TradeItem
Trade.hasMany(TradeItem, { foreignKey: 'tradeId' });
TradeItem.belongsTo(Trade, { foreignKey: 'tradeId' });
User.hasMany(TradeItem, { foreignKey: 'userId' });
TradeItem.belongsTo(User, { foreignKey: 'userId' });
UserItem.hasOne(TradeItem, { foreignKey: 'userItemId' });
TradeItem.belongsTo(UserItem, { foreignKey: 'userItemId' });

// Связи для Show
Show.hasMany(ShowStage, { foreignKey: 'showId' });
ShowStage.belongsTo(Show, { foreignKey: 'showId' });

// Связи для ShowParticipation
User.hasMany(ShowParticipation, { foreignKey: 'userId' });
ShowParticipation.belongsTo(User, { foreignKey: 'userId' });
Show.hasMany(ShowParticipation, { foreignKey: 'showId' });
ShowParticipation.belongsTo(Show, { foreignKey: 'showId' });

// Связи для Daily Rewards
User.hasOne(UserStreak, { foreignKey: 'user_id', as: 'streak' });
UserStreak.belongsTo(User, { foreignKey: 'user_id' });
DailyReward.hasMany(UserStreak, { foreignKey: 'selected_reward_id' });
UserStreak.belongsTo(DailyReward, { foreignKey: 'selected_reward_id', as: 'selectedReward' });

// Связь для Shop
Shop.belongsTo(Item, { foreignKey: 'itemId', as: 'item' });
Item.hasMany(Shop, { foreignKey: 'itemId' });

// Связи для Daily Rewards
User.hasOne(UserStreak, { foreignKey: 'user_id' });
UserStreak.belongsTo(User, { foreignKey: 'user_id' });
DailyReward.hasMany(UserStreak, { foreignKey: 'selected_reward_id' });
UserStreak.belongsTo(DailyReward, { foreignKey: 'selected_reward_id' });

// S3 File associations (call associate methods)
const models = {
  User,
  Brand,
  News,
  Item,
  File,
  MigrationCheckpoint,
  FileQueue,
  BrandMember,
  BrandInvite,
  NewsNoApprove,
  UserItem,
  Exchange,
  Transaction,
  ItemHistory,
  Trade,
  TradeItem,
  Comment,
  NewsLike,
  Show,
  ShowParticipation,
  ShowStage,
  NewsView,
  Referral,
  Shop,
  DailyReward,
  UserStreak,
};

// Initialize S3 file associations
if (User.associate) User.associate(models);
if (Brand.associate) Brand.associate(models);
if (News.associate) News.associate(models);
if (Item.associate) Item.associate(models);
if (Show.associate) Show.associate(models);
if (File.associate) File.associate(models);

module.exports = {
  User,
  Brand,
  BrandMember,
  BrandInvite,
  BrandNews,
  BrandNewsView,
  BrandSubscription,

  News,
  NewsNoApprove,
  Item,
  UserItem,

  Exchange,
  Transaction,

  ItemHistory,
  Trade,
  TradeItem,
  Comment,
  NewsLike,
  Show,
  ShowParticipation,
  ShowStage,
  NewsView,
  Referral,
  Shop,

  // Daily Rewards models
  DailyReward,
  UserStreak,

  // S3 Storage models
  File,
  MigrationCheckpoint,
  FileQueue,

  sequelize,
};
