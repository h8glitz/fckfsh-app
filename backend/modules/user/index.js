/**
 * User Module
 * 
 * Handles user management, balance operations, and referral system.
 * Manages user profiles, inventory, transactions, and referrals.
 * 
 * Public Interface: Exports user service functions and routes.
 */

const userService = require('./services/userService');
const userBalanceService = require('./services/userBalanceService');
const referralService = require('./services/referralService');

// Routes
const userRoutes = require('./routes/userRoutes');
const userItemRoutes = require('./routes/userItemRoutes');
const referralRoutes = require('./routes/referralRoutes');

module.exports = {
  // User management functions
  searchUsers: userService.searchUsers,
  getUser: userService.getUser,
  updateUser: userService.updateUser,
  banUser: userService.banUser,
  unbanUser: userService.unbanUser,
  deleteUser: userService.deleteUser,
  changeUserRole: userService.changeUserRole,
  getUserStats: userService.getUserStats,
  
  // Balance operations
  getUserBalance: userBalanceService.getUserBalance,
  addBalance: userBalanceService.addBalance,
  deductBalance: userBalanceService.deductBalance,
  transferBalance: userBalanceService.transferBalance,
  getTransactionHistory: userBalanceService.getTransactionHistory,
  
  // Referral system
  generateReferralCode: referralService.generateReferralCode,
  getOrCreateReferralCode: referralService.getOrCreateReferralCode,
  getUserReferrals: referralService.getUserReferrals,
  calculateReferralEarnings: referralService.calculateReferralEarnings,
  getReferralStats: referralService.getReferralStats,
  applyReferralCode: referralService.applyReferralCode,
  
  // Routes for server.js registration
  routes: {
    users: userRoutes,
    userItems: userItemRoutes,
    referral: referralRoutes,
  },
};

