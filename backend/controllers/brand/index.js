/**
 * Brand Controllers - Export all brand-related controllers
 */

const brandController = require('./brandController');
const brandMemberController = require('./brandMemberController');
const brandInviteController = require('./brandInviteController');

module.exports = {
  // Brand CRUD operations
  ...brandController,
  
  // Member management
  ...brandMemberController,
  
  // Invitations and join requests
  ...brandInviteController
};

