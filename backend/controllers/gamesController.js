const { Game, GameParticipant, User, Brand, Transaction, sequelize } = require('../models');

// Получение доступных игр
exports.getAvailableGames = async (req, res) => {
  try {
    const games = await Game.findAll({
      where: {
        isActive: true
      },
      include: [
        {
          model: User,
          as: 'creator',
          attributes: ['id', 'username', 'avatar']
        },
        {
          model: Brand,
          attributes: ['id', 'name', 'logo']
        }
      ]
    });
    
    res.status(200).json(games);
  } catch (error) {
    console.error('Ошибка при получении доступных игр:', error);
    res.status(500).json({ message: 'Ошибка сервера при получении доступных игр' });
  }
};

// Запуск игры "Кликер"
exports.startClickerGame = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Создание новой сессии игры
    const game = await Game.create({
      type: 'clicker',
      status: 'active',
      createdBy: userId,
      startedAt: new Date()
    });
    
    // Создание записи участника
    await GameParticipant.create({
      gameId: game.id,
      userId,
      score: 0,
      joinedAt: new Date()
    });
    
    res.status(201).json({
      message: 'Игра "Кликер" успешно начата',
      game
    });
  } catch (error) {
    console.error('Ошибка при запуске игры "Кликер":', error);
    res.status(500).json({ message: 'Ошибка сервера при запуске игры "Кликер"' });
  }
};

// Регистрация клика в игре "Кликер"
exports.registerClick = async (req, res) => {
  try {
    const userId = req.user.id;
    const { gameId } = req.params;
    
    // Проверка существования игры
    const game = await Game.findByPk(gameId);
    if (!game) {
      return res.status(404).json({ message: 'Игра не найдена' });
    }
    
    // Проверка типа игры
    if (game.type !== 'clicker') {
      return res.status(400).json({ message: 'Эта функция доступна только для игры "Кликер"' });
    }
    
    // Проверка статуса игры
    if (game.status !== 'active') {
      return res.status(400).json({ message: 'Игра уже завершена' });
    }
    
    // Проверка участия пользователя в игре
    const participant = await GameParticipant.findOne({
      where: {
        gameId,
        userId
      }
    });
    
    if (!participant) {
      return res.status(403).json({ message: 'Вы не являетесь участником этой игры' });
    }
    
    // Увеличение счета
    participant.score += 1;
    await participant.save();
    
    // Проверка достижения цели
    if (participant.score >= 100) {
      // Завершение игры и начисление награды
      game.status = 'completed';
      game.completedAt = new Date();
      await game.save();
      
      // Расчет награды (например, 1 монета за каждые 10 кликов)
      const reward = Math.floor(participant.score / 10);
      
      // Начисление монет пользователю
      const user = await User.findByPk(userId);
      user.coins += reward;
      await user.save();
      
      // Запись транзакции
      await Transaction.create({
        userId,
        type: 'game_reward',
        amount: reward,
        gameId: game.id,
        description: `Награда за игру "Кликер" (${participant.score} кликов)`
      });
      
      return res.status(200).json({
        message: 'Поздравляем! Вы завершили игру',
        score: participant.score,
        reward,
        newBalance: user.coins
      });
    }
    
    res.status(200).json({
      message: 'Клик зарегистрирован',
      score: participant.score
    });
  } catch (error) {
    console.error('Ошибка при регистрации клика:', error);
    res.status(500).json({ message: 'Ошибка сервера при регистрации клика' });
  }
};

// Завершение игры "Кликер"
exports.finishClickerGame = async (req, res) => {
  try {
    const userId = req.user.id;
    const { gameId } = req.params;
    
    // Проверка существования игры
    const game = await Game.findByPk(gameId);
    if (!game) {
      return res.status(404).json({ message: 'Игра не найдена' });
    }
    
    // Проверка типа игры
    if (game.type !== 'clicker') {
      return res.status(400).json({ message: 'Эта функция доступна только для игры "Кликер"' });
    }
    
    // Проверка статуса игры
    if (game.status !== 'active') {
      return res.status(400).json({ message: 'Игра уже завершена' });
    }
    
    // Проверка участия пользователя в игре
    const participant = await GameParticipant.findOne({
      where: {
        gameId,
        userId
      }
    });
    
    if (!participant) {
      return res.status(403).json({ message: 'Вы не являетесь участником этой игры' });
    }
    
    // Завершение игры
    game.status = 'completed';
    game.completedAt = new Date();
    await game.save();
    
    // Расчет награды (например, 1 монета за каждые 10 кликов)
    const reward = Math.floor(participant.score / 10);
    
    // Начисление монет пользователю
    const user = await User.findByPk(userId);
    user.coins += reward;
    await user.save();
    
    // Запись транзакции
    await Transaction.create({
      userId,
      type: 'game_reward',
      amount: reward,
      gameId: game.id,
      description: `Награда за игру "Кликер" (${participant.score} кликов)`
    });
    
    res.status(200).json({
      message: 'Игра успешно завершена',
      score: participant.score,
      reward,
      newBalance: user.coins
    });
  } catch (error) {
    console.error('Ошибка при завершении игры "Кликер":', error);
    res.status(500).json({ message: 'Ошибка сервера при завершении игры "Кликер"' });
  }
};

