# Data Model: S3 Object Storage Migration

**Feature**: 002-s3-storage-migration  
**Date**: 2025-10-13  
**Status**: Draft

## Overview

This document defines the data entities and their relationships for the S3 storage migration feature. Entities are designed to support checkpointed migration, file metadata tracking, and queue-based resilience.

---

## Entity Definitions

### 1. File (NEW Model)

Represents metadata for all uploaded files in the system.

**Purpose**: Track file locations, S3 migration status, and provide audit trail

**Schema**:
```javascript
File {
  id: UUID PRIMARY KEY,
  category: ENUM('avatars', 'logos', 'news', 'item_models', 'item_images') NOT NULL,
  originalName: STRING(255) NOT NULL,
  storedName: STRING(255) NOT NULL,           // Unique filename with timestamp
  mimeType: STRING(100) NOT NULL,
  size: INTEGER NOT NULL,                     // Bytes
  
  // Storage locations
  localPath: STRING(500),                     // Relative path in backend/uploads/
  s3Key: STRING(500),                         // S3 object key (e.g., "avatars/file.jpg")
  s3Url: STRING(1000),                        // Full S3 URL
  
  // Migration tracking
  migratedAt: DATETIME,                       // When migrated to S3
  s3Verified: BOOLEAN DEFAULT false,          // Checksum verified
  localDeleted: BOOLEAN DEFAULT false,        // Local copy deleted
  deletedAt: DATETIME,                        // When local copy deleted
  
  // Ownership (polymorphic)
  ownerType: ENUM('user', 'brand', 'news', 'item'),
  ownerId: INTEGER NOT NULL,
  
  // Audit
  uploadedBy: INTEGER,                        // User ID who uploaded
  uploadedAt: DATETIME DEFAULT NOW(),
  updatedAt: DATETIME DEFAULT NOW(),
  
  INDEX idx_category (category),
  INDEX idx_owner (ownerType, ownerId),
  INDEX idx_migration (migratedAt, localDeleted),
  FOREIGN KEY (uploadedBy) REFERENCES users(id)
}
```

**Validation Rules**:
- `size` must be > 0 and <= 52428800 (50MB)
- `mimeType` must be in whitelist: `image/jpeg`, `image/png`, `image/webp`, `model/gltf-binary`
- `storedName` must be unique globally
- `s3Verified` can only be `true` if `migratedAt` is set
- `localDeleted` can only be `true` if `s3Verified` is `true`

**Relationships**:
- Polymorphic: `File` belongs to `User`, `Brand`, `News`, or `Item` (via `ownerType` + `ownerId`)
- `File.uploadedBy` → `User.id` (creator)

**State Transitions**:
```
[New Upload] → localPath set, s3Key/s3Url set → uploadedAt set
[Migration] → migratedAt set → s3Verified = true (after checksum validation)
[Cleanup] → localDeleted = true, deletedAt set (after 7 days)
```

