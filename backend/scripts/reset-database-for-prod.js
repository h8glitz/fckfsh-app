/**
 * Скрипт для полной очистки базы данных перед продом
 * ВНИМАНИЕ: Удаляет ВСЕ данные кроме системных файлов и предметов!
 */

require('dotenv').config();
const readline = require('readline');
const { sequelize } = require('../modules/database');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

async function resetDatabase() {
  console.log('\n⚠️  ВНИМАНИЕ: Этот скрипт удалит ВСЕ данные из базы!\n');
  console.log('Будут удалены:');
  console.log('  - Все пользователи');
  console.log('  - Все бренды и их участники');
  console.log('  - Все новости брендов');
  console.log('  - Все трейды');
  console.log('  - Все инвентари пользователей');
  console.log('  - Все рефералы');
  console.log('  - Все стрики и награды');
  console.log('  - Все показы');
  console.log('\nНЕ будут удалены:');
  console.log('  - Предметы (Items)');
  console.log('  - Системные файлы (Scene.glb и т.д.)');
  console.log('  - Товары магазина (Shop)');
  console.log('');

  const answer = await new Promise(resolve => {
    rl.question('Введите "RESET" для подтверждения: ', resolve);
  });

  if (answer !== 'RESET') {
    console.log('❌ Операция отменена');
    process.exit(0);
  }

  console.log('\n🔄 Начинаем очистку базы данных...\n');

  try {
    // Порядок важен из-за foreign keys
    const tablesToClear = [
      'TradeItems',
      'Trades',
      'BrandNews',
      'BrandInvites',
      'BrandMembers',
      'BrandSubscriptions',
      'Brands',
      'UserItems',
      'UserStreaks',
      'DailyRewards',
      'Referrals',
      'Shows',
      'NewsLikes',
      'NewsComments',
      'News',
      'Users',
    ];

    for (const table of tablesToClear) {
      try {
        const result = await sequelize.query(`DELETE FROM "${table}"`, { type: 'DELETE' });
        console.log(`✅ ${table} - очищена`);
      } catch (error) {
        if (error.message.includes('does not exist')) {
          console.log(`⏭️  ${table} - таблица не существует, пропускаем`);
        } else {
          console.log(`⚠️  ${table} - ошибка: ${error.message}`);
        }
      }
    }

    // Сбрасываем sequences для auto-increment
    console.log('\n🔄 Сбрасываем счётчики ID...\n');
    
    const sequences = [
      'Users_id_seq',
      'Brands_id_seq',
      'BrandMembers_id_seq',
      'BrandInvites_id_seq',
      'BrandNews_id_seq',
      'BrandSubscriptions_id_seq',
      'Trades_id_seq',
      'TradeItems_id_seq',
      'UserItems_id_seq',
      'UserStreaks_id_seq',
      'DailyRewards_id_seq',
      'Referrals_id_seq',
      'Shows_id_seq',
      'News_id_seq',
      'NewsLikes_id_seq',
      'NewsComments_id_seq',
    ];

    for (const seq of sequences) {
      try {
        await sequelize.query(`ALTER SEQUENCE "${seq}" RESTART WITH 1`);
        console.log(`✅ ${seq} - сброшен`);
      } catch (error) {
        // Игнорируем ошибки несуществующих sequences
      }
    }

    console.log('\n✅ База данных успешно очищена и готова к проду! 🎉\n');
    
  } catch (error) {
    console.error('\n❌ Ошибка при очистке базы:', error.message);
    process.exit(1);
  }

  rl.close();
  process.exit(0);
}

resetDatabase();
