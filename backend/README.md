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

## 🔄 CI/CD Pipeline

### Overview

The project uses **GitHub Actions** for continuous integration and continuous deployment. The CI pipeline automatically runs on every push to `main`/`dev` branches and on pull requests.

### Pipeline Jobs

The CI workflow consists of two parallel jobs:

1. **test-backend** - Backend tests, linting, and coverage
2. **test-frontend** - Frontend tests, linting, and build verification

### Running Tests Locally

Before pushing code, run the same checks locally:

#### Backend Tests

```bash
cd backend

# Install dependencies
npm ci

# Run linter
npm run lint

# Run tests
npm test

# Run tests with coverage
npm run test:coverage
```

#### Frontend Tests

```bash
cd frontend

# Install dependencies
npm ci

# Run linter
npm run lint

# Run tests
npm test

# Build for production
npm run build
```

### CI Workflow Configuration

The CI pipeline is defined in `.github/workflows/ci.yml` and includes:

**Triggers**:
- Push to `main` or `dev` branches
- Pull requests targeting `main` or `dev`

**Backend Job** (`test-backend`):
- PostgreSQL 14 service container (automated test database)
- Node.js 20
- npm dependency caching
- ESLint linting
- Jest test suite
- Coverage report generation (uploaded to Codecov)

**Frontend Job** (`test-frontend`):
- Node.js 20
- npm dependency caching
- ESLint linting
- Vitest test suite
- Production build verification
- Build artifact upload (7-day retention)

### Environment Variables in CI

The CI pipeline requires the following secrets configured in GitHub repository settings:

| Secret Name | Purpose | Required? |
|-------------|---------|-----------|
| `JWT_SECRET` | JWT token generation for tests | Optional (has fallback) |
| `SENTRY_DSN` | Error tracking in CI builds | Optional |
| `VITE_SENTRY_DSN` | Frontend error tracking | Optional |
| `S3_ACCESS_KEY_ID` | S3 file storage tests | Optional (has fallback) |
| `S3_SECRET_ACCESS_KEY` | S3 file storage tests | Optional (has fallback) |

**Note**: For S3 tests in CI, the workflow provides fallback values. Real S3 credentials are only needed if you want to test actual S3 uploads in CI.

See `specs/006-operational-excellence-p0-p1/GITHUB_SECRETS_SETUP.md` for detailed secret configuration instructions.

### Debugging CI Failures

#### 1. Check Workflow Run Logs

1. Go to GitHub repository → **Actions** tab
2. Click on the failed workflow run
3. Click on the failed job (`test-backend` or `test-frontend`)
4. Expand the failed step to see detailed error logs

#### 2. Common Failures

**Backend Tests Fail**:
```bash
# Reproduce locally:
cd backend
npm ci
npm test

# Check database connection:
npm run migrate

# Check linter errors:
npm run lint
```

**Frontend Tests Fail**:
```bash
# Reproduce locally:
cd frontend
npm ci
npm test

# Check build errors:
npm run build

# Check linter errors:
npm run lint
```

**Dependencies Installation Fails**:
```bash
# Check for package-lock.json conflicts
git status

# Regenerate lockfile if needed:
rm package-lock.json
npm install

# Commit new lockfile:
git add package-lock.json
git commit -m "fix: regenerate package-lock.json"
```

#### 3. Reproduce CI Environment Locally

Use Docker to run tests in the same environment as CI:

```bash
# Backend with PostgreSQL
docker run --rm -it \
  -v $(pwd):/app \
  -w /app/backend \
  --link postgres:postgres \
  node:20 \
  bash -c "npm ci && npm test"

# Frontend
docker run --rm -it \
  -v $(pwd):/app \
  -w /app/frontend \
  node:20 \
  bash -c "npm ci && npm test && npm run build"
```

#### 4. View Test Coverage Reports

After successful CI runs, coverage reports are uploaded to Codecov:

- Backend coverage: `backend/coverage/lcov.info`
- View on Codecov dashboard (if configured)

### Branch Protection Rules

To ensure code quality, configure branch protection rules:

1. Go to GitHub repository → **Settings** → **Branches**
2. Add rule for `main` and `dev` branches:
   - ✅ Require status checks to pass before merging
     - `test-backend`
     - `test-frontend`
   - ✅ Require pull request reviews (1 approver)
   - ✅ Dismiss stale pull request approvals
   - ✅ Require linear history (optional)

See `specs/006-operational-excellence-p0-p1/tasks.md` (T057) for detailed instructions.

### CI Performance

**Typical Run Times**:
- Backend job: ~3-5 minutes
- Frontend job: ~2-4 minutes
- **Total (parallel)**: ~5 minutes

**Optimization Features**:
- npm dependency caching (reduces install time by 50%)
- Parallel job execution (backend and frontend run simultaneously)
- Concurrency control (cancels in-progress runs when new commits pushed)

### Manual Workflow Dispatch

You can manually trigger the CI pipeline from GitHub:

1. Go to **Actions** tab
2. Select **CI/CD Pipeline** workflow
3. Click **Run workflow**
4. Select branch and click **Run workflow**

### Additional Resources

- **GitHub Actions Workflow**: `.github/workflows/ci.yml`
- **GitHub Secrets Setup**: `specs/006-operational-excellence-p0-p1/GITHUB_SECRETS_SETUP.md`
- **Operational Excellence Tasks**: `specs/006-operational-excellence-p0-p1/tasks.md`
- **GitHub Actions Documentation**: https://docs.github.com/en/actions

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

## 🎨 Code Formatting

This project uses **Prettier** for consistent code formatting across the entire codebase.

### Configuration

Prettier is configured in `.prettierrc` at repository root:

```json
{
  "semi": true,
  "singleQuote": true,
  "printWidth": 100,
  "tabWidth": 2,
  "trailingComma": "es5"
}
```

### Commands

```bash
# Check if code is formatted correctly
npm run prettier:check

# Auto-format all code
npm run prettier:fix
```

### CI/CD Integration

Prettier runs automatically in CI/CD pipeline:
- ❌ PR blocked if code is unformatted
- ✅ PR passes when code follows Prettier rules

### Editor Integration

**VS Code** (recommended):
1. Install extension: `esbenp.prettier-vscode`
2. Enable format on save:
   ```json
   {
     "editor.formatOnSave": true,
     "editor.defaultFormatter": "esbenp.prettier-vscode"
   }
   ```

**WebStorm/IntelliJ**:
1. Settings → Languages & Frameworks → JavaScript → Prettier
2. Enable "Run on save for files"
3. Set glob pattern: `**/*.{js,ts,tsx,jsx,json,md}`

### Best Practices

✅ **DO**:
- Run `npm run prettier:fix` before committing
- Enable format-on-save in your editor
- Let Prettier handle all code style

❌ **DON'T**:
- Fight with Prettier (it's always right)
- Mix formatted/unformatted code
- Disable Prettier for large blocks

---

## 🤝 Contributing

1. Follow FSD architecture for frontend
2. Follow Modular Monolith architecture for backend (12 modules, see `modules/` directory)
3. Write tests before implementation (TDD)
4. **Format code with Prettier** (`npm run prettier:fix`)
5. Document API changes in contracts/
6. Update module README for module-specific changes

---

## 📝 License

Private - FCK FSH Platform

---

*Last Updated: 2025-10-16*  
*Architecture: Modular Monolith (12 modules, 100% migrated)*  
*S3 Storage Migration: v1.0.0 (97% complete)*


