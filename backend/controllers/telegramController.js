const { User } = require('../models');

// Debug log to confirm controller load
console.log('🔧 telegramController loaded');

/**
 * Update user's language based on Telegram WebApp data.
 * Expects { language: 'ru' | 'en' } in request body.
 */
exports.updateLanguage = async (req, res) => {
  try {
    const { language } = req.body;

    // Log received data
    console.log('📦 Request to change language:', { language, userId: req.user?.id });

    if (!['ru', 'en'].includes(language)) {
      return res.status(400).json({ error: 'Invalid language code' });
    }

    // Try to get user ID from JWT auth first
    let userId = req.user?.id;

    // If not authenticated, fall back to telegramId sent in request body
    if (!userId) {
      const telegramId = req.body?.telegramId;
      if (telegramId) {
        const user = await User.findOne({ where: { telegramId } });
        if (user) {
          console.log('⚡️ Fallback: found user by telegramId', telegramId);
          userId = user.id;
        } else {
          console.warn('⚠️ Fallback failed: telegramId not found in DB');
        }
      }
    }

    if (!userId) {
      console.warn('⚠️ Unauthenticated user attempted to change language');
      return res.status(401).json({ error: 'Unauthenticated' });
    }

    // Update language in DB
    await User.update({ language }, { where: { id: userId } });
    console.log(`✅ Language for user ${userId} updated to "${language}"`);

    return res.json({ message: 'Language updated', language });
  } catch (err) {
    console.error('Error updating language:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

/**
 * Get persisted language for the current user.
 * Returns { language: 'ru' | 'en' } or null if not set.
 */
exports.getLanguage = async (req, res) => {
  try {
    // Try to obtain user ID from JWT auth first
    let userId = req.user?.id;

    // If not authenticated, fallback to telegramId sent in query parameters
    if (!userId) {
      const telegramId = req.query?.telegramId;
      if (telegramId) {
        const user = await User.findOne({ where: { telegramId } });
        if (user) {
          userId = user.id;
        }
      }
    }

    if (!userId) {
      return res.status(401).json({ error: 'Unauthenticated' });
    }

    const user = await User.findByPk(userId, { attributes: ['language'] });
    const language = user?.language || null;

    return res.json({ language });
  } catch (err) {
    console.error('Error fetching language:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};