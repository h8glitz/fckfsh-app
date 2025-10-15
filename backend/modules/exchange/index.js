/**
 * Exchange Module
 * 
 * Handles item trading system including trade creation, acceptance/rejection, and real-time WebSocket notifications.
 * Business domain module for item exchange features.
 * 
 * Public Interface: Exports trade service functions, routes, and WebSocket initialization.
 */

const tradeController = require('./controllers/tradeController');
const TradeService = require('./services/tradeService');
const { initializeTradeSocket, notifyNewTrade, notifyTradeStatusUpdate } = require('./sockets/tradeSocket');

// Routes
const tradeRoutes = require('./routes/tradeRoutes');

module.exports = {
  // Trade operations
  createTrade: TradeService.createTrade,
  acceptTrade: TradeService.acceptTrade,
  rejectTrade: TradeService.rejectTrade,
  cancelTrade: TradeService.cancelTrade,
  getUserTrades: TradeService.getUserTrades,
  getTradeById: TradeService.getTradeById,
  
  // WebSocket operations
  initializeSocket: initializeTradeSocket,
  notifyNewTrade,
  notifyTradeStatusUpdate,
  
  // Routes for server.js registration
  routes: tradeRoutes,
};

