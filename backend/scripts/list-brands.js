const { Brand } = require('../modules/database/models');

async function listBrands() {
  try {
    const brands = await Brand.findAll({
      attributes: ['id', 'name', 'membersCount', 'createdAt'],
      order: [['id', 'ASC']]
    });

    console.log('\nБренды в базе данных:\n');
    if (brands.length === 0) {
      console.log('  Нет брендов в базе');
    } else {
      brands.forEach(b => {
        console.log(`  ID: ${b.id}, Name: ${b.name}, Members: ${b.membersCount || 0}`);
      });
    }
    console.log(`\nВсего брендов: ${brands.length}\n`);
    process.exit(0);
  } catch (error) {
    console.error('Ошибка:', error);
    process.exit(1);
  }
}

listBrands();






