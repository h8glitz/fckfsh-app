/**
 * File Storage Module Integration Tests
 * 
 * Tests P0 security requirements:
 * - File upload validation (MIME types, size limits)
 * - Rate limiting (20 uploads per 15 minutes)
 * - Pre-signed URL generation validation
 * - S3 integration
 * 
 * Related: T028 (Phase 3.4 - P0 Integration Tests)
 */

const request = require('supertest');
const path = require('path');
const fs = require('fs');

require('dotenv').config({ path: path.join(__dirname, '../../.env.test') });

const express = require('express');
const routes = require('../../routes');
const { sequelize } = require('../../modules/database');

const app = express();
app.use(express.json());
app.use('/api', routes);

describe('File Storage Module Integration Tests', () => {
  let authToken;
  let testUser;
  let uploadedFileId;

  // Create test file paths
  const validImagePath = path.join(__dirname, '../fixtures/test-image.png');
  const invalidFilePath = path.join(__dirname, '../fixtures/test-invalid.exe');

  beforeAll(async () => {
    await sequelize.authenticate();
    console.log('✅ File storage test database connected');

    // Create test user
    const loginResponse = await request(app)
      .post('/api/auth/telegram-login')
      .send({
        telegramId: 333444555,
        firstName: 'File',
        lastName: 'Uploader',
        username: 'file_uploader_test',
      });

    testUser = loginResponse.body.user;
    authToken = loginResponse.body.token;

    // Create test fixtures if they don't exist
    const fixturesDir = path.join(__dirname, '../fixtures');
    if (!fs.existsSync(fixturesDir)) {
      fs.mkdirSync(fixturesDir, { recursive: true });
    }

    // Create a simple 1x1 PNG test image
    if (!fs.existsSync(validImagePath)) {
      const pngBuffer = Buffer.from([
        0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, // PNG signature
        0x00, 0x00, 0x00, 0x0D, 0x49, 0x48, 0x44, 0x52, // IHDR chunk
        0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01, // 1x1 dimensions
        0x08, 0x06, 0x00, 0x00, 0x00, 0x1F, 0x15, 0xC4, // Color type & CRC
        0x89, 0x00, 0x00, 0x00, 0x0A, 0x49, 0x44, 0x41, // IDAT chunk
        0x54, 0x78, 0x9C, 0x62, 0x00, 0x01, 0x00, 0x00, // Compressed data
        0x05, 0x00, 0x01, 0x0D, 0x0A, 0x2D, 0xB4, 0x00, // More data
        0x00, 0x00, 0x00, 0x49, 0x45, 0x4E, 0x44, 0xAE, // IEND chunk
        0x42, 0x60, 0x82, // PNG end
      ]);
      fs.writeFileSync(validImagePath, pngBuffer);
    }

    // Create invalid file (executable)
    if (!fs.existsSync(invalidFilePath)) {
      fs.writeFileSync(invalidFilePath, 'Invalid file content');
    }
  });

  afterAll(async () => {
    // Cleanup
    if (testUser) {
      const { User } = require('../../modules/database/models');
      await User.destroy({ where: { id: testUser.id } });
    }
    
    // Clean up test fixtures
    try {
      if (fs.existsSync(validImagePath)) fs.unlinkSync(validImagePath);
      if (fs.existsSync(invalidFilePath)) fs.unlinkSync(invalidFilePath);
    } catch (error) {
      console.warn('⚠️ Could not clean up test fixtures:', error.message);
    }

    await sequelize.close();
  });

  describe('GET /api/files/system/:filename', () => {
    it('should return 400 for invalid filename with special chars', async () => {
      const response = await request(app)
        .get('/api/files/system/../../etc/passwd')
        .expect(400);

      expect(response.body.message).toBe('Validation failed');
      expect(response.body.errors).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            field: 'filename',
            message: expect.stringContaining('invalid characters'),
          }),
        ]),
      );
    });

    it('should return 400 for filename exceeding max length', async () => {
      const longFilename = 'a'.repeat(101) + '.png'; // Max 100 chars

      const response = await request(app)
        .get(`/api/files/system/${longFilename}`)
        .expect(400);

      expect(response.body.message).toBe('Validation failed');
    });

    it('should return 404 for non-existent system file', async () => {
      const response = await request(app)
        .get('/api/files/system/nonexistent.glb')
        .expect(404);

      expect(response.body.message).toMatch(/not found/i);
    });
  });

  describe('POST /api/files/upload', () => {
    it('should return 401 without authentication', async () => {
      const response = await request(app)
        .post('/api/files/upload')
        .attach('file', validImagePath)
        .expect(401);

      expect(response.body.message).toMatch(/token|unauthorized/i);
    });

    it('should upload valid image file with authentication', async () => {
      const response = await request(app)
        .post('/api/files/upload')
        .set('Authorization', `Bearer ${authToken}`)
        .attach('file', validImagePath)
        .field('category', 'avatar')
        .field('isPublic', 'true')
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('url');
      expect(response.body).toHaveProperty('category', 'avatar');

      // Save for further tests
      uploadedFileId = response.body.id;
    });

    it('should return 400 for invalid category', async () => {
      const response = await request(app)
        .post('/api/files/upload')
        .set('Authorization', `Bearer ${authToken}`)
        .attach('file', validImagePath)
        .field('category', 'invalid-category')
        .expect(400);

      expect(response.body.message).toBe('Validation failed');
      expect(response.body.errors).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            field: 'category',
            message: expect.stringContaining('Invalid file category'),
          }),
        ]),
      );
    });

    it('should return 400 for invalid isPublic type', async () => {
      const response = await request(app)
        .post('/api/files/upload')
        .set('Authorization', `Bearer ${authToken}`)
        .attach('file', validImagePath)
        .field('isPublic', 'not-a-boolean')
        .expect(400);

      expect(response.body.message).toBe('Validation failed');
    });

    it('should return 400 for invalid MIME type', async () => {
      const response = await request(app)
        .post('/api/files/upload')
        .set('Authorization', `Bearer ${authToken}`)
        .attach('file', invalidFilePath)
        .expect(400);

      expect(response.body.message).toMatch(/invalid file type|mime type/i);
    });

    it('should enforce rate limiting after 20 uploads', async () => {
      // Make 20 upload requests (some may fail due to S3, but rate limit should trigger)
      for (let i = 0; i < 20; i++) {
        await request(app)
          .post('/api/files/upload')
          .set('Authorization', `Bearer ${authToken}`)
          .attach('file', validImagePath);
      }

      // 21st request should hit rate limit
      const response = await request(app)
        .post('/api/files/upload')
        .set('Authorization', `Bearer ${authToken}`)
        .attach('file', validImagePath)
        .expect(429);

      expect(response.body.message).toMatch(/too many.*file uploads/i);
    }, 60000); // Increase timeout for rate limit test
  });

  describe('POST /api/files/presigned-url', () => {
    const validPresignedUrlRequest = {
      key: 'test-files/avatar/test-user-123.png',
      expiresIn: 3600,
    };

    it('should return 401 without authentication', async () => {
      const response = await request(app)
        .post('/api/files/presigned-url')
        .send(validPresignedUrlRequest)
        .expect(401);

      expect(response.body.message).toMatch(/token|unauthorized/i);
    });

    it('should return 400 for missing key', async () => {
      const response = await request(app)
        .post('/api/files/presigned-url')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ expiresIn: 3600 })
        .expect(400);

      expect(response.body.message).toBe('Validation failed');
      expect(response.body.errors).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            field: 'key',
            message: expect.stringContaining('required'),
          }),
        ]),
      );
    });

    it('should return 400 for invalid key with special characters', async () => {
      const response = await request(app)
        .post('/api/files/presigned-url')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ key: '../../../etc/passwd', expiresIn: 3600 })
        .expect(400);

      expect(response.body.message).toBe('Validation failed');
      expect(response.body.errors).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            field: 'key',
            message: expect.stringContaining('invalid characters'),
          }),
        ]),
      );
    });

    it('should return 400 for key exceeding max length', async () => {
      const longKey = 'a'.repeat(501); // Max 500 chars

      const response = await request(app)
        .post('/api/files/presigned-url')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ key: longKey })
        .expect(400);

      expect(response.body.message).toBe('Validation failed');
    });

    it('should return 400 for expiresIn too low', async () => {
      const response = await request(app)
        .post('/api/files/presigned-url')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ key: 'valid-key.png', expiresIn: 30 }) // Min 60 seconds
        .expect(400);

      expect(response.body.message).toBe('Validation failed');
    });

    it('should return 400 for expiresIn too high', async () => {
      const response = await request(app)
        .post('/api/files/presigned-url')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ key: 'valid-key.png', expiresIn: 604801 }) // Max 604800 (7 days)
        .expect(400);

      expect(response.body.message).toBe('Validation failed');
    });

    it('should generate pre-signed URL with valid request', async () => {
      const response = await request(app)
        .post('/api/files/presigned-url')
        .set('Authorization', `Bearer ${authToken}`)
        .send(validPresignedUrlRequest)
        .expect(200);

      expect(response.body).toHaveProperty('url');
      expect(response.body.url).toMatch(/^https?:\/\//);
    });
  });

  describe('POST /api/files/presigned-urls', () => {
    const validMultipleKeysRequest = {
      keys: [
        'test-files/avatar/user1.png',
        'test-files/avatar/user2.png',
        'test-files/brand/logo.png',
      ],
      expiresIn: 3600,
    };

    it('should return 401 without authentication', async () => {
      const response = await request(app)
        .post('/api/files/presigned-urls')
        .send(validMultipleKeysRequest)
        .expect(401);

      expect(response.body.message).toMatch(/token|unauthorized/i);
    });

    it('should return 400 for missing keys array', async () => {
      const response = await request(app)
        .post('/api/files/presigned-urls')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ expiresIn: 3600 })
        .expect(400);

      expect(response.body.message).toBe('Validation failed');
    });

    it('should return 400 for empty keys array', async () => {
      const response = await request(app)
        .post('/api/files/presigned-urls')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ keys: [], expiresIn: 3600 })
        .expect(400);

      expect(response.body.message).toBe('Validation failed');
    });

    it('should return 400 for keys array exceeding max items (50)', async () => {
      const tooManyKeys = Array(51).fill('test-key.png');

      const response = await request(app)
        .post('/api/files/presigned-urls')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ keys: tooManyKeys, expiresIn: 3600 })
        .expect(400);

      expect(response.body.message).toBe('Validation failed');
    });

    it('should return 400 for invalid key in array', async () => {
      const response = await request(app)
        .post('/api/files/presigned-urls')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          keys: ['valid-key.png', '../../../etc/passwd'],
          expiresIn: 3600,
        })
        .expect(400);

      expect(response.body.message).toBe('Validation failed');
    });

    it('should generate multiple pre-signed URLs with valid request', async () => {
      const response = await request(app)
        .post('/api/files/presigned-urls')
        .set('Authorization', `Bearer ${authToken}`)
        .send(validMultipleKeysRequest)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBe(validMultipleKeysRequest.keys.length);
      response.body.forEach(item => {
        expect(item).toHaveProperty('key');
        expect(item).toHaveProperty('url');
        expect(item.url).toMatch(/^https?:\/\//);
      });
    });
  });

  describe('GET /api/files/:id', () => {
    it('should return 401 without authentication', async () => {
      const response = await request(app)
        .get('/api/files/1')
        .expect(401);

      expect(response.body.message).toMatch(/token|unauthorized/i);
    });

    it('should return 400 for invalid file ID', async () => {
      const response = await request(app)
        .get('/api/files/invalid-id')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(400);

      expect(response.body.message).toBe('Validation failed');
    });

    it('should return 404 for non-existent file', async () => {
      const response = await request(app)
        .get('/api/files/999999')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);

      expect(response.body.message).toMatch(/not found/i);
    });

    it('should get file details with valid file ID', async () => {
      if (!uploadedFileId) {
        console.warn('⚠️ Skipping: No uploaded file available');
        return;
      }

      const response = await request(app)
        .get(`/api/files/${uploadedFileId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('id', uploadedFileId);
      expect(response.body).toHaveProperty('url');
    });
  });

  describe('GET /api/files', () => {
    it('should return 401 without authentication', async () => {
      const response = await request(app)
        .get('/api/files')
        .expect(401);

      expect(response.body.message).toMatch(/token|unauthorized/i);
    });

    it('should list files with authentication', async () => {
      const response = await request(app)
        .get('/api/files')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
    });
  });
});

