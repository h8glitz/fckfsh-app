/**
 * Brand Controllers Index
 * Exports all brand controllers
 */

const brandController = require('./brandController');
const brandMemberController = require('./brandMemberController');
const brandInviteController = require('./brandInviteController');

module.exports = {
  ...brandController,
  ...brandMemberController,
  ...brandInviteController,
};

