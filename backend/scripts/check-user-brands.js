/**
 * Check user's brand memberships
 * Run: node scripts/check-user-brands.js <userId>
 */

const { User, Brand, BrandMember } = require('../models');

async function checkUserBrands(userId) {
  try {
    console.log(`\n🔍 Проверка брендов для пользователя ID: ${userId}\n`);

    // Find user
    const user = await User.findByPk(userId, {
      attributes: ['id', 'username', 'telegramId'],
    });

    if (!user) {
      console.log('❌ Пользователь не найден');
      process.exit(1);
    }

    console.log(`👤 Пользователь: ${user.username} (ID: ${user.id}, Telegram: ${user.telegramId})\n`);

    // Find brand memberships
    const memberships = await BrandMember.findAll({
      where: { userId },
      include: [{
        model: Brand,
        attributes: ['id', 'name', 'creatorId', 'logo'],
      }],
    });

    if (memberships.length === 0) {
      console.log('📭 Пользователь не состоит ни в одном бренде\n');
      console.log('💡 Чтобы добавить пользователя в бренд:');
      console.log('   1. Создайте бренд через UI');
      console.log('   2. Или пригласите пользователя в существующий бренд');
      console.log('   3. Или вступите в бренд через заявку\n');
    } else {
      console.log(`✅ Найдено брендов: ${memberships.length}\n`);
      
      memberships.forEach((membership, index) => {
        console.log(`${index + 1}. Бренд: ${membership.Brand.name} (ID: ${membership.Brand.id})`);
        console.log(`   Роль: ${membership.role}`);
        console.log(`   Создатель: ${membership.Brand.creatorId === userId ? 'Да (этот пользователь)' : 'Нет'}`);
        console.log(`   Дата вступления: ${membership.joinedAt}`);
        console.log('');
      });
    }

    // Show all brands for reference
    const allBrands = await Brand.findAll({
      attributes: ['id', 'name', 'creatorId'],
      limit: 10,
    });

    console.log('📊 Доступные бренды в системе (первые 10):');
    allBrands.forEach((brand, index) => {
      console.log(`   ${index + 1}. ${brand.name} (ID: ${brand.id}, Создатель: ${brand.creatorId})`);
    });

    process.exit(0);
  } catch (error) {
    console.error('❌ Ошибка:', error);
    process.exit(1);
  }
}

// Get userId from command line
const userId = process.argv[2] || 68; // Default to user from logs
checkUserBrands(userId);

