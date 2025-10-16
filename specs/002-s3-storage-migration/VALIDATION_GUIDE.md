# S3 Storage Migration - Validation Guide

**Feature**: 002-s3-storage-migration  
**Status**: Implementation Complete - Ready for Validation  
**Date**: 2025-10-13

---

## 📋 Pre-Validation Checklist

### ✅ Implementation Status
- [x] All 29 core implementation tasks completed
- [x] Database migration executed successfully
- [x] All API endpoints implemented
- [x] Frontend API client created
- [x] Test infrastructure in place

### ⏸️ Pending Validation
- [ ] Contract tests execution (T031)
- [ ] Integration tests execution (T032)
- [ ] 8 Quickstart scenarios (T033-T039)
- [ ] Documentation updates (T040)

---

## 🔧 Setup Requirements

### 1. Environment Configuration

**Backend `.env` file**:
```bash
# S3 Configuration (Cloud.ru)
S3_ENDPOINT=https://s3.cloud.ru
S3_REGION=ru-central-1
S3_ACCESS_KEY_ID=<your-key-id>
S3_SECRET_ACCESS_KEY=<your-secret-key>
S3_BUCKET_NAME=project-files

# Database (existing)
DATABASE_URL=postgresql://...

# Server
PORT=3001
```

### 2. Database Setup

```bash
cd backend
npm run migrate
# Expected: Migration 20251013_create_s3_storage_tables runs successfully
# Tables created: files, migration_checkpoints, file_queues
```

### 3. Test Dependencies

```bash
# Backend already has:
- @aws-sdk/client-s3 (v3.908.0) ✅
- node-cron (v4.1.1) ✅
- jest (testing framework) ✅

# No additional dependencies needed
```

---

## 🧪 T031: Contract Tests Validation

**Purpose**: Verify API endpoints match OpenAPI contracts

### Run Tests

```bash
cd backend
npm test tests/contract/
```

### Expected Results

**4 test suites should pass**:

1. ✅ `tests/contract/upload-file.test.js`
   - POST /api/files/upload accepts multipart/form-data
   - Returns 201 with fileId, url, size, uploadedAt
   - Rejects files > 50MB (400 FILE_TOO_LARGE)
   - Rejects invalid MIME types (400 INVALID_FILE_TYPE)
   - Requires authentication (401 UNAUTHORIZED)
   - Handles S3 outage (500 with queued:true)

2. ✅ `tests/contract/get-file.test.js`
   - GET /api/files/:id returns file metadata
   - File not found returns 404
   - Unauthorized returns 401
   - Forbidden (no permission) returns 403

3. ✅ `tests/contract/migration-status.test.js`
   - GET /api/admin/migration/status returns progress
   - GET /api/admin/migration/logs returns paginated logs
   - Non-admin access returns 403

4. ✅ `tests/contract/start-migration.test.js`
   - POST /api/admin/migration/start returns 202 with batchId
   - Resume migration works with existing batchId
   - POST /api/admin/migration/pause saves checkpoint
   - Migration already running returns 400

### Troubleshooting

**If tests fail**:
- ❌ **Database connection error**: Check DATABASE_URL
- ❌ **S3 client error**: Verify S3_ENDPOINT and credentials
- ❌ **Route not found**: Ensure `backend/routes/index.js` registers routes

---

## 🔗 T032: Integration Tests Validation

**Purpose**: Verify end-to-end S3 operations

### Run Tests

```bash
cd backend
npm test tests/integration/
```

### Expected Results

**5 test suites should pass**:

1. ✅ `tests/integration/s3-storage.test.js`
   - Upload file to S3 → File exists in S3
   - Download file from S3 → Content matches
   - Delete file from S3 → File removed
   - Generate unique S3 key → No collisions

2. ✅ `tests/integration/migration-resume.test.js`
   - Start migration of 10 files
   - Pause at file 5 → Checkpoint saved
   - Resume → Continues from file 6
   - No duplicate uploads

3. ✅ `tests/integration/queue-resilience.test.js`
   - Mock S3 unavailable → File enqueued
   - User receives success (queued:true)
   - S3 restored → File auto-synced
   - Max 3 retries enforced

