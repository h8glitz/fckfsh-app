/**
 * Shared Module
 *
 * Contains shared utilities, middleware, and constants used across all modules.
 * NO business logic - only reusable infrastructure code.
 *
 * Public Interface: Exports middleware, utils, and constants.
 */

// Middleware
const authMiddleware = require('./middlewares/authMiddleware');
const auth = require('./middlewares/auth');
const optionalAuthMiddleware = require('./middlewares/optionalAuthMiddleware');
const roleMiddleware = require('./middlewares/roleMiddleware');
const errorHandler = require('./middlewares/errorHandler');
const deduplicateMiddleware = require('./middlewares/deduplicateMiddleware');
const uploadMiddleware = require('./middlewares/uploadMiddleware');
const validationMiddleware = require('./middlewares/validationMiddleware');
const { 
  telegramAuthMiddleware, 
  optionalTelegramAuthMiddleware 
} = require('./middlewares/telegramAuthMiddleware');

// Utils
const brandUtils = require('./utils/brandUtils');
const jwtHelper = require('./utils/jwtHelper');
const telegramBot = require('./utils/telegramBot');
const telegramHelper = require('./utils/telegramHelper');
// const telegramNewsBot = require('./utils/telegramNewsBot'); // REMOVED - будет отдельный сервис
const urlHelper = require('./utils/urlHelper');
const BrandErrors = require('./utils/errors/BrandErrors');
const errorHandlerUtil = require('./utils/errors/errorHandler');

// Constants
const brandConstants = require('./constants/brandConstants');

module.exports = {
  // Middleware
  middleware: {
    authMiddleware,
    auth,
    optionalAuthMiddleware,
    roleMiddleware,
    errorHandler,
    deduplicateMiddleware,
    uploadMiddleware,
    validationMiddleware,
    telegramAuthMiddleware,
    optionalTelegramAuthMiddleware,
  },

  // Utils
  utils: {
    brandUtils,
    jwtHelper,
    telegramBot,
    telegramHelper,
    // telegramNewsBot, // REMOVED - будет отдельный сервис
    urlHelper,
    BrandErrors,
    errorHandler: errorHandlerUtil,
  },

  // Constants
  constants: {
    brandConstants,
  },

  // Direct exports for convenience
  authMiddleware,
  auth,
  optionalAuthMiddleware,
  roleMiddleware,
  errorHandler,
  deduplicateMiddleware,
  uploadMiddleware,
  validationMiddleware,
  telegramAuthMiddleware,
  optionalTelegramAuthMiddleware,
  brandUtils,
  jwtHelper,
  telegramBot,
  telegramHelper,
  // telegramNewsBot, // REMOVED - будет отдельный сервис
  urlHelper,
  BrandErrors,
  brandConstants,
};
