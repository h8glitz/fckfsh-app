# Exchange Module

## Purpose

The Exchange module handles all item trading functionality including trade offer creation, acceptance/rejection, item transfers, and real-time WebSocket notifications. This is a business domain module for peer-to-peer item trading.

## Structure

```
exchange/
├── controllers/         # HTTP request handlers
│   └── tradeController.js
├── services/            # Business logic
│   └── tradeService.js
├── routes/              # Express routes
│   └── tradeRoutes.js
├── sockets/             # WebSocket handlers
│   └── tradeSocket.js
├── tests/               # Integration tests (TODO)
├── index.js             # Public interface
└── README.md            # This file
```

## Public API

```javascript
const exchangeModule = require('./modules/exchange');

// Trade operations
const trade = await exchangeModule.createTrade(senderId, receiverId, senderItems, receiverItems);
const acceptedTrade = await exchangeModule.acceptTrade(tradeId, userId);
const rejectedTrade = await exchangeModule.rejectTrade(tradeId, userId);
const cancelledTrade = await exchangeModule.cancelTrade(tradeId, userId);
const trades = await exchangeModule.getUserTrades(userId, status);
const trade = await exchangeModule.getTradeById(tradeId);

// WebSocket operations
const io = exchangeModule.initializeSocket(httpServer);
exchangeModule.notifyNewTrade(trade);
exchangeModule.notifyTradeStatusUpdate(trade);

// Routes for server.js
app.use('/api/trades', exchangeModule.routes);
```

## Dependencies

**Database Models**:
- `Trade` - Trade offers
- `TradeItem` - Items included in trades
- `UserItem` - User inventory
- `Item` - Item catalog
- `ItemHistory` - Item transfer history
- `User` - User accounts

**Other Modules**:
- `database` - Data access
- `shared` - Middleware (auth)
- `item` - Item information

## Endpoints

- `GET /api/trades` - Get user's trades (requires auth)
- `GET /api/trades/:id` - Get trade by ID (requires auth)
- `POST /api/trades` - Create trade offer (requires auth)
- `POST /api/trades/:id/accept` - Accept trade (requires auth)
- `POST /api/trades/:id/reject` - Reject trade (requires auth)
- `POST /api/trades/:id/cancel` - Cancel trade (requires auth)

## WebSocket Events

### Client → Server
- `authenticate` - Authenticate user with JWT token
- `joinTrades` - Join user's trade room for notifications

### Server → Client
- `newTrade` - New trade offer received
- `tradeStatusUpdate` - Trade status changed (accepted/rejected/cancelled)
- `authenticated` - Authentication successful
- `error` - Error occurred

## Features

### Trade Creation
- Create trade offers between users
- Include multiple items from both sides
- Validate item ownership
- Transaction-based creation

### Trade Execution
- Accept trades (transfers items atomically)
- Reject trades
- Cancel pending trades
- Item ownership validation

### Item Transfer
- Atomic item transfer on acceptance
- Complete item history tracking
- Transaction rollback on error
- Ownership updates

### Real-time Notifications
- WebSocket connection for live updates
- JWT authentication for WebSocket
- Room-based notifications per user
- Connection state management

### Trade History
- Track all user trades
- Filter by status (pending, accepted, rejected, cancelled)
- Detailed trade information
- Item details included

## Migration Order

**Status**: ✅ Phase 3f - Complete

**Dependencies**: Item module (for item trading)

**Can run in parallel with**: Brand, Shop, News, Show (different files)

**Migrated**: 2025-10-15

---

**Created**: 2025-10-15  
**Module Version**: 1.0.0  
**Migration Phase**: Phase 3f (Business Features)

