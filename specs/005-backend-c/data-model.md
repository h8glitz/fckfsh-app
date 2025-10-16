# Data Model: Modular Monolith Architecture

**Feature**: Backend Architecture - Modular Monolith Transition  
**Date**: 2025-10-15

## Overview

This document defines the **module structure** and **dependency relationships** for the modular monolith architecture. Since this is an architectural refactoring, **no database schema changes** are required - all existing Sequelize models remain unchanged, just reorganized into the Database module.

---

## Module Hierarchy

### Dependency Graph

```
┌─────────────────────────────────────────────────────────────┐
│                        Shared Module                         │
│  (Middleware, Utils, Constants - no business logic)          │
└─────────────────────────────────────────────────────────────┘
                              ↑
                              │ (all modules depend on shared)
                              │
┌─────────────────────────────────────────────────────────────┐
│                      Database Module                         │
│  (Sequelize Models, Migrations, DB Connection)               │
│                   MUST MIGRATE FIRST                         │
└─────────────────────────────────────────────────────────────┘
                              ↑
                              │ (all business modules depend on database)
                              │
         ┌────────────────────┼────────────────────┐
         │                    │                    │
    ┌────────┐          ┌──────────┐      ┌──────────────┐
    │  Auth  │          │   User   │      │ File Storage │
    │ Module │          │  Module  │      │    Module    │
    └────────┘          └──────────┘      └──────────────┘
         │                    │                    │
         │                    │                    │
         └────────────────────┼────────────────────┘
                              ↓
         ┌────────────────────┴────────────────────┐
         │                                          │
    ┌────────┐  ┌──────┐  ┌──────┐  ┌──────┐  ┌──────────┐  ┌──────────┐
    │ Brand  │  │ Item │  │ Shop │  │ News │  │   Show   │  │ Exchange │
    │ Module │  │Module│  │Module│  │Module│  │  Module  │  │  Module  │
    └────────┘  └──────┘  └──────┘  └──────┘  └──────────┘  └──────────┘
         │          │          │          │          │             │
         └──────────┴──────────┴──────────┴──────────┴─────────────┘
                                    ↓
                             ┌──────────────┐
                             │    Admin     │
                             │    Module    │
                             │ (Depends on  │
                             │  all above)  │
                             └──────────────┘
```

### Migration Order (Dependency-Based)

| Phase | Module | Dependencies | Migration Priority |
|-------|--------|--------------|-------------------|
| 1 | **Database** | Shared | CRITICAL - FIRST |
| 1 | **Shared** | None | CRITICAL - FIRST |
| 2 | **Auth** | Database, Shared | HIGH |
| 2 | **User** | Database, Auth, Shared | HIGH |
| 2 | **File Storage** | Database, Shared | HIGH |
| 3 | **Item** | Database, File Storage, Shared | MEDIUM |
| 3 | **Brand** | Database, User, File Storage, Auth, Shared | MEDIUM |
| 3 | **Shop** | Database, User, Item, Auth, Shared | MEDIUM |
| 3 | **News** | Database, User, File Storage, Auth, Shared | MEDIUM |
| 3 | **Show** | Database, User, Brand, File Storage, Auth, Shared | MEDIUM |
| 3 | **Exchange** | Database, User, Item, Auth, Shared | MEDIUM |
| 4 | **Admin** | Database, User, Show, Auth, Shared + all Phase 3 | LOW |

---

## Module Structure Template

Each module follows this standardized structure:

```
modules/{module-name}/
├── index.js                 # Public Interface (required)
├── controllers/             # Request handlers (required)
│   └── {module}Controller.js
├── services/                # Business logic (required)
│   └── {module}Service.js
├── routes/                  # Express routes (required)
│   └── {module}Routes.js
├── validation/              # Input validation (optional)
│   └── {module}Validation.js
├── tests/                   # Module-specific tests (optional)
│   ├── {module}.unit.test.js
│   └── {module}.integration.test.js
├── sockets/                 # WebSocket handlers (optional - Exchange module only)
│   └── {module}Socket.js
└── README.md                # Module documentation (required)
```

---

## Module Public Interfaces

### Database Module

**File**: `modules/database/index.js`