**Example Record**:
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "category": "avatars",
  "originalName": "profile.jpg",
  "storedName": "avatar-user42-1696843200.jpg",
  "mimeType": "image/jpeg",
  "size": 245760,
  "localPath": "avatars/avatar-user42-1696843200.jpg",
  "s3Key": "avatars/avatar-user42-1696843200.jpg",
  "s3Url": "https://s3.cloud.ru/project-files/avatars/avatar-user42-1696843200.jpg",
  "migratedAt": "2025-10-13T14:30:00Z",
  "s3Verified": true,
  "localDeleted": false,
  "ownerType": "user",
  "ownerId": 42,
  "uploadedBy": 42,
  "uploadedAt": "2025-10-10T09:15:00Z",
  "updatedAt": "2025-10-13T14:30:00Z"
}
```

---

### 2. MigrationCheckpoint (NEW Model)

Tracks migration progress and enables resumability.

**Purpose**: Save migration state periodically to allow resume after interruption

**Schema**:
```javascript
MigrationCheckpoint {
  id: INTEGER PRIMARY KEY AUTO_INCREMENT,
  batchId: UUID NOT NULL,                     // Unique ID for migration run
  lastFileIndex: INTEGER DEFAULT 0,           // Index in migration file list
  lastFileName: STRING(255),                  // Last successfully migrated file
  timestamp: DATETIME DEFAULT NOW(),
  
  status: ENUM('in_progress', 'completed', 'failed', 'paused') DEFAULT 'in_progress',
  
  // Statistics
  totalFiles: INTEGER DEFAULT 0,
  migratedFiles: INTEGER DEFAULT 0,
  failedFiles: INTEGER DEFAULT 0,
  skippedFiles: INTEGER DEFAULT 0,            // Already in S3
  
  // Error tracking
  lastError: TEXT,
  errorCount: INTEGER DEFAULT 0,
  
  INDEX idx_batch (batchId),
  INDEX idx_status (status)
}
```

**Validation Rules**:
- `migratedFiles + failedFiles + skippedFiles <= totalFiles`
- `lastFileIndex` must be >= 0 and <= `totalFiles`
- `status` can only transition: `in_progress` → `completed/failed/paused`

**Relationships**:
- No foreign keys (independent tracking table)

**State Transitions**:
```
[Start Migration] → status = 'in_progress', totalFiles counted
[Every 10 files OR 5 minutes] → Update checkpoint (lastFileIndex++, migratedFiles++)
[Completion] → status = 'completed'
[Error > 10] → status = 'failed', lastError saved
[Manual Pause] → status = 'paused'
[Resume] → Load last checkpoint, continue from lastFileIndex
```

**Example Record**:
```json
{
  "id": 1,
  "batchId": "batch-2025-10-13-001",
  "lastFileIndex": 45,
  "lastFileName": "logo-brand12-1696843210.jpg",
  "timestamp": "2025-10-13T14:45:00Z",
  "status": "in_progress",
  "totalFiles": 70,
  "migratedFiles": 45,
  "failedFiles": 2,
  "skippedFiles": 0,
  "lastError": "Network timeout on news-image-5.jpg",
  "errorCount": 2
}
```

---

### 3. FileQueue (NEW Model - Optional)

Tracks files queued for S3 upload when S3 is unavailable.

**Purpose**: Persistent queue for retry when S3 comes back online

**Schema**:
```javascript
FileQueue {
  id: INTEGER PRIMARY KEY AUTO_INCREMENT,
  fileId: UUID,                               // Reference to File.id
  fileBuffer: BLOB,                           // File data (temporary storage)
  metadata: JSON,                             // { category, ownerType, ownerId, etc. }
  
  retries: INTEGER DEFAULT 0,
  maxRetries: INTEGER DEFAULT 3,
  
  status: ENUM('pending', 'processing', 'completed', 'failed') DEFAULT 'pending',
  
  enqueuedAt: DATETIME DEFAULT NOW(),
  lastAttemptAt: DATETIME,
  completedAt: DATETIME,
  
  error: TEXT,
  
  INDEX idx_status (status),
  INDEX idx_retry (retries, status),
  FOREIGN KEY (fileId) REFERENCES files(id) ON DELETE CASCADE
}
```

**Validation Rules**:
- `retries` must be <= `maxRetries`
- `status = 'completed'` requires `completedAt` to be set
- `status = 'failed'` requires `error` to be set

**Relationships**:
- `FileQueue.fileId` → `File.id` (optional, may be NULL if file record not created yet)

**State Transitions**:
```
[S3 Unavailable] → Enqueue file → status = 'pending'
[Queue Processor Picks] → status = 'processing'
[Upload Success] → status = 'completed', completedAt set
[Upload Failure] → retries++, status = 'pending' (if retries < maxRetries)
[Max Retries] → status = 'failed', error saved
```

**Example Record**:
```json
{
  "id": 1,
  "fileId": "550e8400-e29b-41d4-a716-446655440001",
  "fileBuffer": "<binary data>",
  "metadata": {
    "category": "news",
    "ownerType": "news",
    "ownerId": 15,
    "mimeType": "image/jpeg",
    "originalName": "news-cover.jpg"
  },
  "retries": 1,
  "maxRetries": 3,
  "status": "pending",
  "enqueuedAt": "2025-10-13T15:00:00Z",
  "lastAttemptAt": "2025-10-13T15:05:00Z",
  "error": "Connection timeout"
}
```

**Note**: For MVP, in-memory queue may be sufficient. This model is for future scalability if queue persistence is needed.

---

## Relationships Diagram

```
┌─────────────────┐
│     users       │
└────────┬────────┘
         │
         │ uploadedBy
         ▼
