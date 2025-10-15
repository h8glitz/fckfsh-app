/**
 * Show Module
 * 
 * Handles fashion show functionality including show management, participation, voting, and leaderboards.
 * Business domain module for fashion show events.
 * 
 * Public Interface: Exports show service functions and routes.
 */

const showController = require('./controllers/showController');
const ShowService = require('./services/showService');
const ShowStageService = require('./services/showStageService');

// Routes
const showRoutes = require('./routes/showRoutes');

module.exports = {
  // Show operations
  getAllShows: ShowService.getAllShows,
  getShowById: ShowService.getShowById,
  participate: ShowService.participate,
  getLeaderboard: ShowService.getLeaderboard,
  
  // Stage operations
  getStagesByShowId: ShowStageService.getStagesByShowId,
  getCurrentStage: ShowStageService.getCurrentStage,
  completeStage: ShowStageService.completeStage,
  submitVote: ShowStageService.submitVote,
  
  // Routes for server.js registration
  routes: showRoutes,
};

