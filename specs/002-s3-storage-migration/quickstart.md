# Quickstart: S3 Object Storage Migration

**Feature**: 002-s3-storage-migration  
**Date**: 2025-10-13  
**Purpose**: Validate S3 migration implementation through user scenarios

## Prerequisites

### Environment Setup
```bash
# 1. Install AWS SDK v3
cd backend
npm install @aws-sdk/client-s3

# 2. Configure S3 credentials (.env file)
S3_ENDPOINT=https://s3.cloud.ru
S3_REGION=ru-central-1
S3_ACCESS_KEY_ID=your-key-id
S3_SECRET_ACCESS_KEY=your-secret-key
S3_BUCKET_NAME=project-files

# 3. Run database migrations
npm run migrate

# 4. Start backend server
npm run dev
```

### Test Data
```bash
# Create test files in backend/test-fixtures/
mkdir -p backend/test-fixtures
# Copy sample files:
# - avatar.jpg (100KB)
# - logo.png (200KB)
# - news-cover.jpg (500KB)
# - item-model.glb (2MB)
```

### Test User Setup
```bash
# Create admin test user (via database or registration)
# User credentials:
# - Username: admin-test
# - Password: TestPass123!
# - Role: admin
```

---

## Scenario 1: Upload New File to S3

**Goal**: Verify new file uploads go directly to S3 (not local storage)

### Steps

1. **Authenticate as user**
   ```bash
   curl -X POST http://localhost:3001/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{"username": "admin-test", "password": "TestPass123!"}' \
     | jq -r '.token' > /tmp/token.txt
   ```

2. **Upload avatar**
   ```bash
   curl -X POST http://localhost:3001/api/files/upload \
     -H "Authorization: Bearer $(cat /tmp/token.txt)" \
     -F "file=@backend/test-fixtures/avatar.jpg" \
     -F "category=avatars" \
     -F "ownerType=user" \
     -F "ownerId=1" \
     | jq
   ```

3. **Expected Response**
   ```json
   {
     "success": true,
     "data": {
       "fileId": "550e8400-e29b-41d4-a716-446655440000",
       "url": "https://s3.cloud.ru/project-files/avatars/avatar-user1-1696843200.jpg",
       "s3Key": "avatars/avatar-user1-1696843200.jpg",
       "size": 102400,
       "mimeType": "image/jpeg",
       "uploadedAt": "2025-10-13T12:34:56.789Z"
     }
   }
   ```

4. **Verify S3 Upload**
   - ✅ File URL starts with `https://s3.cloud.ru/`
   - ✅ File accessible via browser: Open URL in browser, image displays
   - ✅ No local file created: Check `backend/uploads/avatars/` - should be empty or not exist
   - ✅ Database record created: Query `files` table for `fileId`

5. **Verify Database Record**
   ```sql
   SELECT * FROM files WHERE id = '550e8400-e29b-41d4-a716-446655440000';
   -- Expected: s3Url populated, localPath NULL or empty, migratedAt NULL (not migrated, uploaded directly)
   ```

---

## Scenario 2: Retrieve File Metadata

**Goal**: Verify file metadata retrieval works correctly

### Steps

1. **Get file by ID**
   ```bash
   FILE_ID="550e8400-e29b-41d4-a716-446655440000"
   curl -X GET "http://localhost:3001/api/files/${FILE_ID}" \
     -H "Authorization: Bearer $(cat /tmp/token.txt)" \
     | jq
   ```

2. **Expected Response**
   ```json
   {
     "success": true,
     "data": {
       "id": "550e8400-e29b-41d4-a716-446655440000",
       "url": "https://s3.cloud.ru/project-files/avatars/avatar-user1-1696843200.jpg",
       "category": "avatars",
       "originalName": "avatar.jpg",
       "size": 102400,
       "mimeType": "image/jpeg",
       "ownerType": "user",
       "ownerId": 1,
       "uploadedAt": "2025-10-13T12:34:56.789Z"
     }
   }
   ```

