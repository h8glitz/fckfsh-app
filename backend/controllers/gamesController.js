const { User, Transaction } = require('../models');
const ApiError = require('../utils/ApiError');
const { success } = require('../utils/responseHelper');

// Метод для получения статуса кулдаунов для всех мини-игр
exports.getGameCooldowns = async (req, res, next) => {
  try {
    const userId = req.user.id;
    
    // Получаем данные пользователя
    const user = await User.findByPk(userId);
    if (!user) {
      return next(ApiError.notFound('Пользователь не найден'));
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
    
    return success(res, cooldowns, 'Кулдауны игр получены успешно');
  } catch (error) {
    console.error('Ошибка при получении кулдаунов игр:', error);
    return next(ApiError.internal('Ошибка сервера при получении кулдаунов игр'));
  }
};

// Метод для запуска мини-игры с проверкой кулдауна
exports.startMiniGame = async (req, res, next) => {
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
      return next(ApiError.notFound('Пользователь не найден'));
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
      return next(ApiError.badRequest('Неизвестный ID игры'));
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
        return next(ApiError.forbidden(`Игра на кулдауне. Осталось: ${Math.floor(remainingMillis / 1000)} секунд`));
      }
    }
    
    // НЕ обновляем время начала игры здесь - это будет сделано в finishMiniGame
    console.log(`Игра разрешена к запуску. Кулдаун будет установлен после завершения игры.`);
    
    return success(res, {
      gameId,
      startTime: new Date()
    }, 'Игра успешно начата');
  } catch (error) {
    console.error('Ошибка при запуске мини-игры:', error);
    return next(ApiError.internal('Ошибка сервера при запуске мини-игры'));
  }
};

// Метод для завершения мини-игры и получения награды
exports.finishMiniGame = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { gameId, score } = req.body;
    const gameIdNum = parseInt(gameId, 10);
    const rawScore = score || 0;

    console.log(`Завершение игры gameId=${gameId} (${gameIdNum}), score=${rawScore} для пользователя ID=${userId}`);

    const user = await User.findByPk(userId);
    if (!user) {
      return next(ApiError.notFound('Пользователь не найден'));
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

      console.log(`Игра ${gameType} завершена. Установлен кулдаун в поле ${lastPlayedField}`);
      return success(res, {
        reward: reward,
        newBalance: user.coins
      }, 'Игра GemFever завершена');

    } else {
      return next(ApiError.badRequest('Неизвестный ID игры'));
    }

    // --- Общий блок для Typer и Match ---
    console.log(`Расчет награды для ${gameType}: score=${rawScore}, reward=${reward}`);

    user.coins += reward;
    user[lastPlayedField] = new Date();
    await user.save();

    await Transaction.create({ userId, type: 'game_reward', amount: reward, description });

    console.log(`Игра ${gameType} завершена. Установлен кулдаун в поле ${lastPlayedField}`);

    return success(res, {
      reward: reward,
      newBalance: user.coins
    }, 'Игра успешно завершена');

  } catch (error) {
    console.error('Ошибка при завершении мини-игры:', error);
    return next(ApiError.internal('Ошибка сервера при завершении мини-игры'));
  }
};