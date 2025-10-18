/**
 * Auth Module Integration Tests
 * 
 * Tests P0 security requirements:
 * - Rate limiting (5 attempts per 15 minutes)
 * - Input validation (express-validator)
 * - Authentication flow
 * - Token management
 * 
 * Related: T024 (Phase 3.4 - P0 Integration Tests)
 */

const request = require('supertest');
const path = require('path');

// Load test environment
require('dotenv').config({ path: path.join(__dirname, '../../.env.test') });

// Import app without starting server
const express = require('express');
const routes = require('../../routes');
const { sequelize } = require('../../modules/database');

// Create test app
const app = express();
app.use(express.json());
app.use('/api', routes);

describe('Auth Module Integration Tests', () => {
  let testUser;
  let authToken;

  beforeAll(async () => {
    // Ensure database connection
    await sequelize.authenticate();
    console.log('✅ Test database connected');
  });

  afterAll(async () => {
    // Cleanup: Delete test user if created
    if (testUser) {
      const { User } = require('../../modules/database/models');
      await User.destroy({ where: { telegramId: testUser.telegramId } });
    }
    await sequelize.close();
  });

  describe('POST /api/auth/telegram-login', () => {
    const validTelegramData = {
      telegramId: 999888777,
      firstName: 'Test',
      lastName: 'User',
      username: 'testuser_integration',
    };

    it('should successfully login with valid Telegram data', async () => {
      const response = await request(app)
        .post('/api/auth/telegram-login')
        .send(validTelegramData)
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('token');
      expect(response.body).toHaveProperty('user');
      expect(response.body.user.telegramId).toBe(validTelegramData.telegramId);
      
      // Save for cleanup
      testUser = response.body.user;
      authToken = response.body.token;
    });

    it('should return 400 for missing telegramId', async () => {
      const response = await request(app)
        .post('/api/auth/telegram-login')
        .send({ firstName: 'Test' })
        .expect('Content-Type', /json/)
        .expect(400);

      expect(response.body).toHaveProperty('message', 'Validation failed');
      expect(response.body.errors).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            field: 'telegramId',
            message: expect.stringContaining('required'),
          }),
        ]),
      );
    });

    it('should return 400 for invalid telegramId type', async () => {
      const response = await request(app)
        .post('/api/auth/telegram-login')
        .send({ telegramId: 'not-a-number' })
        .expect(400);

      expect(response.body.message).toBe('Validation failed');
    });

    it('should enforce rate limiting after 5 failed attempts', async () => {
      const invalidData = { telegramId: -1 }; // Invalid ID
      
      // Make 5 requests (should all fail validation but not hit rate limit yet)
      for (let i = 0; i < 5; i++) {
        await request(app)
          .post('/api/auth/telegram-login')
          .send(invalidData)
          .expect(400);
      }

      // 6th request should hit rate limit
      const response = await request(app)
        .post('/api/auth/telegram-login')
        .send(invalidData)
        .expect(429);

      expect(response.body.message).toMatch(/too many.*try again later/i);
    }, 20000); // Increase timeout for rate limit test
  });

  describe('POST /api/auth/check-user', () => {
    it('should check if user exists with valid telegramId', async () => {
      const response = await request(app)
        .post('/api/auth/check-user')
        .send({ telegramId: testUser?.telegramId || 999888777 })
        .expect(200);

      expect(response.body).toHaveProperty('exists');
      expect(typeof response.body.exists).toBe('boolean');
    });

    it('should return 400 for missing telegramId', async () => {
      const response = await request(app)
        .post('/api/auth/check-user')
        .send({})
        .expect(400);

      expect(response.body.message).toBe('Validation failed');
    });

    it('should return 400 for invalid telegramId', async () => {
      const response = await request(app)
        .post('/api/auth/check-user')
        .send({ telegramId: 'invalid' })
        .expect(400);

      expect(response.body.message).toBe('Validation failed');
    });
  });

  describe('GET /api/auth/profile', () => {
    it('should return 401 without authentication token', async () => {
      const response = await request(app)
        .get('/api/auth/profile')
        .expect(401);

      expect(response.body.message).toMatch(/token|unauthorized|authentication/i);
    });

    it('should return user profile with valid token', async () => {
      if (!authToken) {
        console.warn('⚠️ Skipping: No auth token available');
        return;
      }

      const response = await request(app)
        .get('/api/auth/profile')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('telegramId');
      expect(response.body.telegramId).toBe(testUser.telegramId);
    });

    it('should return 401 with invalid token', async () => {
      const response = await request(app)
        .get('/api/auth/profile')
        .set('Authorization', 'Bearer invalid_token_here')
        .expect(401);

      expect(response.body.message).toMatch(/invalid|token|malformed/i);
    });
  });

  describe('PUT /api/auth/profile', () => {
    it('should update profile with valid data', async () => {
      if (!authToken) {
        console.warn('⚠️ Skipping: No auth token available');
        return;
      }

      const updateData = {
        username: 'updated_testuser',
        bio: 'Updated bio for integration test',
      };

      const response = await request(app)
        .put('/api/auth/profile')
        .set('Authorization', `Bearer ${authToken}`)
        .send(updateData)
        .expect(200);

      expect(response.body).toHaveProperty('username', updateData.username);
      expect(response.body).toHaveProperty('bio', updateData.bio);
    });

    it('should return 400 for invalid username (too short)', async () => {
      if (!authToken) {
        console.warn('⚠️ Skipping: No auth token available');
        return;
      }

      const response = await request(app)
        .put('/api/auth/profile')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ username: 'ab' }) // Too short (min 3 chars)
        .expect(400);

      expect(response.body.message).toBe('Validation failed');
    });

    it('should return 400 for invalid username (special chars)', async () => {
      if (!authToken) {
        console.warn('⚠️ Skipping: No auth token available');
        return;
      }

      const response = await request(app)
        .put('/api/auth/profile')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ username: 'user@name!' }) // Invalid characters
        .expect(400);

      expect(response.body.message).toBe('Validation failed');
      expect(response.body.errors).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            field: 'username',
            message: expect.stringContaining('letters, numbers, and underscores'),
          }),
        ]),
      );
    });
  });

  describe('POST /api/auth/logout', () => {
    it('should successfully logout', async () => {
      const response = await request(app)
        .post('/api/auth/logout')
        .expect(200);

      expect(response.body).toHaveProperty('message');
      expect(response.body.message).toMatch(/logout|success/i);
    });
  });
});

