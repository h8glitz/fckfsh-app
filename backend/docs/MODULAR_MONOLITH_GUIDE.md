# Modular Monolith Architecture Guide

## Overview

The FCKFSH backend follows a **modular monolith** architecture where each business domain is organized as a self-contained module. This guide documents the structure, conventions, and best practices for working with this architecture.

## Architecture Principles

### Module Organization

Each module is organized as a **vertical slice** containing all layers for a specific business domain:

```
backend/modules/{module-name}/
├── index.js                 # Public API (required)
├── controllers/             # Request handlers
├── services/                # Business logic
├── routes/                  # Express routes
├── validation/              # Input validation (optional)
├── tests/                   # Module-specific tests (optional)
└── README.md                # Module documentation
```

### Module Hierarchy

```
Database Module (foundation)
    ↓
Shared Module (utilities)
    ↓
Core Services (Auth, User, File Storage)
    ↓
Business Features (Brand, Item, Shop, News, Show, Exchange)
    ↓
Admin Module
```

## Module Structure

### 1. Database Module (Foundation)

**Location**: `backend/modules/database/`

**Purpose**: Owns all Sequelize models, migrations, and database configuration.

**Public API**:
```javascript
const { User, Brand, Item, sequelize } = require('./modules/database');
```

**Why Centralized**: Sequelize requires centralized model registry for associations.

---

### 2. Shared Module (Common Code)

**Location**: `backend/modules/shared/`

**Purpose**: Shared utilities, middleware, and constants (no business logic).

**Public API**:
```javascript
const { middleware, utils, constants } = require('./modules/shared');
```

---

### 3. Business Modules

**Examples**: Auth, User, Brand, Item, Shop, News, Show, Exchange, File Storage, Admin

**Public API Pattern**:
```javascript
// modules/auth/index.js
module.exports = {
  // Service functions
  login: require('./services/authService').login,
  verifyToken: require('./services/authService').verifyToken,
  
  // Routes for server.js
  routes: require('./routes/authRoutes'),
};
```

## Conventions

### Public Interfaces

**Rule**: Only functions exported via `index.js` are accessible to other modules.

✅ **GOOD**:
```javascript
// modules/shop/services/shopService.js
const { getItem } = require('../../item'); // Use public API
```

❌ **BAD**:
```javascript
// modules/shop/services/shopService.js
const itemService = require('../../item/services/itemService'); // Direct access to internals
```

### Inter-Module Communication

**Pattern**: Direct function calls via public interfaces.

```javascript
// modules/shop/services/shopService.js
const { getUser } = require('../../user');
const { getItem } = require('../../item');
const { deductBalance } = require('../../user');

async function purchaseItem(userId, itemId) {
  const user = await getUser(userId);      // User module
  const item = await getItem(itemId);      // Item module
  await deductBalance(userId, item.price);  // User module
  
  // Shop module logic
  return await createPurchase(userId, itemId);
}
```

### Dependency Declaration

Each module's `README.md` documents dependencies:

```markdown
## Dependencies

- **database**: User, Brand models
- **user**: getUser, deductBalance
- **item**: getItem
- **auth**: verifyToken
- **shared**: authMiddleware, errorHandler
```

### Module Independence

**Rules**:
1. No circular dependencies (enforced by migration order)
2. Modules can only depend on modules migrated before them
3. Each module has independent tests
4. Module internals (controllers, validation) are NOT exported

## Creating a New Module

### Step 1: Create Structure

```bash
mkdir -p modules/{module-name}/{controllers,services,routes,tests}
```

### Step 2: Create Public Interface

```javascript
// modules/{module-name}/index.js
module.exports = {
  // Export service functions other modules need
  publicFunction: require('./services/{module}Service').publicFunction,
  
  // Export routes for server.js
  routes: require('./routes/{module}Routes'),
};
```

### Step 3: Implement Module

- Controllers: Handle HTTP requests/responses
- Services: Contain business logic
- Routes: Define Express routes
- Validation: Validate inputs

### Step 4: Register in server.js

```javascript
// server.js
const {module}Module = require('./modules/{module-name}');
app.use('/api/{module}', {module}Module.routes);
```

