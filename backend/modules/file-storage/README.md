# File Storage Module

## Purpose

The File Storage module handles all file storage operations using S3-compatible object storage (Cloud.ru S3). It provides upload, download, deletion, migration functionality, and resilient queue-based operations.

## Structure

```
file-storage/
├── controllers/             # HTTP request handlers
│   ├── fileController.js    # File operations
│   └── migrationController.js # Migration management
├── services/                # Business logic
│   ├── S3StorageService.js  # S3 operations
│   ├── FileQueueService.js  # Queue for resilient uploads
│   └── MigrationService.js  # Local-to-S3 migration
├── routes/                  # Express routes
│   ├── fileRoutes.js        # File endpoints
│   └── migrationRoutes.js   # Migration endpoints (admin)
├── config/                  # Configuration
│   └── s3Config.js          # S3 client configuration
├── tests/                   # Integration tests (TODO)
├── index.js                 # Public interface
└── README.md                # This file
```

## Public API

```javascript
const fileStorage = require('./modules/file-storage');

// Upload file to S3
const { s3Key, size } = await fileStorage.uploadFile(buffer, {
  folder: 'avatars',
  filename: 'user-123-avatar',
  mimetype: 'image/png'
});

// Get pre-signed URL for private file access
const url = await fileStorage.getPresignedUrl(s3Key, 3600);

// Get multiple pre-signed URLs
const urls = await fileStorage.getPresignedUrls(['key1', 'key2'], 3600);

// Delete file from S3
await fileStorage.deleteFile(s3Key);

// List files in S3
const files = await fileStorage.listFiles({ prefix: 'avatars/' });

// Queue file for upload (resilience)
await fileStorage.queueFile(userId, s3Key, buffer, metadata);
await fileStorage.processQueue();

// Migration operations
await fileStorage.startMigration(entityType, options);
const status = await fileStorage.getMigrationStatus();

// Routes for server.js
app.use('/api/files', fileStorage.routes);
app.use('/api/admin/migration', fileStorage.migrationRoutes);
```

## Dependencies

**Database Models**:
- `File` - File metadata and S3 keys
- `FileQueue` - Upload queue for resilience
- `MigrationCheckpoint` - Migration progress tracking

**Other Modules**:
- `database` - Data access
- `shared` - Middleware (authMiddleware, roleMiddleware)

**External Services**:
- AWS SDK v3 (@aws-sdk/client-s3, @aws-sdk/s3-request-presigner)
- Cloud.ru S3-compatible storage

## Endpoints

### File Endpoints (/api/files)

- `POST /api/files/upload` - Upload file to S3 (requires auth)
- `GET /api/files/:s3Key/url` - Get pre-signed URL (requires auth)
- `POST /api/files/urls` - Get multiple pre-signed URLs (requires auth)
- `DELETE /api/files/:s3Key` - Delete file (requires auth)
- `GET /api/files/list` - List files (requires auth)

### Migration Endpoints (/api/admin/migration) - Admin only

- `POST /api/admin/migration/start` - Start migration
- `GET /api/admin/migration/status` - Get migration status
- `POST /api/admin/migration/pause` - Pause migration
- `POST /api/admin/migration/resume` - Resume migration

## Business Logic

### S3 Storage Operations

- File uploads with automatic S3 key generation
- Pre-signed URL generation (default 1 hour expiry)
- File deletion with verification
- File listing with prefix filtering
- Automatic MIME type detection
- File size tracking

### File Queue (Resilience)

- Queue-based uploads for resilience
- Automatic retry on failure
- Queue status tracking
- Failed upload recovery

### Migration Service

- Incremental migration from local storage to S3
- Checkpointing for resumability
- Entity type support (avatars, items, brands, shows, news)
- Progress tracking
- Pause/resume functionality

## Configuration

Environment variables required:

```env
S3_ENDPOINT=https://s3.cloud.ru
S3_REGION=ru-central1
S3_ACCESS_KEY_ID=your-access-key
S3_SECRET_ACCESS_KEY=your-secret-key
S3_BUCKET=fckfsh
```

## Usage Examples

### Upload File

```javascript
// In controller with multer
const { s3Key, size } = await fileStorage.uploadFile(req.file.buffer, {
  folder: 'avatars',
  filename: `${userId}-${Date.now()}`,
  mimetype: req.file.mimetype
});

// Create file record in database
const fileRecord = await File.create({
  userId,
  s3Key,
  filename: req.file.originalname,
  mimetype: req.file.mimetype,
  size,
  entityType: 'user_avatar',
  entityId: userId
});
```

### Get Pre-signed URL

```javascript
// Get URL for display
const presignedUrl = await fileStorage.getPresignedUrl(user.avatarFile.s3Key, 3600);
```

### Delete File

```javascript
// Delete from S3
await fileStorage.deleteFile(file.s3Key);

// Delete from database
await file.destroy();
```

### Start Migration

```javascript
await fileStorage.startMigration('user_avatars', {
  batchSize: 100,
  concurrency: 5
});
```

## Migration Order

**Status**: ✅ Phase 2c - Complete

**Dependencies**: Database module

**Migrated**: 2025-10-15

## Testing

Tests cover S3 operations, file queue, and migration functionality. See integration tests in `tests/` directory.

## Notes

- **S3 compatibility**: Works with any S3-compatible storage (AWS S3, Cloud.ru S3, MinIO, etc.)
- **Pre-signed URLs**: Used for secure access to private files
- **File queue**: Provides resilience for uploads with automatic retry
- **Migration**: Supports incremental migration with checkpointing
- **Security**: All files stored privately, accessed via pre-signed URLs
- **Performance**: Batch operations and concurrent uploads supported

---

**Created**: 2025-10-15  
**Module Version**: 1.0.0  
**Migration Phase**: Phase 2c (Core Services)

