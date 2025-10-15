/**
 * Item Module
 * 
 * Handles item catalog, user inventory, and game mechanics.
 * Business domain module for fashion items and games.
 * 
 * Public Interface: Exports item service functions and routes.
 */

const itemController = require('./controllers/itemController');
const gamesController = require('./controllers/gamesController');
const ItemService = require('./services/itemService');
const ItemHistoryService = require('./services/itemHistoryService');

// Routes
const gameRoutes = require('./routes/gameRoutes');

module.exports = {
  // Item operations
  getAllItems: ItemService.getAllItems,
  getItemById: ItemService.getItemById,
  getUserItems: ItemService.getUserItems,
  
  // Item history
  logAcquisition: ItemHistoryService.logAcquisition,
  logTransfer: ItemHistoryService.logTransfer,
  getItemHistory: ItemHistoryService.getItemHistory,
  getUserHistory: ItemHistoryService.getUserHistory,
  
  // Game mechanics (from gamesController)
  getGameCooldowns: gamesController.getGameCooldowns,
  startMiniGame: gamesController.startMiniGame,
  finishMiniGame: gamesController.finishMiniGame,
  
  // Routes for server.js registration
  routes: gameRoutes,
};

