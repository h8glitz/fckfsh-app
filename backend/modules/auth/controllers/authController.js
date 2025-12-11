/**
 * Auth Controller
 *
 * Handles HTTP requests/responses for authentication endpoints.
 * Thin layer - delegates to authService for business logic.
 */

const authService = require('../services/authService');
const S3StorageService = require('../../file-storage/services/S3StorageService');
const { User, File } = require('../../database');
const logger = require('../../../config/winston').createModuleLogger({ module: 'auth' });

/**
 * Update user profile
 * POST /api/auth/profile
 */
exports.updateProfile = async (req, res) => {
  try {
    const { username } = req.body;
    const user = await User.findByPk(req.user.id, {
      include: [
        {
          association: 'avatarFile',
          required: false,
        },
      ],
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Handle avatar upload if present
    if (req.file) {
      try {
        // Upload to S3
        const { s3Key, size } = await S3StorageService.upload(req.file.buffer, {
          folder: 'avatars',
          filename: `${user.id}-${Date.now()}`,
          mimetype: req.file.mimetype,
        });

        // Delete old avatar from S3
        if (user.avatarFileId) {
          const oldFile = await File.findByPk(user.avatarFileId);
          if (oldFile && oldFile.s3Key) {
            await S3StorageService.delete(oldFile.s3Key);
          }
          await oldFile.destroy();
        }

        // Create new file record
        const fileRecord = await File.create({
          userId: user.id,
          s3Key,
          filename: req.file.originalname,
          mimetype: req.file.mimetype,
          size,
          entityType: 'user_avatar',
          entityId: user.id,
        });

        await user.update({ avatarFileId: fileRecord.id });
      } catch (uploadError) {
        logger.error('Avatar upload failed', { error: uploadError.message, userId: req.user.id });
        return res.status(500).json({ message: 'Avatar upload failed' });
      }
    }

    // Update username
    if (username && username !== user.username) {
      await user.update({ username });
    }

    // Reload user with avatar
    await user.reload({
      include: [
        {
          association: 'avatarFile',
          required: false,
        },
      ],
    });

    const userData = await authService.createUserResponse(user);
    res.json(userData);
  } catch (error) {
    logger.error('Profile update failed', { error: error.message, userId: req.user?.id });
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * Get current user profile
 * GET /api/auth/profile
 */
exports.getProfile = async (req, res) => {
  try {
    const userData = await authService.getUserProfile(req.user.id);
    res.json(userData);
  } catch (error) {
    logger.error('Get profile failed', { error: error.message, userId: req.user?.id });
    if (error.message === 'User not found') {
      return res.status(404).json({ message: 'User not found' });
    }
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * Get user profile by ID
 * GET /api/auth/profile/:userId
 */
exports.getUserProfile = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.userId, {
      attributes: ['id', 'username', 'avatar', 'createdAt'],
      include: [
        {
          association: 'avatarFile',
          required: false,
        },
      ],
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    logger.error('Get user profile failed', { error: error.message, targetUserId: req.params.id });
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * Get user's friends (referrals)
 * GET /api/auth/friends
 */
exports.getFriends = async (req, res) => {
  try {
    const friendsData = await authService.getUserFriends(req.user.id);
    res.json(friendsData);
  } catch (error) {
    logger.error('Get friends failed', { error: error.message, userId: req.user.id });
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * Telegram login
 * POST /api/auth/telegram-login
 * 
 * P0 SECURITY: Uses telegramAuthMiddleware to verify HMAC signature (FR-078)
 * req.telegramUser contains validated data from initData
 */
exports.telegramLogin = async (req, res) => {
  try {
    // Extract validated data from middleware (telegramAuthMiddleware)
    // This data has already been cryptographically verified
    const telegramData = req.telegramUser;

    if (!telegramData) {
      // Fallback for backward compatibility (legacy flow without initData)
      // TODO: Remove after full migration to secure flow
      logger.warn('Legacy login flow used (no telegramUser from middleware)');
      const legacyData =
        req.body.telegramId && typeof req.body.telegramId === 'object'
          ? req.body.telegramId
          : req.body;
      
      const { user, token } = await authService.loginWithTelegram(legacyData);
      return res.json({ user, token });
    }

    // Extract referral code from startParam if present
    const referralCode = telegramData.startParam?.startsWith('ref_')
      ? telegramData.startParam.replace('ref_', '')
      : null;

    const loginData = {
      telegramId: telegramData.telegramId,
      username: telegramData.username,
      firstName: telegramData.firstName,
      lastName: telegramData.lastName,
      photoUrl: telegramData.photoUrl,
      languageCode: telegramData.languageCode,
      referralCode,
    };

    const { user, token } = await authService.loginWithTelegram(loginData);

    res.json({ user, token });
  } catch (error) {
    logger.error('Telegram login failed', {
      error: error.message,
      telegramId: req.telegramUser?.telegramId || req.body.telegramId,
    });

    if (error.message === 'Telegram ID is required') {
      return res.status(400).json({ message: error.message });
    }

    if (error.message.startsWith('User is banned')) {
      return res.status(403).json({ message: error.message });
    }

    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * Check if user exists
 * POST /api/auth/check-user
 */
exports.checkUserExists = async (req, res) => {
  try {
    const { telegramId } = req.body;

    if (!telegramId) {
      return res.status(400).json({ message: 'Telegram ID is required' });
    }

    const user = await User.findOne({
      where: { telegramId: telegramId.toString() },
      attributes: ['id', 'username', 'telegramId'],
    });

    res.json({ exists: !!user });
  } catch (error) {
    logger.error('Check user exists failed', {
      error: error.message,
      telegramId: req.body.telegramId,
    });
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * Logout (placeholder - JWT is stateless)
 * POST /api/auth/logout
 */
exports.logout = async (req, res) => {
  // JWT tokens are stateless, so logout is handled client-side
  // by removing the token from storage
  res.json({ message: 'Logged out successfully' });
};

module.exports = exports;