// Запуск игры для бренда
exports.startBrandGame = async (req, res) => {
  try {
    const userId = req.user.id;
    const { brandId, gameType } = req.body;
    
    // Проверка существования бренда
    const brand = await Brand.findByPk(brandId);
    if (!brand) {
      return res.status(404).json({ message: 'Бренд не найден' });
    }
    
    // Проверка, является ли пользователь участником бренда
    const isBrandMember = await sequelize.models.BrandMember.findOne({
      where: {
        userId,
        brandId
      }
    });
    
    if (!isBrandMember) {
      return res.status(403).json({ message: 'Вы не являетесь участником этого бренда' });
    }
    
    // Проверка допустимости типа игры
    const validGameTypes = ['marketing', 'design', 'production'];
    if (!validGameTypes.includes(gameType)) {
      return res.status(400).json({ message: 'Недопустимый тип игры для бренда' });
    }
    
    // Проверка, нет ли уже активной игры этого типа для бренда
    const existingGame = await Game.findOne({
      where: {
        brandId,
        type: gameType,
        status: 'active'
      }
    });
    
    if (existingGame) {
      return res.status(400).json({ message: `Игра типа "${gameType}" уже запущена для этого бренда` });
    }
    
    // Создание новой игры для бренда
    const game = await Game.create({
      type: gameType,
      status: 'active',
      createdBy: userId,
      startedAt: new Date(),
      brandId,
      config: {
        targetScore: 100,
        duration: 24 * 60 * 60 * 1000 // 24 часа в миллисекундах
      }
    });
    
    // Создание записи участника
    await GameParticipant.create({
      gameId: game.id,
      userId,
      score: 0,
      joinedAt: new Date()
    });
    
    res.status(201).json({
      message: `Игра "${gameType}" для бренда успешно начата`,
      game
    });
  } catch (error) {
    console.error('Ошибка при запуске игры для бренда:', error);
    res.status(500).json({ message: 'Ошибка сервера при запуске игры для бренда' });
  }
};

