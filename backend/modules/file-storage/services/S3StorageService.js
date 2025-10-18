const { s3Client, bucketName } = require('../config/s3Config');
const logger = require('../../../config/winston').createModuleLogger({ module: 'file-storage' });
const { 
  PutObjectCommand, 
  GetObjectCommand, 
  DeleteObjectCommand, 
  HeadObjectCommand, 
} = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const crypto = require('crypto');

/**
 * S3 Storage Service
 * Handles all S3 operations: upload, download, delete, exists
 */

class S3StorageService {
  constructor() {
    this.client = s3Client;
    this.bucket = bucketName;
  }

  /**
   * Upload file to S3
   * @param {Buffer} buffer - File buffer
   * @param {Object} metadata - File metadata { category, fileName, mimeType, ownerType, ownerId }
   * @returns {Promise<Object>} - { s3Key, size, etag }
   */
  async upload(buffer, metadata) {
    try {
      const { category, fileName, mimeType } = metadata;

      // Generate unique S3 key
      const s3Key = this.generateUniqueKey(category, fileName);

      // Upload to S3 with private ACL
      const command = new PutObjectCommand({
        Bucket: this.bucket,
        Key: s3Key,
        Body: buffer,
        ContentType: mimeType,
        // Optional: Add metadata tags
        Metadata: {
          originalName: fileName,
          category: category,
          uploadedAt: new Date().toISOString(),
        },
      });

      const result = await this.client.send(command);

      return {
        s3Key,
        size: buffer.length,
        etag: result.ETag,
      };
    } catch (error) {
      throw new Error(`S3 upload failed: ${error.message}`);
    }
  }

  /**
   * Download file from S3
   * @param {string} s3Key - S3 object key
   * @returns {Promise<Buffer>} - File buffer
   */
  async download(s3Key) {
    try {
      const command = new GetObjectCommand({
        Bucket: this.bucket,
        Key: s3Key,
      });

      const result = await this.client.send(command);

      // Convert stream to buffer
      const chunks = [];
      for await (const chunk of result.Body) {
        chunks.push(chunk);
      }
      return Buffer.concat(chunks);
    } catch (error) {
      if (error.name === 'NoSuchKey') {
        throw new Error(`File not found in S3: ${s3Key}`);
      }
      throw new Error(`S3 download failed: ${error.message}`);
    }
  }

  /**
   * Delete file from S3
   * @param {string} s3Key - S3 object key
   * @returns {Promise<boolean>} - Success status
   */
  async delete(s3Key) {
    try {
      const command = new DeleteObjectCommand({
        Bucket: this.bucket,
        Key: s3Key,
      });

      await this.client.send(command);
      return true;
    } catch (error) {
      throw new Error(`S3 delete failed: ${error.message}`);
    }
  }

  /**
   * Check if file exists in S3
   * @param {string} s3Key - S3 object key
   * @returns {Promise<boolean>} - True if exists
   */
  async exists(s3Key) {
    try {
      const command = new HeadObjectCommand({
        Bucket: this.bucket,
        Key: s3Key,
      });

      await this.client.send(command);
      return true;
    } catch (error) {
      if (error.name === 'NotFound' || error.name === 'NoSuchKey') {
        return false;
      }
      throw error;
    }
  }

  /**
   * Get file metadata from S3
   * @param {string} s3Key - S3 object key
   * @returns {Promise<Object>} - { size, contentType, etag, lastModified }
   */
  async getMetadata(s3Key) {
    try {
      const command = new HeadObjectCommand({
        Bucket: this.bucket,
        Key: s3Key,
      });

      const result = await this.client.send(command);

      return {
        size: result.ContentLength,
        contentType: result.ContentType,
        etag: result.ETag,
        lastModified: result.LastModified,
      };
    } catch (error) {
      throw new Error(`S3 metadata fetch failed: ${error.message}`);
    }
  }

