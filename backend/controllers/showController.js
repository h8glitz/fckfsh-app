const { Show, ShowParticipation, ShowStage, User, Transaction } = require('../models');
const { Op } = require('sequelize');
const ApiError = require('../utils/ApiError');
const { success } = require('../utils/responseHelper');

// Получить все доступные показы для пользователя
const getShows = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const user = await User.findByPk(userId);
    
    if (!user) {
      return next(ApiError.notFound('Пользователь не найден'));
    }

    const shows = await Show.findAll({
      where: { isActive: true },
      include: [
        {
          model: ShowStage,
          attributes: ['id', 'stageNumber', 'title', 'description', 'timeMinutes'],
          order: [['stageNumber', 'ASC']],
        }
      ],
      order: [['requiredLevel', 'ASC']],
    });

    // Проверяем участие пользователя в каждом показе
    const showsWithStatus = await Promise.all(shows.map(async (show) => {
      const isUnlocked = user.level >= show.requiredLevel;
      
      // Проверяем активное участие
      const activeParticipation = await ShowParticipation.findOne({
        where: {
          userId,
          showId: show.id,
          status: 'active'
        }
      });

      // Проверяем последнее завершенное участие для кулдауна
      const lastParticipation = await ShowParticipation.findOne({
        where: {
          userId,
          showId: show.id,
          status: { [Op.in]: ['completed', 'failed', 'abandoned'] }
        },
        order: [['updatedAt', 'DESC']]
      });

      let canParticipate = isUnlocked;
      let cooldownRemaining = 0;

      if (lastParticipation) {
        const cooldownEnd = new Date(lastParticipation.updatedAt);
        cooldownEnd.setHours(cooldownEnd.getHours() + show.cooldownHours);
        const now = new Date();
        
        if (now < cooldownEnd) {
          canParticipate = false;
          cooldownRemaining = Math.ceil((cooldownEnd - now) / (1000 * 60)); // в минутах
        }
      }

      return {
        id: show.id,
        name: show.name,
        brand: show.brand,
        description: show.description,
        requiredLevel: show.requiredLevel,
        rewardCoins: show.rewardCoins,
        backgroundImage: show.backgroundImage,
        brandIcon: show.brandIcon,
        totalStages: show.totalStages,
        isUnlocked,
        canParticipate: canParticipate && !activeParticipation,
        isActive: !!activeParticipation,
        cooldownRemaining,
        currentParticipation: activeParticipation ? {
          id: activeParticipation.id,
          currentStage: activeParticipation.currentStage,
          status: activeParticipation.status
        } : null
      };
    }));

    return success(res, showsWithStatus, 'Показы получены успешно');
  } catch (error) {
    console.error('Ошибка при получении показов:', error);
    return next(ApiError.internal('Внутренняя ошибка сервера'));
  }
};

// Начать участие в показе
const startShow = async (req, res, next) => {
  try {
    const { showId } = req.params;
    const userId = req.user.id;

    const user = await User.findByPk(userId);
    const show = await Show.findByPk(showId);

    if (!user || !show) {
      return next(ApiError.notFound('Пользователь или показ не найден'));
    }

    // Проверяем уровень пользователя
    if (user.level < show.requiredLevel) {
      return next(ApiError.forbidden('Недостаточный уровень для участия'));
    }

    // Проверяем активное участие
    const activeParticipation = await ShowParticipation.findOne({
      where: {
        userId,
        showId,
        status: 'active'
      }
    });

    if (activeParticipation) {
      return next(ApiError.badRequest('Вы уже участвуете в этом показе'));
    }

    // Проверяем кулдаун
    const lastParticipation = await ShowParticipation.findOne({
      where: {
        userId,
        showId,
        status: { [Op.in]: ['completed', 'failed', 'abandoned'] }
      },
      order: [['updatedAt', 'DESC']]
    });

    if (lastParticipation) {
      const cooldownEnd = new Date(lastParticipation.updatedAt);
      cooldownEnd.setHours(cooldownEnd.getHours() + show.cooldownHours);
      const now = new Date();
      
      if (now < cooldownEnd) {
        const cooldownRemaining = Math.ceil((cooldownEnd - now) / (1000 * 60));
        return next(ApiError.badRequest('Кулдаун еще не закончился', { cooldownRemaining }));
      }
    }

    // Проверяем количество попыток
    const todayParticipations = await ShowParticipation.count({
      where: {
        userId,
        showId,
        createdAt: {
          [Op.gte]: new Date(new Date().setHours(0, 0, 0, 0))
        }
      }
    });

    if (todayParticipations >= show.maxAttemptsPerStage) {
      return next(ApiError.badRequest('Превышено максимальное количество попыток на сегодня'));
    }

    // Создаем новое участие
    const participation = await ShowParticipation.create({
      userId,
      showId,
      currentStage: 1,
      status: 'active',
      stageStartTime: new Date(),
      attemptsCount: todayParticipations + 1
    });

    return success(res, {
      participation: {
        id: participation.id,
        currentStage: participation.currentStage,
        status: participation.status
      }
    }, 'Участие в показе начато');
  } catch (error) {
    console.error('Ошибка при начале участия в показе:', error);
    return next(ApiError.internal('Внутренняя ошибка сервера'));
  }
};

