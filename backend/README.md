# FCK FSH - Backend API

Backend server for the FCK FSH fashion platform with S3 object storage integration and modular monolith architecture.

## 🏗️ Architecture

The backend is built using a **Modular Monolith** architecture with clear module boundaries and explicit dependencies.

### Module Structure

```
backend/modules/
├── database/         # Foundation: Database models + Sequelize
├── shared/           # Foundation: Middleware + Utilities
├── auth/             # Core: Authentication (JWT, Telegram OAuth)
├── user/             # Core: User management, balance, referrals
├── file-storage/     # Core: S3 operations, file queue, migration
├── brand/            # Business: Brand CRUD, members, invitations
├── item/             # Business: Item catalog, inventory, games
├── shop/             # Business: Shop operations, Telegram Stars payment
├── news/             # Business: News CRUD, comments, likes/views
├── show/             # Business: Fashion shows, participation, voting
├── exchange/         # Business: Item trading with WebSocket
└── admin/            # Administrative: User & content management
```

### Dependency Layers

- **Layer 0 (Foundation)**: `database`, `shared`
- **Layer 1 (Core Services)**: `auth`, `user`, `file-storage`
- **Layer 2 (Business Features)**: `brand`, `item`, `shop`, `news`, `show`, `exchange`
- **Layer 3 (Administrative)**: `admin`

**Rule**: Modules can only depend on lower layers. No circular dependencies.

**Documentation**:
- `docs/MODULE_DEPENDENCY_GRAPH.md` - Visual dependency tree
- `docs/INTER_MODULE_COMMUNICATION.md` - Communication patterns
- `docs/MODULAR_MONOLITH_MIGRATION_COMPLETE.md` - Migration report
- Each module has its own `README.md` with API documentation

## 🚀 Quick Start

### Prerequisites

- Node.js 20.x or higher
- PostgreSQL 14.x or higher
- S3-compatible object storage (Cloud.ru)

### Installation

```bash
# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your credentials

# Run database migrations
npm run migrate

# Start development server
npm run dev
```

Server runs on `http://localhost:3001`

---

## 📦 Environment Configuration

### Required Variables

```bash
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/fckfsh

# JWT
JWT_SECRET=your-secret-key-here

# Server
PORT=3001
NODE_ENV=development

# S3 Object Storage (Cloud.ru)
S3_ENDPOINT=https://s3.cloud.ru
S3_REGION=ru-central-1
S3_ACCESS_KEY_ID=your-key-id
S3_SECRET_ACCESS_KEY=your-secret-key
S3_BUCKET_NAME=project-files

# Telegram Bot (optional)
TELEGRAM_BOT_TOKEN=your-bot-token
TELEGRAM_CHANNEL=@fckfsh
```

---

## 🗄️ S3 Object Storage Setup

### 1. Configure S3 Credentials

Add S3 credentials to `.env`:

```bash
S3_ENDPOINT=https://s3.cloud.ru
S3_REGION=ru-central-1
S3_ACCESS_KEY_ID=<your-access-key>
S3_SECRET_ACCESS_KEY=<your-secret-key>
S3_BUCKET_NAME=project-files
```

### 2. Run Database Migrations

```bash
npm run migrate
```

This creates the required tables:
- `files` - File metadata and S3 tracking
- `migration_checkpoints` - Migration progress
- `file_queues` - Resilience queue for S3 outages

### 3. Migrate Existing Files (One-Time)

If you have existing local files to migrate to S3:

```bash
node scripts/migrate-to-s3.js
```

**Features**:
- Scans `backend/uploads/` for existing files
- Uploads to S3 with checkpointing
- Resumes if interrupted
- Real-time progress monitoring
- Preserves all file metadata

**Progress Monitoring**:
```bash
# In another terminal:
curl http://localhost:3001/api/admin/migration/status \
  -H "Authorization: Bearer <admin-token>" | jq
```

### 4. File Upload Configuration

**Supported Operations**:
- ✅ Upload: `POST /api/files/upload`
- ✅ Download: `GET /api/files/:id`
- ✅ List: `GET /api/files?category=avatars`

**File Limits**:
- Max size: **50MB**
- Supported formats: **JPG, PNG, WEBP, GLB**
- Upload timeout: **30 seconds**

**Categories**:
- `avatars` - User profile pictures
- `logos` - Brand logos
- `news` - News article images
- `item_models` - 3D GLB models for wardrobe items
- `item_images` - Item preview images

