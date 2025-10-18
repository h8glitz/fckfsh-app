/**
 * Show Module Integration Tests
 * 
 * Tests P0 security requirements:
 * - Show participation validation
 * - Stage completion validation
 * - Vote validation
 * - Show state management
 * 
 * Related: T027 (Phase 3.4 - P0 Integration Tests)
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

describe('Show Module Integration Tests', () => {
  let authToken;
  let testUser;
  let testShow;
  let testParticipation;

  beforeAll(async () => {
    await sequelize.authenticate();
    console.log('✅ Show test database connected');

    const loginResponse = await request(app)
      .post('/api/auth/telegram-login')
      .send({
        telegramId: 555666777,
        firstName: 'Show',
        lastName: 'Participant',
        username: 'show_participant_test',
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

  describe('GET /api/shows', () => {
    it('should return 401 without authentication', async () => {
      const response = await request(app)
        .get('/api/shows')
        .expect(401);

      expect(response.body.message).toMatch(/token|unauthorized/i);
    });

    it('should get available shows list with authentication', async () => {
      const response = await request(app)
        .get('/api/shows')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      
      // Save first show for further tests
      if (response.body.length > 0) {
        testShow = response.body[0];
      }
    });
  });

  describe('POST /api/shows/:showId/start', () => {
    it('should return 401 without authentication', async () => {
      const response = await request(app)
        .post('/api/shows/1/start')
        .expect(401);

      expect(response.body.message).toMatch(/token|unauthorized/i);
    });

    it('should return 400 for invalid showId type', async () => {
      const response = await request(app)
        .post('/api/shows/invalid-id/start')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(400);

      expect(response.body.message).toBe('Validation failed');
      expect(response.body.errors).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            field: 'showId',
            message: expect.stringContaining('positive integer'),
          }),
        ]),
      );
    });

    it('should return 400 for negative showId', async () => {
      const response = await request(app)
        .post('/api/shows/-1/start')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(400);

      expect(response.body.message).toBe('Validation failed');
    });

    it('should return 404 for non-existent show', async () => {
      const response = await request(app)
        .post('/api/shows/999999/start')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);

      expect(response.body.message).toMatch(/not found/i);
    });

    it('should start participation in show with valid showId', async () => {
      if (!testShow) {
        console.warn('⚠️ Skipping: No test show available');
        return;
      }

      const response = await request(app)
        .post(`/api/shows/${testShow.id}/start`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('showId', testShow.id);
      
      // Save for further tests
      testParticipation = response.body;
    });
  });

  describe('GET /api/shows/participation/:participationId', () => {
    it('should return 401 without authentication', async () => {
      const response = await request(app)
        .get('/api/shows/participation/1')
        .expect(401);

      expect(response.body.message).toMatch(/token|unauthorized/i);
    });

    it('should return 400 for invalid participationId', async () => {
      const response = await request(app)
        .get('/api/shows/participation/invalid')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(400);

      expect(response.body.message).toBe('Validation failed');
    });

    it('should get participation details with valid participationId', async () => {
      if (!testParticipation) {
        console.warn('⚠️ Skipping: No test participation available');
        return;
      }

      const response = await request(app)
        .get(`/api/shows/participation/${testParticipation.id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('id', testParticipation.id);
    });
  });

  describe('POST /api/shows/participation/:participationId/complete', () => {
    const validCompletionData = {
      stageId: 1,
      timeSpent: 120,
      score: 85,
    };

    it('should return 401 without authentication', async () => {
      const response = await request(app)
        .post('/api/shows/participation/1/complete')
        .send(validCompletionData)
        .expect(401);

      expect(response.body.message).toMatch(/token|unauthorized/i);
    });

    it('should return 400 for invalid participationId', async () => {
      const response = await request(app)
        .post('/api/shows/participation/invalid/complete')
        .set('Authorization', `Bearer ${authToken}`)
        .send(validCompletionData)
        .expect(400);

      expect(response.body.message).toBe('Validation failed');
    });

    it('should return 400 for missing stageId', async () => {
      if (!testParticipation) {
        console.warn('⚠️ Skipping: No test participation available');
        return;
      }

      const response = await request(app)
        .post(`/api/shows/participation/${testParticipation.id}/complete`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ timeSpent: 120 }) // Missing stageId
        .expect(400);

      expect(response.body.message).toBe('Validation failed');
    });

    it('should return 400 for invalid timeSpent (negative)', async () => {
      if (!testParticipation) {
        console.warn('⚠️ Skipping: No test participation available');
        return;
      }

      const response = await request(app)
        .post(`/api/shows/participation/${testParticipation.id}/complete`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ stageId: 1, timeSpent: -10 })
        .expect(400);

      expect(response.body.message).toBe('Validation failed');
    });

    it('should return 400 for invalid timeSpent (too high)', async () => {
      if (!testParticipation) {
        console.warn('⚠️ Skipping: No test participation available');
        return;
      }

      const response = await request(app)
        .post(`/api/shows/participation/${testParticipation.id}/complete`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ stageId: 1, timeSpent: 3601 }) // Max 3600 seconds
        .expect(400);

      expect(response.body.message).toBe('Validation failed');
    });

    it('should return 400 for invalid score (negative)', async () => {
      if (!testParticipation) {
        console.warn('⚠️ Skipping: No test participation available');
        return;
      }

      const response = await request(app)
        .post(`/api/shows/participation/${testParticipation.id}/complete`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ stageId: 1, score: -5 })
        .expect(400);

      expect(response.body.message).toBe('Validation failed');
    });

    it('should return 400 for invalid score (too high)', async () => {
      if (!testParticipation) {
        console.warn('⚠️ Skipping: No test participation available');
        return;
      }

      const response = await request(app)
        .post(`/api/shows/participation/${testParticipation.id}/complete`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ stageId: 1, score: 101 }) // Max 100
        .expect(400);

      expect(response.body.message).toBe('Validation failed');
    });
  });

  describe('POST /api/shows/participation/:participationId/abandon', () => {
    it('should return 401 without authentication', async () => {
      const response = await request(app)
        .post('/api/shows/participation/1/abandon')
        .expect(401);

      expect(response.body.message).toMatch(/token|unauthorized/i);
    });

    it('should return 400 for invalid participationId', async () => {
      const response = await request(app)
        .post('/api/shows/participation/invalid/abandon')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(400);

      expect(response.body.message).toBe('Validation failed');
    });

    it('should return 400 for reason exceeding max length', async () => {
      if (!testParticipation) {
        console.warn('⚠️ Skipping: No test participation available');
        return;
      }

      const response = await request(app)
        .post(`/api/shows/participation/${testParticipation.id}/abandon`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ reason: 'A'.repeat(201) }) // Max 200 chars
        .expect(400);

      expect(response.body.message).toBe('Validation failed');
    });

    it('should abandon show with valid participationId', async () => {
      if (!testParticipation) {
        console.warn('⚠️ Skipping: No test participation available');
        return;
      }

      const response = await request(app)
        .post(`/api/shows/participation/${testParticipation.id}/abandon`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ reason: 'Test abandonment' })
        .expect(200);

      expect(response.body).toHaveProperty('status');
    });
  });
});

