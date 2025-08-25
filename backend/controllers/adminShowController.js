const { Show, ShowStage, ShowParticipation, User } = require('../models');
const { Op } = require('sequelize');
const ApiError = require('../utils/ApiError');
const { success } = require('../utils/responseHelper');

// Получить все показы (админ)
const getAllShows = async (req, res, next) => {
  try {
    const shows = await Show.findAll({
      include: [
        {
          model: ShowStage,
          order: [['stageNumber', 'ASC']],
        }
      ],
      order: [['createdAt', 'DESC']],
    });

    return success(res, shows, 'Показы получены успешно');
  } catch (error) {
    console.error('Ошибка при получении показов:', error);
    return next(ApiError.internal('Внутренняя ошибка сервера'));
  }
};

// Создать новый показ
const createShow = async (req, res, next) => {
  try {
    const {
      name,
      brand,
      description,
      requiredLevel,
      totalStages,
      stageTimeMinutes,
      waitTimeMinutes,
      rewardCoins,
      backgroundImage,
      brandIcon,
      maxAttemptsPerStage,
      cooldownHours,
      stages
    } = req.body;

    const show = await Show.create({
      name,
      brand,
      description,
      requiredLevel,
      totalStages,
      stageTimeMinutes,
      waitTimeMinutes,
      rewardCoins,
      backgroundImage,
      brandIcon,
      maxAttemptsPerStage,
      cooldownHours
    });

    // Создаем этапы, если они переданы
    if (stages && Array.isArray(stages)) {
      for (let i = 0; i < stages.length; i++) {
        await ShowStage.create({
          showId: show.id,
          stageNumber: i + 1,
          title: stages[i].title,
          description: stages[i].description,
          hasCaptcha: stages[i].hasCaptcha || false,
          captchaType: stages[i].captchaType || 'button_color',
          timeMinutes: stages[i].timeMinutes || stageTimeMinutes,
          waitTimeMinutes: stages[i].waitTimeMinutes || waitTimeMinutes
        });
      }
    }

    const createdShow = await Show.findByPk(show.id, {
      include: [ShowStage]
    });

    return success(res, createdShow, 'Показ создан успешно', 201);
  } catch (error) {
    console.error('Ошибка при создании показа:', error);
    return next(ApiError.internal('Внутренняя ошибка сервера'));
  }
};

// Обновить показ
const updateShow = async (req, res, next) => {
  try {
    const { showId } = req.params;
    const updateData = req.body;

    const show = await Show.findByPk(showId);
    if (!show) {
      return next(ApiError.notFound('Показ не найден'));
    }

    await show.update(updateData);

    const updatedShow = await Show.findByPk(showId, {
      include: [ShowStage]
    });

    return success(res, updatedShow, 'Показ обновлен успешно');
  } catch (error) {
    console.error('Ошибка при обновлении показа:', error);
    return next(ApiError.internal('Внутренняя ошибка сервера'));
  }
};

// Удалить показ
const deleteShow = async (req, res, next) => {
  try {
    const { showId } = req.params;

    const show = await Show.findByPk(showId);
    if (!show) {
      return next(ApiError.notFound('Показ не найден'));
    }

    // Проверяем, есть ли активные участия
    const activeParticipations = await ShowParticipation.count({
      where: {
        showId,
        status: 'active'
      }
    });

    if (activeParticipations > 0) {
      return next(ApiError.badRequest('Нельзя удалить показ с активными участиями'));
    }

    await show.destroy();
    return success(res, null, 'Показ удален');
  } catch (error) {
    console.error('Ошибка при удалении показа:', error);
    return next(ApiError.internal('Внутренняя ошибка сервера'));
  }
};

// Получить статистику показов
const getShowsStats = async (req, res, next) => {
  try {
    const stats = await ShowParticipation.findAll({
      attributes: [
        'showId',
        [ShowParticipation.sequelize.fn('COUNT', ShowParticipation.sequelize.col('id')), 'totalParticipations'],
        [ShowParticipation.sequelize.fn('COUNT', ShowParticipation.sequelize.literal("CASE WHEN status = 'completed' THEN 1 END")), 'completedParticipations'],
        [ShowParticipation.sequelize.fn('COUNT', ShowParticipation.sequelize.literal("CASE WHEN status = 'active' THEN 1 END")), 'activeParticipations'],
        [ShowParticipation.sequelize.fn('COUNT', ShowParticipation.sequelize.literal("CASE WHEN status = 'failed' THEN 1 END")), 'failedParticipations'],
        [ShowParticipation.sequelize.fn('COUNT', ShowParticipation.sequelize.literal("CASE WHEN status = 'abandoned' THEN 1 END")), 'abandonedParticipations']
      ],
      include: [
        {
          model: Show,
          attributes: ['name', 'brand']
        }
      ],
      group: ['showId', 'Show.id', 'Show.name', 'Show.brand']
    });

    return success(res, stats, 'Статистика показов получена успешно');
  } catch (error) {
    console.error('Ошибка при получении статистики:', error);
    return next(ApiError.internal('Внутренняя ошибка сервера'));
  }
};

// Получить участия в показах
const getParticipations = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, status, showId } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = {};
    if (status) whereClause.status = status;
    if (showId) whereClause.showId = showId;

    const participations = await ShowParticipation.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: User,
          attributes: ['id', 'username', 'level']
        },
        {
          model: Show,
          attributes: ['id', 'name', 'brand']
        }
      ],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    return success(res, {
      participations: participations.rows,
      total: participations.count,
      page: parseInt(page),
      totalPages: Math.ceil(participations.count / limit)
    }, 'Участия получены успешно');
  } catch (error) {
    console.error('Ошибка при получении участий:', error);
    return next(ApiError.internal('Внутренняя ошибка сервера'));
  }
};

// Принудительно завершить участие
const forceCompleteParticipation = async (req, res, next) => {
  try {
    const { participationId } = req.params;
    const { status = 'failed' } = req.body;

    const participation = await ShowParticipation.findByPk(participationId);
    if (!participation) {
      return next(ApiError.notFound('Участие не найдено'));
    }

    await participation.update({
      status,
      lastActivityTime: new Date()
    });

    return success(res, { participation }, 'Участие обновлено');
  } catch (error) {
    console.error('Ошибка при обновлении участия:', error);
    return next(ApiError.internal('Внутренняя ошибка сервера'));
  }
};

module.exports = {
  getAllShows,
  createShow,
  updateShow,
  deleteShow,
  getShowsStats,
  getParticipations,
  forceCompleteParticipation
};