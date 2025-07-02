const { User, Friend } = require('../models');
const sequelize = require('../config/db');

async function testReferralAuth() {
  try {
    console.log('🔍 Тестирование реферальной авторизации...');
    
    // Подключаемся к базе данных
    await sequelize.authenticate();
    console.log('✅ Подключение к базе данных установлено');
    
    // Ищем пользователя с ID 73361129
    const referrer = await User.findByPk(73361129);
    if (referrer) {
      console.log('✅ Найден пользователь-реферер:', {
        id: referrer.id,
        username: referrer.username,
        referralCode: referrer.referralCode
      });
    } else {
      console.log('❌ Пользователь с ID 73361129 не найден');
      
      // Показываем всех пользователей для отладки
      const allUsers = await User.findAll({
        attributes: ['id', 'username', 'referralCode'],
        limit: 10
      });
      console.log('📋 Первые 10 пользователей в базе:');
      allUsers.forEach(user => {
        console.log(`  - ID: ${user.id}, Username: ${user.username}, ReferralCode: ${user.referralCode}`);
      });
    }
    
    // Проверяем, есть ли пользователи с реферальными кодами
    const usersWithReferralCodes = await User.findAll({
      where: {
        referralCode: { [require('sequelize').Op.ne]: null }
      },
      attributes: ['id', 'username', 'referralCode'],
      limit: 5
    });
    
    console.log('📋 Пользователи с реферальными кодами:');
    usersWithReferralCodes.forEach(user => {
      console.log(`  - ID: ${user.id}, Username: ${user.username}, ReferralCode: ${user.referralCode}`);
    });
    
    // Проверяем реферальные связи
    const referralConnections = await Friend.findAll({
      where: { isReferral: true },
      include: [
        { model: User, as: 'user', attributes: ['id', 'username'] },
        { model: User, as: 'friend', attributes: ['id', 'username'] }
      ],
      limit: 5
    });
    
    console.log('📋 Реферальные связи:');
    referralConnections.forEach(connection => {
      console.log(`  - ${connection.user.username} (${connection.user.id}) -> ${connection.friend.username} (${connection.friend.id})`);
    });
    
  } catch (error) {
    console.error('❌ Ошибка при тестировании:', error);
  } finally {
    await sequelize.close();
    console.log('🔌 Соединение с базой данных закрыто');
  }
}

// Запускаем тест
testReferralAuth();