// Выполнение действия в игре для бренда
exports.performBrandGameAction = async (req, res) => {
  try {
    const userId = req.user.id;
    const { gameId } = req.params;
    const { actionType, actionValue } = req.body;
    
    // Проверка существования игры
    const game = await Game.findByPk(gameId, {
      include: [
        {
          model: Brand
        }
      ]
    });
    
    if (!game) {
      return res.status(404).json({ message: 'Игра не найдена' });
    }
    
    // Проверка типа игры
    if (!['marketing', 'design', 'production'].includes(game.type)) {
      return res.status(400).json({ message: 'Эта функция доступна только для игр бренда' });
    }
    
    // Проверка статуса игры
    if (game.status !== 'active') {
      return res.status(400).json({ message: 'Игра уже завершена' });
    }
    
    // Проверка участия пользователя в игре
    const participant = await GameParticipant.findOne({
      where: {
        gameId,
        userId
      }
    });
    
    if (!participant) {
      return res.status(403).json({ message: 'Вы не являетесь участником этой игры' });
    }
    
    // Начало транзакции
    const t = await sequelize.transaction();
    
    try {
      // Увеличение счета в зависимости от действия
      let scoreIncrease = 0;
      let statIncrease = 0;
      
      switch (actionType) {
        case 'task':
          scoreIncrease = 10;
          statIncrease = 2;
          break;
        case 'quiz':
          scoreIncrease = actionValue.correct ? 5 : 0;
          statIncrease = actionValue.correct ? 1 : 0;
          break;
        case 'minigame':
          scoreIncrease = actionValue || 0;
          statIncrease = Math.floor(actionValue / 10) || 0;
          break;
        default:
          return res.status(400).json({ message: 'Неизвестный тип действия' });
      }
      
      // Обновление счета участника
      participant.score += scoreIncrease;
      await participant.save({ transaction: t });
      
      // Определение какую характеристику бренда улучшать
      let statToImprove = '';
      switch (game.type) {
        case 'marketing':
          statToImprove = 'reputation';
          break;
        case 'design':
          statToImprove = 'innovation';
          break;
        case 'production':
          statToImprove = 'profitability';
          break;
      }
      
      // Обновление статистики бренда
      const brand = game.Brand;
      brand[statToImprove] += statIncrease;
      
      // Проверка на повышение уровня
      const totalStats = brand.reputation + brand.profitability + brand.innovation;
      const newLevel = Math.floor(totalStats / 30) + 1;
      
      if (newLevel > brand.level) {
        brand.level = newLevel;
        brand.experience = 0;
      } else {
        brand.experience += statIncrease;
      }
      
      await brand.save({ transaction: t });
      
      // Проверка завершения игры
      if (participant.score >= game.config.targetScore) {
        game.status = 'completed';
        game.completedAt = new Date();
        await game.save({ transaction: t });
        
        // Награда для участника (2 глэма за каждые 10 очков)
        const reward = Math.floor(participant.score / 10) * 2;
        const user = await User.findByPk(userId);
        user.coins += reward;
        await user.save({ transaction: t });
        
        // Запись транзакции
        await Transaction.create({
          userId,
          type: 'game_reward',
          amount: reward,
          gameId: game.id,
          brandId: brand.id,
          description: `Награда за игру "${game.type}" для бренда "${brand.name}" (${participant.score} очков)`
        }, { transaction: t });
        
        await t.commit();
        
        return res.status(200).json({
          message: 'Поздравляем! Вы завершили игру',
          score: participant.score,
          reward,
          newBalance: user.coins,
          brandStats: {
            [statToImprove]: brand[statToImprove],
            level: brand.level,
            experience: brand.experience
          }
        });
      }
      
      await t.commit();
      
      res.status(200).json({
        message: 'Действие выполнено успешно',
        score: participant.score,
        brandStats: {
          [statToImprove]: brand[statToImprove],
          level: brand.level,
          experience: brand.experience
        }
      });
    } catch (error) {
      await t.rollback();
      throw error;
    }
  } catch (error) {
    console.error('Ошибка при выполнении действия в игре для бренда:', error);
    res.status(500).json({ message: 'Ошибка сервера при выполнении действия в игре для бренда' });
  }
};

// Получение текущих игр пользователя
exports.getUserGames = async (req, res) => {
  try {
    const userId = req.user.id;
    const { status } = req.query;
    
    // Подготовка условий для поиска
    const where = {};
    if (status) where.status = status;
    
    const games = await Game.findAll({
      where,
      include: [
        {
          model: GameParticipant,
          where: { userId },
          required: true
        },
        {
          model: Brand,
          attributes: ['id', 'name', 'logo']
        }
      ],
      order: [['startedAt', 'DESC']]
    });
    
    res.status(200).json(games);
  } catch (error) {
    console.error('Ошибка при получении игр пользователя:', error);
    res.status(500).json({ message: 'Ошибка сервера при получении игр пользователя' });
  }
};

// Получение статистики игр пользователя
exports.getUserGameStats = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Получение общей статистики по играм
    const stats = await GameParticipant.findAll({
      where: { userId },
      include: [
        {
          model: Game,
          attributes: ['type', 'status', 'brandId']
        }
      ],
      attributes: [
        [sequelize.fn('sum', sequelize.col('score')), 'totalScore'],
        [sequelize.fn('count', sequelize.col('gameId')), 'gamesCount'],
        [sequelize.literal(`COUNT(CASE WHEN Game.status = 'completed' THEN 1 END)`), 'completedGames'],
        [sequelize.col('Game.type'), 'gameType']
      ],
      group: ['Game.type']
    });
    
    // Получение данных о заработанных монетах
    const earnings = await Transaction.sum('amount', {
      where: {
        userId,
        type: 'game_reward'
      }
    });
    
    res.status(200).json({
      stats,
      totalEarnings: earnings || 0
    });
  } catch (error) {
    console.error('Ошибка при получении статистики игр:', error);
    res.status(500).json({ message: 'Ошибка сервера при получении статистики игр' });
  }
};

