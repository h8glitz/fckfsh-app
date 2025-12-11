const path = require('path');
const logger = require('../../../config/winston').createModuleLogger({ module: 'shared' });
const fs = require('fs');
const { BrandMember, File } = require('../../database');
const { ADMIN_ROLES, BRAND_LEVEL_CONSTANTS, FILE_PATHS } = require('../constants/brandConstants');
const S3StorageService = require('../../file-storage/services/S3StorageService');

/**
 * Создание ответа для бренда в стандартном формате
 * @param {Object} brand - Объект бренда
 * @param {string|null} role - Роль пользователя в бренде
 * @returns {Promise<Object>} Стандартизированный объект бренда
 */
const createBrandResponse = async (brand, role = null) => {
  // Validate brand object
  if (!brand || !brand.id) {
    logger.error('Invalid brand object passed to createBrandResponse:', brand);
    return null;
  }

  // Вычисляем реальное количество участников из базы данных
  const membersCount = await BrandMember.count({
    where: { brandId: brand.id },
  });

  // Вычисляем количество подписчиков
  let subscribersCount = 0;
  try {
    const { BrandSubscription } = require('../../database/models');
    subscribersCount = await BrandSubscription.count({
      where: { brandId: brand.id },
    });
  } catch (err) {
    // BrandSubscription может не существовать
  }

  // Generate pre-signed URL for logo if available
  let logoUrl = brand.logo;
  try {
    if (brand.getLogoPresignedUrl && typeof brand.getLogoPresignedUrl === 'function') {
      const presignedUrl = await brand.getLogoPresignedUrl();
      if (presignedUrl) {
        logoUrl = presignedUrl;
      }
    } else if (brand.logoFile && brand.logoFile.s3Key) {
      // If brand was loaded with include, manually generate pre-signed URL
      const presignedUrl = await S3StorageService.getPresignedUrl(brand.logoFile.s3Key);
      if (presignedUrl) {
        logoUrl = presignedUrl;
      }
    }
  } catch (error) {
    logger.error('Error generating logo pre-signed URL:', error);
    // Fallback to legacy logo if available
  }

  const response = {
    id: brand.id,
    name: brand.name,
    description: brand.description,
    logo: logoUrl,
    creatorId: brand.creatorId,
    reputation: brand.reputation,
    profitability: brand.profitability,
    innovation: brand.innovation,
    level: brand.level,
    experience: brand.experience,
    membersCount,
    subscribersCount: subscribersCount + membersCount, // Подписчики + участники
    maxMembers: brand.maxMembers || 10,
    ...(role && { role }),
  };

  // Include members if they were loaded (Sequelize uses plural 'BrandMembers')
  if (brand.BrandMembers && brand.BrandMembers.length > 0) {
    response.members = brand.BrandMembers.map((member) => ({
      id: member.id,
      userId: member.userId,
      role: member.role,
      joinedAt: member.joinedAt,
      user: member.User
        ? {
            id: member.User.id,
            username: member.User.username,
            avatar: member.User.avatar,
            level: member.User.level,
          }
        : null,
    }));
  }

  return response;
};

/**
 * Проверка доступа пользователя к бренду
 * @param {number} userId - ID пользователя
 * @param {number} brandId - ID бренда
 * @param {Array} requiredRoles - Массив требуемых ролей
 * @returns {Promise<Object|null>} Объект участника или null
 */
const validateBrandAccess = async (userId, brandId, requiredRoles = ADMIN_ROLES) => {
  return await BrandMember.findOne({
    where: {
      userId,
      brandId,
      role: requiredRoles,
    },
  });
};

/**
 * Обработка загрузки файла логотипа (S3)
 * @param {Object} req - Объект запроса Express
 * @param {string} currentLogo - Текущий логотип бренда
 * @param {number} brandId - ID бренда
 * @returns {Promise<string|null>} S3 key of the uploaded logo (URL accessed via pre-signed)
 */
const handleFileUpload = async (req, currentLogo, brandId = null) => {
  if (!req.file) return currentLogo;

  // Delete old logo from File table
  if (brandId && currentLogo) {
    await File.destroy({
      where: { ownerType: 'brand', ownerId: brandId, category: 'logos' },
    });

    // Remove old local file if exists (backward compatibility)
    if (currentLogo.startsWith(FILE_PATHS.UPLOADS_PREFIX)) {
      const logoPath = path.join(__dirname, '..', currentLogo);
      if (fs.existsSync(logoPath)) {
        fs.unlinkSync(logoPath);
      }
    }
  }

  // Upload to S3
  const mimeType = require('mime-types').lookup(req.file.originalname) || 'image/jpeg';
  const { s3Key, size } = await S3StorageService.upload(req.file.buffer, {
    category: 'logos',
    fileName: req.file.originalname,
    mimeType,
  });

  // Create File record
  if (brandId) {
    await File.create({
      category: 'logos',
      originalName: req.file.originalname,
      storedName: s3Key.split('/').pop(),
      mimeType,
      size,
      s3Key,
      s3Url: null, // No public URL for private buckets
      migratedAt: new Date(),
      s3Verified: true,
      ownerType: 'brand',
      ownerId: brandId,
    });
  }

  // Return s3Key instead of URL (pre-signed URL generated on request)
  return s3Key;
};

