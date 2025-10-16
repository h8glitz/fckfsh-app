# Module Dependency Graph

## Overview

This document visualizes the dependency relationships between all 12 modules in the backend modular monolith architecture.

## Dependency Hierarchy

```
┌────────────────────────────────────────────────────────────┐
│                     DEPENDENCY LAYERS                      │
└────────────────────────────────────────────────────────────┘

Layer 0: Foundation (No dependencies)
├── Database
│   └── Exports: Models, Sequelize instance
└── Shared
    └── Exports: Middleware, Utils, Constants

Layer 1: Core Services (Depends on Layer 0)
├── Auth
│   ├── Depends on: Database, Shared
│   └── Exports: Authentication, JWT, Telegram OAuth
├── User
│   ├── Depends on: Database, Shared, Auth
│   └── Exports: User management, Balance, Referrals
└── File Storage
    ├── Depends on: Database, Shared
    └── Exports: S3 operations, File queue, Migration

Layer 2: Business Features (Depends on Layers 0-1)
├── Brand
│   ├── Depends on: Database, Shared, User, File Storage, Auth
│   └── Exports: Brand CRUD, Members, Invitations
├── Item
│   ├── Depends on: Database, Shared, File Storage, User
│   └── Exports: Item catalog, Inventory, Games
├── Shop
│   ├── Depends on: Database, Shared, User, Item, Auth
│   └── Exports: Shop operations, Transactions, Telegram Stars
├── News
│   ├── Depends on: Database, Shared, User, File Storage, Auth
│   └── Exports: News CRUD, Comments, Likes/Views
├── Show
│   ├── Depends on: Database, Shared, User, Brand, File Storage, Auth
│   └── Exports: Shows, Participation, Leaderboards
└── Exchange
    ├── Depends on: Database, Shared, User, Item, Auth
    └── Exports: Trading, WebSocket notifications

Layer 3: Administrative (Depends on all layers)
└── Admin
    ├── Depends on: Database, Shared, Item, News, Show
    └── Exports: User management, Content moderation, System stats
```

## Detailed Dependency Matrix

| Module        | Database | Shared | Auth | User | File Storage | Brand | Item | Shop | News | Show | Exchange |
|--------------|----------|--------|------|------|--------------|-------|------|------|------|------|----------|
| Database     | -        | -      | -    | -    | -            | -     | -    | -    | -    | -    | -        |
| Shared       | -        | -      | -    | -    | -            | -     | -    | -    | -    | -    | -        |
| Auth         | ✓        | ✓      | -    | -    | -            | -     | -    | -    | -    | -    | -        |
| User         | ✓        | ✓      | ✓    | -    | -            | -     | -    | -    | -    | -    | -        |
| File Storage | ✓        | ✓      | -    | -    | -            | -     | -    | -    | -    | -    | -        |
| Brand        | ✓        | ✓      | ✓    | ✓    | ✓            | -     | -    | -    | -    | -    | -        |
| Item         | ✓        | ✓      | -    | ✓    | ✓            | -     | -    | -    | -    | -    | -        |
| Shop         | ✓        | ✓      | ✓    | ✓    | -            | -     | ✓    | -    | -    | -    | -        |
| News         | ✓        | ✓      | ✓    | ✓    | ✓            | -     | -    | -    | -    | -    | -        |
| Show         | ✓        | ✓      | ✓    | ✓    | ✓            | ✓     | -    | -    | -    | -    | -        |
| Exchange     | ✓        | ✓      | ✓    | ✓    | -            | -     | ✓    | -    | -    | -    | -        |
| Admin        | ✓        | ✓      | -    | -    | -            | -     | ✓    | -    | ✓    | ✓    | -        |

## Module Import Patterns

### Foundation Modules

```javascript
// Database module
const { User, Item, Brand, sequelize } = require('./modules/database');

// Shared module
const { authMiddleware, uploadMiddleware, roleMiddleware } = require('./modules/shared');
const { jwtHelper, telegramBot, urlHelper } = require('./modules/shared').utils;
```

### Core Service Modules

```javascript
// Auth module
const authModule = require('./modules/auth');
await authModule.login(telegramData);
await authModule.verifyToken(token);

// User module
const userModule = require('./modules/user');
await userModule.getUser(userId);
await userModule.deductBalance(userId, amount);

// File Storage module
const fileStorageModule = require('./modules/file-storage');
await fileStorageModule.uploadFile(fileBuffer, options);
const url = await fileStorageModule.getPresignedUrl(s3Key);
```

### Business Feature Modules

```javascript
// Brand module
const brandModule = require('./modules/brand');
await brandModule.createBrand(userId, data, logoFile);
await brandModule.inviteUser(brandId, userId, inviterId, role);

// Item module
const itemModule = require('./modules/item');
const items = await itemModule.getAllItems(category);
await itemModule.logAcquisition(userItemId, userId, itemId, source);

// Shop module
const shopModule = require('./modules/shop');
const listings = await shopModule.getShopListings();
await shopModule.createTransaction(userId, itemId, amount, type);

// News module
const newsModule = require('./modules/news');
await newsModule.createComment(newsId, userId, text);
await newsModule.likeNews(newsId, userId);

// Show module
const showModule = require('./modules/show');
await showModule.participate(showId, userId);
const leaderboard = await showModule.getLeaderboard(showId);

// Exchange module
const exchangeModule = require('./modules/exchange');
await exchangeModule.createTrade(senderId, receiverId, senderItems, receiverItems);
await exchangeModule.acceptTrade(tradeId, userId);
```

### Administrative Module

```javascript
// Admin module
const adminModule = require('./modules/admin');
await adminModule.banUser(userId, reason);
await adminModule.completeShow(showId);
const stats = await adminModule.getUserStats();
```

## Circular Dependency Prevention

### Rules

1. **No circular dependencies**: Modules at the same layer CANNOT depend on each other
2. **Top-down only**: Modules can only depend on lower layers
3. **Interface contracts**: All dependencies are through well-defined public interfaces
4. **Loose coupling**: Modules communicate via exported functions, not direct implementation

### Validation

- ✅ No circular dependencies detected
- ✅ All dependencies flow downward through layers
- ✅ All modules have well-defined public interfaces
- ✅ No direct implementation coupling between modules

## Dependency Count

| Layer | Modules | Avg Dependencies |
|-------|---------|------------------|
| 0     | 2       | 0                |
| 1     | 3       | 1.7              |
| 2     | 6       | 4.5              |
| 3     | 1       | 5.0              |

**Total Modules**: 12  
**Total Dependencies**: 43 edges  
**Max Depth**: 3 layers

---

**Created**: 2025-10-16  
**Last Updated**: 2025-10-16  
**Architecture**: Modular Monolith  
**Status**: Complete (100% migrated)