**Example Upload** (cURL):
```bash
curl -X POST http://localhost:3001/api/files/upload \
  -H "Authorization: Bearer <your-token>" \
  -F "file=@avatar.jpg" \
  -F "category=avatars" \
  -F "ownerType=user" \
  -F "ownerId=1"
```

**Response**:
```json
{
  "success": true,
  "data": {
    "fileId": "550e8400-e29b-41d4-a716-446655440000",
    "url": "https://s3.cloud.ru/project-files/avatars/avatar-user1-123456.jpg",
    "size": 102400,
    "uploadedAt": "2025-10-13T12:34:56Z"
  }
}
```

### 5. Automatic Local File Cleanup

**7-Day Retention Policy**:
- Files uploaded to S3 are kept locally for 7 days
- After 7 days, local copies are automatically deleted
- S3 copies remain intact
- Database tracks deletion with `localDeleted` flag

**Manual Cleanup** (for testing):
```bash
node scripts/cleanup-local-files.js
```

**Scheduled Cleanup** (Production):

Add to your server startup file (e.g., `server.js`):
```javascript
const { scheduleCleanupJob } = require('./scripts/cleanup-local-files');

// Start cleanup cron job (runs daily at 3:00 AM)
scheduleCleanupJob();
```

### 6. S3 Outage Resilience

**Queue Mechanism**:
- Files are queued if S3 is temporarily unavailable
- User receives success response immediately
- Files automatically sync when S3 comes back online
- Max 3 retry attempts with 1-minute interval

**Queue Processing**:
```javascript
// Queue starts automatically with backend server
// Check queue status:
SELECT * FROM file_queues WHERE status = 'pending';
```

---

## 📁 Project Structure

```
backend/
├── config/
│   ├── db.js              # Database connection
│   └── s3Config.js        # S3 client setup
├── controllers/
│   ├── authController.js
│   ├── userController.js
│   ├── fileController.js  # S3 file operations
│   └── migrationController.js  # Admin migration endpoints
├── routes/
│   ├── authRoutes.js
│   ├── fileRoutes.js      # /api/files/*
│   └── migrationRoutes.js # /api/admin/migration/*
├── middlewares/
│   ├── authMiddleware.js
│   ├── roleMiddleware.js
│   └── uploadMiddleware.js # Multer (memory storage)
├── models/
│   ├── User.js
│   ├── Brand.js
│   ├── File.js            # S3 file metadata
│   ├── MigrationCheckpoint.js
│   └── FileQueue.js
├── services/
│   └── storage/
│       ├── S3StorageService.js    # S3 operations
│       ├── FileQueueService.js    # Queue with retry
│       └── MigrationService.js    # Checkpointed migration
├── scripts/
│   ├── migrate-to-s3.js           # One-time migration
│   └── cleanup-local-files.js     # 7-day cleanup
├── migrations/
│   └── 20251013_create_s3_storage_tables.js
└── server.js
```

---

## 🔌 API Endpoints

### File Operations (Authenticated)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/files/upload` | Upload file to S3 (max 50MB) |
| GET | `/api/files/:id` | Get file metadata by UUID |
| GET | `/api/files` | List files with filters & pagination |

**Query Parameters** (GET /api/files):
- `category` - Filter by category (avatars, logos, news, item_models, item_images)
- `ownerType` - Filter by owner (user, brand, news, item)
- `ownerId` - Filter by owner ID
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 50)

### Migration Operations (Admin Only)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/admin/migration/start` | Start or resume migration |
| POST | `/api/admin/migration/pause` | Pause active migration |
| GET | `/api/admin/migration/status` | Get migration progress & stats |
| GET | `/api/admin/migration/logs` | Query migration logs (paginated) |
| POST | `/api/admin/migration/retry-failed` | Retry failed file uploads |

---

## 🗃️ Database Migrations

### Run Migrations

```bash
npm run migrate
```

### Create New Migration

```bash
npx sequelize-cli migration:generate --name migration_name
```

### Migration Files

- `20251013_create_s3_storage_tables.js` - S3 storage infrastructure
- (Add new migrations as needed)

---

## 🧪 Testing

### Run All Tests

```bash
npm test
```

### Run Specific Test Suites

