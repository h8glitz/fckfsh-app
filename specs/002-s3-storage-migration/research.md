# Research: S3 Object Storage Migration

**Feature**: 002-s3-storage-migration  
**Date**: 2025-10-13  
**Status**: Complete

## Executive Summary

This research document consolidates technical decisions for migrating file storage from local filesystem to Cloud.ru S3-compatible object storage. All critical unknowns have been resolved through best practices analysis.

---

## 1. S3 SDK Selection

### Decision: AWS SDK for JavaScript v3 (@aws-sdk/client-s3)

**Rationale**:
- ✅ Full S3-compatible API support (Cloud.ru uses standard S3 protocol)
- ✅ Modern modular design (import only needed clients, smaller bundle)
- ✅ Native Promise support (better async/await integration)
- ✅ Built-in retry logic with exponential backoff
- ✅ Active maintenance and extensive documentation
- ✅ TypeScript definitions included

**Alternatives Considered**:
1. **AWS SDK v2**: Deprecated, monolithic design, larger bundle size
2. **minio-js**: Smaller but less battle-tested, limited documentation
3. **s3-client**: Lightweight wrapper but lacks retry logic and error handling

**Implementation**:
```javascript
const { S3Client, PutObjectCommand, GetObjectCommand } = require('@aws-sdk/client-s3');

const s3Client = new S3Client({
  region: process.env.S3_REGION,
  endpoint: process.env.S3_ENDPOINT,
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY_ID,
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY
  }
});
```