// Метод для получения статуса кулдаунов для всех мини-игр
exports.getGameCooldowns = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Получаем данные пользователя
    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ message: 'Пользователь не найден' });
    }
    
    const now = new Date();
    
    // Информация о кулдаунах для каждой игры
    const cooldowns = {
      typer: {
        lastPlayed: user.lastTyperGame,
        cooldownHours: 4,
        canPlay: true,
        remainingTimeInMs: 0
      },
      match: {
        lastPlayed: user.lastMatchGame,
        cooldownHours: 2,
        canPlay: true,
        remainingTimeInMs: 0
      },
      gemFever: {
        lastPlayed: user.lastGemFeverGame,
        cooldownHours: 6,
        canPlay: true,
        remainingTimeInMs: 0
      }
    };
    
    // Расчет оставшегося времени для каждой игры
    Object.keys(cooldowns).forEach(game => {
      if (cooldowns[game].lastPlayed) {
        const lastPlayed = new Date(cooldowns[game].lastPlayed);
        const cooldownMillis = cooldowns[game].cooldownHours * 60 * 60 * 1000;
        const nextAvailableTime = new Date(lastPlayed.getTime() + cooldownMillis);
        
        if (now < nextAvailableTime) {
          cooldowns[game].canPlay = false;
          cooldowns[game].remainingTimeInMs = nextAvailableTime - now;
        }
      }
    });
    
    res.status(200).json(cooldowns);
  } catch (error) {
    console.error('Ошибка при получении кулдаунов игр:', error);
    res.status(500).json({ message: 'Ошибка сервера при получении кулдаунов игр' });
  }
};

// Метод для запуска мини-игры с проверкой кулдауна
exports.startMiniGame = async (req, res) => {
  try {
    const userId = req.user.id;
    const { gameId } = req.body;
    
    // Преобразуем gameId в число для корректного сравнения
    const gameIdNum = parseInt(gameId, 10);
    
    console.log(`Попытка запуска мини-игры ID=${gameId} (${gameIdNum}) пользователем ID=${userId}`);
    
    // Получаем данные пользователя
    const user = await User.findByPk(userId);
    if (!user) {
      console.log(`Пользователь с ID=${userId} не найден`);
      return res.status(404).json({ message: 'Пользователь не найден' });
    }
    
    // Проверяем, какая игра запускается
    let lastPlayedField, cooldownHours;
    
    if (gameIdNum === 1) {
      // Typer (кликер)
      lastPlayedField = 'lastTyperGame';
      cooldownHours = 4;
    } else if (gameIdNum === 2) {
      // Match (маджонг)
      lastPlayedField = 'lastMatchGame';
      cooldownHours = 2;
    } else if (gameIdNum === 3) {
      // GemFever (merge)
      lastPlayedField = 'lastGemFeverGame';
      cooldownHours = 6;
    } else {
      console.log(`Неизвестный ID игры: ${gameId} (${gameIdNum})`);
      return res.status(400).json({ message: 'Неизвестный ID игры' });
    }
    
    console.log(`Игра: ID=${gameId}, поле=${lastPlayedField}, кулдаун=${cooldownHours} часов`);
    
    // Проверка кулдауна
    const lastPlayed = user[lastPlayedField];
    if (lastPlayed) {
      const now = new Date();
      const cooldownMillis = cooldownHours * 60 * 60 * 1000;
      const nextAvailableTime = new Date(new Date(lastPlayed).getTime() + cooldownMillis);
      
      console.log(`Последний запуск: ${lastPlayed}`);
      console.log(`Доступно с: ${nextAvailableTime}`);
      console.log(`Текущее время: ${now}`);
      
      if (now < nextAvailableTime) {
        const remainingMillis = nextAvailableTime - now;
        console.log(`Игра на кулдауне. Осталось ${Math.floor(remainingMillis / (60 * 1000))} минут`);
        return res.status(403).json({
          message: 'Игра на кулдауне',
          remainingTimeInMs: remainingMillis,
        });
      }
    }
    
    // НЕ обновляем время начала игры здесь - это будет сделано в finishMiniGame
    console.log(`Игра разрешена к запуску. Кулдаун будет установлен после завершения игры.`);
    
    res.status(200).json({
      message: 'Игра успешно начата',
      gameId,
    });
  } catch (error) {
    console.error('Ошибка при запуске мини-игры:', error);
    res.status(500).json({ message: 'Ошибка сервера при запуске мини-игры' });
  }
};