```javascript
module.exports = {
  // Sequelize models (all existing models)
  models: require('./models'),
  
  // Individual model exports for convenience
  User: require('./models/User'),
  Brand: require('./models/Brand'),
  BrandMember: require('./models/BrandMember'),
  BrandInvite: require('./models/BrandInvite'),
  Item: require('./models/Item'),
  UserItem: require('./models/UserItem'),
  Shop: require('./models/Shop'),
  News: require('./models/News'),
  NewsLike: require('./models/NewsLike'),
  NewsView: require('./models/NewsView'),
  Comment: require('./models/Comment'),
  Show: require('./models/Show'),
  ShowParticipation: require('./models/ShowParticipation'),
  ShowStage: require('./models/ShowStage'),
  Trade: require('./models/Trade'),
  TradeItem: require('./models/TradeItem'),
  Exchange: require('./models/Exchange'),
  File: require('./models/File'),
  FileQueue: require('./models/FileQueue'),
  MigrationCheckpoint: require('./models/MigrationCheckpoint'),
  Referral: require('./models/Referral'),
  Transaction: require('./models/Transaction'),
  ItemHistory: require('./models/ItemHistory'),
  
  // Migration runner
  runMigrations: require('./migrations/runner'),
  
  // Database connection
  sequelize: require('./models').sequelize,
};
```

**Dependencies**: Shared (constants for brand enums)

---

### Shared Module

**File**: `modules/shared/index.js`

```javascript
module.exports = {
  // Middleware
  middleware: {
    authMiddleware: require('./middlewares/authMiddleware'),
    optionalAuthMiddleware: require('./middlewares/optionalAuthMiddleware'),
    roleMiddleware: require('./middlewares/roleMiddleware'),
    uploadMiddleware: require('./middlewares/uploadMiddleware'),
    errorHandler: require('./middlewares/errorHandler'),
    deduplicateMiddleware: require('./middlewares/deduplicateMiddleware'),
  },
  
  // Utilities
  utils: require('./utils'),
  
  // Constants
  constants: {
    brandConstants: require('./constants/brandConstants'),
  },
};
```

**Dependencies**: None (foundation module)

---

### Auth Module

**File**: `modules/auth/index.js`

```javascript
module.exports = {
  // Public API
  login: require('./services/authService').login,
  logout: require('./services/authService').logout,
  verifyToken: require('./services/authService').verifyToken,
  refreshToken: require('./services/authService').refreshToken,
  telegramAuth: require('./services/authService').telegramAuth,
  
  // Routes (for server.js registration)
  routes: require('./routes/authRoutes'),
};
```

**Dependencies**: Database (User model), Shared (middleware)

**Database Models Used**: `User`

---

### User Module

**File**: `modules/user/index.js`

```javascript
module.exports = {
  // Public API
  getUser: require('./services/userService').getUser,
  updateUser: require('./services/userService').updateUser,
  getUserBalance: require('./services/userBalanceService').getUserBalance,
  deductBalance: require('./services/userBalanceService').deductBalance,
  addBalance: require('./services/userBalanceService').addBalance,
  banUser: require('./services/userService').banUser,
  getReferrals: require('./services/referralService').getReferrals,
  
  // Routes
  routes: require('./routes/userRoutes'),
  itemRoutes: require('./routes/userItemRoutes'),
  referralRoutes: require('./routes/referralRoutes'),
};
```

**Dependencies**: Database (User, UserItem, Referral), Auth (verifyToken), Shared (middleware)

**Database Models Used**: `User`, `UserItem`, `Referral`

---

### File Storage Module

**File**: `modules/file-storage/index.js`

```javascript
module.exports = {
  // Public API
  uploadFile: require('./services/S3StorageService').uploadFile,
  getPresignedUrl: require('./services/S3StorageService').getPresignedUrl,
  getPresignedUrls: require('./services/S3StorageService').getPresignedUrls,
  deleteFile: require('./services/S3StorageService').deleteFile,
  
  // Routes
  routes: require('./routes/fileRoutes'),
  migrationRoutes: require('./routes/migrationRoutes'),
};
```

**Dependencies**: Database (File, FileQueue, MigrationCheckpoint), Shared (middleware, uploadMiddleware)

**Database Models Used**: `File`, `FileQueue`, `MigrationCheckpoint`

---

### Brand Module

**File**: `modules/brand/index.js`

