# Inter-Module Communication Patterns

## Overview

This document describes the patterns and best practices for communication between modules in the modular monolith architecture.

## Communication Principles

### 1. Public Interfaces Only

**Rule**: Modules communicate exclusively through their exported public interfaces (`index.js`).

**✅ Good**:
```javascript
const userModule = require('./modules/user');
await userModule.deductBalance(userId, 100);
```

**❌ Bad**:
```javascript
// DON'T access internal files directly
const UserBalanceService = require('./modules/user/services/userBalanceService');
await UserBalanceService.deduct(userId, 100);
```

### 2. Dependency Injection

**Rule**: Pass dependencies through function parameters instead of importing modules internally.

**✅ Good**:
```javascript
// shop/services/shopService.js
async function purchaseItem(userId, itemId, amount) {
  const userModule = require('../../user');
  await userModule.deductBalance(userId, amount);
  // ...
}
```

**✅ Better** (if possible):
```javascript
// Pass dependencies as parameters
async function purchaseItem(userId, itemId, amount, userService) {
  await userService.deductBalance(userId, amount);
  // ...
}
```

### 3. Error Handling

**Rule**: Propagate errors clearly and consistently across module boundaries.

```javascript
try {
  await userModule.deductBalance(userId, amount);
} catch (error) {
  if (error.message === 'Insufficient balance') {
    throw new Error('Cannot complete purchase: user has insufficient funds');
  }
  throw error; // Re-throw unexpected errors
}
```

### 4. Data Contracts

**Rule**: Define clear data contracts between modules.

```javascript
// Auth module provides user data structure
{
  id: number,
  username: string,
  role: 'user' | 'editor' | 'moderator' | 'admin',
  balance: number,
  donateCoins: number
}

// User module expects this structure when creating users
```

## Common Communication Patterns

### Pattern 1: Query Pattern

**Use Case**: Get data from another module.

```javascript
// News module querying User module
const newsService = async function createNews(userId, content) {
  const userModule = require('../../user');
  const user = await userModule.getUser(userId);
  
  if (!user) {
    throw new Error('User not found');
  }
  
  // Create news with user verification
  return await News.create({ userId, content, authorName: user.username });
};
```

### Pattern 2: Command Pattern

**Use Case**: Execute an action in another module.

```javascript
// Shop module commanding User module
const shopService = async function buyItem(userId, itemId, price) {
  const userModule = require('../../user');
  const itemModule = require('../../item');
  
  // Command: Deduct balance
  await userModule.deductBalance(userId, price);
  
  // Command: Add item to inventory
  await itemModule.addItemToUser(userId, itemId);
  
  return { success: true };
};
```

### Pattern 3: Event Pattern (Async)

**Use Case**: Notify other modules of an event.

```javascript
// Exchange module notifying Item module
const tradeService = async function acceptTrade(tradeId, userId) {
  // ... trade logic ...
  
  // Transfer items
  for (const item of tradeItems) {
    const itemModule = require('../../item');
    await itemModule.logTransfer(item.userItemId, fromUserId, toUserId, item.itemId);
  }
  
  // WebSocket notification (non-blocking)
  const { notifyTradeStatusUpdate } = require('../sockets/tradeSocket');
  notifyTradeStatusUpdate(trade);
};
```

### Pattern 4: Aggregation Pattern

**Use Case**: Combine data from multiple modules.

```javascript
// Admin module aggregating data
const adminService = async function getSystemStats() {
  const userModule = require('../../user');
  const brandModule = require('../../brand');
  const newsModule = require('../../news');
  
  const [userStats, brandCount, newsCount] = await Promise.all([
    userModule.getUserStats(),
    brandModule.getAllBrands().then(brands => brands.length),
    newsModule.getAllNews(1, 1, true).then(result => result.total)
  ]);
  
  return {
    users: userStats,
    brands: brandCount,
    news: newsCount
  };
};
```

### Pattern 5: Validation Pattern

**Use Case**: Validate data across module boundaries.

```javascript
// Brand module validating User permissions
const brandService = async function createBrand(userId, brandData) {
  const userModule = require('../../user');
  
  // Validate user has sufficient balance
  const user = await userModule.getUser(userId);
  if (user.balance < 1000) {
    throw new Error('Insufficient balance to create brand');
  }
  
  // Deduct creation cost
  await userModule.deductBalance(userId, 1000);
  
  // Create brand
  return await Brand.create({ ...brandData, creatorId: userId });
};
```

## Real-World Examples

### Example 1: User Purchase Flow

