# Item Module

## Purpose

The Item module handles all item-related functionality including the item catalog, user inventory, item history tracking, and game mechanics (roulette). This is a business domain module for fashion items and in-game assets.

## Structure

```
item/
├── controllers/         # HTTP request handlers
│   └── itemController.js
├── services/            # Business logic
│   ├── itemService.js
│   └── itemHistoryService.js
├── routes/              # Express routes
│   └── gameRoutes.js
├── tests/               # Integration tests (TODO)
├── index.js             # Public interface
└── README.md            # This file
```

## Public API

```javascript
const itemModule = require('./modules/item');

// Item catalog operations
const items = await itemModule.getAllItems(category);
const item = await itemModule.getItemById(itemId);
const userItems = await itemModule.getUserItems(userId, category);

// Item history
await itemModule.logAcquisition(userItemId, userId, itemId, source, details);
await itemModule.logTransfer(userItemId, fromUserId, toUserId, itemId, details);
const history = await itemModule.getItemHistory(itemId);
const userHistory = await itemModule.getUserHistory(userId);

// Game mechanics
const cooldowns = await itemModule.getGameCooldowns(req, res);
const rouletteResult = await itemModule.roulette(req, res);

// Routes for server.js
app.use('/api/games', itemModule.routes);
```

## Dependencies

**Database Models**:
- `Item` - Item catalog entries
- `UserItem` - User inventory
- `ItemHistory` - Item ownership history
- `User` - User accounts
- `File` - 3D models and images (S3)

**Other Modules**:
- `database` - Data access
- `shared` - Middleware (auth)
- `file-storage` - S3 pre-signed URLs for 3D models and images
- `user` - Referral earnings calculation

## Endpoints

- `GET /api/games/cooldowns` - Get game cooldown status
- `POST /api/games/roulette` - Play roulette game
- _(Additional item endpoints via itemController)_

## Features

### Item Catalog
- Browse all items by category
- View item details with 3D models and images
- S3 pre-signed URLs for model and image files

### User Inventory
- Track owned items per user
- Filter by category
- Item history tracking

### Game Mechanics
- Roulette game with cooldown management
- Referral earnings integration
- Transaction logging

### Item History
- Log item acquisitions (purchase, reward, gift)
- Track item transfers (trades)
- Audit trail for all item movements

## Migration Order

**Status**: ✅ Phase 3b - Complete

**Dependencies**: Database, File Storage modules

**Can run in parallel with**: Brand (different files)

**Migrated**: 2025-10-15

---

**Created**: 2025-10-15  
**Module Version**: 1.0.0  
**Migration Phase**: Phase 3b (Business Features)