```javascript
module.exports = {
  // Public API
  getBrand: require('./services/brandService').getBrand,
  createBrand: require('./services/brandService').createBrand,
  updateBrand: require('./services/brandService').updateBrand,
  getBrandMembers: require('./services/brandMemberService').getMembers,
  inviteMember: require('./services/brandInviteService').sendInvite,
  getBrandStats: require('./services/brandStatsService').getStats,
  
  // Routes
  routes: require('./routes/brandRoutes'),
};
```

**Dependencies**: Database (Brand, BrandMember, BrandInvite), User (getUser), File Storage (getPresignedUrl), Auth (verifyToken), Shared (middleware, constants)

**Database Models Used**: `Brand`, `BrandMember`, `BrandInvite`

---

### Item Module

**File**: `modules/item/index.js`

```javascript
module.exports = {
  // Public API
  getItem: require('./services/itemService').getItem,
  getUserItems: require('./services/itemService').getUserItems,
  equipItem: require('./services/itemService').equipItem,
  unequipItem: require('./services/itemService').unequipItem,
  
  // Routes
  routes: require('./routes/gameRoutes'),
};
```

**Dependencies**: Database (Item, UserItem, ItemHistory), File Storage (getPresignedUrl for 3D models/images), Shared (middleware)

**Database Models Used**: `Item`, `UserItem`, `ItemHistory`

---

### Shop Module

**File**: `modules/shop/index.js`

```javascript
module.exports = {
  // Public API
  purchaseItem: require('./services/shopService').purchaseItem,
  getShopListings: require('./services/shopService').getListings,
  
  // Routes
  routes: require('./routes/shopRoutes'),
};
```

**Dependencies**: Database (Shop, Transaction, Item, UserItem), User (getUser, deductBalance), Item (getItem), Auth (verifyToken), Shared (middleware)

**Database Models Used**: `Shop`, `Transaction`, `Item`, `UserItem`

---

### News Module

**File**: `modules/news/index.js`

```javascript
module.exports = {
  // Public API
  getNews: require('./services/newsService').getNews,
  createNews: require('./services/newsService').createNews,
  likeNews: require('./services/newsService').likeNews,
  addComment: require('./services/commentService').addComment,
  
  // Routes
  routes: require('./routes/newsRoutes'),
};
```

**Dependencies**: Database (News, NewsLike, NewsView, Comment), User (getUser), File Storage (getPresignedUrl for images), Auth (verifyToken), Shared (middleware)

**Database Models Used**: `News`, `NewsLike`, `NewsView`, `Comment`

---

### Show Module

**File**: `modules/show/index.js`

```javascript
module.exports = {
  // Public API
  getShow: require('./services/showService').getShow,
  participate: require('./services/showService').participate,
  vote: require('./services/showService').vote,
  getLeaderboard: require('./services/showService').getLeaderboard,
  
  // Routes
  routes: require('./routes/showRoutes'),
};
```

**Dependencies**: Database (Show, ShowParticipation, ShowStage), User (getUser), Brand (getBrand), File Storage (getPresignedUrl for backgrounds/icons), Auth (verifyToken), Shared (middleware)

**Database Models Used**: `Show`, `ShowParticipation`, `ShowStage`

---

### Exchange Module

**File**: `modules/exchange/index.js`

```javascript
module.exports = {
  // Public API
  createTrade: require('./services/tradeService').createTrade,
  acceptTrade: require('./services/tradeService').acceptTrade,
  rejectTrade: require('./services/tradeService').rejectTrade,
  getTrades: require('./services/tradeService').getTrades,
  
  // Routes
  routes: require('./routes/tradeRoutes'),
  
  // WebSocket handler
  initializeSocket: require('./sockets/tradeSocket').initialize,
};
```

**Dependencies**: Database (Trade, TradeItem, Exchange, UserItem), User (getUser), Item (getItem), Auth (verifyToken), Shared (middleware)

**Database Models Used**: `Trade`, `TradeItem`, `Exchange`, `UserItem`

---

### Admin Module

**File**: `modules/admin/index.js`

```javascript
module.exports = {
  // Public API
  manageUser: require('./services/adminUserService').manageUser,
  manageShow: require('./services/adminShowService').manageShow,
  getSystemStats: require('./services/adminUserService').getSystemStats,
  
  // Routes
  routes: require('./routes/adminRoutes'),
  userRoutes: require('./routes/adminUserRoutes'),
};
```

**Dependencies**: Database (all models), User (getUser, banUser), Show (getShow), Auth (verifyToken), Shared (middleware, roleMiddleware for admin)

