# Database Module

## Purpose

The Database module is the **foundation module** that owns all Sequelize models, migrations, and database configuration. All other business modules depend on this module for data access.

## Why Centralized?

Sequelize requires a centralized model registry for associations and relationships to work correctly. Rather than distributing models across business modules, we centralize them here and export a clean public API.

## Structure

```
database/
├── models/              # All Sequelize models
│   ├── index.js         # Model initialization and associations
│   ├── User.js
│   ├── Brand.js
│   ├── Item.js
│   └── ... (20+ models)
├── migrations/          # Database schema migrations
├── config/
│   ├── db.js            # Sequelize connection
│   └── config.json      # Environment-specific config
├── index.js             # Public interface
└── README.md            # This file
```

## Public API

```javascript
const db = require('./modules/database');

// Access all models
const { User, Brand, Item } = db;

// Access Sequelize instance
const { sequelize } = db;

// Access all models object
const { models } = db;
```

## Available Models

### User Management
- **User**: User accounts, profiles, balances
- **Referral**: Referral tracking

### Brand System
- **Brand**: Brand entities
- **BrandMember**: Brand membership
- **BrandInvite**: Brand invitations

### Wardrobe & Items
- **Item**: Item catalog (clothing, accessories)
- **UserItem**: User-owned items
- **ItemHistory**: Item ownership history

### Shop & Transactions
- **Shop**: Shop listings
- **Transaction**: Purchase transactions

### News & Content
- **News**: News articles
- **NewsLike**: Article likes
- **NewsView**: Article views
- **NewsNoApprove**: News pending approval
- **Comment**: User comments

### Shows & Events
- **Show**: Fashion shows/events
- **ShowParticipation**: User participation
- **ShowStage**: Show stages

### Trading
- **Trade**: P2P trade offers
- **TradeItem**: Items in trades
- **Exchange**: Exchange records

### File Storage (S3)
- **File**: File metadata (S3 keys)
- **FileQueue**: Upload queue for resilience
- **MigrationCheckpoint**: S3 migration tracking

## Dependencies

**External**:
- `sequelize` ^6.35
- `pg` ^8.11 (PostgreSQL driver)
- `dotenv` (environment variables)

**Internal**:
- None (foundation module)

## Usage Examples

### Import Models

```javascript
// In any other module
const { User, Brand } = require('../../database');

// Use models
async function getUser(userId) {
  return await User.findByPk(userId);
}
```

### Database Connection

```javascript
const { sequelize } = require('../../database');

// Test connection
await sequelize.authenticate();

// Run migrations
await sequelize.sync();
```

### Transactions

```javascript
const { sequelize, User, Transaction } = require('../../database');

const t = await sequelize.transaction();
try {
  const user = await User.findByPk(userId, { transaction: t });
  await user.update({ balance: user.balance - 100 }, { transaction: t });
  await Transaction.create({ userId, amount: -100 }, { transaction: t });
  await t.commit();
} catch (error) {
  await t.rollback();
  throw error;
}
```

## Migrations

### Running Migrations

```bash
# Run all pending migrations
npm run migrate

# Rollback last migration
npm run migrate:undo
```

### Creating Migrations

```bash
npx sequelize-cli migration:generate --name migration_name
```

Migration files are stored in `modules/database/migrations/`.

## Model Associations

All model associations are defined in `models/index.js`:

- User ↔ UserItem (one-to-many)
- Brand ↔ BrandMember (one-to-many)
- User ↔ BrandMember (one-to-many)
- Item ↔ UserItem (one-to-many)
- Show ↔ ShowParticipation (one-to-many)
- Trade ↔ TradeItem (one-to-many)
- News ↔ Comment (one-to-many)
- ... and more

## Environment Configuration

Database connection configured via environment variables:

```env
DB_NAME=fckfsh
DB_USER=postgres
DB_PASSWORD=your-password
DB_HOST=localhost
DB_PORT=5432
```

## Migration Order

**CRITICAL**: This module MUST be migrated first as all other modules depend on it.

**Migration Status**: ✅ Phase 1 - Complete

## Notes

- **No business logic**: This module contains ONLY data models
- **Public interface**: Only exports models and Sequelize instance
- **Centralized**: All models must be registered here for associations
- **Foundation**: First module migrated in modular monolith architecture

---

**Created**: 2025-10-15  
**Module Version**: 1.0.0  
**Migration Phase**: Phase 1 (Foundation)

