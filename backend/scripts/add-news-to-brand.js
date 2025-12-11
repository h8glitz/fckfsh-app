/**
 * Script to add news to a specific brand
 * Run: node scripts/add-news-to-brand.js <brandId>
 */

const { BrandNews, Brand, User } = require('../modules/database/models');

async function addNewsTooBrand(brandId) {
  try {
    const targetBrandId = brandId || process.argv[2] || 161; // Default to FCK FSH

    console.log(`🚀 Adding news to brand ID: ${targetBrandId}...`);

    // Find the brand
    const brand = await Brand.findByPk(targetBrandId);
    if (!brand) {
      console.error(`❌ Brand with ID ${targetBrandId} not found.`);
      process.exit(1);
    }

    // Find first user (to use as creator)
    const user = await User.findOne({
      order: [['id', 'ASC']]
    });

    console.log(`✅ Found brand: ${brand.name} (ID: ${brand.id})`);
    console.log(`✅ Using user: ${user.username} (ID: ${user.id})`);

    // Create news for this brand
    const news = await BrandNews.create({
      brandId: brand.id,
      title: 'Эксклюзивная коллекция ' + brand.name,
      content: 'Представляем новую эксклюзивную коллекцию от ' + brand.name + '. Уникальный стиль, премиальное качество и внимание к деталям. Будьте первыми, кто оценит наши новые модели!',
      imageUrl: null,
      isApproved: true, // Auto-approve for demo
      approvedBy: user.id,
      approvedAt: new Date(),
      views: 45,
      likes: 12,
      comments: 3,
      createdBy: user.id,
    });

    console.log(`✅ Created news: "${news.title}" (ID: ${news.id})`);

    // Add one more unapproved news
    const news2 = await BrandNews.create({
      brandId: brand.id,
      title: 'Скоро: Коллаборация с известным дизайнером',
      content: 'Мы готовим для вас нечто особенное! Совсем скоро мы представим результат коллаборации с известным дизайнером. Следите за обновлениями!',
      imageUrl: null,
      isApproved: false, // Needs moderation
      views: 0,
      likes: 0,
      comments: 0,
      createdBy: user.id,
    });

    console.log(`✅ Created news: "${news2.title}" (ID: ${news2.id}, needs moderation)`);
    console.log(`✨ News added successfully to brand "${brand.name}"!`);

  } catch (error) {
    console.error('❌ Error adding news:', error);
  } finally {
    process.exit(0);
  }
}

addNewsTooBrand();