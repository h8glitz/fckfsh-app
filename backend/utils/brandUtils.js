const path = require('path');
const fs = require('fs');
const { BrandMember } = require('../models');
const { 
  ADMIN_ROLES, 
  BRAND_LEVEL_CONSTANTS, 
  FILE_PATHS 
} = require('../constants/brandConstants');

/**
 * Создание ответа для бренда в стандартном формате
 * @param {Object} brand - Объект бренда
 * @param {string|null} role - Роль пользователя в бренде
 * @returns {Promise<Object>} Стандартизированный объект бренда
 */
const createBrandResponse = async (brand, role = null) => {
  // Вычисляем реальное количество участников из базы данных
  const membersCount = await BrandMember.count({
    where: { brandId: brand.id }
  });
  
  return {
    id: brand.id,
    name: brand.name,
    description: brand.description,
    logo: brand.logo,
    creatorId: brand.creatorId,
    reputation: brand.reputation,
    profitability: brand.profitability,
    innovation: brand.innovation,
    level: brand.level,
    experience: brand.experience,
    membersCount,
    maxMembers: brand.maxMembers || 10,
    ...(role && { role })
  };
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
      role: requiredRoles 
    }
  });
};

/**
 * Обработка загрузки файла логотипа
 * @param {Object} req - Объект запроса Express
 * @param {string} currentLogo - Текущий логотип бренда
 * @returns {string} Путь к новому логотипу
 */
const handleFileUpload = (req, currentLogo) => {
  if (!req.file) return currentLogo;
  
  // Удаление старого логотипа
  if (currentLogo && 
      currentLogo !== FILE_PATHS.DEFAULT_LOGO && 
      currentLogo.startsWith(FILE_PATHS.UPLOADS_PREFIX)) {
    const logoPath = path.join(__dirname, '..', currentLogo);
    if (fs.existsSync(logoPath)) {
      fs.unlinkSync(logoPath);
    }
  }
  
  return `${FILE_PATHS.LOGOS_DIR}${req.file.filename}`;
};

/**
 * Удаление файла логотипа
 * @param {string} logoPath - Путь к логотипу
 */
const deleteLogo = (logoPath) => {
  if (logoPath && 
      logoPath !== FILE_PATHS.DEFAULT_LOGO && 
      logoPath.startsWith(FILE_PATHS.UPLOADS_PREFIX)) {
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
    experience: newLevel > previousLevel ? 0 : currentExperience + amount 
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
  joinedAt: member.joinedAt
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
  inviter: invite.inviter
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
  createInviteResponse
};