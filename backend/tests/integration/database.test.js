// Integration test for database configuration

const {
  getTestDb,
  cleanTestDb,
  seedAllFixtures,
} = require('../test-db-config');
const { createTestUsers } = require('../fixtures');

describe('Test Database Configuration', () => {
  let sequelize;

  beforeAll(() => {
    sequelize = getTestDb();
  });

  it('should have a valid database connection', async () => {
    expect(sequelize).toBeDefined();
    await expect(sequelize.authenticate()).resolves.not.toThrow();
  });

  it('should be able to query the database', async () => {
    const result = await sequelize.query('SELECT 1 + 1 AS result');
    expect(result).toBeDefined();
    expect(result[0][0].result).toBe(2);
  });

  it('should have access to test environment variables', () => {
    expect(process.env.NODE_ENV).toBe('test');
    expect(process.env.DB_NAME).toBe('fckfsh_test');
  });

  describe('Database Cleanup', () => {
    it('should be able to clean the database', async () => {
      // This test verifies that cleanTestDb works
      // In real tests, you would check that tables are empty after cleanup
      await expect(cleanTestDb()).resolves.not.toThrow();
    });
  });

  describe('Fixtures', () => {
    it('should have test user fixtures', () => {
      const users = createTestUsers();
      expect(users).toBeDefined();
      expect(users.length).toBeGreaterThan(0);
      expect(users[0]).toHaveProperty('telegram_id');
      expect(users[0]).toHaveProperty('username');
    });

    // Note: Seeding will be tested when models are properly initialized
    // For now, we just verify the fixtures are structured correctly
  });
});

