const { User, DailyReward, UserStreak, Transaction, sequelize } = require('../../database/models');
const { Op } = require('sequelize');

class DailyRewardsController {
  // Получить все доступные награды
  async getAvailableRewards(req, res) {
    try {
      const rewards = await DailyReward.findAll({
        where: { is_active: true },
        order: [['days_required', 'ASC']],
      });

      res.json({
        success: true,
        rewards,
      });
    } catch (error) {
      console.error('Error fetching rewards:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch rewards',
      });
    }
  }

  // Получить текущий стрик пользователя
  async getUserStreak(req, res) {
    try {
      const userId = req.user.id;

      let userStreak = await UserStreak.findOne({
        where: { user_id: userId },
        include: [
          {
            model: DailyReward,
            required: false,
          },
        ],
      });

      // Если стрик не существует, создаем пустой
      if (!userStreak) {
        userStreak = {
          user_id: userId,
          current_streak: 0,
          last_checkin: null,
          total_checkins: 0,
          forgive_used: false,
          reward_claimed: false,
          selected_reward_id: null,
          DailyReward: null,
        };
      }

      // Проверяем, нужно ли сбросить стрик
      if (userStreak.last_checkin) {
        const lastCheckin = new Date(userStreak.last_checkin);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        lastCheckin.setHours(0, 0, 0, 0);

        const daysSinceLastCheckin = Math.floor((today - lastCheckin) / (1000 * 60 * 60 * 24));

        // Если пропущено больше одного дня
        if (daysSinceLastCheckin > 1) {
          // Если пропущено 2 дня и прощение не использовано
          if (daysSinceLastCheckin === 2 && !userStreak.forgive_used) {
            // Возвращаем предупреждение
            return res.json({
              success: true,
              streak: userStreak,
              missedDays: daysSinceLastCheckin - 1,
              canForgive: true,
              message: 'Вы пропустили день! Мы готовы простить вас один раз.',
            });
          } else {
            // Сбрасываем стрик
            await userStreak.update({
              current_streak: 0,
              selected_reward_id: null,
              reward_claimed: false,
              forgive_used: false,
              streak_started_at: null,
            });

            userStreak.current_streak = 0;
            userStreak.selected_reward_id = null;
            userStreak.reward_claimed = false;
            userStreak.DailyReward = null;
          }
        }
      }

      // Нельзя использовать this в arrow function, используем метод напрямую
      const controller = new DailyRewardsController();
      const canCheckIn = await controller.canCheckInToday(userId);

      res.json({
        success: true,
        streak: userStreak,
        canCheckIn,
      });
    } catch (error) {
      console.error('Error fetching user streak:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch user streak',
      });
    }
  }

  // Выбрать награду
  async selectReward(req, res) {
    try {
      const userId = req.user.id;
      const { rewardId } = req.body;

      // Проверяем, существует ли награда
      const reward = await DailyReward.findByPk(rewardId);
      if (!reward || !reward.is_active) {
        return res.status(400).json({
          success: false,
          message: 'Invalid reward selected',
        });
      }

      // Получаем или создаем стрик пользователя
      let userStreak = await UserStreak.findOne({
        where: { user_id: userId },
      });

      if (!userStreak) {
        userStreak = await UserStreak.create({
          user_id: userId,
          selected_reward_id: rewardId,
          current_streak: 0,
          streak_started_at: new Date(),
        });
      } else {
        // Проверяем, не выбрана ли уже награда и не идет ли стрик
        if (userStreak.selected_reward_id && userStreak.current_streak > 0 && !userStreak.reward_claimed) {
          return res.status(400).json({
            success: false,
            message: 'You already have an active streak goal',
          });
        }

        await userStreak.update({
          selected_reward_id: rewardId,
          current_streak: 0,
          reward_claimed: false,
          forgive_used: false,
          streak_started_at: new Date(),
        });
      }

      res.json({
        success: true,
        message: 'Reward selected successfully',
        streak: await UserStreak.findOne({
          where: { user_id: userId },
          include: [DailyReward],
        }),
      });
    } catch (error) {
      console.error('Error selecting reward:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to select reward',
      });
    }
  }

  // Выполнить ежедневный check-in
  async checkIn(req, res) {
    const t = await sequelize.transaction();

    try {
      const userId = req.user.id;
      const { useForgive = false } = req.body;

      // Проверяем, может ли пользователь сделать check-in сегодня
      const controller = new DailyRewardsController();
      if (!(await controller.canCheckInToday(userId))) {
        await t.rollback();
        return res.status(400).json({
          success: false,
          message: 'You have already checked in today',
        });
      }

      // Получаем стрик пользователя
      let userStreak = await UserStreak.findOne({
        where: { user_id: userId },
        include: [DailyReward],
        transaction: t,
      });

      if (!userStreak || !userStreak.selected_reward_id) {
        await t.rollback();
        return res.status(400).json({
          success: false,
          message: 'Please select a reward goal first',
        });
      }

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      // Проверяем, нужно ли использовать прощение
      if (userStreak.last_checkin) {
        const lastCheckin = new Date(userStreak.last_checkin);
        lastCheckin.setHours(0, 0, 0, 0);
        const daysSinceLastCheckin = Math.floor((today - lastCheckin) / (1000 * 60 * 60 * 24));

        if (daysSinceLastCheckin === 2 && useForgive && !userStreak.forgive_used) {
          // Используем прощение
          await userStreak.update(
            {
              forgive_used: true,
              last_checkin: new Date(),
              current_streak: userStreak.current_streak + 1,
              total_checkins: userStreak.total_checkins + 1,
            },
            { transaction: t }
          );
        } else if (daysSinceLastCheckin > 1) {
          // Reset streak to 1 but allow selecting new reward
          await userStreak.update(
            {
              current_streak: 1,
              last_checkin: new Date(),
              total_checkins: userStreak.total_checkins + 1,
              selected_reward_id: null, // Force new reward selection
              reward_claimed: false,
              forgive_used: false,
              streak_started_at: new Date(),
            },
            { transaction: t }
          );

          await t.commit();
          return res.json({
            success: true,
            message: 'Streak was reset. Starting new streak.',
            streak: await UserStreak.findOne({
              where: { user_id: userId },
              include: [DailyReward],
            }),
            streakReset: true,
          });
        } else {
          // Обычный check-in
          await userStreak.update(
            {
              current_streak: userStreak.current_streak + 1,
              last_checkin: new Date(),
              total_checkins: userStreak.total_checkins + 1,
            },
            { transaction: t }
          );
        }
      } else {
        // Первый check-in
        await userStreak.update(
          {
            current_streak: 1,
            last_checkin: new Date(),
            total_checkins: 1,
            streak_started_at: new Date(),
          },
          { transaction: t }
        );
      }

      // Проверяем, достиг ли пользователь цели
      const updatedStreak = await UserStreak.findOne({
        where: { user_id: userId },
        include: [DailyReward],
        transaction: t,
      });

      let rewardEarned = false;
      if (
        updatedStreak.DailyReward &&
        updatedStreak.current_streak >= updatedStreak.DailyReward.days_required &&
        !updatedStreak.reward_claimed
      ) {
        // Выдаем награду
        const user = await User.findByPk(userId, { transaction: t });

        await user.update(
          {
            coins: user.coins + updatedStreak.DailyReward.glams_reward,
            donate_coins: user.donate_coins + updatedStreak.DailyReward.sapphires_reward,
          },
          { transaction: t }
        );

        // Создаем транзакцию для истории
        if (updatedStreak.DailyReward.glams_reward > 0) {
          await Transaction.create(
            {
              userId,
              type: 'reward',
              amount: updatedStreak.DailyReward.glams_reward,
              description: `Daily reward for ${updatedStreak.DailyReward.days_required} day streak`,
            },
            { transaction: t }
          );
        }

        if (updatedStreak.DailyReward.sapphires_reward > 0) {
          await Transaction.create(
            {
              userId,
              type: 'reward',
              amount: updatedStreak.DailyReward.sapphires_reward,
              description: `Daily reward sapphires for ${updatedStreak.DailyReward.days_required} day streak`,
            },
            { transaction: t }
          );
        }

        // Mark reward as claimed, but DON'T reset the streak or selected_reward_id
        // This allows the user to continue their streak and select new rewards
        await updatedStreak.update(
          {
            reward_claimed: true,
          },
          { transaction: t }
        );

        rewardEarned = true;
      }

      await t.commit();

      res.json({
        success: true,
        message: rewardEarned ? 'Check-in successful! Reward earned!' : 'Check-in successful!',
        streak: await UserStreak.findOne({
          where: { user_id: userId },
          include: [DailyReward],
        }),
        rewardEarned,
      });
    } catch (error) {
      await t.rollback();
      console.error('Error during check-in:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to process check-in',
      });
    }
  }

  // Использовать прощение за пропущенный день
  async useForgiveness(req, res) {
    try {
      const userId = req.user.id;

      const userStreak = await UserStreak.findOne({
        where: { user_id: userId },
      });

      if (!userStreak) {
        return res.status(400).json({
          success: false,
          message: 'No streak found',
        });
      }

      if (userStreak.forgive_used) {
        return res.status(400).json({
          success: false,
          message: 'Forgiveness already used',
        });
      }

      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const lastCheckin = new Date(userStreak.last_checkin);
      lastCheckin.setHours(0, 0, 0, 0);
      const daysSinceLastCheckin = Math.floor((today - lastCheckin) / (1000 * 60 * 60 * 24));

      if (daysSinceLastCheckin !== 2) {
        return res.status(400).json({
          success: false,
          message: 'Forgiveness can only be used after missing one day',
        });
      }

      // Продолжаем стрик с использованием прощения
      await userStreak.update({
        forgive_used: true,
      });

      res.json({
        success: true,
        message: 'Forgiveness used. Continue your streak!',
        streak: await UserStreak.findOne({
          where: { user_id: userId },
          include: [DailyReward],
        }),
      });
    } catch (error) {
      console.error('Error using forgiveness:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to use forgiveness',
      });
    }
  }

  // Забрать награду после достижения цели
  async claimReward(req, res) {
    const t = await sequelize.transaction();

    try {
      const userId = req.user.id;
      const { rewardId } = req.body;

      const userStreak = await UserStreak.findOne({
        where: { user_id: userId },
        include: [{ model: DailyReward, as: 'selectedReward' }],
        transaction: t,
      });

      if (!userStreak) {
        await t.rollback();
        return res.status(400).json({
          success: false,
          message: 'Streak not found',
        });
      }

      if (!userStreak.selected_reward_id || userStreak.selected_reward_id !== rewardId) {
        await t.rollback();
        return res.status(400).json({
          success: false,
          message: 'Invalid reward',
        });
      }

      if (userStreak.reward_claimed) {
        await t.rollback();
        return res.status(400).json({
          success: false,
          message: 'Reward already claimed',
        });
      }

      const reward = userStreak.selectedReward;
      if (!reward) {
        await t.rollback();
        return res.status(400).json({
          success: false,
          message: 'Reward not found',
        });
      }

      if (userStreak.current_streak < reward.days_required) {
        await t.rollback();
        return res.status(400).json({
          success: false,
          message: 'Streak requirement not met',
        });
      }

      // Начисляем награду пользователю
      const user = await User.findByPk(userId, { transaction: t });
      const rewardAmount = reward.reward_amount;
      const rewardType = reward.reward_type;

      if (rewardType === 'glam') {
        user.coins = (user.coins || 0) + rewardAmount;
      } else if (rewardType === 'sapphire') {
        user.donate_coins = (user.donate_coins || 0) + rewardAmount;
      }

      await user.save({ transaction: t });

      // Отмечаем награду как полученную
      userStreak.reward_claimed = true;
      await userStreak.save({ transaction: t });

      // Создаем транзакцию
      await Transaction.create({
        userId,
        type: 'reward',
        amount: rewardAmount,
        description: `Daily reward: ${reward.name}`,
      }, { transaction: t });

      await t.commit();

      res.json({
        success: true,
        message: 'Reward claimed successfully',
        reward: {
          amount: rewardAmount,
          type: rewardType,
        },
      });
    } catch (error) {
      await t.rollback();
      console.error('Error claiming reward:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to claim reward',
      });
    }
  }

  // Проверка, может ли пользователь сделать check-in сегодня
  async canCheckInToday(userId) {
    const userStreak = await UserStreak.findOne({
      where: { user_id: userId },
    });

    if (!userStreak || !userStreak.last_checkin) {
      return true;
    }

    const today = new Date();
    const lastCheckin = new Date(userStreak.last_checkin);
    
    // Сравниваем только даты (без времени)
    const todayDateString = today.toDateString();
    const lastCheckinDateString = lastCheckin.toDateString();

    // Можно сделать check-in если последний был не сегодня
    return todayDateString !== lastCheckinDateString;
  }
}

module.exports = new DailyRewardsController();