**References**:
- [AWS SDK v3 Documentation](https://docs.aws.amazon.com/AWSJavaScriptSDK/v3/latest/)
- [Cloud.ru S3 Compatibility Guide](https://cloud.ru/docs/storage/s3-api)

---

## 2. File Upload Strategy

### Decision: Direct S3 Upload with Multer Memory Storage

**Rationale**:
- ✅ No disk I/O for temporary files (upload directly to S3 from memory buffer)
- ✅ Multer handles multipart/form-data parsing (existing middleware)
- ✅ Memory storage prevents orphaned temp files
- ✅ Validation happens before S3 upload (save bandwidth)
- ✅ Supports concurrent uploads efficiently

**Alternatives Considered**:
1. **Multer Disk Storage → S3**: Extra I/O overhead, temp file cleanup complexity
2. **Presigned URLs (client-direct upload)**: Security concerns, harder CORS setup
3. **Streaming upload**: Complex error handling, limited browser support

**Implementation Flow**:
```
1. Client sends multipart/form-data → Express
2. Multer parses and validates (size, type) → Memory buffer
3. S3StorageService uploads buffer → Cloud.ru S3
4. On success: Save metadata to DB, return S3 URL
5. On failure: Return error, no cleanup needed (memory buffer)
```

**File Size Handling**:
- Max 50MB enforced by Multer limits
- For larger files (future): Consider multipart upload API

**References**:
- [Multer Memory Storage Best Practices](https://github.com/expressjs/multer#memorystorage)
- [S3 PutObject API](https://docs.aws.amazon.com/AmazonS3/latest/API/API_PutObject.html)

---

## 3. Migration Strategy

### Decision: Checkpointed Batch Migration with Resumability

**Rationale**:
- ✅ Zero downtime (migration runs in background, app stays operational)
- ✅ Resumable on failure/restart (saves checkpoint every 10 files or 5 minutes)
- ✅ Idempotent (skip already-migrated files, no duplicates)
- ✅ Progress tracking (admin can monitor status via API)
- ✅ Rollback safety (7-day retention allows revert if issues found)

**Migration Algorithm**:
```
1. Load last checkpoint (file index, timestamp) from MigrationCheckpoint model
2. Scan backend/uploads/ directory for files
3. For each file after checkpoint index:
   a. Check if already in S3 (via DB or S3 HEAD request)
   b. If not: Upload to S3 bucket (preserve path structure)
   c. Verify upload (compare checksums: local MD5 vs S3 ETag)
   d. Update DB file reference (e.g., User.photoUrl → S3 URL)
   e. Save checkpoint (current index + timestamp)
4. On completion: Mark migration as complete in DB
5. Schedule cleanup job (delete local files after 7 days)
```

**Checkpoint Model**:
```javascript
// MigrationCheckpoint model
{
  id: PRIMARY KEY,
  lastFileIndex: INTEGER,      // Index of last successfully migrated file
  lastFileName: STRING,         // Filename for human reference
  timestamp: DATETIME,          // When checkpoint was saved
  status: ENUM('in_progress', 'completed', 'failed'),
  totalFiles: INTEGER,
  migratedFiles: INTEGER,
  failedFiles: INTEGER
}
```

**Error Handling**:
- Network failures: Retry with exponential backoff (AWS SDK handles this)
- S3 unavailable: Pause migration, resume when available
- Corrupted files: Log error, skip to next file, report at end

**Alternatives Considered**:
1. **All-at-once migration**: Risky for large datasets, no resumability
2. **Dual-write (local + S3)**: Complex sync logic, wasted storage
3. **Lazy migration (on-access)**: Slow user experience, unpredictable completion

**References**:
- [Database Migration Patterns](https://martinfowler.com/articles/evodb.html)
- [Checkpointing in Distributed Systems](https://www.usenix.org/legacy/publications/library/proceedings/osdi99/full_papers/alvisi/alvisi.pdf)

---

## 4. Offline Resilience (Queue Pattern)

### Decision: In-Memory Queue with Persistent Retry

**Rationale**:
- ✅ User never sees S3 errors (file appears uploaded immediately)
- ✅ Automatic sync when S3 comes back online
- ✅ Simple implementation (no external queue service needed)
- ✅ Acceptable for current scale (70 files, low upload frequency)

**Queue Implementation**:
```javascript
// FileQueueService.js
class FileQueueService {
  constructor() {
    this.queue = [];           // In-memory queue
    this.retryInterval = 60000; // Retry every 1 minute
    this.maxRetries = 3;
  }

  async enqueue(file, metadata) {
    this.queue.push({ file, metadata, retries: 0, timestamp: Date.now() });
    // User receives success response immediately
    this.processQueue(); // Attempt sync in background
  }

  async processQueue() {
    while (this.queue.length > 0) {
      const item = this.queue[0];
      try {
        await s3StorageService.upload(item.file, item.metadata);
        this.queue.shift(); // Remove on success
      } catch (error) {
        item.retries++;
        if (item.retries >= this.maxRetries) {
          // Move to dead letter queue (DB table for manual review)
          await this.moveToDLQ(item);
          this.queue.shift();
        } else {
          // Wait and retry
          await new Promise(resolve => setTimeout(resolve, this.retryInterval));
        }
      }
    }
  }
}
```

**Trade-offs**:
- ❌ In-memory queue lost on server restart (acceptable for current scale)
- ❌ No distributed queue (single-server architecture)
- ✅ For future scale: Upgrade to Redis queue or RabbitMQ

**Alternatives Considered**:
1. **Redis Queue (Bull/BullMQ)**: Overkill for current scale, adds dependency
2. **Database Queue**: Slower, I/O overhead
3. **Fail Immediately**: Poor UX, user sees errors

**References**:
- [Background Job Patterns](https://blog.pragmaticengineer.com/background-jobs-patterns/)
- [Queue-Based Load Leveling](https://docs.microsoft.com/en-us/azure/architecture/patterns/queue-based-load-leveling)

---

## 5. Monitoring & Observability

### Decision: Structured Logging (JSON) + Metrics Tracking

**Rationale**:
- ✅ Machine-parseable logs (JSON format for log aggregation tools)
- ✅ Real-time metrics (track upload/download counts, latency, queue size)
- ✅ Alerting capability (Winston logger supports error notifications)
- ✅ Debugging support (detailed operation logs with request IDs)

**Metrics to Track**:
```javascript
{
  // File Operations
  "uploads.total": Counter,
  "uploads.success": Counter,
  "uploads.failed": Counter,
  "uploads.bytes": Histogram,
  "uploads.duration_ms": Histogram,
  
  "downloads.total": Counter,
  "downloads.success": Counter,
  "downloads.failed": Counter,
  "downloads.bytes": Histogram,
  "downloads.duration_ms": Histogram,
  
  // Migration
  "migration.files_total": Gauge,
  "migration.files_migrated": Gauge,
  "migration.files_pending": Gauge,
  "migration.progress_percent": Gauge,
  "migration.duration_ms": Histogram,
  
  // Queue
  "queue.size": Gauge,
  "queue.retries": Counter,
  "queue.dlq_size": Gauge
}
```

**Log Format**:
```json
{
  "timestamp": "2025-10-13T12:34:56.789Z",
  "level": "info",
  "service": "s3-storage",
  "operation": "upload",
  "requestId": "req-abc123",
  "userId": 42,
  "fileName": "avatar-user42.jpg",
  "fileSize": 245760,
  "duration_ms": 1234,
  "s3Key": "avatars/avatar-user42.jpg",
  "status": "success"
}
```

**Implementation**:
- Use existing Winston logger (backend already has it)
- Add custom transport for metrics (simple in-memory counters)
- Expose metrics endpoint: `GET /api/admin/metrics` (admin-only)

**Alerts**:
- S3 connection failures > 5 in 5 minutes → Notify admin
- Queue size > 100 → Notify admin
- Migration stalled (no progress for 10 minutes) → Notify admin

**Alternatives Considered**:
1. **Prometheus + Grafana**: Full monitoring stack, overkill for MVP
2. **Third-party APM (DataDog, New Relic)**: Cost prohibitive
3. **Console.log only**: Not searchable, no metrics

**References**:
- [Structured Logging Best Practices](https://www.thoughtworks.com/insights/blog/structured-logging)
- [Winston Logger Documentation](https://github.com/winstonjs/winston)

---

## 6. File URL Strategy

### Decision: Database-Stored S3 URLs (Not Presigned)

**Rationale**:
- ✅ Simple: Store full S3 URL in DB (e.g., `https://s3.cloud.ru/project-files/avatars/avatar-123.jpg`)
- ✅ Public bucket: Files are publicly accessible (no presigned URL expiry)
- ✅ CDN-ready: URLs can be easily fronted with CloudFlare later
- ✅ No URL expiration issues (presigned URLs expire, cause broken images)

**URL Format**:
```
https://{S3_ENDPOINT}/{BUCKET_NAME}/{CATEGORY}/{FILENAME}

Example:
https://s3.cloud.ru/project-files/avatars/avatar-user42-1696843200.jpg
```

**Database Migration**:
```javascript
// Update existing file references
UPDATE users SET photoUrl = 'https://s3.cloud.ru/project-files/avatars/...' WHERE id = ?;
UPDATE brands SET logoUrl = 'https://s3.cloud.ru/project-files/logos/...' WHERE id = ?;
UPDATE news SET imageUrl = 'https://s3.cloud.ru/project-files/news/...' WHERE id = ?;
UPDATE items SET modelUrl = 'https://s3.cloud.ru/project-files/items/models/...' WHERE id = ?;
```

**Security**:
- Public read access: Safe for avatars, logos, news images (non-sensitive)
- Private files (future): Use presigned URLs with expiration
- Access control: Still enforced at API level (auth middleware checks permissions)

**Alternatives Considered**:
1. **Presigned URLs**: Expire after time, require regeneration, DB bloat
2. **Proxy through backend**: Extra latency, server load
3. **Relative paths only**: Harder to support CDN/multiple domains

**References**:
- [S3 Bucket Policies](https://docs.aws.amazon.com/AmazonS3/latest/userguide/bucket-policies.html)
- [Presigned URL Use Cases](https://docs.aws.amazon.com/AmazonS3/latest/userguide/PresignedUrlUploadObject.html)

---

## 7. Local File Cleanup

### Decision: Automated Cleanup with 7-Day Retention

**Rationale**:
- ✅ Safety period: 7 days allows verification and rollback if needed
- ✅ Automated: Cron job runs daily, deletes files older than 7 days post-migration
- ✅ Storage savings: Frees up local disk space incrementally
- ✅ Audit trail: Log all deletions for compliance

**Cleanup Algorithm**:
```javascript
// Cron job: Daily at 3 AM
async function cleanupLocalFiles() {
  const cutoffDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000); // 7 days ago
  
  const migratedFiles = await File.findAll({
    where: {
      migratedAt: { [Op.lt]: cutoffDate },
      localDeleted: false,
      s3Verified: true  // Only delete if S3 upload verified
    }
  });
  
  for (const file of migratedFiles) {
    try {
      const localPath = path.join(__dirname, '../uploads', file.localPath);
      if (fs.existsSync(localPath)) {
        fs.unlinkSync(localPath);
        await file.update({ localDeleted: true, deletedAt: new Date() });
        logger.info({ operation: 'cleanup', fileName: file.name, localPath });
      }
    } catch (error) {
      logger.error({ operation: 'cleanup_failed', fileName: file.name, error: error.message });
    }
  }
}
```

**Safety Checks**:
- Only delete if `s3Verified: true` (checksum validated)
- Only delete if `migratedAt` is older than 7 days
- Log all deletions with timestamp and file info
- Skip deletion if S3 file no longer exists (safety check)

**Manual Override**:
- Admin endpoint: `POST /api/admin/cleanup/force` (immediate cleanup, admin-only)
- Admin endpoint: `POST /api/admin/cleanup/pause` (pause automated cleanup)

**Alternatives Considered**:
1. **Manual cleanup only**: Risky, human error, forgotten files
2. **Immediate deletion**: No rollback, data loss risk
3. **Never delete**: Wasted storage, inconsistent state

**References**:
- [Data Retention Policies](https://www.ibm.com/docs/en/guardium/11.3?topic=policies-data-retention-policy)
- [Node-cron Documentation](https://www.npmjs.com/package/node-cron)

---

## 8. Testing Strategy

### Decision: Three-Layer Testing (Contract → Integration → E2E)

**Rationale**:
- ✅ Contract tests: Validate API schemas before implementation (TDD)
- ✅ Integration tests: Test S3 interactions with real S3 bucket (staging)
- ✅ E2E tests: Validate user scenarios from quickstart.md
- ✅ Mocking: Use MinIO for local S3 testing (S3-compatible, Docker-based)

**Test Layers**:

**1. Contract Tests** (Fail-first, before implementation):
```javascript
// tests/contract/upload-file.test.js
describe('POST /api/files/upload', () => {
  it('should accept multipart/form-data with file and category', async () => {
    const response = await request(app)
      .post('/api/files/upload')
      .field('category', 'avatars')
      .attach('file', './test-fixtures/avatar.jpg')
      .expect(201);
    
    expect(response.body).toMatchSchema({
      fileId: 'string',
      url: 'string',
      size: 'number',
      uploadedAt: 'string'
    });
  });
  
  it('should reject files > 50MB', async () => {
    // Test with 51MB file
  });
});
```

**2. Integration Tests** (Real S3 or MinIO):
```javascript
// tests/integration/s3-storage.test.js
describe('S3StorageService', () => {
  beforeAll(async () => {
    // Setup MinIO test bucket
  });
  
  it('should upload file and return S3 URL', async () => {
    const buffer = fs.readFileSync('./test-fixtures/avatar.jpg');
    const result = await s3StorageService.upload(buffer, {
      category: 'avatars',
      fileName: 'test-avatar.jpg'
    });
    
    expect(result.url).toMatch(/^https:\/\/s3\.cloud\.ru/);
    
    // Verify file exists in S3
    const exists = await s3StorageService.exists(result.key);
    expect(exists).toBe(true);
  });
  
  it('should handle S3 outage gracefully (queue)', async () => {
    // Mock S3 error, verify queue behavior
  });
});
```

**3. E2E Tests** (User scenarios from spec):
```javascript
// tests/e2e/file-upload.test.js
describe('User uploads avatar', () => {
  it('should upload, migrate, and display avatar', async () => {
    // 1. Upload avatar via API
    // 2. Verify avatar appears in user profile
    // 3. Run migration
    // 4. Verify avatar still displays (S3 URL)
    // 5. Verify local file cleanup after 7 days (mock time)
  });
});
```

**Test Environment**:
- Local dev: MinIO Docker container (S3-compatible)
- CI/CD: MinIO in GitHub Actions
- Staging: Real Cloud.ru S3 bucket (separate from prod)

**Alternatives Considered**:
1. **Mock S3 only**: Doesn't catch real S3 API issues
2. **Skip contract tests**: Implementation-first (violates TDD)
3. **Manual testing only**: Not repeatable, slow

**References**:
- [MinIO for S3 Testing](https://min.io/docs/minio/linux/developers/javascript/API.html)
- [Contract Testing Guide](https://martinfowler.com/bliki/ContractTest.html)

---

## 9. Security Considerations

### Decision: Environment Variables + IAM-like Permissions (Future)

**Rationale**:
- ✅ Credentials in .env (never committed to git)
- ✅ Different keys for dev/staging/prod
- ✅ Least privilege: S3 key only has permissions for specific bucket
- ✅ Rotation: Keys can be rotated without code changes

**Credential Storage**:
```bash
# .env (gitignored)
S3_ENDPOINT=https://s3.cloud.ru
S3_REGION=ru-central-1
S3_ACCESS_KEY_ID=your-key-id
S3_SECRET_ACCESS_KEY=your-secret-key
S3_BUCKET_NAME=project-files
```

**S3 Bucket Policy** (Cloud.ru dashboard):
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::project-files/*"
    },
    {
      "Effect": "Allow",
      "Principal": {
        "AWS": "arn:aws:iam::TENANT_ID:user/fckfsh-backend"
      },
      "Action": [
        "s3:PutObject",
        "s3:DeleteObject",
        "s3:ListBucket"
      ],
      "Resource": "arn:aws:s3:::project-files/*"
    }
  ]
}
```

**Additional Security**:
- HTTPS only (S3 endpoint enforces TLS)
- File validation before upload (MIME type, size, extension whitelist)
- Rate limiting on upload endpoints (prevent abuse)
- Admin endpoints protected by role-based auth (existing middleware)

**Alternatives Considered**:
1. **Hardcoded credentials**: Security risk, rotation difficult
2. **AWS Secrets Manager**: Overkill for current scale, added cost
3. **Vault**: Complex setup, not needed for MVP

**References**:
- [AWS SDK Credential Providers](https://docs.aws.amazon.com/sdk-for-javascript/v3/developer-guide/setting-credentials-node.html)
- [S3 Security Best Practices](https://docs.aws.amazon.com/AmazonS3/latest/userguide/security-best-practices.html)

---

## 10. Performance Optimization

### Decision: Parallel Uploads + CDN-Ready URLs

**Rationale**:
- ✅ Concurrent uploads: Express handles 10+ simultaneous requests
- ✅ CDN-ready: S3 URLs can be fronted with CloudFlare (future)
- ✅ Lazy loading: Frontend loads images on demand (existing behavior)
- ✅ Compression: Multer can compress before S3 upload (optional)

**Performance Metrics** (from spec):
- Upload: <30s for 50MB files ✅ (S3 SDK streams handle this)
- Download: <2s initial load ✅ (S3 edge locations provide low latency)
- Concurrent: 10+ uploads ✅ (Express default, no bottleneck)

**Future Optimizations**:
1. **CDN**: CloudFlare in front of S3 (cache frequently accessed files)
2. **Image resizing**: Generate thumbnails on upload (reduce bandwidth)
3. **WebP conversion**: Convert JPG/PNG to WebP (smaller size, faster load)
4. **Multipart upload**: For files > 50MB (S3 API supports up to 5TB)

**Alternatives Considered**:
1. **Always optimize images**: CPU overhead, slower uploads (do later)
2. **Upload via workers**: Complexity not needed for current scale
3. **P2P file sharing**: Overkill, security concerns

**References**:
- [S3 Transfer Acceleration](https://docs.aws.amazon.com/AmazonS3/latest/userguide/transfer-acceleration.html)
- [CloudFlare CDN with S3](https://developers.cloudflare.com/r2/examples/aws-sdk-js-v3/)

---

## Research Completion Checklist

- [x] S3 SDK selected and justified (AWS SDK v3)
- [x] File upload strategy defined (Multer memory → S3)
- [x] Migration strategy designed (checkpointed batch)
- [x] Offline resilience planned (queue pattern)
- [x] Monitoring approach defined (JSON logs + metrics)
- [x] File URL strategy chosen (S3 URLs in DB)
- [x] Cleanup automation designed (7-day retention)
- [x] Testing strategy outlined (contract → integration → E2E)
- [x] Security measures documented (env vars + bucket policy)
- [x] Performance considerations addressed (concurrent, CDN-ready)

**All unknowns resolved. Ready for Phase 1 (Design & Contracts).**

---

*Research conducted: 2025-10-13*  
*Next: Phase 1 - Data Model & API Contracts*

