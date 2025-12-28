/**
 * Auth Service
 *
 * Business logic for authentication and authorization.
 * Handles JWT tokens, Telegram OAuth, user sessions.
 */

const { User, Referral, UserItem, Item } = require('../../database');
const jwt = require('jsonwebtoken');
const { Op } = require('sequelize');
const { jwtHelper } = require('../../shared');
const { getJwtSecret } = jwtHelper;
const logger = require('../../../config/winston').createModuleLogger({ module: 'auth' });

// ID стартового предмета, который выдаётся новым пользователям (CALVIN KLEIN - chest clothing)
const STARTER_ITEM_ID = 11;

/**
 * Create user response object with avatar pre-signed URL
 * @param {Object} user - User model instance
 * @returns {Promise<Object>} User data object
 */
async function createUserResponse(user) {
  const userData = {
    id: user.id,
    telegramId: user.telegramId,
    username: user.username,
    role: user.role || 'user',
    coins: user.coins || 0,
    level: user.level || 1,
    isBanned: user.isBanned || false,
    banReason: user.banReason || null,
    bannedAt: user.bannedAt || null,
    banExpiresAt: user.banExpiresAt || null,
  };

  // Add optional fields
  if (user.donate_coins !== undefined) userData.donate_coins = user.donate_coins;
  if (user.experience !== undefined) userData.experience = user.experience;
  if (user.language) userData.language = user.language;

  // Generate pre-signed URL for avatar (if exists in S3)
  try {
    const avatarPresignedUrl = await user.getAvatarPresignedUrl();
    if (avatarPresignedUrl) {
      userData.avatar = avatarPresignedUrl;
    }
  } catch (error) {
    logger.error('Error generating avatar pre-signed URL', {
      error: error.message,
      userId: user.id,
    });
    // Fallback to legacy avatar if available
    if (user.avatar) userData.avatar = user.avatar;
  }

  return userData;
}

/**
 * Give starter item to new user and equip it
 * @param {Object} user - User model instance
 */
async function giveStarterItem(user) {
  try {
    // Проверяем существование стартового предмета
    const starterItem = await Item.findByPk(STARTER_ITEM_ID);
    if (!starterItem) {
      logger.warn('Starter item not found', { itemId: STARTER_ITEM_ID });
      return;
    }

    // Создаём запись в инвентаре пользователя и сразу экипируем
    await UserItem.create({
      userId: user.id,
      itemId: STARTER_ITEM_ID,
      quantity: 1,
      isEquipped: true,
    });

    logger.info('Starter item given to new user', { 
      userId: user.id, 
      itemId: STARTER_ITEM_ID,
      itemName: starterItem.name 
    });
  } catch (error) {
    logger.error('Failed to give starter item', { 
      error: error.message, 
      userId: user.id 
    });
  }
}

/**
 * Handle referral logic for new users
 * @param {Object} user - User model instance
 * @param {string} referralCode - Referral code from inviter
 */
async function handleReferral(user, referralCode) {
  logger.info('Handle referral called', { userId: user.id, username: user.username, referralCode });

  if (!referralCode) {
    logger.debug('No referral code provided, skipping', { userId: user.id });
    return;
  }

  try {
    let referrer = await User.findOne({ where: { referralCode } });

    // Backward compatibility - search by ID
    if (!referrer && /^\d+$/.test(referralCode)) {
      referrer = await User.findByPk(parseInt(referralCode));
    }

    if (referrer && referrer.id !== user.id) {
      // Check if user already used a referral code
      const existingReferral = await Referral.findOne({
        where: { referredUserId: user.id },
      });

      if (!existingReferral) {
        await user.update({ referredBy: referrer.id });

        // Create referral record
        await Referral.create({
          referrerId: referrer.id,
          referredUserId: user.id,
          status: 'active',
        });

        // Give bonuses
        const newUserBonus = 50;
        const referrerBonus = 100;

        await Promise.all([
          User.increment('coins', { by: newUserBonus, where: { id: user.id } }),
          User.increment('coins', { by: referrerBonus, where: { id: referrer.id } }),
        ]);

        logger.info('Referral link created', { userId: user.id, referrerId: referrer.id });
      }
    }
  } catch (error) {
    logger.error('Referral system error', { error: error.message, userId: user.id });
  }
}

/**
 * Generate JWT token for user
 * @param {Object} user - User model instance
 * @returns {string} JWT token
 */
function generateToken(user) {
  const payload = {
    id: user.id,
    telegramId: user.telegramId,
    username: user.username,
    role: user.role || 'user',
  };

  const secret = getJwtSecret();
  return jwt.sign(payload, secret, { expiresIn: '365d' });
}

/**
 * Verify JWT token
 * @param {string} token - JWT token
 * @returns {Object|null} Decoded token payload or null if invalid
 */
function verifyToken(token) {
  try {
    const secret = getJwtSecret();
    return jwt.verify(token, secret);
  } catch (error) {
    logger.warn('Token verification failed', { error: error.message });
    return null;
  }
}

/**
 * Login user via Telegram
 * @param {Object} telegramData - Telegram user data
 * @returns {Promise<{user: Object, token: string}>}
 */
