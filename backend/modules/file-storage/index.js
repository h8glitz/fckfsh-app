/**
 * File Storage Module
 * 
 * Handles file storage operations using S3-compatible object storage.
 * Provides upload, download, deletion, and migration functionality.
 * 
 * Public Interface: Exports storage service functions and routes.
 */

const S3StorageService = require('./services/S3StorageService');
const FileQueueService = require('./services/FileQueueService');
const MigrationService = require('./services/MigrationService');

// Routes
const fileRoutes = require('./routes/fileRoutes');
const migrationRoutes = require('./routes/migrationRoutes');

module.exports = {
  // S3 Storage operations
  uploadFile: S3StorageService.upload,
  getPresignedUrl: S3StorageService.getPresignedUrl,
  getPresignedUrls: S3StorageService.getPresignedUrls,
  deleteFile: S3StorageService.delete,
  listFiles: S3StorageService.listFiles,
  
  // File queue operations (for resilience)
  queueFile: FileQueueService.queueFile,
  processQueue: FileQueueService.processQueue,
  getQueueStatus: FileQueueService.getQueueStatus,
  
  // Migration operations
  startMigration: MigrationService.startMigration,
  getMigrationStatus: MigrationService.getMigrationStatus,
  pauseMigration: MigrationService.pauseMigration,
  resumeMigration: MigrationService.resumeMigration,
  
  // Routes for server.js registration
  routes: fileRoutes,
  migrationRoutes: migrationRoutes,
};

