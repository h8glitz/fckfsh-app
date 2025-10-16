# User Module

## Purpose

The User module handles all user-related functionality including user management, balance operations, inventory management, and the referral system. This is a core service module that many other modules depend on.

## Structure

```
user/
├── controllers/             # HTTP request handlers
│   ├── userController.js    # User search, daily rewards
│   ├── userItemController.js # User inventory management
│   └── referralController.js # Referral system
├── services/                # Business logic
│   ├── userService.js       # User management operations
│   ├── userBalanceService.js # Balance and transaction operations
│   └── referralService.js   # Referral system logic
├── routes/                  # Express routes
│   ├── userRoutes.js        # User endpoints
│   ├── userItemRoutes.js    # Inventory endpoints
│   └── referralRoutes.js    # Referral endpoints
├── validation/              # Input validation (TODO)
├── tests/                   # Integration tests
│   └── user.integration.test.js
├── index.js                 # Public interface
└── README.md                # This file
```

## Public API

```javascript
const userModule = require('./modules/user');

// User management
const user = await userModule.getUser(userId);
await userModule.updateUser(userId, { username: 'newname' });
await userModule.banUser(userId, 'Violation', expiresAt);
await userModule.unbanUser(userId);
await userModule.deleteUser(userId);
await userModule.changeUserRole(userId, 'admin');
const users = await userModule.searchUsers('searchterm');
const stats = await userModule.getUserStats(userId);

// Balance operations
const balance = await userModule.getUserBalance(userId);
await userModule.addBalance(userId, 100, 'reward', 'Daily reward');
await userModule.deductBalance(userId, 50, 'purchase', 'Item purchase');
const result = await userModule.transferBalance(fromId, toId, 100, 'Gift');
const history = await userModule.getTransactionHistory(userId);

// Referral system
const code = await userModule.getOrCreateReferralCode(userId);
const referrals = await userModule.getUserReferrals(userId);
const stats = await userModule.getReferralStats(userId);
await userModule.applyReferralCode(newUserId, referralCode);
const earnings = await userModule.calculateReferralEarnings(referrerId, referredUserId, amount);

// Routes for server.js
app.use('/api/users', userModule.routes.users);
app.use('/api/user-items', userModule.routes.userItems);
app.use('/api/referral', userModule.routes.referral);
```

## Dependencies

**Database Models**:
- `User` - User accounts, profiles, balances
- `Referral` - Referral tracking and earnings
- `Transaction` - Transaction history
- `UserItem` - User inventory
- `Item` - Item catalog
- `ItemHistory` - Ownership history
- `File` - Item file metadata (S3)

**Other Modules**:
- `database` - Data access
- `shared` - Middleware (authMiddleware), utilities
- `auth` - Token generation (for tests)

## Endpoints

### User Endpoints (/api/users)

- `GET /api/users?search={query}` - Search users by username (requires auth)
- `GET /api/users/daily-reward` - Claim daily reward (requires auth)
- `GET /api/users/daily-reward/status` - Check daily reward status (requires auth)

### User Items Endpoints (/api/user-items, /api/items)

- `GET /api/user-items/inventory` - Get current user inventory (requires auth)
- `GET /api/user-items/inventory/:userId` - Get user inventory by ID (requires auth)
- `GET /api/items/:userId` - Get user items (requires auth)
- `POST /api/user-items/equip/:itemId` - Equip item (requires auth)
- `POST /api/user-items/unequip/:itemId` - Unequip item (requires auth)
- `GET /api/user-items/equipped` - Get equipped items (requires auth)
- `GET /api/items/history/:itemId` - Get item ownership history (requires auth)

### Referral Endpoints (/api/referral)

- `GET /api/referral/code` - Get or create referral code (requires auth)
- `GET /api/referral/referrals` - Get user's referrals (requires auth)
- `GET /api/referral/stats` - Get referral statistics (requires auth)

## Business Logic

### User Management

- User search by username (minimum 2 characters)
- User profile updates (username, language, avatar)
- User ban system with expiration dates
- Role management (user, admin, moderator, editor)
- User statistics tracking

### Balance Operations

- Coin balance management
- Transaction history with types (credit/debit)
- Multiple balance sources (purchase, reward, referral, admin)
- Atomic balance operations using database transactions
- Transfer functionality between users
- Insufficient balance protection

### Referral System

- Unique referral code generation (8-character hex)
- Referral bonuses:
  - New user: +50 coins
  - Referrer: +100 coins
- Referral earnings based on referred user activity:
  - Purchase: 5% of purchase amount
  - Trade: 3% of trade value
  - Other: 2% of activity value
- Referral statistics and tracking
- One-time referral code usage per user
- Self-referral prevention

### Inventory Management

- User item ownership tracking
- Item equipping/unequipping
- Equipped items retrieval
- Item history with ownership transfers
- Pre-signed URLs for item images/models (S3)

## Usage Examples

### Search Users

```javascript
const response = await fetch('/api/users?search=john', {
  headers: { 'Authorization': `Bearer ${token}` }
});
const users = await response.json();
```

### Get User Balance

```javascript
const userModule = require('./modules/user');
const balance = await userModule.getUserBalance(userId);
console.log(`Coins: ${balance.coins}, Donate Coins: ${balance.donateCoins}`);
```

### Add Balance

```javascript
await userModule.addBalance(userId, 500, 'purchase', 'Coin package purchase');
```

### Deduct Balance

```javascript
try {
  await userModule.deductBalance(userId, 100, 'purchase', 'Item purchase');
} catch (error) {
  if (error.message === 'Insufficient balance') {
    // Handle insufficient balance
  }
}
```

### Get Referral Code

```javascript
const response = await fetch('/api/referral/code', {
  headers: { 'Authorization': `Bearer ${token}` }
});
const { referralCode } = await response.json();
```

### Get User Inventory

```javascript
const response = await fetch('/api/user-items/inventory', {
  headers: { 'Authorization': `Bearer ${token}` }
});
const { items } = await response.json();
```

### Equip Item

```javascript
const response = await fetch(`/api/user-items/equip/${itemId}`, {
  method: 'POST',
  headers: { 'Authorization': `Bearer ${token}` }
});
```

## Migration Order

**Status**: ✅ Phase 2b - Complete

**Dependencies**: Database, Shared, Auth modules

**Migrated**: 2025-10-15

## Testing

Run integration tests:

```bash
npm test -- user
```

Tests cover:
- User search functionality
- User balance operations
- Referral code generation and stats
- User inventory retrieval
- Service function operations

## Notes

- **Core service module**: Many business modules depend on User for balance operations
- **Atomic transactions**: Balance operations use database transactions to ensure consistency
- **Referral earnings**: Automatically calculated and credited based on referred user activity
- **S3 integration**: Inventory items include pre-signed URLs for images and 3D models
- **Daily rewards**: Users can claim daily rewards with cooldown tracking
- **Item equipment**: Users can equip/unequip items for their avatar customization

---

**Created**: 2025-10-15  
**Module Version**: 1.0.0  
**Migration Phase**: Phase 2b (Core Services)

