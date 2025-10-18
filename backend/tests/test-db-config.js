const { Sequelize } = require('sequelize');
const path = require('path');

// Load test environment variables
require('dotenv').config({ path: path.join(__dirname, '../.env.test') });

// Test database configuration
const testDbConfig = {
  host: process.env.TEST_DB_HOST || 'localhost',
  port: process.env.TEST_DB_PORT || 5432,
  database: process.env.TEST_DB_NAME || 'fckfsh_test',
  username: process.env.TEST_DB_USER || 'postgres',
  password: process.env.TEST_DB_PASSWORD || 'postgres',
  dialect: 'postgres',
  logging: false, // Disable SQL logging during tests
  pool: {
    max: 5,
    min: 0,
    acquire: 30000,
    idle: 10000,
  },
};

// Create test database connection
let testSequelize = null;

/**
 * Get or create test database connection
 * @returns {Sequelize} Test database connection
 */
function getTestDb() {
  if (!testSequelize) {
    testSequelize = new Sequelize(
      testDbConfig.database,
      testDbConfig.username,
      testDbConfig.password,
      {
        host: testDbConfig.host,
        port: testDbConfig.port,
        dialect: testDbConfig.dialect,
        logging: testDbConfig.logging,
        pool: testDbConfig.pool,
      },
    );
  }
  return testSequelize;
}

/**
 * Setup test database - run migrations and seed data
 */
async function setupTestDb() {
  const sequelize = getTestDb();

  try {
    // Test connection
    await sequelize.authenticate();
    console.log('✅ Test database connection established');

    // Sync all models (creates tables)
    // In production tests, use migrations instead
    await sequelize.sync({ force: false });
    console.log('✅ Test database synchronized');

    return sequelize;
  } catch (error) {
    console.error('❌ Failed to setup test database:', error);
    throw error;
  }
}

/**
 * Clean test database - truncate all tables
 */
async function cleanTestDb() {
  const sequelize = getTestDb();

  try {
    // Get all model names
    const models = Object.keys(sequelize.models);

    // Disable foreign key checks
    await sequelize.query('SET CONSTRAINTS ALL DEFERRED');

    // Truncate all tables
    for (const modelName of models) {
      const model = sequelize.models[modelName];
      if (model && model.tableName) {
        await model.destroy({ where: {}, force: true, truncate: true });
      }
    }

    // Re-enable foreign key checks
    await sequelize.query('SET CONSTRAINTS ALL IMMEDIATE');

    console.log('✅ Test database cleaned');
  } catch (error) {
    console.error('❌ Failed to clean test database:', error);
    throw error;
  }
}

/**
 * Teardown test database - close connection
 */
async function teardownTestDb() {
  const sequelize = getTestDb();

  try {
    await sequelize.close();
    testSequelize = null;
    console.log('✅ Test database connection closed');
  } catch (error) {
    console.error('❌ Failed to close test database connection:', error);
    throw error;
  }
}

/**
 * Run test database migrations
 */
async function runTestMigrations() {
  const { exec } = require('child_process');
  const util = require('util');
  const execPromise = util.promisify(exec);

  try {
    // Run migrations using sequelize-cli
    const { stdout, stderr } = await execPromise(
      'npx sequelize-cli db:migrate --env test',
      { cwd: path.join(__dirname, '..') },
    );

    if (stderr) {
      console.warn('⚠️ Migration warnings:', stderr);
    }

    console.log('✅ Test migrations completed');
    return stdout;
  } catch (error) {
    console.error('❌ Failed to run test migrations:', error);
    throw error;
  }
}

/**
 * Seed test database with fixtures
 */
async function seedTestDb(fixtures = {}) {
  const sequelize = getTestDb();

  try {
    // Seed data based on provided fixtures
    // Example: await sequelize.models.User.bulkCreate(fixtures.users);

    console.log('✅ Test database seeded');
  } catch (error) {
    console.error('❌ Failed to seed test database:', error);
    throw error;
  }
}

module.exports = {
  testDbConfig,
  getTestDb,
  setupTestDb,
  cleanTestDb,
  teardownTestDb,
  runTestMigrations,
  seedTestDb,
};

