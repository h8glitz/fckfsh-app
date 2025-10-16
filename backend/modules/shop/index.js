/**
 * Shop Module
 * 
 * Handles shop operations, item purchases, and Telegram Stars payment integration.
 * Business domain module for e-commerce functionality.
 * 
 * Public Interface: Exports shop service functions and routes.
 */

const shopController = require('./controllers/shopController');
const ShopService = require('./services/shopService');
const TransactionService = require('./services/transactionService');

// Routes
const shopRoutes = require('./routes/shopRoutes');

module.exports = {
  // Shop operations
  getShopListings: ShopService.getShopListings,
  updateShop: ShopService.updateShop,
  
  // Transaction operations
  createTransaction: TransactionService.createTransaction,
  getUserTransactions: TransactionService.getUserTransactions,
  getTransactionById: TransactionService.getTransactionById,
  canAfford: TransactionService.canAfford,
  
  // Controller functions (for direct use)
  getShopItems: shopController.getShopItems,
  getShopStatus: shopController.getShopStatus,
  forceUpdateShop: shopController.forceUpdateShop,
  createStarsInvoice: shopController.createStarsInvoice,
  handleStarsWebhook: shopController.handleStarsWebhook,
  getStarsPackages: shopController.getStarsPackages,
  
  // Routes for server.js registration
  routes: shopRoutes,
};