/**
 * Удаление файла логотипа (S3)
 * @param {string} logoPath - Путь к логотипу
 * @param {number} brandId - ID бренда
 */
const deleteLogo = async (logoPath, brandId = null) => {
  // Delete from S3 and File table
  if (brandId) {
    const files = await File.findAll({
      where: { ownerType: 'brand', ownerId: brandId, category: 'logos' },
    });

    for (const file of files) {
      if (file.s3Key) {
        try {
          await S3StorageService.delete(file.s3Key);
        } catch (error) {
          logger.error(`Failed to delete S3 logo: ${file.s3Key}`, error);
        }
      }
      await file.destroy();
    }
  }

  // Delete local file (backward compatibility)
  if (
    logoPath &&
    logoPath !== FILE_PATHS.DEFAULT_LOGO &&
    logoPath.startsWith(FILE_PATHS.UPLOADS_PREFIX)
  ) {
    const fullPath = path.join(__dirname, '..', logoPath);
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
    }
  }
};

/**
 * Расчет нового уровня бренда на основе статистик
 * @param {number} reputation - Репутация
 * @param {number} profitability - Прибыльность
 * @param {number} innovation - Инновации
 * @param {number} currentExperience - Текущий опыт
 * @param {number} amount - Добавляемое количество очков
 * @returns {Object} Объект с новым уровнем и опытом
 */
const calculateBrandLevel = (reputation, profitability, innovation, currentExperience, amount) => {
  const { STATS_PER_LEVEL, BASE_LEVEL } = BRAND_LEVEL_CONSTANTS;
  const totalStats = reputation + profitability + innovation + amount;
  const newLevel = Math.floor(totalStats / STATS_PER_LEVEL) + BASE_LEVEL;
  const previousLevel = Math.floor((totalStats - amount) / STATS_PER_LEVEL) + BASE_LEVEL;

  return {
    newLevel,
    experience: newLevel > previousLevel ? 0 : currentExperience + amount,
  };
};

/**
 * Создание объекта даты истечения приглашения
 * @param {number} expireInMs - Время в миллисекундах
 * @returns {Date} Дата истечения
 */
const createExpirationDate = (expireInMs) => {
  return new Date(Date.now() + expireInMs);
};

/**
 * Проверка истечения приглашения
 * @param {Date} expiresAt - Дата истечения
 * @returns {boolean} True если истекло
 */
const isInviteExpired = (expiresAt) => {
  return new Date() > expiresAt;
};

/**
 * Создание объекта для обновления бренда
 * @param {Object} body - Тело запроса
 * @returns {Object} Объект с полями для обновления
 */
const createBrandUpdateData = (body) => {
  const { name, description, reputation, profitability, innovation } = body;
  const updateData = {};

  if (name) updateData.name = name;
  if (description) updateData.description = description;
  if (reputation !== undefined) updateData.reputation = reputation;
  if (profitability !== undefined) updateData.profitability = profitability;
  if (innovation !== undefined) updateData.innovation = innovation;

  return updateData;
};

/**
 * Создание объекта ответа для участника
 * @param {Object} member - Объект участника
 * @returns {Object} Стандартизированный объект участника
 */
const createMemberResponse = (member) => ({
  id: member.id,
  userId: member.userId,
  brandId: member.brandId,
  role: member.role,
  joinedAt: member.joinedAt,
});

/**
 * Создание объекта ответа для приглашения
 * @param {Object} invite - Объект приглашения
 * @returns {Object} Стандартизированный объект приглашения
 */
const createInviteResponse = (invite) => ({
  id: invite.id,
  status: invite.status,
  message: invite.message,
  createdAt: invite.createdAt,
  expiresAt: invite.expiresAt,
  user: invite.invitedUser,
  inviter: invite.inviter,
});

module.exports = {
  createBrandResponse,
  validateBrandAccess,
  handleFileUpload,
  deleteLogo,
  calculateBrandLevel,
  createExpirationDate,
  isInviteExpired,
  createBrandUpdateData,
  createMemberResponse,
  createInviteResponse,
};
