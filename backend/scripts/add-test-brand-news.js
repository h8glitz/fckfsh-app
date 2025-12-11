/**
 * Script to add test brand news for development
 * Run: node scripts/add-test-brand-news.js
 */

const { BrandNews, Brand, User } = require('../modules/database/models');

async function addTestNews() {
  try {
    console.log('🚀 Adding test brand news...');

    // Find first brand
    const brand = await Brand.findOne({
      order: [['id', 'ASC']]
    });

    if (!brand) {
      console.error('❌ No brands found. Please create a brand first.');
      process.exit(1);
    }

    // Find first user (to use as creator)
    const user = await User.findOne({
      order: [['id', 'ASC']]
    });

    if (!user) {
      console.error('❌ No users found. Please create a user first.');
      process.exit(1);
    }

    console.log(`✅ Found brand: ${brand.name} (ID: ${brand.id})`);
    console.log(`✅ Found user: ${user.username} (ID: ${user.id})`);

    // Create test news
    const testNews = [
      {
        brandId: brand.id,
        title: 'Новая коллекция уже доступна!',
        content: 'Мы рады представить нашу новую коллекцию одежды. Уникальные дизайны, качественные материалы и стиль, который выделит вас из толпы. Посетите наш магазин и будьте первыми!',
        imageUrl: '/uploads/news/collection-preview.jpg',
        isApproved: false, // Not approved yet - needs moderation
        views: 0,
        likes: 0,
        comments: 0,
        createdBy: user.id,
      },
      {
        brandId: brand.id,
        title: 'Скидки до 50% на прошлую коллекцию',
        content: 'Не упустите возможность приобрести стильные вещи из нашей прошлой коллекции со скидкой до 50%. Акция действует только эту неделю!',
        imageUrl: null,
        isApproved: true, // Already approved
        approvedBy: user.id,
        approvedAt: new Date(),
        views: 125,
        likes: 23,
        comments: 5,
        createdBy: user.id,
      },
      {
        brandId: brand.id,
        title: 'Открытие нового магазина',
        content: 'Мы открываем новый магазин в центре города! Приглашаем всех на торжественное открытие в эту субботу. Первым 100 покупателям - подарки!',
        imageUrl: '/uploads/news/store-opening.jpg',
        isApproved: false, // Needs moderation
        views: 0,
        likes: 0,
        comments: 0,
        createdBy: user.id,
      }
    ];

    for (const news of testNews) {
      const created = await BrandNews.create(news);
      console.log(`✅ Created news: "${created.title}" (ID: ${created.id}, Approved: ${created.isApproved})`);
    }

    console.log('✨ Test brand news added successfully!');
    console.log('📝 To moderate news, go to Admin Panel > Brand News');

  } catch (error) {
    console.error('❌ Error adding test news:', error);
  } finally {
    process.exit(0);
  }
}

addTestNews();