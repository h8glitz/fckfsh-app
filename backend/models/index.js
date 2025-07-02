const sequelize = require('../config/db');
const User = require('./User');
const Brand = require('./Brand');
const BrandMember = require('./BrandMember');
const BrandInvite = require('./BrandInvite');
const Game = require('./Game');
const GameParticipant = require('./GameParticipant');
const News = require('./News');
const NewsNoApprove = require('./NewsNoApprove');
const Item = require('./Item');
const UserItem = require('./UserItem');
const Friend = require('./Friend');
const Exchange = require('./Exchange');
const Transaction = require('./Transaction');
const Pack = require('./Pack');
const PackItem = require('./PackItem');
const ItemHistory = require('./ItemHistory');
const Trade = require('./Trade');
const TradeItem = require('./TradeItem');
const Comment = require('./Comment');
const NewsLike = require('./NewsLike');
const Show = require('./Show');
const ShowParticipation = require('./ShowParticipation');
const ShowStage = require('./ShowStage');
const NewsView = require('./NewsView');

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

// Связи для Game
User.hasMany(Game, { foreignKey: 'createdBy' });
Game.belongsTo(User, { foreignKey: 'createdBy' });
Brand.hasMany(Game, { foreignKey: 'brandId' });
Game.belongsTo(Brand, { foreignKey: 'brandId' });

// Связи между User и Game через GameParticipant
User.belongsToMany(Game, { through: GameParticipant, foreignKey: 'userId' });
Game.belongsToMany(User, { through: GameParticipant, foreignKey: 'gameId' });
Game.hasMany(GameParticipant, { foreignKey: 'gameId' });
GameParticipant.belongsTo(Game, { foreignKey: 'gameId' });
User.hasMany(GameParticipant, { foreignKey: 'userId' });
GameParticipant.belongsTo(User, { foreignKey: 'userId' });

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

// Связи для Friend
User.belongsToMany(User, { through: Friend, as: 'friends', foreignKey: 'userId', otherKey: 'friendId' });
User.belongsToMany(User, { through: Friend, as: 'friendsOf', foreignKey: 'friendId', otherKey: 'userId' });

// Прямые связи для Friend модели
User.hasMany(Friend, { foreignKey: 'userId', as: 'userFriends' });
Friend.belongsTo(User, { foreignKey: 'userId', as: 'user' });
User.hasMany(Friend, { foreignKey: 'friendId', as: 'friendOf' });
Friend.belongsTo(User, { foreignKey: 'friendId', as: 'friend' });

// Связи для реферальной системы
User.hasMany(User, { as: 'referrals', foreignKey: 'referredBy' });
User.belongsTo(User, { as: 'referrer', foreignKey: 'referredBy' });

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
Game.hasMany(Transaction, { foreignKey: 'gameId' });
Transaction.belongsTo(Game, { foreignKey: 'gameId' });

// Связи для Pack
Brand.hasMany(Pack, { foreignKey: 'brandId' });
Pack.belongsTo(Brand, { foreignKey: 'brandId' });

// Связи между Pack и Item через PackItem
Pack.belongsToMany(Item, { through: PackItem, foreignKey: 'packId' });
Item.belongsToMany(Pack, { through: PackItem, foreignKey: 'itemId' });
Pack.hasMany(PackItem, { foreignKey: 'packId' });
PackItem.belongsTo(Pack, { foreignKey: 'packId' });
Item.hasMany(PackItem, { foreignKey: 'itemId' });
PackItem.belongsTo(Item, { foreignKey: 'itemId' });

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

module.exports = {
  User,
  Brand,
  BrandMember,
  BrandInvite,
  Game,
  GameParticipant,
  News,
  NewsNoApprove,
  Item,
  UserItem,
  Friend,
  Exchange,
  Transaction,
  Pack,
  PackItem,
  ItemHistory,
  Trade,
  TradeItem,
  Comment,
  NewsLike,
  Show,
  ShowParticipation,
  ShowStage,
  NewsView,
  sequelize
};