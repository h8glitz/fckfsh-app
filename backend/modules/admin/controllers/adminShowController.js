const { Show, ShowStage, ShowParticipation, User } = require('../../database');
const logger = require('../../../config/winston').createModuleLogger({ module: 'admin' });
const { Op } = require('sequelize');

// Получить все показы (админ)
const getAllShows = async (req, res) => {
  try {
    const shows = await Show.findAll({
      include: [
        {
          model: ShowStage,
          order: [['stageNumber', 'ASC']],
        },
      ],
      order: [['createdAt', 'DESC']],
    });

    res.json(shows);
  } catch (error) {
    logger.error('Ошибка при получении показов:', error);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
};

// Создать новый показ
const createShow = async (req, res) => {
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
      stages,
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
      cooldownHours,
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
          waitTimeMinutes: stages[i].waitTimeMinutes || waitTimeMinutes,
        });
      }
    }

    const createdShow = await Show.findByPk(show.id, {
      include: [ShowStage],
    });

    res.status(201).json(createdShow);
  } catch (error) {
    logger.error('Ошибка при создании показа:', error);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
};

// Обновить показ
const updateShow = async (req, res) => {
  try {
    const { showId } = req.params;
    const updateData = req.body;

    const show = await Show.findByPk(showId);
    if (!show) {
      return res.status(404).json({ error: 'Показ не найден' });
    }

    await show.update(updateData);

    const updatedShow = await Show.findByPk(showId, {
      include: [ShowStage],
    });

    res.json(updatedShow);
  } catch (error) {
    logger.error('Ошибка при обновлении показа:', error);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
};

// Удалить показ
const deleteShow = async (req, res) => {
  try {
    const { showId } = req.params;

    const show = await Show.findByPk(showId);
    if (!show) {
      return res.status(404).json({ error: 'Показ не найден' });
    }

    // Проверяем, есть ли активные участия
    const activeParticipations = await ShowParticipation.count({
      where: {
        showId,
        status: 'active',
      },
    });

    if (activeParticipations > 0) {
      return res.status(400).json({
        error: 'Нельзя удалить показ с активными участиями',
      });
    }

    await show.destroy();
    res.json({ message: 'Показ удален' });
  } catch (error) {
    logger.error('Ошибка при удалении показа:', error);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
};

// Получить статистику показов
const getShowsStats = async (req, res) => {
  try {
    const stats = await ShowParticipation.findAll({
      attributes: [
        'showId',
        [
          ShowParticipation.sequelize.fn('COUNT', ShowParticipation.sequelize.col('id')),
          'totalParticipations',
        ],
        [
          ShowParticipation.sequelize.fn(
            'COUNT',
            ShowParticipation.sequelize.literal("CASE WHEN status = 'completed' THEN 1 END")
          ),
          'completedParticipations',
        ],
        [
          ShowParticipation.sequelize.fn(
            'COUNT',
            ShowParticipation.sequelize.literal("CASE WHEN status = 'active' THEN 1 END")
          ),
          'activeParticipations',
        ],
        [
          ShowParticipation.sequelize.fn(
            'COUNT',
            ShowParticipation.sequelize.literal("CASE WHEN status = 'failed' THEN 1 END")
          ),
          'failedParticipations',
        ],
        [
          ShowParticipation.sequelize.fn(
            'COUNT',
            ShowParticipation.sequelize.literal("CASE WHEN status = 'abandoned' THEN 1 END")
          ),
          'abandonedParticipations',
        ],
      ],
      include: [
        {
          model: Show,
          attributes: ['name', 'brand'],
        },
      ],
      group: ['showId', 'Show.id', 'Show.name', 'Show.brand'],
    });

    res.json(stats);
  } catch (error) {
    logger.error('Ошибка при получении статистики:', error);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
};

// Получить участия в показах
const getParticipations = async (req, res) => {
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
          attributes: ['id', 'username', 'level'],
        },
        {
          model: Show,
          attributes: ['id', 'name', 'brand'],
        },
      ],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset),
    });

    res.json({
      participations: participations.rows,
      total: participations.count,
      page: parseInt(page),
      totalPages: Math.ceil(participations.count / limit),
    });
  } catch (error) {
    logger.error('Ошибка при получении участий:', error);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
};

// Принудительно завершить участие
const forceCompleteParticipation = async (req, res) => {
  try {
    const { participationId } = req.params;
    const { status = 'failed' } = req.body;

    const participation = await ShowParticipation.findByPk(participationId);
    if (!participation) {
      return res.status(404).json({ error: 'Участие не найдено' });
    }

    await participation.update({
      status,
      lastActivityTime: new Date(),
    });

    res.json({ message: 'Участие обновлено', participation });
  } catch (error) {
    logger.error('Ошибка при обновлении участия:', error);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
};

module.exports = {
  getAllShows,
  createShow,
  updateShow,
  deleteShow,
  getShowsStats,
  getParticipations,
  forceCompleteParticipation,
};
