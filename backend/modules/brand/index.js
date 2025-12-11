/**
 * Brand Module
 *
 * Handles brand management, member operations, and invitations.
 * Business domain module for fashion brand functionality.
 *
 * Public Interface: Exports brand service functions and routes.
 */

const BrandService = require('./services/BrandService');
const BrandMemberService = require('./services/BrandMemberService');
const BrandInviteService = require('./services/BrandInviteService');

// Routes
const brandRoutes = require('./routes/brandRoutes');
const brandNewsRoutes = require('./routes/brandNewsRoutes');

module.exports = {
  // Brand CRUD operations
  getAllBrands: BrandService.getAllBrands,
  getBrandById: BrandService.getBrandById,
  createBrand: BrandService.createBrand,
  updateBrand: BrandService.updateBrand,
  deleteBrand: BrandService.deleteBrand,
  getUserBrands: BrandService.getUserBrands,
  getBrandStats: BrandService.getBrandStats,

  // Brand member operations
  getBrandMembers: BrandMemberService.getBrandMembers,
  changeMemberRole: BrandMemberService.changeMemberRole,
  removeMember: BrandMemberService.removeMember,
  checkAccess: BrandMemberService.checkAccess,

  // Brand invite operations
  inviteUser: BrandInviteService.inviteUser,
  sendJoinRequest: BrandInviteService.sendJoinRequest,
  acceptInvite: BrandInviteService.acceptInvite,
  rejectInvite: BrandInviteService.rejectInvite,
  cancelInvite: BrandInviteService.cancelInvite,
  getInvites: BrandInviteService.getInvites,
  getPendingInvites: BrandInviteService.getPendingInvites,

  // Routes for server.js registration
  routes: brandRoutes,
  newsRoutes: brandNewsRoutes,
};
