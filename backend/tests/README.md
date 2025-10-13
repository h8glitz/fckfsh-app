# Backend Tests Setup

## Prerequisites

1. **PostgreSQL** must be installed and running
2. **Test database** must be created

## Setup Test Database

### Option 1: Manual Creation (PostgreSQL CLI)

```bash
# Connect to PostgreSQL
psql -U postgres

# Create test database
CREATE DATABASE fckfsh_test;

# Grant permissions
GRANT ALL PRIVILEGES ON DATABASE fckfsh_test TO postgres;

# Exit
\q
```

### Option 2: Using psql command directly

```bash
psql -U postgres -c "CREATE DATABASE fckfsh_test;"
```

### Option 3: Using existing database copy

```bash
# Dump production database
pg_dump -U postgres fckfsh > fckfsh_dump.sql

# Restore to test database (after creating it)
psql -U postgres fckfsh_test < fckfsh_dump.sql
```

## Environment Configuration

Create `.env.test` file in `/backend` directory with test-specific settings:

```env
TEST_DB_NAME=fckfsh_test
TEST_DB_USER=postgres
TEST_DB_PASSWORD=your_password
TEST_DB_HOST=localhost
TEST_DB_PORT=5432
```

## Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage

# Run tests with verbose output
npm run test:verbose
```

## Test Structure

```
tests/
├── setup.js              # Global test setup
├── test-db-config.js     # Database configuration
├── fixtures.js           # Test data fixtures
├── example.test.js       # Example tests
└── integration/          # Integration tests
    └── database.test.js
```

## Writing Tests

### Unit Tests

Unit tests should NOT require database connection:

```javascript
describe('MyService', () => {
  it('should do something', () => {
    expect(myFunction()).toBe(expected);
  });
});
```

### Integration Tests

Integration tests that require database:

```javascript
const { getTestDb, cleanTestDb } = require('../test-db-config');

describe('MyController Integration', () => {
  let sequelize;

  beforeAll(() => {
    sequelize = getTestDb();
  });

  afterEach(async () => {
    await cleanTestDb(); // Clean database after each test
  });

  it('should interact with database', async () => {
    // Your test code
  });
});
```

### API Tests (with Supertest)

```javascript
const request = require('supertest');
const app = require('../server'); // Your Express app

describe('API Tests', () => {
  it('should return 200 on GET /api/health', async () => {
    const response = await request(app).get('/api/health');
    expect(response.status).toBe(200);
  });
});
```

## Troubleshooting

### Error: Database "fckfsh_test" does not exist

**Solution**: Create the test database (see "Setup Test Database" above)

### Error: Connection refused

**Solution**: Make sure PostgreSQL is running:

```bash
# Windows
services.msc
# Find "postgresql" service and start it

# Linux/Mac
sudo service postgresql start
```

### Error: Authentication failed

**Solution**: Check your `.env.test` credentials match your PostgreSQL setup

### Tests are slow

**Solution**: 
1. Use `beforeEach/afterEach` cleanup only when needed
2. Consider using transactions for faster cleanup
3. Use `jest --runInBand` for sequential execution

## Coverage Reports

After running `npm run test:coverage`, open:

```
backend/coverage/html/index.html
```

in your browser to view detailed coverage reports.

## CI/CD Integration

Tests will automatically run in CI/CD pipeline. Make sure:

1. CI environment has PostgreSQL installed
2. Test database is created in CI setup scripts
3. `.env.test` is configured in CI environment variables

