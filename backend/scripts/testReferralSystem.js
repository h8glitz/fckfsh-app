const { User, Friend, Transaction } = require('../models');
const { processDailyReferralBonuses } = require('../controllers/friendController');

const testReferralSystem = async () => {
  try {
    console.log('🧪 Тестирование реферальной системы...\n');

    // 1. Создаем тестовых пользователей
    console.log('1. Создание тестовых пользователей...');
    
    const referrer = await User.create({
      telegramId: 'test_referrer_123',
      username: 'test_referrer',
      coins: 1000,
      referralCode: 'TEST123'
    });
    console.log(`✅ Создан пользователь-реферер: ${referrer.username} (ID: ${referrer.id})`);

    const referral1 = await User.create({
      telegramId: 'test_referral_456',
      username: 'test_referral_1',
      coins: 500,
      referredBy: referrer.id
    });
    console.log(`✅ Создан реферал 1: ${referral1.username} (ID: ${referral1.id})`);

    const referral2 = await User.create({
      telegramId: 'test_referral_789',
      username: 'test_referral_2',
      coins: 300,
      referredBy: referrer.id
    });
    console.log(`✅ Создан реферал 2: ${referral2.username} (ID: ${referral2.id})`);

    // 2. Создаем связи дружбы
    console.log('\n2. Создание связей дружбы...');
    
    await Friend.create({
      userId: referrer.id,
      friendId: referral1.id,
      status: 'accepted',
      isReferral: true
    });

    await Friend.create({
      userId: referral1.id,
      friendId: referrer.id,
      status: 'accepted',
      isReferral: true
    });

    await Friend.create({
      userId: referrer.id,
      friendId: referral2.id,
      status: 'accepted',
      isReferral: true
    });

    await Friend.create({
      userId: referral2.id,
      friendId: referrer.id,
      status: 'accepted',
      isReferral: true
    });

    console.log('✅ Связи дружбы созданы');

    // 3. Создаем тестовые транзакции для рефералов (вчерашняя дата)
    console.log('\n3. Создание тестовых транзакций...');
    
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    yesterday.setHours(12, 0, 0, 0);

    await Transaction.create({
      userId: referral1.id,
      type: 'reward',
      amount: 100,
      description: 'Тестовая награда',
      createdAt: yesterday
    });

    await Transaction.create({
      userId: referral1.id,
      type: 'show_reward',
      amount: 50,
      description: 'Награда за показ',
      createdAt: yesterday
    });

    await Transaction.create({
      userId: referral2.id,
      type: 'reward',
      amount: 200,
      description: 'Тестовая награда',
      createdAt: yesterday
    });

    console.log('✅ Тестовые транзакции созданы');

    // 4. Проверяем начальное состояние
    console.log('\n4. Начальное состояние:');
    const referrerBefore = await User.findByPk(referrer.id);
    console.log(`💰 Монеты реферера до начисления: ${referrerBefore.coins}`);
    console.log(`📊 Общий заработок от рефералов: ${referrerBefore.totalReferralEarnings}`);

    // 5. Запускаем процесс начисления бонусов
    console.log('\n5. Запуск процесса начисления реферальных бонусов...');
    await processDailyReferralBonuses();

    // 6. Проверяем результат
    console.log('\n6. Результат после начисления:');
    const referrerAfter = await User.findByPk(referrer.id);
    console.log(`💰 Монеты реферера после начисления: ${referrerAfter.coins}`);
    console.log(`📊 Общий заработок от рефералов: ${referrerAfter.totalReferralEarnings}`);
    
    const earnedBonus = referrerAfter.coins - referrerBefore.coins;
    console.log(`🎉 Начислено бонуса: ${earnedBonus} монет`);

    // Ожидаемый бонус: (100 + 50 + 200) * 0.01 = 3.5, округленно 3
    const expectedBonus = Math.floor((100 + 50 + 200) * 0.01);
    console.log(`🎯 Ожидаемый бонус: ${expectedBonus} монет`);

    if (earnedBonus === expectedBonus) {
      console.log('✅ Тест пройден успешно!');
    } else {
      console.log('❌ Тест не пройден - неожиданный результат');
    }

    // 7. Проверяем созданную транзакцию
    console.log('\n7. Проверка транзакции реферального бонуса...');
    const bonusTransaction = await Transaction.findOne({
      where: {
        userId: referrer.id,
        type: 'referral_bonus'
      },
      order: [['createdAt', 'DESC']]
    });

    if (bonusTransaction) {
      console.log(`✅ Транзакция создана: ${bonusTransaction.amount} монет`);
      console.log(`📝 Описание: ${bonusTransaction.description}`);
    } else {
      console.log('❌ Транзакция реферального бонуса не найдена');
    }

    // 8. Очистка тестовых данных
    console.log('\n8. Очистка тестовых данных...');
    await Transaction.destroy({ where: { userId: [referrer.id, referral1.id, referral2.id] } });
    await Friend.destroy({ where: { userId: [referrer.id, referral1.id, referral2.id] } });
    await User.destroy({ where: { id: [referrer.id, referral1.id, referral2.id] } });
    console.log('✅ Тестовые данные очищены');

    console.log('\n🎉 Тестирование завершено!');

  } catch (error) {
    console.error('❌ Ошибка при тестировании:', error);
  }
};

// Запускаем тест, если файл вызван напрямую
if (require.main === module) {
  const sequelize = require('../config/db');
  
  sequelize.authenticate()
    .then(() => {
      console.log('📡 Подключение к базе данных установлено');
      return testReferralSystem();
    })
    .then(() => {
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Ошибка:', error);
      process.exit(1);
    });
}

module.exports = { testReferralSystem };