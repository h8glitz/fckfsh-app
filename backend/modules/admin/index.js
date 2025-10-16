/**
 * Admin Module
 * 
 * Handles administrative operations including user management, show administration, and system statistics.
 * Administrative module with role-based access control.
 * 
 * Public Interface: Exports admin service functions and routes.
 */

const adminUserController = require('./controllers/adminUserController');
const adminShowController = require('./controllers/adminShowController');
const AdminUserService = require('./services/adminUserService');
const AdminShowService = require('./services/adminShowService');

// Routes
const adminRoutes = require('./routes/adminRoutes');
const adminUserRoutes = require('./routes/adminUserRoutes');

module.exports = {
  // User management
  getAllUsers: AdminUserService.getAllUsers,
  getUserStats: AdminUserService.getUserStats,
  banUser: AdminUserService.banUser,
  unbanUser: AdminUserService.unbanUser,
  deleteUser: AdminUserService.deleteUser,
  changeUserRole: AdminUserService.changeUserRole,
  adjustUserBalance: AdminUserService.adjustUserBalance,
  
  // Show management
  getAllShows: AdminShowService.getAllShows,
  createShow: AdminShowService.createShow,
  updateShow: AdminShowService.updateShow,
  deleteShow: AdminShowService.deleteShow,
  activateShow: AdminShowService.activateShow,
  completeShow: AdminShowService.completeShow,
  getShowStats: AdminShowService.getShowStats,
  
  // Routes for server.js registration
  routes: adminRoutes,
  userRoutes: adminUserRoutes,
};

