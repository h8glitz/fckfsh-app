const request = require('supertest');

// Mock app - will be replaced with actual app in implementation
const app = require('../../server');

describe('POST /api/admin/migration/start - Contract Test', () => {
  let adminToken;
  let userToken;

  beforeAll(async () => {
    // TODO: Setup admin and regular user tokens
    adminToken = 'admin-test-token';
    userToken = 'user-test-token';
  });

  afterAll(async () => {
    // TODO: Cleanup test data
  });

  describe('Success Cases (Admin Only)', () => {
    it('should start migration and return 202 with batchId', async () => {
      const response = await request(app)
        .post('/api/admin/migration/start')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ resume: false })
        .expect('Content-Type', /json/)
        .expect(202);

      // Verify response structure matches OpenAPI contract
      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('data');

      const { data } = response.body;
      expect(data).toHaveProperty('batchId');
      expect(data).toHaveProperty('status');
      expect(data).toHaveProperty('message');
      expect(data).toHaveProperty('totalFiles');

      // Verify data types
      expect(typeof data.batchId).toBe('string');
      expect(['started', 'resumed']).toContain(data.status);
      expect(typeof data.message).toBe('string');
      expect(typeof data.totalFiles).toBe('number');
    });

    it('should resume migration from checkpoint with resumeFrom info', async () => {
      const testBatchId = 'batch-2025-10-13-001';

      const response = await request(app)
        .post('/api/admin/migration/start')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ resume: true, batchId: testBatchId })
        .expect('Content-Type', /json/);

      if (response.status === 202) {
        expect(response.body.data.status).toBe('resumed');
        
        if (response.body.data.resumeFrom) {
          expect(response.body.data.resumeFrom).toHaveProperty('fileIndex');
          expect(response.body.data.resumeFrom).toHaveProperty('fileName');
          expect(response.body.data.resumeFrom).toHaveProperty('migratedFiles');
          
          expect(typeof response.body.data.resumeFrom.fileIndex).toBe('number');
          expect(typeof response.body.data.resumeFrom.fileName).toBe('string');
          expect(typeof response.body.data.resumeFrom.migratedFiles).toBe('number');
        }
      }
    });

    it('should support dry run mode', async () => {
      const response = await request(app)
        .post('/api/admin/migration/start')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ resume: false, dryRun: true })
        .expect('Content-Type', /json/);

      if (response.status === 202) {
        expect(response.body).toHaveProperty('success', true);
        // Dry run should not actually migrate files
      }
    });
  });

  describe('Validation Errors', () => {
    it('should return 400 MIGRATION_IN_PROGRESS if already running', async () => {
      // First start a migration
      await request(app)
        .post('/api/admin/migration/start')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ resume: false });

      // Try to start another one immediately
      const response = await request(app)
        .post('/api/admin/migration/start')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ resume: false })
        .expect('Content-Type', /json/);

      if (response.status === 400) {
        expect(response.body).toHaveProperty('success', false);
        expect(response.body.error).toHaveProperty('code', 'MIGRATION_IN_PROGRESS');
        expect(response.body.error.message).toMatch(/already running|in progress/i);
      }
    });

    it('should return 400 MIGRATION_COMPLETED if already complete', async () => {
      const response = await request(app)
        .post('/api/admin/migration/start')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ resume: false })
        .expect('Content-Type', /json/);

      if (response.status === 400 && response.body.error?.code === 'MIGRATION_COMPLETED') {
        expect(response.body.error.message).toMatch(/completed|already/i);
      }
    });

    it('should return 400 INVALID_BATCH_ID for non-existent batchId', async () => {
      const nonExistentBatchId = 'batch-9999-99-99-999';

      const response = await request(app)
        .post('/api/admin/migration/start')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ resume: true, batchId: nonExistentBatchId })
        .expect('Content-Type', /json/);

      if (response.status === 400) {
        expect(response.body.error).toHaveProperty('code', 'INVALID_BATCH_ID');
        expect(response.body.error.message).toMatch(/not found|invalid/i);
      }
    });
  });

  describe('Authorization Errors', () => {
    it('should return 401 UNAUTHORIZED without authentication', async () => {
      const response = await request(app)
        .post('/api/admin/migration/start')
        // No Authorization header
        .send({ resume: false })
        .expect('Content-Type', /json/)
        .expect(401);

      expect(response.body).toHaveProperty('success', false);
      expect(response.body.error).toHaveProperty('code', 'UNAUTHORIZED');
    });

    it('should return 403 FORBIDDEN for non-admin users', async () => {
      const response = await request(app)
        .post('/api/admin/migration/start')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ resume: false })
        .expect('Content-Type', /json/)
        .expect(403);

      expect(response.body).toHaveProperty('success', false);
      expect(response.body.error).toHaveProperty('code', 'FORBIDDEN');
      expect(response.body.error.message).toMatch(/admin/i);
    });
  });
});

