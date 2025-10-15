# Shop Module

## Purpose

The Shop module handles all shop-related functionality including shop inventory management, item purchases, Telegram Stars payment integration, and transaction tracking. This is a business domain module for e-commerce features.

## Structure

```
shop/
├── controllers/         # HTTP request handlers
│   └── shopController.js
├── services/            # Business logic
│   ├── shopService.js
│   └── transactionService.js
├── routes/              # Express routes
│   └── shopRoutes.js
├── tests/               # Integration tests (TODO)
├── index.js             # Public interface
└── README.md            # This file
```

## Public API

```javascript
const shopModule = require('./modules/shop');

// Shop operations
const listings = await shopModule.getShopListings();
const itemsUpdated = await shopModule.updateShop();

// Transaction operations
const transaction = await shopModule.createTransaction(userId, itemId, amount, type, details);
const userTransactions = await shopModule.getUserTransactions(userId, limit);
const transaction = await shopModule.getTransactionById(transactionId);
const canBuy = await shopModule.canAfford(userId, amount, currencyType);

// Controller functions
await shopModule.getShopItems(req, res);
await shopModule.createStarsInvoice(req, res);
await shopModule.handleStarsWebhook(req, res);

// Routes for server.js
app.use('/api/shop', shopModule.routes);
```

## Dependencies

**Database Models**:
- `Shop` - Shop inventory
- `Item` - Item catalog
- `User` - User accounts
- `Transaction` - Purchase transactions
- `File` - Item images (S3)

**Other Modules**:
- `database` - Data access
- `shared` - Middleware (auth, roles), Telegram bot
- `item` - Item purchase logic (buyItem)

## Endpoints

- `GET /api/shop/items` - Get shop listings
- `GET /api/shop/status` - Get shop rotation status
- `POST /api/shop/purchase/item` - Purchase item (requires auth)
- `POST /api/shop/admin/refresh-items` - Force shop rotation (admin only)
- `GET /api/shop/stars/packages` - Get Telegram Stars packages
- `POST /api/shop/stars/create-invoice` - Create Stars payment invoice
- `GET /api/shop/stars/payment-status/:paymentId` - Check payment status
- `POST /api/shop/stars/webhook` - Telegram Stars webhook

## Features

### Shop Inventory
- Rotating shop inventory (4 coin items, 4 donate coin items)
- Random item selection
- Stock management
- Shop status tracking

### Purchase System
- Item purchases with coins or donate_coins
- Transaction logging
- Balance verification
- Purchase history

### Telegram Stars Integration
- Donation packages (100, 500, 1000, 5000, 10000 Stars)
- Invoice creation
- Webhook handling for payment notifications
- Automated donate_coins credit

### Transaction Tracking
- Complete purchase history
- Transaction details and metadata
- User transaction queries

## Migration Order

**Status**: ✅ Phase 3c - Complete

**Dependencies**: Item module (for buyItem functionality)

**Can run in parallel with**: Brand, News (different files)

**Migrated**: 2025-10-15

---

**Created**: 2025-10-15  
**Module Version**: 1.0.0  
**Migration Phase**: Phase 3c (Business Features)