// Получить информацию о текущем участии
const getParticipation = async (req, res, next) => {
  try {
    const { participationId } = req.params;
    const userId = req.user.id;

    const participation = await ShowParticipation.findOne({
      where: {
        id: participationId,
        userId
      },
      include: [
        {
          model: Show,
          include: [
            {
              model: ShowStage,
              order: [['stageNumber', 'ASC']]
            }
          ]
        }
      ]
    });

    if (!participation) {
      return next(ApiError.notFound('Участие не найдено'));
    }

    // Проверяем, не истекло ли время этапа
    if (participation.status === 'active' && participation.stageStartTime) {
      const stageEndTime = new Date(participation.stageStartTime);
      stageEndTime.setMinutes(stageEndTime.getMinutes() + participation.Show.stageTimeMinutes);
      
      if (new Date() > stageEndTime) {
        // Время этапа истекло - завершаем участие
        await participation.update({
          status: 'failed',
          lastActivityTime: new Date()
        });
        
        return success(res, {
          ...participation.toJSON(),
          timeExpired: true
        }, 'Время этапа истекло');
      }
    }

    // Определяем, нужна ли капча для текущего этапа
    const currentStageInfo = participation.Show.ShowStages.find(
      stage => stage.stageNumber === participation.currentStage
    );

    const needsCaptcha = Math.random() < 0.3; // 30% шанс капчи

    return success(res, {
      ...participation.toJSON(),
      needsCaptcha,
      currentStageInfo
    }, 'Информация об участии получена');
  } catch (error) {
    console.error('Ошибка при получении участия:', error);
    return next(ApiError.internal('Внутренняя ошибка сервера'));
  }
};

// Завершить этап
const completeStage = async (req, res, next) => {
  try {
    const { participationId } = req.params;
    const { captchaCompleted } = req.body;
    const userId = req.user.id;

    const participation = await ShowParticipation.findOne({
      where: {
        id: participationId,
        userId,
        status: 'active'
      },
      include: [Show]
    });

    if (!participation) {
      return next(ApiError.notFound('Активное участие не найдено'));
    }

    const show = participation.Show;
    const now = new Date();

    // Проверяем время этапа
    if (participation.stageStartTime) {
      const stageEndTime = new Date(participation.stageStartTime);
      stageEndTime.setMinutes(stageEndTime.getMinutes() + show.stageTimeMinutes);
      
      if (now > stageEndTime) {
        await participation.update({
          status: 'failed',
          lastActivityTime: now
        });
        
        return next(ApiError.badRequest('Время этапа истекло'));
      }
    }

    // Обновляем завершенные этапы
    const completedStages = participation.completedStages || [];
    if (!completedStages.includes(participation.currentStage)) {
      completedStages.push(participation.currentStage);
    }

    // Проверяем, завершен ли показ
    if (participation.currentStage >= show.totalStages) {
      // Показ завершен - выдаем награду
      await User.increment('coins', {
        by: show.rewardCoins,
        where: { id: userId }
      });

      // Создаем транзакцию
      await Transaction.create({
        userId,
        type: 'show_reward',
        amount: show.rewardCoins,
        description: `Награда за прохождение показа ${show.name}`,
        relatedId: show.id
      });

      await participation.update({
        status: 'completed',
        completedStages,
        rewardClaimed: true,
        lastActivityTime: now
      });

      return success(res, {
        reward: show.rewardCoins,
        participation: participation.toJSON()
      }, 'Показ завершен!');
    } else {
      // Переходим к следующему этапу
      const nextStage = participation.currentStage + 1;
      const waitEndTime = new Date(now);
      waitEndTime.setMinutes(waitEndTime.getMinutes() + show.waitTimeMinutes);

      await participation.update({
        currentStage: nextStage,
        completedStages,
        stageStartTime: waitEndTime,
        lastActivityTime: now
      });

      return success(res, {
        nextStage,
        waitTimeMinutes: show.waitTimeMinutes,
        participation: participation.toJSON()
      }, 'Этап завершен');
    }
  } catch (error) {
    console.error('Ошибка при завершении этапа:', error);
    return next(ApiError.internal('Внутренняя ошибка сервера'));
  }
};

// Покинуть показ
const abandonShow = async (req, res, next) => {
  try {
    const { participationId } = req.params;
    const userId = req.user.id;

    const participation = await ShowParticipation.findOne({
      where: {
        id: participationId,
        userId,
        status: 'active'
      }
    });

    if (!participation) {
      return next(ApiError.notFound('Активное участие не найдено'));
    }

    await participation.update({
      status: 'abandoned',
      lastActivityTime: new Date()
    });

    return success(res, {}, 'Участие в показе прекращено');
  } catch (error) {
    console.error('Ошибка при покидании показа:', error);
    return next(ApiError.internal('Внутренняя ошибка сервера'));
  }
};

module.exports = {
  getShows,
  startShow,
  getParticipation,
  completeStage,
  abandonShow
};