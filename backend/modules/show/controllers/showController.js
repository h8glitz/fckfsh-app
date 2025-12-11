const { Show, ShowParticipation, ShowStage, User, Transaction } = require('../../database');
const { Op } = require('sequelize');
const logger = require('../../../config/winston').createModuleLogger({ module: 'show' });

// Получить все доступные показы для пользователя
const getShows = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findByPk(userId);

    if (!user) {
      return res.status(404).json({ error: 'Пользователь не найден' });
    }

    const shows = await Show.findAll({
      where: { isActive: true },
      include: [
        {
          model: ShowStage,
          attributes: ['id', 'stageNumber', 'title', 'description', 'timeMinutes'],
          order: [['stageNumber', 'ASC']],
        },
      ],
      order: [['requiredLevel', 'ASC']],
    });

    // Проверяем участие пользователя в каждом показе
    const showsWithStatus = await Promise.all(
      shows.map(async (show) => {
        const isUnlocked = user.level >= show.requiredLevel;

        // Проверяем активное участие
        const activeParticipation = await ShowParticipation.findOne({
          where: {
            userId,
            showId: show.id,
            status: 'active',
          },
        });

        // Проверяем последнее завершенное участие для кулдауна
        const lastParticipation = await ShowParticipation.findOne({
          where: {
            userId,
            showId: show.id,
            status: { [Op.in]: ['completed', 'failed', 'abandoned'] },
          },
          order: [['updatedAt', 'DESC']],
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

        // Используем локальные пути напрямую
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
          currentParticipation: activeParticipation
            ? {
                id: activeParticipation.id,
                currentStage: activeParticipation.currentStage,
                status: activeParticipation.status,
              }
            : null,
        };
      })
    );

    res.json(showsWithStatus);
  } catch (error) {
    logger.error('Ошибка при получении показов:', error);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
};

