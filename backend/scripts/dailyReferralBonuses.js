const cron = require('node-cron');
const { processDailyReferralBonuses } = require('../controllers/friendController');

// Запускаем каждый день в 00:01
const startDailyReferralBonusJob = () => {
  console.log('Инициализация задачи ежедневных реферальных бонусов...');
  
  // Cron выражение: минута час день месяц день_недели
  // '1 0 * * *' означает каждый день в 00:01
  cron.schedule('1 0 * * *', async () => {
    console.log('Запуск ежедневного начисления реферальных бонусов...');
    try {
      await processDailyReferralBonuses();
      console.log('Ежедневное начисление реферальных бонусов завершено успешно');
    } catch (error) {
      console.error('Ошибка при выполнении ежедневного начисления реферальных бонусов:', error);
    }
  }, {
    scheduled: true,
    timezone: "Europe/Moscow"
  });

  console.log('Задача ежедневных реферальных бонусов настроена (каждый день в 00:01 МСК)');
};

// Функция для ручного запуска (для тестирования)
const runManualReferralBonuses = async () => {
  console.log('Ручной запуск начисления реферальных бонусов...');
  try {
    await processDailyReferralBonuses();
    console.log('Ручное начисление реферальных бонусов завершено успешно');
  } catch (error) {
    console.error('Ошибка при ручном начислении реферральных бонусов:', error);
  }
};

module.exports = {
  startDailyReferralBonusJob,
  runManualReferralBonuses
};