**Database Models Used**: `User`, `Show`, `News`, `Item`, etc. (most models)

---

## Module States During Migration

### State 1: Layered Architecture (Current)

All code in separate directories:
- `controllers/` - all controllers
- `services/` - all services  
- `routes/` - all routes
- `models/` - all models

**State**: 0% modular

---

### State 2: Database Module Migrated (Phase 1 Complete)

```
modules/
├── database/        ✅ Modular
│   ├── models/      (moved from backend/models/)
│   └── migrations/
└── [other modules not created yet]

controllers/         ❌ Layered (still exists)
services/            ❌ Layered (still exists)
routes/              ❌ Layered (still exists)
```

**State**: 8% modular (1/12 modules)

---

### State 3: Auth Module Migrated (Phase 2a Complete)

```
modules/
├── database/        ✅ Modular
├── auth/            ✅ Modular
│   ├── controllers/ (moved from backend/controllers/authController.js)
│   ├── services/
│   └── routes/
└── shared/          ✅ Modular (middleware moved)

controllers/         ❌ Layered (minus authController.js)
services/            ❌ Layered (minus auth services)
routes/              ❌ Layered (minus authRoutes.js)
```

**State**: 25% modular (3/12 modules)

---

### State 4: All Core Modules Migrated (Phase 2 Complete)

```
modules/
├── database/        ✅ Modular
├── shared/          ✅ Modular
├── auth/            ✅ Modular
├── user/            ✅ Modular
└── file-storage/    ✅ Modular

controllers/         ❌ Layered (minus auth, user, file)
services/            ❌ Layered (minus auth, user, file)
routes/              ❌ Layered (minus auth, user, file)
```

**State**: 42% modular (5/12 modules)

---

### State 5: All Business Modules Migrated (Phase 3 Complete)

```
modules/
├── database/        ✅ Modular
├── shared/          ✅ Modular
├── auth/            ✅ Modular
├── user/            ✅ Modular
├── file-storage/    ✅ Modular
├── brand/           ✅ Modular
├── item/            ✅ Modular
├── shop/            ✅ Modular
├── news/            ✅ Modular
├── show/            ✅ Modular
└── exchange/        ✅ Modular

controllers/         ❌ Layered (only admin controllers remain)
services/            ❌ Layered (only admin services remain)
routes/              ❌ Layered (only admin routes remain)
```

**State**: 92% modular (11/12 modules)

---

### State 6: Complete Migration (Phase 4 Complete)

```
modules/
├── database/        ✅ Modular
├── shared/          ✅ Modular
├── auth/            ✅ Modular
├── user/            ✅ Modular
├── file-storage/    ✅ Modular
├── brand/           ✅ Modular
├── item/            ✅ Modular
├── shop/            ✅ Modular
├── news/            ✅ Modular
├── show/            ✅ Modular
├── exchange/        ✅ Modular
└── admin/           ✅ Modular

controllers/         🗑️ Deleted (empty)
services/            🗑️ Deleted (empty)
routes/              🗑️ Deleted (empty)
models/              🗑️ Deleted (empty, moved to database module)
```

**State**: 100% modular (12/12 modules)

---

## Database Schema (Unchanged)

**NO SCHEMA CHANGES** - All existing Sequelize models remain functionally identical, just reorganized:

- **Before**: `backend/models/User.js`
- **After**: `backend/modules/database/models/User.js`

All tables, columns, relationships, validations, hooks remain unchanged.

---

## Validation Rules

Module isolation enforced via code review checklist:

1. ✅ **No Direct Imports**: Modules cannot `require()` another module's internals
   - ❌ BAD: `require('../brand/services/brandService')`
   - ✅ GOOD: `const { getBrand } = require('../brand')`

2. ✅ **Explicit Dependencies**: Module README documents all dependencies

3. ✅ **Public Interface Only**: Only functions exported via `index.js` are accessible

4. ✅ **No Circular Dependencies**: Dependency graph is acyclic (enforced by migration order)

---

## Summary

- **12 modules total**: 1 Database + 1 Shared + 10 Business Modules
- **Zero new database models**: Pure code reorganization
- **Clear dependencies**: Database → Core Services → Business Features → Admin
- **Migration phases**: 4 phases based on dependency order
- **Public interfaces**: Each module exports clear API via index.js
- **Backward compatibility**: 100% - all API endpoints unchanged

---

**Next**: quickstart.md (migration validation scenarios)