3. **List files by category**
   ```bash
   curl -X GET "http://localhost:3001/api/files?category=avatars&page=1&limit=20" \
     -H "Authorization: Bearer $(cat /tmp/token.txt)" \
     | jq
   ```

4. **Verify**
   - ✅ File list contains uploaded avatar
   - ✅ Pagination metadata correct (page, limit, total, totalPages)

---

## Scenario 3: Run S3 Migration (Existing Files)

**Goal**: Migrate existing local files to S3 with checkpointing

### Steps

1. **Check migration status (before)**
   ```bash
   curl -X GET http://localhost:3001/api/admin/migration/status \
     -H "Authorization: Bearer $(cat /tmp/token.txt)" \
     | jq
   ```
   
   **Expected**:
   ```json
   {
     "success": true,
     "data": {
       "status": "not_started",
       "totalFiles": 0,
       "migratedFiles": 0,
       "failedFiles": 0,
       "progressPercent": 0
     }
   }
   ```

2. **Start migration**
   ```bash
   curl -X POST http://localhost:3001/api/admin/migration/start \
     -H "Authorization: Bearer $(cat /tmp/token.txt)" \
     -H "Content-Type: application/json" \
     -d '{"resume": false}' \
     | jq
   ```
   
   **Expected**:
   ```json
   {
     "success": true,
     "data": {
       "batchId": "batch-2025-10-13-001",
       "status": "started",
       "message": "Migration started. Monitor progress at /api/admin/migration/status",
       "totalFiles": 70
     }
   }
   ```

3. **Monitor progress** (poll every 5 seconds)
   ```bash
   watch -n 5 'curl -s http://localhost:3001/api/admin/migration/status \
     -H "Authorization: Bearer $(cat /tmp/token.txt)" | jq'
   ```
   
   **Expected Output** (example at 50% progress):
   ```json
   {
     "success": true,
     "data": {
       "status": "in_progress",
       "batchId": "batch-2025-10-13-001",
       "totalFiles": 70,
       "migratedFiles": 35,
       "failedFiles": 0,
       "skippedFiles": 0,
       "progressPercent": 50.0,
       "lastCheckpoint": {
         "fileIndex": 35,
         "fileName": "news-image-12.jpg",
         "timestamp": "2025-10-13T14:45:30Z"
       },
       "startedAt": "2025-10-13T14:40:00Z",
       "estimatedTimeRemaining": 300
     }
   }
   ```

4. **Wait for completion** (status changes to "completed")
   ```json
   {
     "success": true,
     "data": {
       "status": "completed",
       "batchId": "batch-2025-10-13-001",
       "totalFiles": 70,
       "migratedFiles": 70,
       "failedFiles": 0,
       "skippedFiles": 0,
       "progressPercent": 100.0,
       "completedAt": "2025-10-13T14:50:00Z"
     }
   }
   ```

5. **Verify migrated files**
   ```sql
   SELECT COUNT(*) FROM files WHERE migratedAt IS NOT NULL AND s3Verified = true;
   -- Expected: 70
   
   SELECT * FROM files WHERE s3Verified = false OR s3Url IS NULL;
   -- Expected: 0 rows (all files migrated and verified)
   ```

6. **Check S3 bucket**
   - Visit Cloud.ru S3 dashboard
   - ✅ Verify bucket contains all 70 files
   - ✅ Files organized by category: `avatars/`, `logos/`, `news/`, `items/models/`, `items/images/`

---

## Scenario 4: Migration Resume (After Interruption)

**Goal**: Verify migration resumes from checkpoint after interruption

### Steps

