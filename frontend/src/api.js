// Main API module - exports all services
import { authService } from './services/authService';
import { brandService } from './services/brandService';
import { shopService } from './services/shopService';
import { userItemService } from './services/userItemService';
import { newsService } from './services/newsService';
import { gameService, getGameCooldowns, startMiniGame, finishMiniGame } from './services/gameService';
import { userService } from './services/userService';
import { tradeService } from './services/tradeService';
import { adminService } from './services/adminService';
import { preloadService } from './services/preloadService';
import { telegramStarsService } from './services/telegramStarsService';
import { showService } from './services/showService';
import tokenService from './services/tokenService';
import { authFetch, getUserId } from './services/apiUtils';

// Export all services
export {
  authService,
  brandService,
  shopService,
  userItemService,
  newsService,
  gameService,
  userService,
  tradeService,
  adminService,
  preloadService,
  telegramStarsService,
  showService,
  tokenService,
  authFetch,
  getUserId,
  getGameCooldowns,
  startMiniGame,
  finishMiniGame
};

// Default export with all services
const api = {
  auth: authService,
  brand: brandService,
  shop: shopService,
  userItem: userItemService,
  news: newsService,
  game: gameService,
  user: userService,
  trade: tradeService,
  admin: adminService,
  preload: preloadService,
  telegramStars: telegramStarsService,
  show: showService,
  token: tokenService,
  utils: { authFetch, getUserId, getGameCooldowns, startMiniGame, finishMiniGame }
};

export default api;