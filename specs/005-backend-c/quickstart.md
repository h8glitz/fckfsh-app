# Quickstart: Modular Monolith Migration Validation

**Feature**: Backend Architecture - Modular Monolith Transition  
**Date**: 2025-10-15  
**Purpose**: Step-by-step validation scenarios for each migration phase

---

## Prerequisites

Before starting migration:

```bash
# 1. Ensure all existing tests pass
cd backend
npm test

# 2. Create database backup
pg_dump -U postgres fckfsh > backup_pre_migration.sql

# 3. Verify current architecture state
ls -la controllers/  # Should see all controller files
ls -la services/     # Should see all service files
ls -la models/       # Should see all model files
ls -la routes/       # Should see all route files

# 4. Create feature branch
git checkout -b 005-backend-c
```

**Expected Output**:
- ✅ All tests passing (green)
- ✅ Database backup created
- ✅ Layered architecture confirmed (controllers/, services/, models/, routes/ exist)

---

## Phase 1: Database Module Migration

### Step 1: Create Database Module Structure

```bash
# Create directory structure
mkdir -p modules/database/models
mkdir -p modules/database/migrations
mkdir -p modules/database/config

# Move models
mv models/* modules/database/models/
mv config/db.js modules/database/config/
mv config/config.json modules/database/config/
mv migrations/* modules/database/migrations/
```

**Expected Output**:
- ✅ `modules/database/models/` contains all Sequelize models
- ✅ `modules/database/migrations/` contains all migration files
- ✅ `modules/database/config/` contains db.js and config.json

---

### Step 2: Create Database Module Public Interface

Create `modules/database/index.js`:

```javascript
const models = require('./models');

module.exports = {
  models,
  sequelize: models.sequelize,
  
  // Individual model exports
  User: models.User,
  Brand: models.Brand,
  BrandMember: models.BrandMember,
  BrandInvite: models.BrandInvite,
  Item: models.Item,
  UserItem: models.UserItem,
  Shop: models.Shop,
  News: models.News,
  NewsLike: models.NewsLike,
  NewsView: models.NewsView,
  Comment: models.Comment,
  Show: models.Show,
  ShowParticipation: models.ShowParticipation,
  ShowStage: models.ShowStage,
  Trade: models.Trade,
  TradeItem: models.TradeItem,
  Exchange: models.Exchange,
  File: models.File,
  FileQueue: models.FileQueue,
  MigrationCheckpoint: models.MigrationCheckpoint,
  Referral: models.Referral,
  Transaction: models.Transaction,
  ItemHistory: models.ItemHistory,
};
```

**Expected Output**:
- ✅ File created with all model exports

---

### Step 3: Update Sequelize Initialization

Update `modules/database/models/index.js` to use new config path:

```javascript
// Change config path
const config = require('../config/config.json')[env];
```

**Expected Output**:
- ✅ Sequelize can find config.json in new location

---

### Step 4: Update All Controllers to Use Database Module

Example (repeat for all controllers):

```javascript
// OLD (layered)
const { User } = require('../models');

// NEW (modular)
const { User } = require('../modules/database');
```

**Validation**:
```bash
# Search for old imports
grep -r "require.*'./models'" controllers/
grep -r "require.*'../models'" services/

# Should return 0 results after update
```

**Expected Output**:
- ✅ All controllers/services import from `modules/database`
- ✅ No references to old `models/` directory

---

### Step 5: Run Integration Tests (Hybrid State)

```bash
npm test
```

**Expected Output**:
- ✅ All tests passing
- ✅ Database module working (modular)
- ✅ All other code still layered (controllers, services, routes)

**Hybrid State Confirmed**: Database module is modular, all other modules are layered

---

### Step 6: Deploy Phase 1

```bash
# Commit changes
git add modules/database/
git commit -m "feat(architecture): migrate Database module to modular structure (Phase 1)"

# Deploy (incremental)
git push origin 005-backend-c
# Create PR, merge to dev, deploy to staging, validate, deploy to production
```

**Expected Output**:
- ✅ Deployment successful
- ✅ Production running with Database module
- ✅ No API changes (100% backward compatible)
- ✅ Zero downtime

---

## Phase 2: Core Modules Migration (Auth, User, File Storage)

### Step 1: Migrate Auth Module