4. ✅ `tests/integration/cleanup.test.js`
   - Files migrated 8 days ago → Deleted
   - Files migrated 6 days ago → Not deleted
   - S3 verified files only
   - Database updated (localDeleted=true)

5. ✅ `tests/integration/file-access.test.js`
   - User avatar → S3 URL
   - Brand logo → S3 URL
   - News image → S3 URL
   - Item 3D model → S3 URL (GLB)

### Test Environment

**Option 1: Real S3 (Staging)**
- Use Cloud.ru staging bucket
- Credentials from `.env.s3-credentials`

**Option 2: MinIO (Local)**
```bash
# Run MinIO Docker container
docker run -p 9000:9000 minio/minio server /data

# Update .env for local testing
S3_ENDPOINT=http://localhost:9000
S3_BUCKET_NAME=test-bucket
```

---

## 📝 T033-T039: Quickstart Scenarios

**Purpose**: Manual validation of user-facing features

### Prerequisites

1. **Start Backend Server**
   ```bash
   cd backend
   npm run dev
   # Server running on http://localhost:3001
   ```

2. **Create Admin User** (if not exists)
   ```sql
   INSERT INTO users (username, password, email, role, coins) 
   VALUES ('admin-test', '<hashed-password>', 'admin@test.com', 'admin', 1000);
   ```

3. **Prepare Test Files**
   ```bash
   mkdir -p backend/test-fixtures
   # Add test files:
   # - avatar.jpg (100KB)
   # - logo.png (200KB)
   # - news-cover.jpg (500KB)
   # - item-model.glb (2MB)
   ```

### Scenario Execution

Refer to **`quickstart.md`** for detailed steps:

- **T033: Scenario 1** - Upload new file to S3
  - Verify: S3 URL returned, no local file created
  
- **T034: Scenario 3** - Full migration of existing files
  - Verify: 70/70 files migrated, progress tracking works
  
- **T035: Scenario 4** - Migration resume after interruption
  - Verify: Resumes from checkpoint, no duplicates
  
- **T036: Scenario 5** - Queue resilience during S3 outage
  - Verify: File queued, auto-synced when S3 available
  
- **T037: Scenario 6** - Local file cleanup (7-day retention)
  - Verify: Old files deleted, S3 files intact
  
- **T038: Scenario 7** - File access after migration
  - Verify: Avatars, logos, 3D models load from S3
  
- **T039: Scenario 8** - Migration logs & monitoring
  - Verify: Structured JSON logs, metrics tracked

### Expected Timeline

- Scenario 1-2: 5 minutes
- Scenario 3 (Migration): 2-5 minutes (depends on file count)
- Scenario 4-8: 10-15 minutes

**Total Manual Testing**: ~30-45 minutes

---

## 📚 T040: Documentation Updates

### Required Documentation

1. **`backend/README.md`** - Add S3 setup section
   
   ```markdown
   ## S3 Object Storage Setup
   
   ### Configuration
   1. Add S3 credentials to `.env`:
      ```
      S3_ENDPOINT=https://s3.cloud.ru
      S3_REGION=ru-central-1
      S3_ACCESS_KEY_ID=<your-key-id>
      S3_SECRET_ACCESS_KEY=<your-secret-key>
      S3_BUCKET_NAME=project-files
      ```
   
   2. Run database migrations:
      ```bash
      npm run migrate
      ```
   
   3. Migrate existing files (one-time):
      ```bash
      node scripts/migrate-to-s3.js
      ```
   
   ### File Upload
   - Max file size: 50MB
   - Supported formats: JPG, PNG, WEBP, GLB
   - Files stored in S3 automatically
   - Queue retry on S3 outage
   
   ### Cleanup
   - Local files auto-deleted after 7 days
   - Cron job: Daily at 3:00 AM
   - Manual cleanup: `node scripts/cleanup-local-files.js`
   ```

2. **Deployment Guide** - Add to project docs
   
   ```markdown
   ## S3 Storage Deployment
   
   ### Pre-Deployment
   1. Create S3 bucket on Cloud.ru
   2. Configure bucket policy (public-read for avatars/logos)
   3. Generate API keys (access key + secret)
   
   ### Deployment Steps
   1. Set S3 environment variables in production
   2. Run database migrations
   3. Execute migration script (off-peak hours)
   4. Monitor migration progress via admin panel
   5. Verify file URLs work
   6. Enable cleanup cron job
   
   ### Rollback Plan
   - Files retained locally for 7 days
   - Revert to local URLs if needed
   - S3 files persist (no deletion)
   ```

