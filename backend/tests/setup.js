// Test setup file for Jest
// This file runs before all tests

const path = require('path');

// Load test environment variables first
require('dotenv').config({ path: path.join(__dirname, '../.env.test') });

// Set NODE_ENV to test
process.env.NODE_ENV = 'test';

// Import test database utilities
const {
  setupTestDb,
  cleanTestDb,
  teardownTestDb,
} = require('./test-db-config');

// Increase timeout for integration tests
jest.setTimeout(10000);

// Global test setup
beforeAll(async () => {
  console.log('🧪 Starting test suite...');
  
  try {
    // Setup test database connection
    await setupTestDb();
    console.log('✅ Test database ready');
  } catch (error) {
    console.error('❌ Failed to setup test database:', error);
    // Don't fail if database is not available (for unit tests)
    // Integration tests will fail individually if DB is required
  }
});

// Global test teardown
afterAll(async () => {
  try {
    // Close test database connection
    await teardownTestDb();
    console.log('✅ Test database closed');
  } catch (error) {
    console.error('⚠️ Error closing test database:', error);
  }
  
  console.log('✅ Test suite completed');
});

// Reset database state between test suites
afterEach(async () => {
  // Note: This cleans ALL data after each test
  // For better performance, consider cleaning only in specific test suites
  // that require it (using beforeEach/afterEach in the test file)
  
  // Uncomment to enable automatic cleanup after each test:
  // try {
  //   await cleanTestDb();
  // } catch (error) {
  //   console.warn('⚠️ Could not clean test database:', error.message);
  // }
});

// Suppress console logs during tests (optional)
// global.console = {
//   ...console,
//   log: jest.fn(),
//   debug: jest.fn(),
//   info: jest.fn(),
//   warn: jest.fn(),
// };