// Метод для завершения мини-игры и получения награды
exports.finishMiniGame = async (req, res) => {
  try {
    const userId = req.user.id;
    const { gameId, score } = req.body;
    
    // Преобразуем gameId в число для корректного сравнения
    const gameIdNum = parseInt(gameId, 10);
    
    console.log(`Завершение игры gameId=${gameId} (${gameIdNum}), score=${score} для пользователя ID=${userId}`);
    
    // Получаем данные пользователя
    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ message: 'Пользователь не найден' });
    }
    
    // Определяем тип игры, максимальную награду и поле кулдауна
    let maxReward, gameType, lastPlayedField;
    
    if (gameIdNum === 1) {
      // Typer (кликер)
      maxReward = 20;
      gameType = 'typer';
      lastPlayedField = 'lastTyperGame';
    } else if (gameIdNum === 2) {
      // Match (маджонг)
      maxReward = 20;
      gameType = 'match';
      lastPlayedField = 'lastMatchGame';
    } else if (gameIdNum === 3) {
      // GemFever (merge)
      maxReward = 25;
      gameType = 'gemfever';
      lastPlayedField = 'lastGemFeverGame';
      
      // Особая обработка для GemFever - фиксированные награды
      // Если score примерно 53.3, это поражение - даем 40 глэмов
      // Если score примерно 100, это победа - даем 100 глэмов
      if (score >= 99) {
        // Победа - 100 глэмов
        user.coins += 100;
        // Устанавливаем кулдаун после завершения игры
        user[lastPlayedField] = new Date();
        await user.save();
        
        // Запись транзакции для GemFever - победа
        await Transaction.create({
          userId,
          type: 'game_reward',
          amount: 100,
          description: `Награда за победу в игре GemFever`
        });
        
        console.log(`Игра GemFever завершена (победа). Установлен кулдаун в поле ${lastPlayedField}`);
        
        return res.status(200).json({
          message: 'Победа в игре GemFever',
          earnedCoins: 100,
          newBalance: user.coins
        });
      } else if (Math.abs(score - 53.3) < 1) {
        // Поражение - 40 глэмов
        user.coins += 40;
        // Устанавливаем кулдаун после завершения игры
        user[lastPlayedField] = new Date();
        await user.save();
        
        // Запись транзакции для GemFever - поражение
        await Transaction.create({
          userId,
          type: 'game_reward',
          amount: 40,
          description: `Награда за поражение в игре GemFever`
        });
        
        console.log(`Игра GemFever завершена (поражение). Установлен кулдаун в поле ${lastPlayedField}`);
        
        return res.status(200).json({
          message: 'Поражение в игре GemFever',
          earnedCoins: 40,
          newBalance: user.coins
        });
      }
    } else {
      console.log(`Неизвестный ID игры: ${gameId} (${gameIdNum})`);
      return res.status(400).json({ message: 'Неизвестный ID игры' });
    }
    
    // Расчет награды (score обычно передается как процент успеха от 0 до 100)
    // Ограничиваем score до диапазона 0-100
    const normalizedScore = Math.max(0, Math.min(100, score || 0));
    const reward = Math.floor((normalizedScore / 100) * maxReward);
    
    console.log(`Расчет награды: score=${normalizedScore}%, maxReward=${maxReward}, reward=${reward}`);
    
    // Начисление монет пользователю и установка кулдауна
    user.coins += reward;
    user[lastPlayedField] = new Date();
    await user.save();
    
    // Запись транзакции для обычной награды
    await Transaction.create({
      userId,
      type: 'game_reward',
      amount: reward,
      description: `Награда за игру ${gameType} (${normalizedScore}% успеха)`
    });
    
    console.log(`Игра ${gameType} завершена. Установлен кулдаун в поле ${lastPlayedField}`);
    
    res.status(200).json({
      message: 'Игра успешно завершена',
      earnedCoins: reward,
      newBalance: user.coins
    });
  } catch (error) {
    console.error('Ошибка при завершении мини-игры:', error);
    res.status(500).json({ message: 'Ошибка сервера при завершении мини-игры' });
  }
};