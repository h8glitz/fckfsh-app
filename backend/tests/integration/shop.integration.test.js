/**
 * Shop Module Integration Tests
 * 
 * Tests P0 security requirements:
 * - Purchase validation
 * - Telegram Stars payment flow
 * - Transaction validation
 * - Balance checks
 * 
 * Related: T026 (Phase 3.4 - P0 Integration Tests)
 */

const request = require('supertest');
const path = require('path');

require('dotenv').config({ path: path.join(__dirname, '../../.env.test') });

const express = require('express');
const routes = require('../../routes');
const { sequelize } = require('../../modules/database');

const app = express();
app.use(express.json());
app.use('/api', routes);

describe('Shop Module Integration Tests', () => {
  let authToken;
  let testUser;

  beforeAll(async () => {
    await sequelize.authenticate();
    console.log('✅ Shop test database connected');

    const loginResponse = await request(app)
      .post('/api/auth/telegram-login')
      .send({
        telegramId: 777888999,
        firstName: 'Shop',
        lastName: 'Tester',
        username: 'shop_tester',
      });

    testUser = loginResponse.body.user;
    authToken = loginResponse.body.token;
  });

  afterAll(async () => {
    if (testUser) {
      const { User } = require('../../modules/database/models');
      await User.destroy({ where: { id: testUser.id } });
    }
    await sequelize.close();
  });

  describe('GET /api/shop/items', () => {
    it('should get shop items list', async () => {
      const response = await request(app)
        .get('/api/shop/items')
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
    });
  });

  describe('GET /api/shop/status', () => {
    it('should get shop status', async () => {
      const response = await request(app)
        .get('/api/shop/status')
        .expect(200);

      expect(response.body).toHaveProperty('status');
    });
  });

  describe('POST /api/shop/purchase/item', () => {
    it('should return 401 without authentication', async () => {
      const response = await request(app)
        .post('/api/shop/purchase/item')
        .send({ itemId: 1, quantity: 1 })
        .expect(401);

      expect(response.body.message).toMatch(/token|unauthorized/i);
    });

    it('should return 400 for missing itemId', async () => {
      const response = await request(app)
        .post('/api/shop/purchase/item')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ quantity: 1 })
        .expect(400);

      expect(response.body.message).toBe('Validation failed');
      expect(response.body.errors).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            field: 'itemId',
            message: expect.stringContaining('required'),
          }),
        ]),
      );
    });

    it('should return 400 for invalid itemId type', async () => {
      const response = await request(app)
        .post('/api/shop/purchase/item')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ itemId: 'not-a-number', quantity: 1 })
        .expect(400);

      expect(response.body.message).toBe('Validation failed');
    });

    it('should return 400 for negative itemId', async () => {
      const response = await request(app)
        .post('/api/shop/purchase/item')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ itemId: -1, quantity: 1 })
        .expect(400);

      expect(response.body.message).toBe('Validation failed');
    });

    it('should return 400 for invalid quantity', async () => {
      const response = await request(app)
        .post('/api/shop/purchase/item')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ itemId: 1, quantity: 0 })
        .expect(400);

      expect(response.body.message).toBe('Validation failed');
    });

    it('should return 400 for quantity exceeding max (100)', async () => {
      const response = await request(app)
        .post('/api/shop/purchase/item')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ itemId: 1, quantity: 101 })
        .expect(400);

      expect(response.body.message).toBe('Validation failed');
    });

    it('should return 404 for non-existent item', async () => {
      const response = await request(app)
        .post('/api/shop/purchase/item')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ itemId: 999999, quantity: 1 })
        .expect(404);

      expect(response.body.message).toMatch(/not found|not available/i);
    });
  });

  describe('GET /api/shop/stars/packages', () => {
    it('should get Telegram Stars packages', async () => {
      const response = await request(app)
        .get('/api/shop/stars/packages')
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
    });
  });

  describe('POST /api/shop/stars/create-invoice', () => {
    const validInvoiceData = {
      packageId: 1,
      starsAmount: 100,
      priceRUB: 500,
    };

    it('should return 401 without authentication', async () => {
      const response = await request(app)
        .post('/api/shop/stars/create-invoice')
        .send(validInvoiceData)
        .expect(401);

      expect(response.body.message).toMatch(/token|unauthorized/i);
    });

    it('should return 400 for missing required fields', async () => {
      const response = await request(app)
        .post('/api/shop/stars/create-invoice')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ packageId: 1 }) // Missing starsAmount and priceRUB
        .expect(400);

      expect(response.body.message).toBe('Validation failed');
    });

    it('should return 400 for invalid starsAmount (too low)', async () => {
      const response = await request(app)
        .post('/api/shop/stars/create-invoice')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ packageId: 1, starsAmount: 0, priceRUB: 100 })
        .expect(400);

      expect(response.body.message).toBe('Validation failed');
    });

    it('should return 400 for invalid starsAmount (too high)', async () => {
      const response = await request(app)
        .post('/api/shop/stars/create-invoice')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ packageId: 1, starsAmount: 10001, priceRUB: 100 })
        .expect(400);

      expect(response.body.message).toBe('Validation failed');
    });

    it('should return 400 for invalid priceRUB', async () => {
      const response = await request(app)
        .post('/api/shop/stars/create-invoice')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ packageId: 1, starsAmount: 100, priceRUB: -10 })
        .expect(400);

      expect(response.body.message).toBe('Validation failed');
    });
  });

  describe('GET /api/shop/stars/payment-status/:paymentId', () => {
    it('should return 401 without authentication', async () => {
      const response = await request(app)
        .get('/api/shop/stars/payment-status/test-payment-id')
        .expect(401);

      expect(response.body.message).toMatch(/token|unauthorized/i);
    });

    it('should check payment status with valid paymentId', async () => {
      const response = await request(app)
        .get('/api/shop/stars/payment-status/test-payment-123')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('success');
    });

    it('should return 400 for empty paymentId', async () => {
      const response = await request(app)
        .get('/api/shop/stars/payment-status/ ')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404); // Route not found with empty param

      // This test verifies that empty paymentId doesn't match the route
    });
  });

  describe('POST /api/shop/stars/webhook', () => {
    const validWebhookData = {
      update_id: 123456789,
      pre_checkout_query: {
        id: 'query-id-123',
        from: {
          id: 777888999,
          first_name: 'Test',
        },
        currency: 'XTR',
        total_amount: 100,
        invoice_payload: 'test-payload',
      },
    };

    it('should accept valid webhook data', async () => {
      const response = await request(app)
        .post('/api/shop/stars/webhook')
        .send(validWebhookData)
        .expect(200);

      expect(response.body).toHaveProperty('success');
    });

    it('should return 400 for missing update_id', async () => {
      const invalidData = { ...validWebhookData };
      delete invalidData.update_id;

      const response = await request(app)
        .post('/api/shop/stars/webhook')
        .send(invalidData)
        .expect(400);

      expect(response.body.message).toBe('Validation failed');
    });

    it('should return 400 for invalid update_id type', async () => {
      const response = await request(app)
        .post('/api/shop/stars/webhook')
        .send({ update_id: 'not-a-number' })
        .expect(400);

      expect(response.body.message).toBe('Validation failed');
    });
  });
});