async function loginWithTelegram(telegramData) {
  const { telegramId, username, firstName, photoUrl, languageCode, referralCode } = telegramData;

  logger.info('Login attempt', { telegramId, username, firstName, languageCode });

  if (!telegramId) {
    throw new Error('Telegram ID is required');
  }

  let user = await User.findOne({
    where: { telegramId: telegramId.toString() },
    include: [
      {
        association: 'avatarFile',
        required: false,
      },
    ],
  });

  if (!user) {
    // Create new user
    const userData = {
      telegramId: telegramId.toString(),
      username: username || firstName || `user_${telegramId}`,
    };

    if (photoUrl) userData.avatar = photoUrl;
    if (languageCode) userData.language = languageCode;

    try {
      user = await User.create(userData);
      await handleReferral(user, referralCode);
      await giveStarterItem(user); // Выдаём стартовый предмет
      logger.info('New user created', { userId: user.id, telegramId, username });
    } catch (createError) {
      if (createError.name === 'SequelizeUniqueConstraintError') {
        // Race condition - user was created between findOne and create
        user = await User.findOne({
          where: { telegramId: telegramId.toString() },
          include: [
            {
              association: 'avatarFile',
              required: false,
            },
          ],
        });
        if (!user) {
          throw new Error('User creation failed');
        }
      } else {
        throw createError;
      }
    }
  } else {
    // Update existing user
    const updateData = {};

    if (username && user.username !== username) updateData.username = username;
    if (photoUrl && user.avatar !== photoUrl) updateData.avatar = photoUrl;
    if (languageCode && user.language !== languageCode) updateData.language = languageCode;

    if (Object.keys(updateData).length > 0) {
      await user.update(updateData);
    }

    logger.info('Existing user logged in', { userId: user.id, username: user.username });
  }

  // Check if user is banned
  if (user.isBanned) {
    const now = new Date();
    if (!user.banExpiresAt || user.banExpiresAt < now) {
      // Unban if ban expired
      await user.update({ isBanned: false, banReason: null, banExpiresAt: null });
    } else {
      throw new Error(`User is banned: ${user.banReason || 'No reason provided'}`);
    }
  }

  const token = generateToken(user);
  const userData = await createUserResponse(user);

  return { user: userData, token };
}

/**
 * Get user profile by ID
 * @param {number} userId - User ID
 * @returns {Promise<Object>} User data
 */
async function getUserProfile(userId) {
  const user = await User.findByPk(userId, {
    include: [
      {
        association: 'avatarFile',
        required: false,
      },
    ],
  });

  if (!user) {
    throw new Error('User not found');
  }

  return await createUserResponse(user);
}

/**
 * Update user profile
 * @param {number} userId - User ID
 * @param {Object} updateData - Data to update
 * @returns {Promise<Object>} Updated user data
 */
async function updateUserProfile(userId, updateData) {
  const user = await User.findByPk(userId, {
    include: [
      {
        association: 'avatarFile',
        required: false,
      },
    ],
  });

  if (!user) {
    throw new Error('User not found');
  }

  // Only allow updating specific fields
  const allowedFields = ['username', 'language'];
  const filteredData = {};

  allowedFields.forEach((field) => {
    if (updateData[field] !== undefined) {
      filteredData[field] = updateData[field];
    }
  });

  if (Object.keys(filteredData).length > 0) {
    await user.update(filteredData);
  }

  return await createUserResponse(user);
}

/**
 * Get user's friends (referrals)
 * @param {number} userId - User ID
 * @returns {Promise<Object>} Friends data
 */
async function getUserFriends(userId) {
  // Get user's referrals
  const myReferrals = await Referral.findAll({
    where: { referrerId: userId },
    include: [
      {
        model: User,
        as: 'referredUser',
        attributes: ['id', 'username', 'avatar', 'coins', 'level'],
      },
    ],
  });

  // Get who invited current user
  const myReferrer = await Referral.findOne({
    where: { referredUserId: userId },
    include: [
      {
        model: User,
        as: 'referrer',
        attributes: ['id', 'username', 'avatar', 'coins', 'level'],
      },
    ],
  });

  const friends = myReferrals.map((r) => ({
    id: r.referredUser.id,
    username: r.referredUser.username,
    avatar: r.referredUser.avatar,
    coins: r.referredUser.coins,
    level: r.referredUser.level,
    isReferral: true,
    joinedAt: r.createdAt,
    potentialBonus: r.totalEarnings || 0,
  }));

  return {
    friends: friends,
    referrer: myReferrer
      ? {
          id: myReferrer.referrer.id,
          username: myReferrer.referrer.username,
          avatar: myReferrer.referrer.avatar,
          coins: myReferrer.referrer.coins,
          level: myReferrer.referrer.level,
        }
      : null,
    hasReferrals: friends.length > 0,
  };
}

module.exports = {
  createUserResponse,
  handleReferral,
  generateToken,
  verifyToken,
  loginWithTelegram,
  getUserProfile,
  updateUserProfile,
  getUserFriends,
};
