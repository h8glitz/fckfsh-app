const { User, Friend, Transaction } = require('../models');
const { Op } = require('sequelize');

async function testCompleteSystem() {
  try {
    console.log('=== Полное тестирование системы друзей/рефералов ===\n');

    // 1. Проверяем пользователей
    console.log('1. Пользователи в системе:');
    const users = await User.findAll({
      attributes: ['id', 'username', 'telegramId', 'referralCode', 'referredBy', 'totalReferralEarnings'],
      order: [['id', 'ASC']]
    });

    users.forEach(user => {
      console.log(`   ID: ${user.id}, Username: ${user.username}, TelegramID: ${user.telegramId}`);
      console.log(`   Реферальный код: ${user.referralCode || 'не установлен'}`);
      console.log(`   Приглашен пользователем: ${user.referredBy || 'нет'}`);
      console.log(`   Заработано с рефералов: ${user.totalReferralEarnings || 0}\n`);
    });

    // 2. Проверяем связи дружбы
    console.log('2. Связи дружбы:');
    const friendships = await Friend.findAll({
      include: [
        { model: User, as: 'user', attributes: ['username'] },
        { model: User, as: 'friend', attributes: ['username'] }
      ]
    });

    if (friendships.length === 0) {
      console.log('   Нет связей дружбы\n');
    } else {
      friendships.forEach(friendship => {
        console.log(`   ${friendship.user.username} -> ${friendship.friend.username}`);
        console.log(`   Статус: ${friendship.status}, Реферал: ${friendship.isReferral}\n`);
      });
    }

    // 3. Проверяем реферальные коды
    console.log('3. Проверка реферальных кодов:');
    const usersWithReferralCodes = users.filter(user => user.referralCode);
    
    if (usersWithReferralCodes.length === 0) {
      console.log('   Нет пользователей с реферальными кодами\n');
    } else {
      for (const user of usersWithReferralCodes) {
        console.log(`   Пользователь ${user.username}:`);
        console.log(`   Реферальный код: ${user.referralCode}`);
        
        // Проверяем, кого пригласил этот пользователь
        const referrals = await User.findAll({
          where: { referredBy: user.id },
          attributes: ['username', 'telegramId']
        });
        
        if (referrals.length > 0) {
          console.log(`   Приглашенные пользователи:`);
          referrals.forEach(referral => {
            console.log(`     - ${referral.username} (${referral.telegramId})`);
          });
        } else {
          console.log(`   Никого не пригласил`);
        }
        console.log('');
      }
    }

    // 4. Проверяем транзакции реферальных бонусов
    console.log('4. Реферальные транзакции:');
    const referralTransactions = await Transaction.findAll({
      where: { type: 'referral_bonus' },
      include: [{ model: User, attributes: ['username'] }],
      order: [['createdAt', 'DESC']]
    });

    if (referralTransactions.length === 0) {
      console.log('   Нет реферальных транзакций\n');
    } else {
      referralTransactions.forEach(transaction => {
        console.log(`   ${transaction.User.username}: +${transaction.amount} монет`);
        console.log(`   Дата: ${transaction.createdAt}`);
        console.log(`   Описание: ${transaction.description}\n`);
      });
    }

    // 5. Тестируем API эндпоинты
    console.log('5. Тестирование API эндпоинтов:');
    
    // Тестируем генерацию реферальной ссылки для первого пользователя
    if (users.length > 0) {
      const testUser = users[0];
      console.log(`   Тестируем для пользователя: ${testUser.username}`);
      
      // Проверяем, есть ли у пользователя реферальный код
      if (!testUser.referralCode) {
        console.log('   Пользователь не имеет реферального кода, создаем...');
        const crypto = require('crypto');
        const referralCode = crypto.randomBytes(8).toString('hex');
        await testUser.update({ referralCode });
        console.log(`   Создан реферальный код: ${referralCode}`);
      }
      
      console.log(`   Реферальная ссылка: https://t.me/fckfsh_bot/app?startapp=${testUser.referralCode}`);
    }

    console.log('\n=== Тестирование завершено ===');
    
  } catch (error) {
    console.error('Ошибка при тестировании:', error);
  }
}

// Запускаем тест
testCompleteSystem().then(() => {
  console.log('Тест завершен');
  process.exit(0);
}).catch(error => {
  console.error('Критическая ошибка:', error);
  process.exit(1);
});