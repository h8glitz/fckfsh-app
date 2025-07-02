const { Show, ShowStage } = require('../models');

const initializeShows = async () => {
  try {
    console.log('Инициализация показов...');

    // Создаем показ Versace
    const versaceShow = await Show.findOrCreate({
      where: { brand: 'Versace' },
      defaults: {
        name: 'Versace Spring-Summer 2025',
        brand: 'Versace',
        description: 'Весна-лето Милан 2025',
        requiredLevel: 5,
        totalStages: 5,
        stageTimeMinutes: 3,
        waitTimeMinutes: 1,
        rewardCoins: 500,
        backgroundImage: '/shows/background/versace.webp',
        brandIcon: '/shows/brand_icons/versace.svg',
        isActive: true,
        maxAttemptsPerStage: 3,
        cooldownHours: 24
      }
    });

    // Создаем показ Rick Owens
    const rickOwensShow = await Show.findOrCreate({
      where: { brand: 'Rick Owens' },
      defaults: {
        name: 'Rick Owens Spring-Summer 2025',
        brand: 'Rick Owens',
        description: 'Весна-лето Париж 2025',
        requiredLevel: 10,
        totalStages: 5,
        stageTimeMinutes: 3,
        waitTimeMinutes: 1,
        rewardCoins: 1000,
        backgroundImage: '/shows/background/rick_owens.svg',
        brandIcon: '/shows/brand_icons/rick_owens.svg',
        isActive: true,
        maxAttemptsPerStage: 3,
        cooldownHours: 24
      }
    });

    // Создаем этапы для Versace
    const versaceStages = [
      { title: 'Этап 1: Ткань вдохновения', description: 'Выбор материалов и концепции' },
      { title: 'Этап 2: Игла и нить', description: 'Создание первых эскизов' },
      { title: 'Этап 3: Пробный показ', description: 'Репетиция перед главным событием' },
      { title: 'Этап 4: Свет софитов', description: 'Подготовка к выходу на подиум' },
      { title: 'Этап 5: Триумф стиля', description: 'Финальный показ коллекции' }
    ];

    for (let i = 0; i < versaceStages.length; i++) {
      await ShowStage.findOrCreate({
        where: { 
          showId: versaceShow[0].id, 
          stageNumber: i + 1 
        },
        defaults: {
          showId: versaceShow[0].id,
          stageNumber: i + 1,
          title: versaceStages[i].title,
          description: versaceStages[i].description,
          hasCaptcha: Math.random() < 0.3, // 30% шанс капчи
          captchaType: 'button_color',
          timeMinutes: 3,
          waitTimeMinutes: 1
        }
      });
    }

    // Создаем этапы для Rick Owens
    const rickOwensStages = [
      { title: 'Этап 1: Темная эстетика', description: 'Погружение в мир авангарда' },
      { title: 'Этап 2: Архитектура формы', description: 'Создание структурных силуэтов' },
      { title: 'Этап 3: Готическая элегантность', description: 'Работа с драпировками' },
      { title: 'Этап 4: Подиумная драма', description: 'Репетиция перед показом' },
      { title: 'Этап 5: Мастерство тьмы', description: 'Финальная презентация коллекции' }
    ];

    for (let i = 0; i < rickOwensStages.length; i++) {
      await ShowStage.findOrCreate({
        where: { 
          showId: rickOwensShow[0].id, 
          stageNumber: i + 1 
        },
        defaults: {
          showId: rickOwensShow[0].id,
          stageNumber: i + 1,
          title: rickOwensStages[i].title,
          description: rickOwensStages[i].description,
          hasCaptcha: Math.random() < 0.3, // 30% шанс капчи
          captchaType: 'button_color',
          timeMinutes: 3,
          waitTimeMinutes: 1
        }
      });
    }

    console.log('Показы успешно инициализированы!');
    console.log(`Versace Show ID: ${versaceShow[0].id}`);
    console.log(`Rick Owens Show ID: ${rickOwensShow[0].id}`);

  } catch (error) {
    console.error('Ошибка при инициализации показов:', error);
  }
};

// Запускаем инициализацию, если файл вызван напрямую
if (require.main === module) {
  initializeShows().then(() => {
    process.exit(0);
  }).catch((error) => {
    console.error(error);
    process.exit(1);
  });
}

module.exports = initializeShows;