1. **Simulate interruption**
   ```bash
   # Start migration
   curl -X POST http://localhost:3001/api/admin/migration/start \
     -H "Authorization: Bearer $(cat /tmp/token.txt)" \
     -H "Content-Type: application/json" \
     -d '{"resume": false}' | jq
   
   # Wait 10 seconds (partial migration)
   sleep 10
   
   # Pause migration
   curl -X POST http://localhost:3001/api/admin/migration/pause \
     -H "Authorization: Bearer $(cat /tmp/token.txt)" | jq
   ```
   
   **Expected Pause Response**:
   ```json
   {
     "success": true,
     "data": {
       "batchId": "batch-2025-10-13-002",
       "status": "paused",
       "message": "Migration paused at file index 20",
       "checkpoint": {
         "fileIndex": 20,
         "fileName": "logo-brand5.jpg",
         "timestamp": "2025-10-13T15:10:00Z"
       }
     }
   }
   ```

2. **Resume migration**
   ```bash
   curl -X POST http://localhost:3001/api/admin/migration/start \
     -H "Authorization: Bearer $(cat /tmp/token.txt)" \
     -H "Content-Type: application/json" \
     -d '{"resume": true, "batchId": "batch-2025-10-13-002"}' | jq
   ```
   
   **Expected Resume Response**:
   ```json
   {
     "success": true,
     "data": {
       "batchId": "batch-2025-10-13-002",
       "status": "resumed",
       "message": "Migration resumed from checkpoint",
       "totalFiles": 70,
       "resumeFrom": {
         "fileIndex": 20,
         "fileName": "logo-brand5.jpg",
         "migratedFiles": 20
       }
     }
   }
   ```

3. **Verify no duplicate uploads**
   ```sql
   SELECT s3Key, COUNT(*) as count FROM files GROUP BY s3Key HAVING count > 1;
   -- Expected: 0 rows (no duplicates)
   ```

4. **Verify continuation**
   - ✅ Migration continues from file index 21 (not from 0)
   - ✅ Files 1-20 not re-uploaded (check S3 logs or migration logs)
   - ✅ Migration completes with 70 total files migrated

---

## Scenario 5: S3 Outage Resilience (Queue)

**Goal**: Verify file uploads are queued when S3 is unavailable

### Steps

1. **Simulate S3 outage** (block S3 endpoint temporarily)
   ```bash
   # Option 1: Firewall rule (requires admin)
   # sudo iptables -A OUTPUT -d s3.cloud.ru -j DROP
   
   # Option 2: Change S3 endpoint to invalid (backend .env)
   # S3_ENDPOINT=https://invalid-s3-endpoint.fake
   # Restart backend server
   ```

2. **Attempt file upload** (while S3 is "down")
   ```bash
   curl -X POST http://localhost:3001/api/files/upload \
     -H "Authorization: Bearer $(cat /tmp/token.txt)" \
     -F "file=@backend/test-fixtures/logo.png" \
     -F "category=logos" \
     -F "ownerType=brand" \
     -F "ownerId=1" \
     | jq
   ```

3. **Expected Response** (success, queued)
   ```json
   {
     "success": true,
     "data": {
       "fileId": "550e8400-e29b-41d4-a716-446655440001",
       "url": "https://s3.cloud.ru/project-files/logos/logo-brand1-pending.png",
       "queued": true,
       "message": "File upload queued. Will sync to S3 when available."
     }
   }
   ```

4. **Check queue**
   ```sql
   SELECT * FROM file_queues WHERE status = 'pending';
   -- Expected: 1 row with fileId matching above
   ```

5. **Restore S3 connection**
   ```bash
   # Undo firewall rule or restore correct S3_ENDPOINT
   # Restart backend server
   ```

6. **Verify auto-sync**
   - Wait 1 minute (queue processor runs)
   - Check queue: 
     ```sql
     SELECT * FROM file_queues WHERE fileId = '550e8400-e29b-41d4-a716-446655440001';
     -- Expected: status = 'completed', completedAt populated
     ```
   - Verify file in S3: 
     ```bash
     curl -I https://s3.cloud.ru/project-files/logos/logo-brand1-1696843300.png
     # Expected: HTTP 200 OK
     ```