### Step 5: Document

Create `modules/{module-name}/README.md` documenting:
- Purpose
- Public API
- Dependencies
- Usage examples

## Migration from Layered Architecture

### Layered (Before)

```
backend/
├── controllers/
├── services/
├── routes/
└── models/
```

### Modular Monolith (After)

```
backend/modules/
├── database/        # All models
├── shared/          # All middleware/utils
├── auth/            # Auth domain
├── user/            # User domain
└── ...              # Other business modules
```

### Migration Order

1. **Database** (foundation - all other modules depend on it)
2. **Shared** (utilities)
3. **Auth, User, File Storage** (core services)
4. **Brand, Item, Shop, News, Show, Exchange** (business features)
5. **Admin** (depends on all business modules)

## Testing

### Module Unit Tests

Each module has its own test directory:

```javascript
// modules/shop/tests/shopService.test.js
const { purchaseItem } = require('../services/shopService');

describe('ShopService', () => {
  it('should deduct balance when purchasing', async () => {
    // Test module internals
  });
});
```

### Integration Tests

Unified integration test suite validates functionality across modules:

```javascript
// tests/integration/shop.test.js
describe('Shop API', () => {
  it('should allow purchasing an item', async () => {
    // Tests don't care about internal structure
    const response = await request(app)
      .post('/api/shop/purchase')
      .send({ itemId: 123 });
    
    expect(response.status).toBe(200);
  });
});
```

## Benefits

1. **High Cohesion**: All code for a feature in one place
2. **Low Coupling**: Clear module boundaries, explicit dependencies
3. **Independent Testing**: Each module testable in isolation
4. **Easier Navigation**: Find all brand logic in `modules/brand/`
5. **Scalability**: Easy to extract module into microservice if needed
6. **Clear Ownership**: Each module has defined purpose and boundaries

## Common Patterns

### Service Layer Within Modules

Maintain service layer pattern within each module:

```
modules/brand/
├── controllers/       # Thin (orchestration only)
│   └── brandController.js
├── services/          # Thick (business logic)
│   ├── brandService.js
│   ├── brandMemberService.js
│   └── brandInviteService.js
└── routes/
    └── brandRoutes.js
```

### Error Handling

Use shared error handlers:

```javascript
// modules/shop/services/shopService.js
const { AppError } = require('../../shared').utils;

async function purchaseItem(userId, itemId) {
  if (!userId) throw new AppError('User ID required', 400);
  // Business logic
}
```

### Validation

Each module handles its own validation:

```javascript
// modules/auth/validation/authValidation.js
const validateLogin = (req, res, next) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password required' });
  }
  next();
};

module.exports = { validateLogin };
```

## Performance Considerations

### Lazy Loading

Modules can be lazy-loaded:

```javascript
// server.js
let adminModule;
app.use('/api/admin', (req, res, next) => {
  if (!adminModule) adminModule = require('./modules/admin');
  return adminModule.routes(req, res, next);
});
```

### Singleton Services

Services instantiated once per module (via require caching).

## Troubleshooting

### Circular Dependencies

**Symptom**: `Cannot read property '...' of undefined` when requiring modules

**Solution**: Check dependency order. Module A cannot depend on Module B if B depends on A.

### Missing Exports

**Symptom**: `{function} is not a function`

**Solution**: Ensure function is exported in module's `index.js`.

### Import Path Issues

**Symptom**: Cannot find module

**Solution**: Use relative paths from current file:
- Same module: `require('./services/authService')`
- Other module: `require('../../user')`
- Database: `require('../../database')`
- Shared: `require('../../shared')`

## References

- [Migration Plan](../../specs/005-backend-c/plan.md)
- [Data Model](../../specs/005-backend-c/data-model.md)
- [Research](../../specs/005-backend-c/research.md)
- [Constitution](../../.specify/memory/constitution.md) - Principle II (Service Layer → Module Pattern)

---

**Last Updated**: 2025-10-15  
**Architecture Version**: Modular Monolith v1.0  
**Migration Status**: In Progress (Phase 1)