  /**
   * Verify file checksum in S3
   * @param {string} s3Key - S3 object key
   * @param {Buffer} localBuffer - Local file buffer for comparison
   * @returns {Promise<boolean>} - True if checksums match
   */
  async verifyChecksum(s3Key, localBuffer) {
    try {
      const metadata = await this.getMetadata(s3Key);
      
      // Calculate local MD5
      const localMD5 = crypto.createHash('md5').update(localBuffer).digest('hex');
      
      // S3 ETag is MD5 for simple uploads (wrapped in quotes)
      const s3ETag = metadata.etag.replace(/"/g, '');
      
      return localMD5 === s3ETag;
    } catch (error) {
      logger.error('Checksum verification failed:', error.message);
      return false;
    }
  }

  /**
   * Generate unique S3 key with timestamp and random suffix
   * @param {string} category - File category (avatars, logos, etc.)
   * @param {string} filename - Original filename
   * @returns {string} - Unique S3 key
   */
  generateUniqueKey(category, filename) {
    const timestamp = Date.now();
    const randomSuffix = crypto.randomBytes(4).toString('hex');
    
    // Extract extension
    const ext = filename.split('.').pop();
    const nameWithoutExt = filename.replace(`.${ext}`, '');
    
    // Sanitize filename (remove special characters)
    const safeName = nameWithoutExt.replace(/[^a-zA-Z0-9-_]/g, '-').toLowerCase();
    
    // Private bucket - no public prefix needed
    return `${category}/${safeName}-${timestamp}-${randomSuffix}.${ext}`;
  }

  /**
   * Get public URL for S3 object
   * @deprecated Use getPresignedUrl() instead for private buckets
   * @param {string} s3Key - S3 object key
   * @returns {string} - Public URL
   */
  getPublicUrl(s3Key) {
    // Use static website URL for public access (no tenant ID needed)
    const publicUrl = process.env.S3_PUBLIC_URL || `https://${this.bucket}.s3-website.cloud.ru`;
    return `${publicUrl}/${s3Key}`;
  }

  /**
   * Generate pre-signed URL for private S3 object
   * @param {string} s3Key - S3 object key
   * @param {number} expiresIn - URL expiration time in seconds (default: 3600 = 1 hour)
   * @returns {Promise<string>} - Pre-signed URL
   */
  async getPresignedUrl(s3Key, expiresIn = 3600) {
    try {
      const command = new GetObjectCommand({
        Bucket: this.bucket,
        Key: s3Key,
      });

      const presignedUrl = await getSignedUrl(this.client, command, { expiresIn });
      return presignedUrl;
    } catch (error) {
      throw new Error(`Failed to generate pre-signed URL: ${error.message}`);
    }
  }

  /**
   * Generate pre-signed URLs for multiple S3 objects
   * @param {string[]} s3Keys - Array of S3 object keys
   * @param {number} expiresIn - URL expiration time in seconds (default: 3600 = 1 hour)
   * @returns {Promise<Object>} - Map of s3Key to presigned URL
   */
  async getPresignedUrls(s3Keys, expiresIn = 3600) {
    try {
      const urlPromises = s3Keys.map(async (s3Key) => {
        const url = await this.getPresignedUrl(s3Key, expiresIn);
        return { s3Key, url };
      });

      const results = await Promise.all(urlPromises);
      
      // Convert to map
      return results.reduce((acc, { s3Key, url }) => {
        acc[s3Key] = url;
        return acc;
      }, {});
    } catch (error) {
      throw new Error(`Failed to generate pre-signed URLs: ${error.message}`);
    }
  }

  /**
   * Test S3 connection
   * @returns {Promise<boolean>} - True if connection successful
   */
  async testConnection() {
    try {
      // Try to list bucket (or HEAD a known file)
      const testKey = 'test-connection.txt';
      await this.exists(testKey);
      return true;
    } catch (error) {
      logger.error('S3 connection test failed:', error.message);
      return false;
    }
  }
}

module.exports = new S3StorageService();