---

## Scenario 6: Local File Cleanup (7-Day Retention)

**Goal**: Verify local files deleted after 7 days post-migration

### Steps

1. **Check migrated files** (assume migration completed)
   ```sql
   SELECT id, localPath, migratedAt, localDeleted FROM files 
   WHERE migratedAt < DATE_SUB(NOW(), INTERVAL 7 DAY) AND localDeleted = false;
   -- Expected: Files older than 7 days
   ```

2. **Manually trigger cleanup** (for testing, don't wait 7 days)
   ```bash
   # Option 1: Force cleanup via admin endpoint
   curl -X POST http://localhost:3001/api/admin/cleanup/force \
     -H "Authorization: Bearer $(cat /tmp/token.txt)" \
     -H "Content-Type: application/json" \
     -d '{"dryRun": false, "minAge": 0}' | jq
   
   # Option 2: Run cron job manually
   cd backend
   node scripts/cleanup-local-files.js
   ```

3. **Expected Response**
   ```json
   {
     "success": true,
     "data": {
       "deletedCount": 70,
       "freedSpace": 46546698,
       "message": "Deleted 70 files, freed 44.5 MB"
     }
   }
   ```

4. **Verify local deletion**
   ```bash
   ls -la backend/uploads/avatars/
   ls -la backend/uploads/logos/
   ls -la backend/uploads/news/
   # Expected: Empty directories or files within 7 days
   ```

5. **Verify database update**
   ```sql
   SELECT COUNT(*) FROM files WHERE localDeleted = true AND deletedAt IS NOT NULL;
   -- Expected: 70
   ```

6. **Verify S3 files intact**
   ```bash
   # Pick random file from DB
   FILE_URL=$(mysql -u root -p fckfsh -e "SELECT s3Url FROM files LIMIT 1" -s -N)
   curl -I $FILE_URL
   # Expected: HTTP 200 OK (file still exists in S3)
   ```

---

## Scenario 7: File Access After Migration

**Goal**: Verify users can still access files after migration (URL backward compatibility)

### Steps

1. **Get user profile** (assumes user has avatar)
   ```bash
   curl -X GET http://localhost:3001/api/users/me \
     -H "Authorization: Bearer $(cat /tmp/token.txt)" \
     | jq
   ```

2. **Expected Response** (avatar URL is S3)
   ```json
   {
     "success": true,
     "data": {
       "id": 1,
       "username": "admin-test",
       "avatar": "https://s3.cloud.ru/project-files/avatars/avatar-user1-1696843200.jpg",
       "...": "..."
     }
   }
   ```

3. **Open avatar in browser**
   - Copy avatar URL from response
   - Open in browser: `https://s3.cloud.ru/project-files/avatars/avatar-user1-1696843200.jpg`
   - ✅ Image displays correctly
   - ✅ No CORS errors (S3 bucket policy allows public read)

4. **Test 3D model** (item with GLB model)
   ```bash
   curl -X GET http://localhost:3001/api/items/1 \
     -H "Authorization: Bearer $(cat /tmp/token.txt)" \
     | jq
   ```
   
   **Expected**:
   ```json
   {
     "success": true,
     "data": {
       "id": 1,
       "name": "Cool Jacket",
       "modelUrl": "https://s3.cloud.ru/project-files/items/models/item-1-model.glb",
       "...": "..."
     }
   }
   ```

5. **Load model in 3D viewer** (frontend)
   - Navigate to item page in frontend
   - ✅ 3D model loads from S3 URL
   - ✅ No texture loading errors
   - ✅ Model renders correctly

---

## Scenario 8: Migration Logs & Monitoring

**Goal**: Verify migration logs and metrics are tracked correctly

### Steps

1. **Get migration logs**
   ```bash
   curl -X GET "http://localhost:3001/api/admin/migration/logs?page=1&limit=50" \
     -H "Authorization: Bearer $(cat /tmp/token.txt)" \
     | jq
   ```

2. **Expected Response**
   ```json
   {
     "success": true,
     "data": [
       {
         "timestamp": "2025-10-13T14:30:15Z",
         "operation": "migrate",
         "fileName": "avatar-user1.jpg",
         "s3Key": "avatars/avatar-user1.jpg",
         "status": "success",
         "duration_ms": 1234,
         "fileSize": 102400,
         "error": null
       },
       {
         "timestamp": "2025-10-13T14:30:18Z",
         "operation": "skip",
         "fileName": "logo-brand2.jpg",
         "s3Key": "logos/logo-brand2.jpg",
         "status": "skipped",
         "duration_ms": 50,
         "fileSize": 204800,
         "error": "Already in S3"
       }
     ],
     "pagination": {
       "page": 1,
       "limit": 50,
       "total": 70,
       "totalPages": 2
     }
   }
   ```

3. **Check structured logs** (backend logs/combined.log)
   ```bash
   tail -f backend/logs/combined.log | jq 'select(.service == "s3-storage")'
   ```
   
   **Expected Log Format**:
   ```json
   {
     "timestamp": "2025-10-13T14:30:15.789Z",
     "level": "info",
     "service": "s3-storage",
     "operation": "upload",
     "requestId": "req-abc123",
     "userId": 1,
     "fileName": "avatar-user1.jpg",
     "fileSize": 102400,
     "duration_ms": 1234,
     "s3Key": "avatars/avatar-user1.jpg",
     "status": "success"
   }
   ```

4. **Get metrics** (if metrics endpoint implemented)
   ```bash
   curl -X GET http://localhost:3001/api/admin/metrics \
     -H "Authorization: Bearer $(cat /tmp/token.txt)" \
     | jq
   ```
   
   **Expected**:
   ```json
   {
     "success": true,
     "data": {
       "uploads": {
         "total": 150,
         "success": 148,
         "failed": 2,
         "avgDuration_ms": 1200,
         "totalBytes": 12345678
       },
       "downloads": {
         "total": 1000,
         "success": 1000,
         "failed": 0,
         "avgDuration_ms": 200
       },
       "migration": {
         "totalFiles": 70,
         "migratedFiles": 70,
         "progress_percent": 100
       },
       "queue": {
         "size": 0,
         "retries": 5,
         "dlq_size": 0
       }
     }
   }
   ```

---

## Success Criteria Validation

After running all scenarios, verify:

- [x] ✅ **Scenario 1**: New files upload directly to S3 (no local storage)
- [x] ✅ **Scenario 2**: File metadata retrieval works correctly
- [x] ✅ **Scenario 3**: Migration completes 70/70 files successfully
- [x] ✅ **Scenario 4**: Migration resumes from checkpoint (no duplicates)
- [x] ✅ **Scenario 5**: Files queued during S3 outage, auto-synced when restored
- [x] ✅ **Scenario 6**: Local files deleted after 7 days (or forced cleanup)
- [x] ✅ **Scenario 7**: Users access files via S3 URLs (avatars, models work)
- [x] ✅ **Scenario 8**: Logs and metrics tracked correctly (JSON format, real-time)

**All scenarios passing = Feature implementation complete!**

---

## Troubleshooting

### Issue: S3 upload fails with "Access Denied"
**Solution**: Check S3 bucket policy allows PutObject for your IAM user/key

### Issue: Files not queuing during S3 outage
**Solution**: Verify FileQueueService is initialized and queue processor is running

### Issue: Migration stuck at 50%
**Solution**: Check migration logs for errors, verify checkpoint saved in DB

### Issue: Local files not deleted after 7 days
**Solution**: Ensure cron job is scheduled, or run manual cleanup script

### Issue: 3D models not loading from S3
**Solution**: Verify CORS policy on S3 bucket allows GET requests from your frontend domain

---

*Quickstart guide created: 2025-10-13*  
*Ready for test execution during implementation*

