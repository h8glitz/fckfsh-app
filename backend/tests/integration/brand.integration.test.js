/**
 * Brand Module Integration Tests
 * 
 * Tests P0 security requirements:
 * - Input validation for brand creation/updates
 * - Authorization checks
 * - Member management
 * - Invitation system
 * 
 * Related: T025 (Phase 3.4 - P0 Integration Tests)
 */

const request = require('supertest');
const path = require('path');

// Load test environment
require('dotenv').config({ path: path.join(__dirname, '../../.env.test') });

const express = require('express');
const routes = require('../../routes');
const { sequelize } = require('../../modules/database');

// Create test app
const app = express();
app.use(express.json());
app.use('/api', routes);

describe('Brand Module Integration Tests', () => {
  let authToken;
  let testUser;
  let testBrand;
  let secondUser;
  let secondUserToken;

  beforeAll(async () => {
    await sequelize.authenticate();
    console.log('✅ Brand test database connected');

    // Create test user and get auth token
    const loginResponse = await request(app)
      .post('/api/auth/telegram-login')
      .send({
        telegramId: 111222333,
        firstName: 'Brand',
        lastName: 'Owner',
        username: 'brand_owner_test',
      });

    testUser = loginResponse.body.user;
    authToken = loginResponse.body.token;

    // Create second user for invite tests
    const secondLoginResponse = await request(app)
      .post('/api/auth/telegram-login')
      .send({
        telegramId: 444555666,
        firstName: 'Brand',
        lastName: 'Member',
        username: 'brand_member_test',
      });

    secondUser = secondLoginResponse.body.user;
    secondUserToken = secondLoginResponse.body.token;
  });

  afterAll(async () => {
    // Cleanup: Delete test data
    if (testBrand) {
      const { Brand } = require('../../modules/database/models');
      await Brand.destroy({ where: { id: testBrand.id } });
    }
    if (testUser) {
      const { User } = require('../../modules/database/models');
      await User.destroy({ where: { id: testUser.id } });
    }
    if (secondUser) {
      const { User } = require('../../modules/database/models');
      await User.destroy({ where: { id: secondUser.id } });
    }
    await sequelize.close();
  });

  describe('POST /api/brands', () => {
    const validBrandData = {
      name: 'Test Fashion Brand',
      description: 'Integration test brand for P0 validation',
      website: 'https://test-brand.com',
      isPublic: true,
      maxMembers: 50,
    };

    it('should create brand with valid data', async () => {
      const response = await request(app)
        .post('/api/brands')
        .set('Authorization', `Bearer ${authToken}`)
        .send(validBrandData)
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('name', validBrandData.name);
      expect(response.body).toHaveProperty('description', validBrandData.description);

      // Save for cleanup and further tests
      testBrand = response.body;
    });

    it('should return 401 without authentication', async () => {
      const response = await request(app)
        .post('/api/brands')
        .send(validBrandData)
        .expect(401);

      expect(response.body.message).toMatch(/token|unauthorized|authentication/i);
    });

    it('should return 400 for missing brand name', async () => {
      const response = await request(app)
        .post('/api/brands')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ description: 'No name provided' })
        .expect(400);

      expect(response.body.message).toBe('Validation failed');
      expect(response.body.errors).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            field: 'name',
            message: expect.stringContaining('required'),
          }),
        ]),
      );
    });

    it('should return 400 for name too short', async () => {
      const response = await request(app)
        .post('/api/brands')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ name: 'A' }) // Too short (min 2 chars)
        .expect(400);

      expect(response.body.message).toBe('Validation failed');
    });

    it('should return 400 for name too long', async () => {
      const response = await request(app)
        .post('/api/brands')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ name: 'A'.repeat(101) }) // Too long (max 100 chars)
        .expect(400);

      expect(response.body.message).toBe('Validation failed');
    });

    it('should return 400 for invalid website URL', async () => {
      const response = await request(app)
        .post('/api/brands')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ name: 'Valid Name', website: 'not-a-url' })
        .expect(400);

      expect(response.body.message).toBe('Validation failed');
      expect(response.body.errors).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            field: 'website',
            message: expect.stringContaining('URL'),
          }),
        ]),
      );
    });

    it('should return 400 for description too long', async () => {
      const response = await request(app)
        .post('/api/brands')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Valid Name',
          description: 'A'.repeat(501), // Max 500 chars
        })
        .expect(400);

      expect(response.body.message).toBe('Validation failed');
    });

    it('should return 400 for invalid maxMembers', async () => {
      const response = await request(app)
        .post('/api/brands')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Valid Name',
          maxMembers: 0, // Must be >= 1
        })
        .expect(400);

      expect(response.body.message).toBe('Validation failed');
    });
  });

  describe('GET /api/brands/:id', () => {
    it('should get brand by ID', async () => {
      if (!testBrand) {
        console.warn('⚠️ Skipping: No test brand available');
        return;
      }

      const response = await request(app)
        .get(`/api/brands/${testBrand.id}`)
        .expect(200);

      expect(response.body).toHaveProperty('id', testBrand.id);
      expect(response.body).toHaveProperty('name', testBrand.name);
    });

    it('should return 400 for invalid brand ID', async () => {
      const response = await request(app)
        .get('/api/brands/invalid-id')
        .expect(400);

      expect(response.body.message).toBe('Validation failed');
    });

    it('should return 404 for non-existent brand', async () => {
      const response = await request(app)
        .get('/api/brands/999999')
        .expect(404);

      expect(response.body.message).toMatch(/not found/i);
    });
  });

  describe('PUT /api/brands/:id', () => {
    it('should update brand with valid data', async () => {
      if (!testBrand) {
        console.warn('⚠️ Skipping: No test brand available');
        return;
      }

      const updateData = {
        name: 'Updated Brand Name',
        description: 'Updated description',
      };

      const response = await request(app)
        .put(`/api/brands/${testBrand.id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(updateData)
        .expect(200);

      expect(response.body).toHaveProperty('name', updateData.name);
      expect(response.body).toHaveProperty('description', updateData.description);
    });

    it('should return 401 without authentication', async () => {
      if (!testBrand) {
        console.warn('⚠️ Skipping: No test brand available');
        return;
      }

      const response = await request(app)
        .put(`/api/brands/${testBrand.id}`)
        .send({ name: 'Updated' })
        .expect(401);

      expect(response.body.message).toMatch(/token|unauthorized/i);
    });

    it('should return 400 for validation errors', async () => {
      if (!testBrand) {
        console.warn('⚠️ Skipping: No test brand available');
        return;
      }

      const response = await request(app)
        .put(`/api/brands/${testBrand.id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ name: 'A', website: 'invalid-url' })
        .expect(400);

      expect(response.body.message).toBe('Validation failed');
    });
  });

  describe('POST /api/brands/invite', () => {
    it('should send brand invitation', async () => {
      if (!testBrand || !secondUser) {
        console.warn('⚠️ Skipping: Missing test data');
        return;
      }

      const response = await request(app)
        .post('/api/brands/invite')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          brandId: testBrand.id,
          userId: secondUser.id,
          role: 'member',
        })
        .expect(201);

      expect(response.body).toHaveProperty('status', 'pending');
    });

    it('should return 400 for invalid brandId', async () => {
      const response = await request(app)
        .post('/api/brands/invite')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          brandId: 'invalid',
          userId: 123,
        })
        .expect(400);

      expect(response.body.message).toBe('Validation failed');
    });

    it('should return 400 for invalid role', async () => {
      if (!testBrand || !secondUser) {
        console.warn('⚠️ Skipping: Missing test data');
        return;
      }

      const response = await request(app)
        .post('/api/brands/invite')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          brandId: testBrand.id,
          userId: secondUser.id,
          role: 'superadmin', // Invalid role
        })
        .expect(400);

      expect(response.body.message).toBe('Validation failed');
    });
  });

  describe('GET /api/brands/:id/members', () => {
    it('should get brand members list', async () => {
      if (!testBrand) {
        console.warn('⚠️ Skipping: No test brand available');
        return;
      }

      const response = await request(app)
        .get(`/api/brands/${testBrand.id}/members`)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
    });
  });

  describe('POST /api/brands/join-request', () => {
    it('should send join request to brand', async () => {
      if (!testBrand) {
        console.warn('⚠️ Skipping: No test brand available');
        return;
      }

      const response = await request(app)
        .post('/api/brands/join-request')
        .set('Authorization', `Bearer ${secondUserToken}`)
        .send({
          brandId: testBrand.id,
          message: 'I want to join this brand',
        })
        .expect(201);

      expect(response.body).toHaveProperty('status', 'pending');
    });

    it('should return 400 for invalid message length', async () => {
      if (!testBrand) {
        console.warn('⚠️ Skipping: No test brand available');
        return;
      }

      const response = await request(app)
        .post('/api/brands/join-request')
        .set('Authorization', `Bearer ${secondUserToken}`)
        .send({
          brandId: testBrand.id,
          message: 'A'.repeat(301), // Max 300 chars
        })
        .expect(400);

      expect(response.body.message).toBe('Validation failed');
    });
  });
});