```bash
# Create Auth module structure
mkdir -p modules/auth/{controllers,services,routes,validation,tests}

# Move Auth files
mv controllers/authController.js modules/auth/controllers/
mv services/authService.js modules/auth/services/  # (if exists as separate file)
mv routes/authRoutes.js modules/auth/routes/
```

Create `modules/auth/index.js`:

```javascript
module.exports = {
  // Public API
  login: require('./services/authService').login,
  logout: require('./services/authService').logout,
  verifyToken: require('./services/authService').verifyToken,
  refreshToken: require('./services/authService').refreshToken,
  telegramAuth: require('./services/authService').telegramAuth,
  
  // Routes
  routes: require('./routes/authRoutes'),
};
```

**Validation**:
```bash
# Test Auth module works
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"test","password":"test123"}'
```

**Expected Output**:
- ✅ Auth endpoints respond correctly
- ✅ JWT tokens generated
- ✅ `modules/auth/` contains all auth logic

---

### Step 2: Migrate User Module

Similar to Auth module (create structure, move files, create public interface)

**Validation**:
```bash
# Test User module
curl http://localhost:3001/api/users/me \
  -H "Authorization: Bearer <token>"
```

**Expected Output**:
- ✅ User endpoints respond correctly
- ✅ `modules/user/` contains all user logic

---

### Step 3: Migrate File Storage Module

Similar to Auth module

**Validation**:
```bash
# Test File upload
curl -X POST http://localhost:3001/api/files/upload \
  -H "Authorization: Bearer <token>" \
  -F "file=@test.jpg" \
  -F "category=avatars"
```

**Expected Output**:
- ✅ File upload works
- ✅ S3 operations functional
- ✅ `modules/file-storage/` contains all file logic

---

### Step 4: Run Integration Tests (Phase 2 Complete)

```bash
npm test
```

**Expected Output**:
- ✅ All tests passing
- ✅ Database, Auth, User, File Storage modules modular
- ✅ Business modules (Brand, Shop, News, etc.) still layered

**Hybrid State**: 42% modular (5/12 modules)

---

### Step 5: Deploy Phase 2

```bash
git commit -m "feat(architecture): migrate Auth, User, File Storage modules (Phase 2)"
# Deploy incrementally
```

**Expected Output**:
- ✅ Zero downtime deployment
- ✅ All core services modular

---

## Phase 3: Business Modules Migration

### Step 1: Migrate Brand Module

```bash
# Create Brand module structure
mkdir -p modules/brand/{controllers,services,routes,validation,tests}

# Move Brand files
mv controllers/brand/* modules/brand/controllers/
mv services/brand/* modules/brand/services/
mv routes/brandRoutes.js modules/brand/routes/
```

Create `modules/brand/index.js`:

```javascript
module.exports = {
  getBrand: require('./services/brandService').getBrand,
  createBrand: require('./services/brandService').createBrand,
  updateBrand: require('./services/brandService').updateBrand,
  getBrandMembers: require('./services/brandMemberService').getMembers,
  inviteMember: require('./services/brandInviteService').sendInvite,
  
  routes: require('./routes/brandRoutes'),
};
```

**Validation**:
```bash
# Test Brand endpoints
curl http://localhost:3001/api/brands \
  -H "Authorization: Bearer <token>"
```

**Expected Output**:
- ✅ Brand endpoints respond
- ✅ `modules/brand/` contains all brand logic

---

### Step 2: Migrate Remaining Business Modules

Repeat for:
- Item module
- Shop module
- News module
- Show module
- Exchange module

**Validation** (after each module):
```bash
npm test  # All tests must pass
```

**Expected Output**:
- ✅ Each module migrates successfully
- ✅ Integration tests pass after each migration

---

### Step 3: Deploy Phase 3

```bash
git commit -m "feat(architecture): migrate all business modules (Phase 3)"
```

**Expected Output**:
- ✅ 92% modular (11/12 modules)
- ✅ Only Admin module remains layered

---

## Phase 4: Admin Module Migration

### Step 1: Migrate Admin Module

```bash
# Create Admin module structure
mkdir -p modules/admin/{controllers,services,routes,tests}

# Move Admin files
mv controllers/adminUserController.js modules/admin/controllers/
mv controllers/adminShowController.js modules/admin/controllers/
mv routes/adminRoutes.js modules/admin/routes/
mv routes/adminUserRoutes.js modules/admin/routes/
```

Create `modules/admin/index.js`:

```javascript
module.exports = {
  manageUser: require('./services/adminUserService').manageUser,
  manageShow: require('./services/adminShowService').manageShow,
  
  routes: require('./routes/adminRoutes'),
  userRoutes: require('./routes/adminUserRoutes'),
};
```

**Validation**:
```bash
# Test Admin endpoints (requires admin token)
curl http://localhost:3001/api/admin/users \
  -H "Authorization: Bearer <admin-token>"
```

**Expected Output**:
- ✅ Admin endpoints respond
- ✅ `modules/admin/` contains all admin logic

---

### Step 2: Cleanup Old Directories

```bash
# Verify directories are empty
ls controllers/  # Should be empty
ls services/     # Should be empty
ls routes/       # Should be empty
ls models/       # Should be empty

# Remove empty directories
rmdir controllers/
rmdir services/
rmdir routes/
rmdir models/
```

**Expected Output**:
- ✅ Old layered directories deleted
- ✅ Only `modules/` directory exists

---

### Step 3: Run Final Integration Tests

```bash
# Full test suite
npm test

# Performance validation
npm run test:performance  # Verify ≤10% response time degradation, ≤25% memory increase
```

**Expected Output**:
- ✅ All tests passing
- ✅ 100% modular (12/12 modules)
- ✅ Performance targets met

---

### Step 4: Deploy Phase 4 (Final)

```bash
git commit -m "feat(architecture): complete modular monolith migration (Phase 4) - 100% modular"
```

**Expected Output**:
- ✅ Complete migration deployed
- ✅ Zero downtime throughout all phases
- ✅ All API endpoints backward compatible

---

## Rollback Scenarios

### Scenario 1: Rollback Single Module (Auth)

If Auth module has a critical bug:

```bash
# Revert Auth module migration commit
git revert <auth-module-commit-sha>

# Restore Auth files to layered structure
mkdir -p controllers/ services/ routes/
cp -r modules/auth/controllers/authController.js controllers/
cp -r modules/auth/services/* services/
cp -r modules/auth/routes/authRoutes.js routes/

# Remove Auth module
rm -rf modules/auth/

# Update server.js to use layered Auth again
# (replace module import with layered routes)

# Deploy
git push
```

**Expected Output**:
- ✅ Auth reverted to layered
- ✅ Other modules remain modular (Database, User, File Storage unchanged)
- ✅ System continues functioning

---

### Scenario 2: Rollback Entire Migration

If full rollback needed:

```bash
# Revert all migration commits
git revert <phase-4-commit>..<phase-1-commit>

# Restore from backup
psql -U postgres fckfsh < backup_pre_migration.sql

# Deploy original branch
git checkout main
```

**Expected Output**:
- ✅ Complete revert to layered architecture
- ✅ Database restored
- ✅ System operational

---

## Verification Checklist

After complete migration:

- [ ] **Structure**: All modules in `modules/` directory
- [ ] **Tests**: All integration tests passing
- [ ] **API**: All endpoints respond identically to pre-migration
- [ ] **Performance**: Response time ≤10% degradation, memory ≤25% increase
- [ ] **Dependencies**: No circular dependencies
- [ ] **Documentation**: Each module has README.md
- [ ] **Cleanup**: Old directories (controllers/, services/, routes/, models/) deleted
- [ ] **Deployment**: Zero downtime throughout migration
- [ ] **Backward Compatibility**: 100% - no breaking changes

---

## Success Metrics Validation

After migration:

```bash
# 1. Measure development time for new feature
# (Should be 20-30% faster)

# 2. Measure bug fix time
# (Should be 25% faster)

# 3. New developer onboarding
# (Should be 40% faster)

# 4. Code review time
# (Should be 20% faster)

# 5. Production incidents
# (Should be zero during migration)
```

**Expected Results**:
- ✅ All success metrics met or exceeded
- ✅ Developer productivity improved
- ✅ Code maintainability improved
- ✅ System reliability maintained

---

## Next Steps

1. **Update Constitution**: Document Module Pattern as evolution of Service Layer Pattern
2. **Create Module Template**: Standardize structure for future modules
3. **Training**: Educate team on modular architecture principles
4. **Monitoring**: Track performance metrics over time
5. **Documentation**: Create inter-module communication guide

---

**Migration Complete**: 🎉  
**Total Duration**: 4 phases over multiple releases  
**Result**: 100% modular monolith with zero downtime

