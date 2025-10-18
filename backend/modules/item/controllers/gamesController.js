const { User, Transaction } = require('../../database');
const logger = require('../../../config/winston').createModuleLogger({ module: 'item' });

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
        remainingTimeInMs: 0,
      },
      match: {
        lastPlayed: user.lastMatchGame,
        cooldownHours: 2,
        canPlay: true,
        remainingTimeInMs: 0,
      },
      gemFever: {
        lastPlayed: user.lastGemFeverGame,
        cooldownHours: 6,
        canPlay: true,
        remainingTimeInMs: 0,
      },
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
    logger.error('Ошибка при получении кулдаунов игр:', error);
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
    
    logger.info(`Попытка запуска мини-игры ID=${gameId} (${gameIdNum}) пользователем ID=${userId}`);
    
    // Получаем данные пользователя
    const user = await User.findByPk(userId);
    if (!user) {
      logger.info(`Пользователь с ID=${userId} не найден`);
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
      logger.info(`Неизвестный ID игры: ${gameId} (${gameIdNum})`);
      return res.status(400).json({ message: 'Неизвестный ID игры' });
    }
    
    logger.info(`Игра: ID=${gameId}, поле=${lastPlayedField}, кулдаун=${cooldownHours} часов`);
    
    // Проверка кулдауна
    const lastPlayed = user[lastPlayedField];
    if (lastPlayed) {
      const now = new Date();
      const cooldownMillis = cooldownHours * 60 * 60 * 1000;
      const nextAvailableTime = new Date(new Date(lastPlayed).getTime() + cooldownMillis);
      
      logger.info(`Последний запуск: ${lastPlayed}`);
      logger.info(`Доступно с: ${nextAvailableTime}`);
      logger.info(`Текущее время: ${now}`);
      
      if (now < nextAvailableTime) {
        const remainingMillis = nextAvailableTime - now;
        logger.info(`Игра на кулдауне. Осталось ${Math.floor(remainingMillis / (60 * 1000))} минут`);
        return res.status(403).json({
          message: 'Игра на кулдауне',
          remainingTimeInMs: remainingMillis,
        });
      }
    }
    
    // НЕ обновляем время начала игры здесь - это будет сделано в finishMiniGame
    logger.info('Игра разрешена к запуску. Кулдаун будет установлен после завершения игры.');
    
    res.status(200).json({
      message: 'Игра успешно начата',
      gameId,
    });
  } catch (error) {
    logger.error('Ошибка при запуске мини-игры:', error);
    res.status(500).json({ message: 'Ошибка сервера при запуске мини-игры' });
  }
};

// Метод для завершения мини-игры и получения награды
exports.finishMiniGame = async (req, res) => {
  try {
    const userId = req.user.id;
    const { gameId, score } = req.body;
    const gameIdNum = parseInt(gameId, 10);
    const rawScore = score || 0;

    logger.info(`Завершение игры gameId=${gameId} (${gameIdNum}), score=${rawScore} для пользователя ID=${userId}`);

    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ message: 'Пользователь не найден' });
    }

    let reward = 0;
    let gameType = '';
    let lastPlayedField = '';
    let description = '';

    if (gameIdNum === 1) { // Typer (кликер)
      gameType = 'typer';
      lastPlayedField = 'lastTyperGame';
      reward = Math.floor((Math.max(0, rawScore) / 10) * 2);
      description = `Награда за игру ${gameType} (счет ${rawScore})`;

    } else if (gameIdNum === 2) { // Match (маджонг)
      gameType = 'match';
      lastPlayedField = 'lastMatchGame';
      reward = Math.max(0, rawScore); // Награда уже рассчитана на клиенте
      const levelsCompleted = rawScore > 0 ? rawScore / 5 : 0;
      description = `Награда за игру ${gameType} (пройдено уровней: ${levelsCompleted})`;

    } else if (gameIdNum === 3) { // GemFever (merge)
      gameType = 'gemfever';
      lastPlayedField = 'lastGemFeverGame';
      
      // Награда полностью рассчитывается на клиенте и передается в score
      reward = Math.max(0, rawScore);
      description = `Награда за игру GemFever (счет ${rawScore})`;
      
      user.coins += reward;
      user[lastPlayedField] = new Date();
      await user.save();

      await Transaction.create({ userId, type: 'game_reward', amount: reward, description });

      logger.info(`Игра ${gameType} завершена. Установлен кулдаун в поле ${lastPlayedField}`);
      return res.status(200).json({
        message: 'Игра GemFever завершена',
        earnedCoins: reward,
        newBalance: user.coins,
      });

    } else {
      return res.status(400).json({ message: 'Неизвестный ID игры' });
    }

    // --- Общий блок для Typer и Match ---
    logger.info(`Расчет награды для ${gameType}: score=${rawScore}, reward=${reward}`);

    user.coins += reward;
    user[lastPlayedField] = new Date();
    await user.save();

    await Transaction.create({ userId, type: 'game_reward', amount: reward, description });

    logger.info(`Игра ${gameType} завершена. Установлен кулдаун в поле ${lastPlayedField}`);

    res.status(200).json({
      message: 'Игра успешно завершена',
      earnedCoins: reward,
      newBalance: user.coins,
    });

  } catch (error) {
    logger.error('Ошибка при завершении мини-игры:', error);
    res.status(500).json({ message: 'Ошибка сервера при завершении мини-игры' });
  }
};