```
User clicks "Buy Item" in Shop
         ↓
Shop Controller receives request
         ↓
Shop Service validates request
         ↓
┌────────┴────────┐
│                 │
│  User Module    │  Check balance
│  ✓ Has funds    │
│                 │
└────────┬────────┘
         ↓
┌────────┴────────┐
│                 │
│  Item Module    │  Check availability
│  ✓ Item exists  │
│                 │
└────────┬────────┘
         ↓
┌────────┴────────┐
│                 │
│  User Module    │  Deduct balance
│  ✓ -100 coins   │
│                 │
└────────┬────────┘
         ↓
┌────────┴────────┐
│                 │
│  Item Module    │  Add to inventory
│  ✓ Item added   │
│                 │
└────────┬────────┘
         ↓
┌────────┴────────┐
│                 │
│  Item Module    │  Log acquisition
│  ✓ History      │
│                 │
└────────┬────────┘
         ↓
Shop Service returns success
         ↓
Shop Controller sends response
```

### Example 2: Trade Execution Flow

```
User A offers trade to User B
         ↓
Exchange Controller receives request
         ↓
Exchange Service validates items
         ↓
┌────────┴────────┐
│                 │
│  Item Module    │  Verify ownership
│  ✓ User A owns  │
│  ✓ User B owns  │
│                 │
└────────┬────────┘
         ↓
User B accepts trade
         ↓
Exchange Service executes trade
         ↓
┌────────┴────────┐
│                 │
│  Item Module    │  Transfer items
│  ✓ A → B        │
│  ✓ B → A        │
│                 │
└────────┬────────┘
         ↓
┌────────┴────────┐
│                 │
│  Item Module    │  Log history
│  ✓ Transfer log │
│                 │
└────────┬────────┘
         ↓
┌────────┴────────┐
│                 │
│  WebSocket      │  Notify both users
│  ✓ Real-time    │
│                 │
└────────┬────────┘
         ↓
Exchange Service returns success
```

### Example 3: News Creation with Moderation

```
User creates news post
         ↓
News Controller receives request
         ↓
News Service validates request
         ↓
┌────────┴────────┐
│                 │
│  Auth Module    │  Verify user
│  ✓ Authenticated│
│                 │
└────────┬────────┘
         ↓
┌────────┴────────┐
│                 │
│  User Module    │  Get user details
│  ✓ User found   │
│                 │
└────────┬────────┘
         ↓
┌────────┴────────┐
│                 │
│  File Storage   │  Upload image
│  ✓ S3 upload    │
│  ✓ Pre-signed   │
│                 │
└────────┬────────┘
         ↓
News Service creates post (pending approval)
         ↓
Admin approves post
         ↓
┌────────┴────────┐
│                 │
│  News Module    │  Approve news
│  ✓ Status active│
│                 │
└────────┬────────┘
         ↓
News visible to all users
```

## Anti-Patterns to Avoid

### ❌ Deep Module Chains

**Bad**:
```javascript
// Module A calls Module B calls Module C calls Module D
const result = await moduleB.doSomething();
// Inside moduleB:
//   const result = await moduleC.doSomething();
//   // Inside moduleC:
//   //   const result = await moduleD.doSomething();
```

**Fix**: Redesign to reduce coupling, or aggregate at a higher level.

### ❌ Circular Dependencies

**Bad**:
```javascript
// user/services/userService.js
const brandModule = require('../../brand');

// brand/services/brandService.js
const userModule = require('../../user'); // CIRCULAR!
```

**Fix**: Extract shared logic to Shared module or restructure dependencies.

### ❌ Tight Coupling

**Bad**:
```javascript
// Directly accessing another module's internal structure
const User = require('../../database/models/User');
const user = await User.findByPk(userId); // Too coupled to database details
```

**Good**:
```javascript
// Use module's public interface
const userModule = require('../../user');
const user = await userModule.getUser(userId);
```

## Best Practices

1. **Keep public interfaces small**: Only expose what's necessary
2. **Version your interfaces**: Consider backward compatibility when changing APIs
3. **Document contracts**: Clearly document parameter types, return values, and errors
4. **Use TypeScript types** (if available): Define interface contracts with types
5. **Test module boundaries**: Write integration tests for inter-module communication
6. **Monitor performance**: Track latency of cross-module calls
7. **Handle errors gracefully**: Always propagate or handle errors from other modules

---

**Created**: 2025-10-16  
**Last Updated**: 2025-10-16  
**Architecture**: Modular Monolith  
**Status**: Complete

