// Test fixtures - seed data for tests

const bcrypt = require('bcrypt');

/**
 * Create test users fixture
 */
const createTestUsers = () => [
  {
    id: 1,
    telegram_id: '123456789',
    username: 'testuser1',
    first_name: 'Test',
    last_name: 'User',
    language_code: 'en',
    coins: 1000,
    role: 'user',
    is_active: true,
    created_at: new Date(),
    updated_at: new Date(),
  },
  {
    id: 2,
    telegram_id: '987654321',
    username: 'testadmin',
    first_name: 'Admin',
    last_name: 'User',
    language_code: 'en',
    coins: 5000,
    role: 'admin',
    is_active: true,
    created_at: new Date(),
    updated_at: new Date(),
  },
  {
    id: 3,
    telegram_id: '555555555',
    username: 'testbrand',
    first_name: 'Brand',
    last_name: 'Manager',
    language_code: 'en',
    coins: 2000,
    role: 'user',
    is_active: true,
    created_at: new Date(),
    updated_at: new Date(),
  },
];

/**
 * Create test brands fixture
 */
const createTestBrands = () => [
  {
    id: 1,
    name: 'Test Brand',
    description: 'A test fashion brand',
    logo_url: '/uploads/logos/test-logo.jpg',
    owner_id: 3, // testbrand user
    is_active: true,
    created_at: new Date(),
    updated_at: new Date(),
  },
];

/**
 * Create test items fixture
 */
const createTestItems = () => [
  {
    id: 1,
    name: 'Test T-Shirt',
    description: 'A stylish test t-shirt',
    rarity: 'common',
    brand_id: 1,
    image_url: '/uploads/items/images/test-tshirt.png',
    model_url: '/uploads/items/models/test-tshirt.glb',
    category: 'top',
    is_active: true,
    created_at: new Date(),
    updated_at: new Date(),
  },
  {
    id: 2,
    name: 'Rare Sneakers',
    description: 'Limited edition sneakers',
    rarity: 'rare',
    brand_id: 1,
    image_url: '/uploads/items/images/test-sneakers.png',
    model_url: '/uploads/items/models/test-sneakers.glb',
    category: 'shoes',
    is_active: true,
    created_at: new Date(),
    updated_at: new Date(),
  },
];

/**
 * Create test news fixture
 */
const createTestNews = () => [
  {
    id: 1,
    title: 'Test News Article',
    content: 'This is a test news article content',
    image_url: '/uploads/news/test-news.jpg',
    author_id: 2, // admin user
    views_count: 0,
    likes_count: 0,
    is_published: true,
    created_at: new Date(),
    updated_at: new Date(),
  },
];

/**
 * Create test shop items fixture
 */
const createTestShopItems = () => [
  {
    id: 1,
    item_id: 1,
    price: 100,
    stock: 10,
    is_available: true,
    created_at: new Date(),
    updated_at: new Date(),
  },
  {
    id: 2,
    item_id: 2,
    price: 500,
    stock: 5,
    is_available: true,
    created_at: new Date(),
    updated_at: new Date(),
  },
];

/**
 * Create test user items fixture (inventory)
 */
const createTestUserItems = () => [
  {
    id: 1,
    user_id: 1,
    item_id: 1,
    is_equipped: false,
    acquired_at: new Date(),
    created_at: new Date(),
    updated_at: new Date(),
  },
];

/**
 * Get all fixtures as an object
 */
const getAllFixtures = () => ({
  users: createTestUsers(),
  brands: createTestBrands(),
  items: createTestItems(),
  news: createTestNews(),
  shopItems: createTestShopItems(),
  userItems: createTestUserItems(),
});

/**
 * Seed database with all fixtures
 * @param {Sequelize} sequelize - Sequelize instance
 */
async function seedAllFixtures(sequelize) {
  const fixtures = getAllFixtures();

  try {
    // Seed in order to respect foreign key constraints
    if (sequelize.models.User) {
      await sequelize.models.User.bulkCreate(fixtures.users);
    }

    if (sequelize.models.Brand) {
      await sequelize.models.Brand.bulkCreate(fixtures.brands);
    }

    if (sequelize.models.Item) {
      await sequelize.models.Item.bulkCreate(fixtures.items);
    }

    if (sequelize.models.News) {
      await sequelize.models.News.bulkCreate(fixtures.news);
    }

    if (sequelize.models.Shop) {
      await sequelize.models.Shop.bulkCreate(fixtures.shopItems);
    }

    if (sequelize.models.UserItem) {
      await sequelize.models.UserItem.bulkCreate(fixtures.userItems);
    }

    console.log('✅ Test fixtures seeded successfully');
    return fixtures;
  } catch (error) {
    console.error('❌ Failed to seed test fixtures:', error);
    throw error;
  }
}

module.exports = {
  createTestUsers,
  createTestBrands,
  createTestItems,
  createTestNews,
  createTestShopItems,
  createTestUserItems,
  getAllFixtures,
  seedAllFixtures,
};