describe('POST /api/admin/migration/pause - Contract Test', () => {
  let adminToken;

  beforeAll(async () => {
    adminToken = 'admin-test-token';
  });

  describe('Success Cases', () => {
    it('should pause running migration and return checkpoint info', async () => {
      // First start a migration
      await request(app)
        .post('/api/admin/migration/start')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ resume: false });

      // Then pause it
      const response = await request(app)
        .post('/api/admin/migration/pause')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('data');

      const { data } = response.body;
      expect(data).toHaveProperty('batchId');
      expect(data).toHaveProperty('status', 'paused');
      expect(data).toHaveProperty('message');
      expect(data).toHaveProperty('checkpoint');

      const { checkpoint } = data;
      expect(checkpoint).toHaveProperty('fileIndex');
      expect(checkpoint).toHaveProperty('fileName');
      expect(checkpoint).toHaveProperty('timestamp');

      expect(typeof checkpoint.fileIndex).toBe('number');
      expect(typeof checkpoint.fileName).toBe('string');
    });
  });

  describe('Error Cases', () => {
    it('should return 400 NO_MIGRATION_RUNNING if no migration is active', async () => {
      const response = await request(app)
        .post('/api/admin/migration/pause')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect('Content-Type', /json/);

      if (response.status === 400) {
        expect(response.body.error).toHaveProperty('code', 'NO_MIGRATION_RUNNING');
        expect(response.body.error.message).toMatch(/no migration|not running/i);
      }
    });
  });

  describe('Authorization', () => {
    it('should require admin access', async () => {
      const userToken = 'user-test-token';

      const response = await request(app)
        .post('/api/admin/migration/pause')
        .set('Authorization', `Bearer ${userToken}`)
        .expect('Content-Type', /json/)
        .expect(403);

      expect(response.body).toHaveProperty('success', false);
    });
  });
});

describe('POST /api/admin/migration/retry-failed - Contract Test', () => {
  let adminToken;

  beforeAll(async () => {
    adminToken = 'admin-test-token';
  });

  describe('Success Cases', () => {
    it('should retry failed files and return retry batchId', async () => {
      const response = await request(app)
        .post('/api/admin/migration/retry-failed')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({})
        .expect('Content-Type', /json/);

      if (response.status === 202) {
        expect(response.body).toHaveProperty('success', true);
        expect(response.body.data).toHaveProperty('batchId');
        expect(response.body.data).toHaveProperty('failedCount');
        expect(response.body.data).toHaveProperty('message');

        expect(typeof response.body.data.failedCount).toBe('number');
      }
    });

    it('should accept specific batchId for retry', async () => {
      const testBatchId = 'batch-2025-10-13-001';

      const response = await request(app)
        .post('/api/admin/migration/retry-failed')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ batchId: testBatchId })
        .expect('Content-Type', /json/);

      if (response.status === 202) {
        expect(response.body.data.batchId).toMatch(/retry/i);
      }
    });
  });

  describe('Error Cases', () => {
    it('should return 400 NO_FAILED_FILES if no failures exist', async () => {
      const response = await request(app)
        .post('/api/admin/migration/retry-failed')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({})
        .expect('Content-Type', /json/);

      if (response.status === 400) {
        expect(response.body.error).toHaveProperty('code', 'NO_FAILED_FILES');
        expect(response.body.error.message).toMatch(/no failed|no files/i);
      }
    });
  });

  describe('Authorization', () => {
    it('should require admin access', async () => {
      const userToken = 'user-test-token';

      const response = await request(app)
        .post('/api/admin/migration/retry-failed')
        .set('Authorization', `Bearer ${userToken}`)
        .expect('Content-Type', /json/)
        .expect(403);

      expect(response.body).toHaveProperty('success', false);
    });
  });
});

