const { User, Transaction } = require('../models');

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
      maxReward = 30;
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
    let reward = Math.floor((normalizedScore / 100) * maxReward);

    // Особая логика для Typer по требованию
    if (gameIdNum === 1) {
      reward = Math.floor((Math.max(0, score || 0) / 10) * 2);
    }
    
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