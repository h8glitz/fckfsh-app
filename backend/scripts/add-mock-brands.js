/**
 * Add mock brands to the database
 * Run: node scripts/add-mock-brands.js
 */

const { Brand, BrandMember, User } = require('../modules/database/models');

const MOCK_BRANDS = [
  {
    name: 'FCK FSH',
    description: '1,6K подписчиков',
    maxMembers: 5000,
    reputation: 85,
    profitability: 70,
    innovation: 90,
    level: 5,
    experience: 5000,
  },
  {
    name: 'Urban Style',
    description: '850 подписчиков',
    maxMembers: 2000,
    reputation: 70,
    profitability: 65,
    innovation: 75,
    level: 3,
    experience: 2500,
  },
  {
    name: 'Elite Fashion',
    description: '2,3K подписчиков',
    maxMembers: 10000,
    reputation: 95,
    profitability: 88,
    innovation: 92,
    level: 7,
    experience: 8500,
  },
  {
    name: 'Street Kings',
    description: '1,2K подписчиков',
    maxMembers: 3000,
    reputation: 78,
    profitability: 72,
    innovation: 80,
    level: 4,
    experience: 3800,
  },
  {
    name: 'Luxury Wave',
    description: '3,5K подписчиков',
    maxMembers: 15000,
    reputation: 98,
    profitability: 95,
    innovation: 97,
    level: 10,
    experience: 15000,
  },
];

async function addMockBrands() {
  try {
    console.log('\n🎨 Добавление моковых брендов...\n');

    // Найдем первого пользователя для назначения создателем
    const firstUser = await User.findOne({
      order: [['id', 'ASC']],
    });

    if (!firstUser) {
      console.log('❌ В базе данных нет пользователей. Создайте хотя бы одного пользователя.');
      process.exit(1);
    }

    console.log(`👤 Используем пользователя ID ${firstUser.id} (${firstUser.username}) как создателя брендов\n`);

    for (const mockBrand of MOCK_BRANDS) {
      // Проверяем, существует ли бренд с таким именем
      const existingBrand = await Brand.findOne({
        where: { name: mockBrand.name },
      });

      if (existingBrand) {
        console.log(`⏭️  Бренд "${mockBrand.name}" уже существует, пропускаем...`);
        continue;
      }

      // Создаем бренд
      const brand = await Brand.create({
        ...mockBrand,
        creatorId: firstUser.id,
      });

      console.log(`✅ Создан бренд: ${brand.name} (ID: ${brand.id})`);

      // Добавляем создателя как члена бренда с ролью руководитель
      await BrandMember.create({
        brandId: brand.id,
        userId: firstUser.id,
        role: 'руководитель',
        joinedAt: new Date(),
      });

      console.log(`   Добавлен создатель как руководитель\n`);
    }

    console.log('✨ Моковые бренды успешно добавлены!\n');

    // Показываем статистику
    const totalBrands = await Brand.count();
    console.log(`📊 Всего брендов в базе: ${totalBrands}\n`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Ошибка:', error);
    process.exit(1);
  }
}

addMockBrands();