// Начать участие в показе
const startShow = async (req, res) => {
  try {
    const { showId } = req.params;
    const userId = req.user.id;

    const user = await User.findByPk(userId);
    const show = await Show.findByPk(showId);

    if (!user || !show) {
      return res.status(404).json({ error: 'Пользователь или показ не найден' });
    }

    // Проверяем уровень пользователя
    if (user.level < show.requiredLevel) {
      return res.status(403).json({ error: 'Недостаточный уровень для участия' });
    }

    // Проверяем активное участие
    const activeParticipation = await ShowParticipation.findOne({
      where: {
        userId,
        showId,
        status: 'active',
      },
    });

    if (activeParticipation) {
      return res.status(400).json({ error: 'Вы уже участвуете в этом показе' });
    }

    // Проверяем кулдаун
    const lastParticipation = await ShowParticipation.findOne({
      where: {
        userId,
        showId,
        status: { [Op.in]: ['completed', 'failed', 'abandoned'] },
      },
      order: [['updatedAt', 'DESC']],
    });

    if (lastParticipation) {
      const cooldownEnd = new Date(lastParticipation.updatedAt);
      cooldownEnd.setHours(cooldownEnd.getHours() + show.cooldownHours);
      const now = new Date();

      if (now < cooldownEnd) {
        const cooldownRemaining = Math.ceil((cooldownEnd - now) / (1000 * 60));
        return res.status(400).json({
          error: 'Кулдаун еще не закончился',
          cooldownRemaining,
        });
      }
    }

    // Проверяем количество попыток
    const todayParticipations = await ShowParticipation.count({
      where: {
        userId,
        showId,
        createdAt: {
          [Op.gte]: new Date(new Date().setHours(0, 0, 0, 0)),
        },
      },
    });

    if (todayParticipations >= show.maxAttemptsPerStage) {
      return res
        .status(400)
        .json({ error: 'Превышено максимальное количество попыток на сегодня' });
    }

    // Создаем новое участие
    const participation = await ShowParticipation.create({
      userId,
      showId,
      currentStage: 1,
      status: 'active',
      stageStartTime: new Date(),
      attemptsCount: todayParticipations + 1,
    });

    res.json({
      message: 'Участие в показе начато',
      participation: {
        id: participation.id,
        currentStage: participation.currentStage,
        status: participation.status,
      },
    });
  } catch (error) {
    logger.error('Ошибка при начале участия в показе:', error);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
};

// Получить информацию о текущем участии
const getParticipation = async (req, res) => {
  try {
    const { participationId } = req.params;
    const userId = req.user.id;

    const participation = await ShowParticipation.findOne({
      where: {
        id: participationId,
        userId,
      },
      include: [
        {
          model: Show,
          include: [
            {
              model: ShowStage,
              order: [['stageNumber', 'ASC']],
            },
          ],
        },
      ],
    });

    if (!participation) {
      return res.status(404).json({ error: 'Участие не найдено' });
    }

    // Проверяем, не истекло ли время этапа
    if (participation.status === 'active' && participation.stageStartTime) {
      const stageEndTime = new Date(participation.stageStartTime);
      stageEndTime.setMinutes(stageEndTime.getMinutes() + participation.Show.stageTimeMinutes);

      if (new Date() > stageEndTime) {
        // Время этапа истекло - завершаем участие
        await participation.update({
          status: 'failed',
          lastActivityTime: new Date(),
        });

        return res.json({
          ...participation.toJSON(),
          timeExpired: true,
        });
      }
    }

    // Определяем, нужна ли капча для текущего этапа
    const currentStageInfo = participation.Show.ShowStages.find(
      (stage) => stage.stageNumber === participation.currentStage
    );

    const needsCaptcha = Math.random() < 0.3; // 30% шанс капчи

    // Используем локальные пути напрямую из БД
    res.json({
      ...participation.toJSON(),
      needsCaptcha,
      currentStageInfo,
    });
  } catch (error) {
    logger.error('Ошибка при получении участия:', error);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
};

// Завершить этап
const completeStage = async (req, res) => {
  try {
    const { participationId } = req.params;
    const { captchaCompleted } = req.body;
    const userId = req.user.id;

    const participation = await ShowParticipation.findOne({
      where: {
        id: participationId,
        userId,
        status: 'active',
      },
      include: [Show],
    });

    if (!participation) {
      return res.status(404).json({ error: 'Активное участие не найдено' });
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
          lastActivityTime: now,
        });

        return res.status(400).json({ error: 'Время этапа истекло' });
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
        where: { id: userId },
      });

      // Создаем транзакцию
      await Transaction.create({
        userId,
        type: 'show_reward',
        amount: show.rewardCoins,
        description: `Награда за прохождение показа ${show.name}`,
        relatedId: show.id,
      });

      await participation.update({
        status: 'completed',
        completedStages,
        rewardClaimed: true,
        lastActivityTime: now,
      });

      res.json({
        message: 'Показ завершен!',
        reward: show.rewardCoins,
        participation: participation.toJSON(),
      });
    } else {
      // Переходим к следующему этапу
      const nextStage = participation.currentStage + 1;
      const waitEndTime = new Date(now);
      waitEndTime.setMinutes(waitEndTime.getMinutes() + show.waitTimeMinutes);

      await participation.update({
        currentStage: nextStage,
        completedStages,
        stageStartTime: waitEndTime,
        lastActivityTime: now,
      });

      res.json({
        message: 'Этап завершен',
        nextStage,
        waitTimeMinutes: show.waitTimeMinutes,
        participation: participation.toJSON(),
      });
    }
  } catch (error) {
    logger.error('Ошибка при завершении этапа:', error);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
};

// Покинуть показ
const abandonShow = async (req, res) => {
  try {
    const { participationId } = req.params;
    const userId = req.user.id;

    const participation = await ShowParticipation.findOne({
      where: {
        id: participationId,
        userId,
        status: 'active',
      },
    });

    if (!participation) {
      return res.status(404).json({ error: 'Активное участие не найдено' });
    }

    await participation.update({
      status: 'abandoned',
      lastActivityTime: new Date(),
    });

    res.json({ message: 'Участие в показе прекращено' });
  } catch (error) {
    logger.error('Ошибка при покидании показа:', error);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
};

module.exports = {
  getShows,
  startShow,
  getParticipation,
  completeStage,
  abandonShow,
};
