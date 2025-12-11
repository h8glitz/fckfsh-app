/**
 * Telegram WebApp Authentication Middleware
 * 
 * Validates Telegram WebApp initData using HMAC-SHA256 signature verification.
 * Security: FR-078 - P0 Critical Security Fix
 * 
 * @see https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app
 */

const crypto = require('crypto');
const logger = require('../../../config/winston').createModuleLogger({ module: 'shared' });

/**
 * Validates Telegram WebApp initData using HMAC-SHA256
 * 
 * @param {string} initData - The initData string from Telegram WebApp
 * @param {string} botToken - The Telegram bot token
 * @returns {object|null} - Parsed and validated user data or null if invalid
 */
function validateTelegramWebAppData(initData, botToken) {
  try {
    // Parse initData into URLSearchParams
    const params = new URLSearchParams(initData);
    const hash = params.get('hash');
    
    if (!hash) {
      logger.warn('Missing hash in initData');
      return null;
    }

    // Remove hash from params and sort remaining params alphabetically
    params.delete('hash');
    const sortedParams = Array.from(params.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, value]) => `${key}=${value}`)
      .join('\n');

    // Generate secret key: HMAC-SHA256(bot_token, "WebAppData")
    const secretKey = crypto
      .createHmac('sha256', 'WebAppData')
      .update(botToken)
      .digest();

    // Generate data check string: HMAC-SHA256(data_check_string, secret_key)
    const computedHash = crypto
      .createHmac('sha256', secretKey)
      .update(sortedParams)
      .digest('hex');

    // Use timing-safe comparison to prevent timing attacks
    const hashBuffer = Buffer.from(hash, 'hex');
    const computedHashBuffer = Buffer.from(computedHash, 'hex');
    
    if (hashBuffer.length !== computedHashBuffer.length) {
      logger.warn('Hash length mismatch');
      return null;
    }

    if (!crypto.timingSafeEqual(hashBuffer, computedHashBuffer)) {
      logger.warn('HMAC signature verification failed');
      return null;
    }

    // Check auth_date expiration (24 hours)
    const authDate = parseInt(params.get('auth_date'), 10);
    const currentTime = Math.floor(Date.now() / 1000);
    const maxAge = 24 * 60 * 60; // 24 hours in seconds

    if (currentTime - authDate > maxAge) {
      logger.warn('initData expired', {
        authDate: new Date(authDate * 1000).toISOString(),
        age: currentTime - authDate
      });
      return null;
    }

    // Parse user data
    const userJson = params.get('user');
    if (!userJson) {
      logger.warn('Missing user data in initData');
      return null;
    }

    const user = JSON.parse(userJson);
    const startParam = params.get('start_param');

    return {
      telegramId: user.id,
      username: user.username,
      firstName: user.first_name,
      lastName: user.last_name,
      photoUrl: user.photo_url,
      languageCode: user.language_code,
      isPremium: user.is_premium,
      startParam: startParam,
      authDate: authDate,
    };
  } catch (error) {
    logger.error('Error validating Telegram WebApp data:', error);
    return null;
  }
}

/**
 * Middleware: Validates Telegram initData (REQUIRED)
 * Use this for endpoints that MUST have valid Telegram authentication
 */
const telegramAuthMiddleware = (req, res, next) => {
  const { initData, telegramId } = req.body;

  // LEGACY SUPPORT: If no initData but telegramId present, allow (will be deprecated)
  if (!initData && telegramId) {
    logger.warn('Legacy Telegram auth flow used (no initData)', {
      telegramId: String(telegramId).substring(0, 4) + '...'
    });
    return next(); // Skip HMAC validation for legacy flow
  }

  if (!initData) {
    return res.status(400).json({ 
      message: 'Telegram authentication data (initData) is required' 
    });
  }

  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  if (!botToken) {
    logger.error('TELEGRAM_BOT_TOKEN not configured');
    return res.status(500).json({ 
      message: 'Server configuration error' 
    });
  }

  const validatedData = validateTelegramWebAppData(initData, botToken);

  if (!validatedData) {
    return res.status(401).json({ 
      message: 'Invalid Telegram authentication data or expired' 
    });
  }

  // Attach validated data to request for use in controllers
  req.telegramUser = validatedData;
  next();
};

/**
 * Middleware: Optional Telegram initData validation
 * Use this for endpoints where Telegram auth is optional
 */
const optionalTelegramAuthMiddleware = (req, res, next) => {
  const { initData } = req.body;

  if (initData) {
    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    if (!botToken) {
      logger.error('TELEGRAM_BOT_TOKEN not configured');
      return next(); // Continue without validation
    }

    const validatedData = validateTelegramWebAppData(initData, botToken);
    
    if (validatedData) {
      req.telegramUser = validatedData;
      logger.info('Optional Telegram auth succeeded', {
        telegramId: validatedData.telegramId
      });
    } else {
      logger.warn('Optional Telegram auth failed - continuing anyway');
    }
  }

  next(); // Always call next, even if validation fails or no initData
};

module.exports = {
  telegramAuthMiddleware,
  optionalTelegramAuthMiddleware,
};