┌─────────────────┐         ┌──────────────────┐
│     files       │◄────────│   FileQueue      │
│                 │ fileId  │   (optional)     │
└────────┬────────┘         └──────────────────┘
         │
         │ polymorphic (ownerType + ownerId)
         │
    ┌────┴────┬────────┬────────┐
    ▼         ▼        ▼        ▼
┌───────┐ ┌───────┐ ┌───────┐ ┌───────┐
│ User  │ │ Brand │ │ News  │ │ Item  │
└───────┘ └───────┘ └───────┘ └───────┘

┌──────────────────────┐
│ MigrationCheckpoint  │  (independent)
└──────────────────────┘
```

---

## Updates to Existing Models

### User Model (UPDATED)

**Changes**:
- ❌ Remove field: `photoUrl` (deprecated, replaced by `File` relationship)
- ✅ Add virtual field: `avatar` (computed from `files` where `ownerType='user' AND category='avatars'`)

**Migration**:
```sql
-- Phase 1: Add File records for existing avatars
INSERT INTO files (category, originalName, storedName, mimeType, size, localPath, s3Key, s3Url, ownerType, ownerId, uploadedBy, uploadedAt)
SELECT 
  'avatars',
  SUBSTRING_INDEX(photoUrl, '/', -1),
  SUBSTRING_INDEX(photoUrl, '/', -1),
  'image/jpeg',
  0,  -- Size unknown, will be calculated during migration
  photoUrl,
  CONCAT('avatars/', SUBSTRING_INDEX(photoUrl, '/', -1)),
  CONCAT('https://s3.cloud.ru/project-files/avatars/', SUBSTRING_INDEX(photoUrl, '/', -1)),
  'user',
  id,
  id,
  createdAt
FROM users
WHERE photoUrl IS NOT NULL;

-- Phase 2: After S3 migration complete, drop column
ALTER TABLE users DROP COLUMN photoUrl;
```

### Brand Model (UPDATED)

**Changes**:
- ❌ Remove field: `logoUrl` (deprecated, replaced by `File` relationship)
- ✅ Add virtual field: `logo` (computed from `files` where `ownerType='brand' AND category='logos'`)

**Migration**:
```sql
INSERT INTO files (category, originalName, storedName, mimeType, size, localPath, s3Key, s3Url, ownerType, ownerId, uploadedBy, uploadedAt)
SELECT 
  'logos',
  SUBSTRING_INDEX(logoUrl, '/', -1),
  SUBSTRING_INDEX(logoUrl, '/', -1),
  'image/jpeg',
  0,
  logoUrl,
  CONCAT('logos/', SUBSTRING_INDEX(logoUrl, '/', -1)),
  CONCAT('https://s3.cloud.ru/project-files/logos/', SUBSTRING_INDEX(logoUrl, '/', -1)),
  'brand',
  id,
  createdBy,
  createdAt
FROM brands
WHERE logoUrl IS NOT NULL;
```

### News Model (UPDATED)

**Changes**:
- ❌ Remove field: `imageUrl` (deprecated, replaced by `File` relationship)
- ✅ Add virtual field: `image` (computed from `files` where `ownerType='news' AND category='news'`)

**Migration**:
```sql
INSERT INTO files (category, originalName, storedName, mimeType, size, localPath, s3Key, s3Url, ownerType, ownerId, uploadedBy, uploadedAt)
SELECT 
  'news',
  SUBSTRING_INDEX(imageUrl, '/', -1),
  SUBSTRING_INDEX(imageUrl, '/', -1),
  'image/jpeg',
  0,
  imageUrl,
  CONCAT('news/', SUBSTRING_INDEX(imageUrl, '/', -1)),
  CONCAT('https://s3.cloud.ru/project-files/news/', SUBSTRING_INDEX(imageUrl, '/', -1)),
  'news',
  id,
  authorId,
  createdAt