```bash
# Contract tests (API contracts)
npm test tests/contract/

# Integration tests (S3, migration, queue)
npm test tests/integration/

# Unit tests
npm test tests/unit/
```

### Manual Testing

See `specs/002-s3-storage-migration/quickstart.md` for detailed test scenarios.

---

## 🚀 Deployment

### Production Checklist

1. **Environment Setup**
   - [ ] Set production `DATABASE_URL`
   - [ ] Set strong `JWT_SECRET`
   - [ ] Configure S3 credentials
   - [ ] Set `NODE_ENV=production`

2. **Database**
   - [ ] Run migrations: `npm run migrate`
   - [ ] Verify tables created

3. **S3 Bucket Setup**
   - [ ] Create bucket on Cloud.ru
   - [ ] Set bucket policy (public-read for avatars/logos)
   - [ ] Test upload/download with credentials

4. **File Migration** (if existing files)
   - [ ] Run during off-peak hours
   - [ ] Monitor: `GET /api/admin/migration/status`
   - [ ] Verify all files migrated

5. **Cron Jobs**
   - [ ] Enable cleanup job in `server.js`
   - [ ] Verify cron runs (check logs)

6. **Monitoring**
   - [ ] Set up log aggregation
   - [ ] Monitor S3 metrics
   - [ ] Alert on migration failures

### Rollback Plan

- Files retained locally for 7 days
- Revert to local URLs if needed
- S3 files persist (no deletion)

---

## 🔒 Security

- ✅ JWT authentication for all file operations
- ✅ Role-based access control (admin endpoints)
- ✅ File size validation (50MB limit)
- ✅ MIME type whitelist (JPG, PNG, WEBP, GLB)
- ✅ S3 credentials in `.env` (gitignored)
- ⚠️ Public S3 bucket for avatars/logos (read-only)

**Note**: For private files (e.g., user documents), implement presigned URLs.

---

## 📊 Monitoring & Logs

### Structured Logging

All S3 operations logged in JSON format:

```json
{
  "timestamp": "2025-10-13T12:34:56.789Z",
  "level": "info",
  "service": "s3-storage",
  "operation": "upload",
  "userId": 42,
  "fileName": "avatar.jpg",
  "size": 102400,
  "duration_ms": 1234,
  "status": "success"
}
```

### Migration Progress

Track migration via:
- `GET /api/admin/migration/status` - Real-time progress
- `GET /api/admin/migration/logs` - Detailed file-by-file logs
- Database: `migration_checkpoints` table

---

## 🐛 Troubleshooting

### S3 Upload Fails

**Error**: `Access Denied`  
**Solution**: Check S3 bucket policy allows `PutObject` for your API key

**Error**: `Network timeout`  
**Solution**: Check S3_ENDPOINT is correct, firewall allows outbound HTTPS

### Migration Stuck

**Issue**: Progress at 50% for > 10 minutes  
**Solution**: 
1. Check migration logs: `GET /api/admin/migration/logs`
2. Verify checkpoint in DB: `SELECT * FROM migration_checkpoints`
3. Pause and resume if needed

### Files Not Deleted After 7 Days

**Issue**: Local files still present  
**Solution**:
1. Check cron job is running
2. Verify `migratedAt` timestamps: `SELECT * FROM files WHERE localDeleted = false`
3. Run manual cleanup: `node scripts/cleanup-local-files.js`

### Queue Not Processing

**Issue**: Files stuck in queue  
**Solution**:
1. Check file_queues table: `SELECT * FROM file_queues WHERE status = 'pending'`
2. Verify S3 connection works
3. Restart server to reinitialize queue processor

---

## 📚 Additional Resources

- **S3 Migration Spec**: `specs/002-s3-storage-migration/spec.md`
- **Implementation Plan**: `specs/002-s3-storage-migration/plan.md`
- **Task List**: `specs/002-s3-storage-migration/tasks.md`
- **Quickstart Guide**: `specs/002-s3-storage-migration/quickstart.md`
- **Validation Guide**: `specs/002-s3-storage-migration/VALIDATION_GUIDE.md`

---

## 🤝 Contributing

1. Follow FSD architecture for frontend
2. Use Service Layer pattern for backend
3. Write tests before implementation (TDD)
4. Document API changes in contracts/
5. Update README for new features

---

## 📝 License

Private - FCK FSH Platform

---

*Last Updated: 2025-10-13*  
*S3 Storage Migration: v1.0.0*


