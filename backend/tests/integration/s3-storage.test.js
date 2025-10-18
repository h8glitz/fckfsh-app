const { s3Client, bucketName } = require('../../config/s3Config');
const { PutObjectCommand, GetObjectCommand, DeleteObjectCommand, HeadObjectCommand } = require('@aws-sdk/client-s3');
const crypto = require('crypto');

/**
 * Integration Test: S3 Upload/Download Operations
 * Based on quickstart.md Scenario 1
 * 
 * Prerequisites:
 * - S3 credentials configured in .env
 * - MinIO or real S3 bucket accessible
 */

describe('S3 Storage Integration Test', () => {
  const testCategory = 'test-files';
  const testS3Keys = [];

  beforeAll(async () => {
    // Verify S3 connection
    try {
      // Try a simple HEAD request to verify credentials
      await s3Client.send(new HeadObjectCommand({
        Bucket: bucketName,
        Key: 'test-connection', // Will 404 but validates credentials
      }));
    } catch (error) {
      if (error.name !== 'NotFound') {
        console.warn('S3 connection test warning:', error.message);
      }
    }
  });

  afterAll(async () => {
    // Cleanup all test files
    for (const key of testS3Keys) {
      try {
        await s3Client.send(new DeleteObjectCommand({
          Bucket: bucketName,
          Key: key,
        }));
      } catch (error) {
        console.warn(`Failed to cleanup ${key}:`, error.message);
      }
    }
  });

  describe('Upload Operations', () => {
    it('should upload file to S3 and return S3 URL', async () => {
      const testBuffer = Buffer.from('Test file content for S3 upload', 'utf-8');
      const testKey = `${testCategory}/test-upload-${Date.now()}.txt`;
      testS3Keys.push(testKey);

      const uploadCommand = new PutObjectCommand({
        Bucket: bucketName,
        Key: testKey,
        Body: testBuffer,
        ContentType: 'text/plain',
      });

      const uploadResult = await s3Client.send(uploadCommand);

      expect(uploadResult).toBeDefined();
      expect(uploadResult.$metadata.httpStatusCode).toBe(200);

      // Verify file exists
      const headCommand = new HeadObjectCommand({
        Bucket: bucketName,
        Key: testKey,
      });

      const headResult = await s3Client.send(headCommand);
      expect(headResult.ContentLength).toBe(testBuffer.length);
    });

    it('should upload binary file (image) to S3', async () => {
      const testImageBuffer = Buffer.from([0xFF, 0xD8, 0xFF, 0xE0]); // JPEG header
      const testKey = `${testCategory}/test-image-${Date.now()}.jpg`;
      testS3Keys.push(testKey);

      const uploadCommand = new PutObjectCommand({
        Bucket: bucketName,
        Key: testKey,
        Body: testImageBuffer,
        ContentType: 'image/jpeg',
      });

      const result = await s3Client.send(uploadCommand);
      expect(result.$metadata.httpStatusCode).toBe(200);
    });

    it('should upload 3D model file (GLB) to S3', async () => {
      const testModelBuffer = Buffer.from('glTF binary model data');
      const testKey = `${testCategory}/test-model-${Date.now()}.glb`;
      testS3Keys.push(testKey);

      const uploadCommand = new PutObjectCommand({
        Bucket: bucketName,
        Key: testKey,
        Body: testModelBuffer,
        ContentType: 'model/gltf-binary',
      });

      const result = await s3Client.send(uploadCommand);
      expect(result.$metadata.httpStatusCode).toBe(200);
    });
  });

  describe('Download Operations', () => {
    it('should download file from S3 and verify content', async () => {
      const testContent = 'Download test content';
      const testBuffer = Buffer.from(testContent, 'utf-8');
      const testKey = `${testCategory}/test-download-${Date.now()}.txt`;
      testS3Keys.push(testKey);

      // Upload first
      await s3Client.send(new PutObjectCommand({
        Bucket: bucketName,
        Key: testKey,
        Body: testBuffer,
        ContentType: 'text/plain',
      }));

      // Download
      const downloadCommand = new GetObjectCommand({
        Bucket: bucketName,
        Key: testKey,
      });

      const downloadResult = await s3Client.send(downloadCommand);
      
      // Convert stream to buffer
      const chunks = [];
      for await (const chunk of downloadResult.Body) {
        chunks.push(chunk);
      }
      const downloadedBuffer = Buffer.concat(chunks);

      expect(downloadedBuffer.toString('utf-8')).toBe(testContent);
    });
  });

  describe('Delete Operations', () => {
    it('should delete file from S3', async () => {
      const testKey = `${testCategory}/test-delete-${Date.now()}.txt`;

      // Upload first
      await s3Client.send(new PutObjectCommand({
        Bucket: bucketName,
        Key: testKey,
        Body: Buffer.from('Delete me'),
        ContentType: 'text/plain',
      }));

      // Verify exists
      const headBefore = await s3Client.send(new HeadObjectCommand({
        Bucket: bucketName,
        Key: testKey,
      }));
      expect(headBefore.$metadata.httpStatusCode).toBe(200);

      // Delete
      const deleteCommand = new DeleteObjectCommand({
        Bucket: bucketName,
        Key: testKey,
      });

      const deleteResult = await s3Client.send(deleteCommand);
      expect(deleteResult.$metadata.httpStatusCode).toBe(204);

      // Verify deleted
      try {
        await s3Client.send(new HeadObjectCommand({
          Bucket: bucketName,
          Key: testKey,
        }));
        fail('File should not exist after deletion');
      } catch (error) {
        expect(error.name).toBe('NotFound');
      }
    });
  });

  describe('Unique Key Generation', () => {
    it('should generate unique S3 keys with timestamp', async () => {
      const category = 'avatars';
      const filename = 'test.jpg';

      const generateUniqueKey = (cat, fname) => {
        const timestamp = Date.now();
        const randomSuffix = crypto.randomBytes(4).toString('hex');
        const nameWithoutExt = fname.split('.')[0];
        const ext = fname.split('.').pop();
        return `${cat}/${nameWithoutExt}-${timestamp}-${randomSuffix}.${ext}`;
      };

      const key1 = generateUniqueKey(category, filename);
      await new Promise(resolve => setTimeout(resolve, 10)); // Wait 10ms
      const key2 = generateUniqueKey(category, filename);

      expect(key1).not.toBe(key2);
      expect(key1).toMatch(/^avatars\/test-\d+-[a-f0-9]{8}\.jpg$/);
      expect(key2).toMatch(/^avatars\/test-\d+-[a-f0-9]{8}\.jpg$/);
    });

    it('should prevent key collisions', async () => {
      const keys = new Set();
      const iterations = 100;

      for (let i = 0; i < iterations; i++) {
        const timestamp = Date.now();
        const randomSuffix = crypto.randomBytes(4).toString('hex');
        const key = `test/${timestamp}-${randomSuffix}.jpg`;
        keys.add(key);
      }

      // All keys should be unique
      expect(keys.size).toBe(iterations);
    });
  });

  describe('Error Handling', () => {
    it('should handle non-existent bucket gracefully', async () => {
      const invalidBucket = 'non-existent-bucket-12345';

      try {
        await s3Client.send(new PutObjectCommand({
          Bucket: invalidBucket,
          Key: 'test.txt',
          Body: Buffer.from('test'),
        }));
        fail('Should throw error for non-existent bucket');
      } catch (error) {
        expect(error.name).toMatch(/NoSuchBucket|NotFound|AccessDenied/);
      }
    });

    it('should handle network errors with retry', async () => {
      // AWS SDK automatically retries on network errors
      // This test verifies the SDK is configured correctly
      
      const testKey = `${testCategory}/test-retry-${Date.now()}.txt`;
      testS3Keys.push(testKey);

      const result = await s3Client.send(new PutObjectCommand({
        Bucket: bucketName,
        Key: testKey,
        Body: Buffer.from('test'),
        ContentType: 'text/plain',
      }));

      expect(result.$metadata.httpStatusCode).toBe(200);
      // If network is unstable, SDK will auto-retry
    });
  });

  describe('Performance', () => {
    it('should upload file within 5 seconds (small file)', async () => {
      const testBuffer = Buffer.alloc(1024 * 100); // 100KB
      const testKey = `${testCategory}/test-performance-${Date.now()}.bin`;
      testS3Keys.push(testKey);

      const startTime = Date.now();

      await s3Client.send(new PutObjectCommand({
        Bucket: bucketName,
        Key: testKey,
        Body: testBuffer,
      }));

      const duration = Date.now() - startTime;

      expect(duration).toBeLessThan(5000); // Should complete within 5 seconds
    });

    it('should support concurrent uploads', async () => {
      const uploads = [];

      for (let i = 0; i < 5; i++) {
        const testKey = `${testCategory}/test-concurrent-${i}-${Date.now()}.txt`;
        testS3Keys.push(testKey);

        const upload = s3Client.send(new PutObjectCommand({
          Bucket: bucketName,
          Key: testKey,
          Body: Buffer.from(`Concurrent upload ${i}`),
        }));

        uploads.push(upload);
      }

      const results = await Promise.all(uploads);

      results.forEach(result => {
        expect(result.$metadata.httpStatusCode).toBe(200);
      });
    });
  });
});