FROM news
WHERE imageUrl IS NOT NULL;
```

### Item Model (UPDATED)

**Changes**:
- ❌ Remove field: `modelUrl` (deprecated, replaced by `File` relationship)
- ✅ Add virtual field: `model` (computed from `files` where `ownerType='item' AND category='item_models'`)

**Migration**:
```sql
INSERT INTO files (category, originalName, storedName, mimeType, size, localPath, s3Key, s3Url, ownerType, ownerId, uploadedBy, uploadedAt)
SELECT 
  'item_models',
  SUBSTRING_INDEX(modelUrl, '/', -1),
  SUBSTRING_INDEX(modelUrl, '/', -1),
  'model/gltf-binary',
  0,
  modelUrl,
  CONCAT('items/models/', SUBSTRING_INDEX(modelUrl, '/', -1)),
  CONCAT('https://s3.cloud.ru/project-files/items/models/', SUBSTRING_INDEX(modelUrl, '/', -1)),
  'item',
  id,
  NULL,  -- Items don't track uploader
  createdAt
FROM items
WHERE modelUrl IS NOT NULL;
```

---

## Migration Sequence

**Order of Operations** (to maintain referential integrity):

1. **Create new tables**: `files`, `migration_checkpoints`, `file_queues` (optional)
2. **Populate File table**: Migrate existing file URLs from `users`, `brands`, `news`, `items`
3. **Run S3 migration**: Use `MigrationService` to upload all files to S3
4. **Verify checksums**: Set `s3Verified = true` for successfully migrated files
5. **Update virtual fields**: Add model associations for `user.avatar`, `brand.logo`, etc.
6. **Drop old columns**: After 7-day verification period, drop `photoUrl`, `logoUrl`, `imageUrl`, `modelUrl`

---

## Indexing Strategy

### Performance Considerations

**High-frequency queries**:
1. **Get user avatar**: `SELECT * FROM files WHERE ownerType='user' AND ownerId=? AND category='avatars'`
   - Index: `idx_owner` (ownerType, ownerId) covers this efficiently
   
2. **List files pending migration**: `SELECT * FROM files WHERE migratedAt IS NULL`
   - Index: `idx_migration` (migratedAt, localDeleted)
   
3. **List files for cleanup**: `SELECT * FROM files WHERE migratedAt < DATE_SUB(NOW(), INTERVAL 7 DAY) AND localDeleted=false`
   - Index: `idx_migration` (migratedAt, localDeleted)
   
4. **Get queue pending files**: `SELECT * FROM file_queues WHERE status='pending' ORDER BY enqueuedAt`
   - Index: `idx_status` (status)

**Cardinality Analysis**:
- `category`: 5 distinct values (low cardinality, but useful in compound index)
- `ownerType`: 4 distinct values (low cardinality, but useful in compound index)
- `migratedAt`: Datetime (high cardinality)
- `status`: 4 distinct values (low cardinality, but covers 80% of queue queries)

---

## Data Validation Summary

| Entity               | Validation Rules |
|----------------------|------------------|
| `File.size`          | > 0, <= 52428800 |
| `File.mimeType`      | Must be in whitelist |
| `File.storedName`    | Globally unique |
| `File.s3Verified`    | Only true if `migratedAt` set |
| `File.localDeleted`  | Only true if `s3Verified` true |
| `MigrationCheckpoint.migratedFiles` | <= `totalFiles` |
| `MigrationCheckpoint.status` | Forward-only transitions |
| `FileQueue.retries`  | <= `maxRetries` |

---

## Audit Trail

All file operations are logged in the `files` table with:
- `uploadedBy`: User who initiated upload
- `uploadedAt`: When file was first uploaded
- `migratedAt`: When file was migrated to S3
- `deletedAt`: When local copy was removed

Additional audit logs are written to Winston logger (JSON format) for:
- Every file upload/download
- Migration progress checkpoints
- Queue operations (enqueue, retry, fail)
- Cleanup operations (local file deletion)

---

## Completion Checklist

- [x] Core entities defined (File, MigrationCheckpoint, FileQueue)
- [x] Relationships mapped (polymorphic ownership)
- [x] Validation rules specified
- [x] State transitions documented
- [x] Indexes designed for performance
- [x] Migration sequence planned
- [x] Updates to existing models outlined

**Ready for API contract definition.**

---

*Data model designed: 2025-10-13*  
*Next: API Contracts (OpenAPI schemas)*