3. **API Documentation** - Update endpoints

   Add to API docs:
   - `POST /api/files/upload` - Upload file to S3
   - `GET /api/files/:id` - Get file metadata
   - `GET /api/files` - List files (paginated)
   - `POST /api/admin/migration/start` - Start migration
   - `GET /api/admin/migration/status` - Check progress
   - `POST /api/admin/migration/pause` - Pause migration

---

## ✅ Success Criteria

### All Criteria Must Pass

- [x] **Code Quality**
  - All linter errors resolved
  - TypeScript types defined
  - Error handling comprehensive
  
- [ ] **Functionality**
  - Contract tests pass (T031)
  - Integration tests pass (T032)
  - All 8 scenarios pass (T033-T039)
  
- [ ] **Performance**
  - Upload < 30s for 50MB files
  - Download < 2s initial load
  - 10+ concurrent uploads supported
  
- [ ] **Data Integrity**
  - Zero file loss during migration
  - Checksum validation passes
  - No duplicate uploads
  
- [ ] **Observability**
  - Structured JSON logs captured
  - Migration progress tracked
  - Metrics endpoint functional
  
- [ ] **Documentation**
  - README updated with S3 setup
  - API endpoints documented
  - Deployment guide complete

---

## 🚨 Known Issues / Notes

### Current Limitations

1. **File Access Control**: Basic authentication only
   - TODO: Implement granular permissions (owner-only files)
   
2. **Metrics Endpoint**: Not yet implemented
   - TODO: Create `GET /api/admin/metrics` endpoint
   
3. **CDN Integration**: Not included
   - Future: Add CloudFlare in front of S3
   
4. **Image Optimization**: Not included
   - Future: Add thumbnail generation

### Security Considerations

- ✅ S3 credentials in `.env` (gitignored)
- ✅ Admin endpoints require role='admin'
- ✅ File size validation (50MB limit)
- ✅ MIME type whitelist enforced
- ⚠️ Public S3 bucket (read-only) - OK for avatars/logos
- ⚠️ No encryption at rest (use S3 bucket encryption if needed)

---

## 📊 Validation Report Template

```markdown
# S3 Migration Validation Report

**Date**: YYYY-MM-DD
**Tester**: [Name]
**Environment**: [Dev/Staging/Production]

## Test Results

### Contract Tests (T031)
- [ ] upload-file.test.js - PASS/FAIL
- [ ] get-file.test.js - PASS/FAIL
- [ ] migration-status.test.js - PASS/FAIL
- [ ] start-migration.test.js - PASS/FAIL

### Integration Tests (T032)
- [ ] s3-storage.test.js - PASS/FAIL
- [ ] migration-resume.test.js - PASS/FAIL
- [ ] queue-resilience.test.js - PASS/FAIL
- [ ] cleanup.test.js - PASS/FAIL
- [ ] file-access.test.js - PASS/FAIL

### Quickstart Scenarios
- [ ] Scenario 1: Upload new file - PASS/FAIL
- [ ] Scenario 3: Full migration - PASS/FAIL (70/70 files)
- [ ] Scenario 4: Resume migration - PASS/FAIL
- [ ] Scenario 5: Queue resilience - PASS/FAIL
- [ ] Scenario 6: 7-day cleanup - PASS/FAIL
- [ ] Scenario 7: File access - PASS/FAIL
- [ ] Scenario 8: Logs & metrics - PASS/FAIL

### Performance Metrics
- Upload speed (50MB file): _____ seconds
- Download speed (initial load): _____ seconds
- Concurrent uploads tested: _____ simultaneous
- Migration duration: _____ minutes (for 70 files)

### Issues Found
1. [Issue description]
   - Severity: Critical/High/Medium/Low
   - Status: Fixed/Open/Deferred

## Recommendation
- [ ] ✅ Ready for production deployment
- [ ] ⚠️ Deploy with monitoring (minor issues)
- [ ] ❌ Do not deploy (critical issues found)

**Sign-off**: _______________
```

---

*Validation guide created: 2025-10-13*  
*Next: Execute tests and scenarios to validate implementation*

