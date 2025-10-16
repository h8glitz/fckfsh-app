/**
 * Auth Module
 * 
 * Handles authentication and authorization for the application.
 * Supports Telegram OAuth, JWT tokens, and user session management.
 * 
 * Public Interface: Exports auth service functions and routes.
 */

const authService = require('./services/authService');
const authRoutes = require('./routes/authRoutes');

module.exports = {
  // Service functions for other modules
  loginWithTelegram: authService.loginWithTelegram,
  getUserProfile: authService.getUserProfile,
  updateUserProfile: authService.updateUserProfile,
  getUserFriends: authService.getUserFriends,
  generateToken: authService.generateToken,
  verifyToken: authService.verifyToken,
  createUserResponse: authService.createUserResponse,
  
  // Routes for server.js registration
  routes: authRoutes,
};

