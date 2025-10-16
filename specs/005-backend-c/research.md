# Research: Backend Modular Monolith Migration

**Feature**: Backend Architecture - Modular Monolith Transition  
**Date**: 2025-10-15  
**Status**: Complete

## Research Topics

All critical technical decisions were resolved during the /clarify session. This document consolidates best practices research for implementation guidance.

---

## 1. Modular Monolith Patterns

### Decision
Use **vertical slice architecture** where each module contains all layers (routes/controllers/services/models access) for a specific business domain.

### Rationale
- **High Cohesion**: All code for a feature lives in one place
- **Low Coupling**: Modules depend on explicit public interfaces, not implementation details
- **Independent Testing**: Each module can be tested in isolation
- **Clear Boundaries**: Business domains map directly to code structure
- **Future Microservices**: Easier to extract modules if needed

### Best Practices Identified
1. **Public Interface Pattern**: Each module exports a public API via `index.js`:
   ```javascript
   // modules/auth/index.js
   module.exports = {
     login: require('./services/authService').login,
     verifyToken: require('./services/authService').verifyToken,
     // Only export what other modules need
   };
   ```

2. **Dependency Declaration**: Modules explicitly require dependencies:
   ```javascript
   // modules/shop/services/shopService.js
   const { getItem } = require('../../item'); // Inter-module communication
   const { getUser } = require('../../user');
   const db = require('../../database'); // Database access
   ```

3. **Internal Privacy**: Module internals (controllers, validation) NOT exported:
   - Other modules cannot access `modules/auth/controllers/authController.js` directly
   - Must use public API: `require('../auth').login()`

4. **Shared Module**: Common code (middleware, utils) in dedicated `shared/` module:
   - Prevents duplication across modules
   - No business logic in shared (utilities only)

### Alternatives Considered
- **Layered Monolith** (current): Rejected - low cohesion, scattered code
- **Microservices**: Rejected - too complex for current scale, requires distributed system management
- **Hexagonal Architecture**: Rejected - overkill for Node.js/Express, adds unnecessary abstraction

### References
- Sam Newman, "Monolith to Microservices" (2019) - Chapter 2: Modular Monoliths
- Martin Fowler, "MonolithFirst" pattern (https://martinfowler.com/bliki/MonolithFirst.html)
- Node.js Module Best Practices (https://github.com/goldbergyoni/nodebestpractices)

---

## 2. Database Module Centralization

### Decision
Create a **single Database module** that owns all Sequelize models, migrations, and database connection configuration. All other modules depend on it for data access.

### Rationale
- **Single Source of Truth**: One place for all schema definitions
- **Migration Management**: Centralized migration execution and rollback
- **Dependency Clarity**: Database module is a foundation dependency (migrated first)
- **Sequelize Limitation**: Sequelize requires centralized model registry for associations/relationships

### Pattern
```javascript
// modules/database/index.js
const models = require('./models'); // Sequelize models
const runMigrations = require('./migrations/runner');

module.exports = {
  models,      // Export all models (User, Brand, Item, etc.)
  runMigrations,
  // Individual model exports for convenience
  User: models.User,
  Brand: models.Brand,
  Item: models.Item,
  // ... etc
};
```

```javascript
// modules/user/services/userService.js
const { User } = require('../../database'); // Access User model

async function getUser(userId) {
  return await User.findByPk(userId);
}
```

### Alternatives Considered
- **Distributed Models** (one model per module): Rejected - Sequelize associations require centralized registry
- **Repository Pattern per Module**: Rejected - adds abstraction layer without clear benefit for Sequelize
- **Shared Database Access via ORM Layer**: Rejected - essentially same as Database module with worse naming

### References
- Sequelize Documentation: Model Associations (https://sequelize.org/docs/v6/core-concepts/assocs/)
- DDD: Bounded Contexts with Shared Kernel (Database as shared kernel)

---

## 3. Incremental Migration Strategy

### Decision
**Dependency-order migration** over multiple releases:
1. **Phase 1**: Database module (foundation)
2. **Phase 2**: Core modules (Auth, User, File Storage) - no inter-dependencies
3. **Phase 3**: Business modules (Brand, Item, Shop, News, Show, Exchange) - depend on Phase 2
4. **Phase 4**: Admin module (depends on all business modules)

### Rationale
- **Zero Downtime**: Each module migrates independently, deployed one at a time
- **Clear Dependencies**: No module migrates before its dependencies
- **Rollback Capability**: Per-module rollback (only affected module reverts)
- **Testing Safety**: Integration tests validate hybrid state after each module
- **Risk Mitigation**: If migration fails, only one module affected

### Hybrid State Support
During migration, layered and modular code coexist:

```javascript
// server.js (during transition)
const express = require('express');
const app = express();

// Modular (migrated modules)
const authModule = require('./modules/auth');
const userModule = require('./modules/user');

// Layered (not yet migrated)
const brandRoutes = require('./routes/brandRoutes');
const shopController = require('./controllers/shopController');

// Both work simultaneously
app.use('/api/auth', authModule.routes); // Modular
app.use('/api/brands', brandRoutes);      // Layered
```

### Best Practices
1. **Module Atomicity**: Migrate entire module at once (routes + controllers + services together)
2. **Integration Tests First**: Run full test suite after each module migration
3. **Feature Flags Optional**: Not strictly needed since modules are backward compatible
4. **Documentation**: Update module migration status in `docs/MIGRATION_STATUS.md`

### Alternatives Considered
- **Big Bang Migration**: Rejected - violates zero downtime requirement, too risky
- **Blue-Green Deployment**: Rejected - requires full environment duplication, expensive
- **Feature Flags for Each Module**: Rejected - adds complexity without clear benefit (modules are backward compatible)

### References
- Shopify Engineering: "Modularizing the Rails Monolith" (https://shopify.engineering/)
- GitHub Engineering: "Lessons from a Microservices Migration" (incremental approach)

---

## 4. Inter-Module Communication Patterns

### Decision
Use **direct function calls** via public module interfaces. No event bus, no message queue for inter-module communication.

### Rationale
- **Simplicity**: Function calls are synchronous, easy to debug, no distributed system complexity
- **Type Safety**: JavaScript function signatures provide basic contracts
- **Performance**: No serialization/deserialization overhead
- **Error Handling**: Standard try/catch, no message delivery failures
- **Monolith Benefit**: All modules in same process, can use direct function calls

### Pattern
```javascript
// modules/shop/services/shopService.js
const { getItem } = require('../../item');
const { deductBalance } = require('../../user');

async function purchaseItem(userId, itemId) {
  // Inter-module calls
  const item = await getItem(itemId);      // Item module
  await deductBalance(userId, item.price);  // User module
  
  // Shop module logic
  return await createPurchase(userId, itemId);
}
```

### Dependency Management
```javascript
// modules/shop/index.js
// Declare dependencies in comments
/**
 * Shop Module
 * 
 * Dependencies:
 * - database (models: Shop, Transaction)
 * - item (getItem)
 * - user (getUser, deductBalance)
 * - auth (requireAuth)
 */
module.exports = { ... };
```

### Alternatives Considered
- **Event Bus** (e.g., EventEmitter): Rejected - adds async complexity, harder to trace execution flow
- **Message Queue** (e.g., RabbitMQ): Rejected - unnecessary for monolith, requires external service
- **Dependency Injection**: Rejected - JavaScript doesn't have strong DI framework, manual wiring is clearer

### References
- Node.js Design Patterns: Module System (https://www.nodejsdesignpatterns.com/)
- Uncle Bob: Clean Architecture - Dependency Rule (https://blog.cleancoder.com/uncle-bob/)

---

## 5. Testing Strategy During Hybrid State

### Decision
**Unified integration test suite** that validates functionality regardless of architecture style (layered or modular).

### Rationale
- **No Duplication**: Single test suite for both architectures
- **Continuous Validation**: Tests run after each module migration
- **API Contract Focus**: Tests hit REST endpoints (don't care about internal structure)
- **Regression Prevention**: If test passes before migration, must pass after

### Pattern
```javascript
// tests/integration/shop.test.js
describe('Shop API', () => {
  it('should allow purchasing an item', async () => {
    // Test doesn't care if Shop is layered or modular
    const response = await request(app)
      .post('/api/shop/purchase')
      .send({ itemId: 123 })
      .set('Authorization', `Bearer ${token}`);
    
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });
});
```

### Module-Specific Tests
Each module adds unit tests for its services:

```javascript
// modules/shop/tests/shopService.test.js
const { purchaseItem } = require('../services/shopService');

describe('ShopService', () => {
  it('should deduct balance when purchasing', async () => {
    // Unit test for module internals
    await purchaseItem(userId, itemId);
    const user = await getUser(userId);
    expect(user.balance).toBe(originalBalance - itemPrice);
  });
});
```

### Test Execution Strategy
1. **Before Migration**: Run integration tests (all pass with layered architecture)
2. **After Each Module**: Run integration tests (all must still pass)
3. **Module Unit Tests**: Run only for migrated modules
4. **Final Validation**: All integration + all unit tests pass

### Alternatives Considered
- **Dual Test Suites** (separate for layered and modular): Rejected - duplication, maintenance burden
- **Module-First Testing** (no tests for layered code): Rejected - loses regression validation
- **Contract Testing Tools** (Pact, Spring Cloud Contract): Rejected - overkill for internal refactoring

### References
- Martin Fowler: Integration Testing (https://martinfowler.com/bliki/IntegrationTest.html)
- Testing Strategies for Microservices Migration (adapt for modules)

---

## 6. Node.js Module Export Patterns

### Decision
Use **explicit exports** via `module.exports = { ... }` pattern for public interfaces.

### Rationale
- **Clarity**: Clear what's public vs internal
- **Tree Shaking**: Easier to identify unused exports
- **Documentation**: Export object serves as API documentation

### Pattern
```javascript
// modules/auth/index.js
module.exports = {
  // Public API
  login: require('./services/authService').login,
  logout: require('./services/authService').logout,
  verifyToken: require('./services/authService').verifyToken,
  refreshToken: require('./services/authService').refreshToken,
  
  // Routes (for server.js registration)
  routes: require('./routes/authRoutes'),
};
```

### Loading Modules in server.js
```javascript
// server.js
const authModule = require('./modules/auth');
const userModule = require('./modules/user');

// Register routes
app.use('/api/auth', authModule.routes);
app.use('/api/users', userModule.routes);

// Direct service access (if needed)
const { verifyToken } = authModule;
```

### Alternatives Considered
- **Default Exports** (`module.exports = function() {}`): Rejected - harder to export multiple functions
- **ES6 Modules** (`export { ... }`): Rejected - Node.js backend uses CommonJS consistently
- **Barrel Exports** (index.js re-exports everything): Rejected - exposes internal implementation

### References
- Node.js Module System Documentation
- "Node.js Design Patterns" by Mario Casciaro - Chapter 2: Module System

---

## 7. Performance Considerations

### Decision
Accept up to **25% memory overhead** for modular structure in exchange for maintainability benefits.

### Expected Overhead Sources
1. **Module Loading**: Each module's `index.js` loaded in memory
2. **Function Wrappers**: Public interface adds thin wrapper layer
3. **Redundant Requires**: Same dependency might be required by multiple modules

### Mitigation Strategies
1. **Lazy Loading**: Load modules only when first needed
   ```javascript
   // Lazy load Admin module (only when admin endpoint hit)
   let adminModule;
   app.use('/api/admin', (req, res, next) => {
     if (!adminModule) adminModule = require('./modules/admin');
     return adminModule.routes(req, res, next);
   });
   ```

2. **Shared Dependencies**: Common dependencies via Shared module
3. **Singleton Services**: Services instantiated once per module

### Performance Benchmarks
Before/after migration:
- **Response Time**: ≤10% degradation acceptable
- **Memory Usage**: ≤25% increase acceptable
- **Database Queries**: No change (same Sequelize models)

### Alternatives Considered
- **Aggressive Optimization** (≤5% overhead): Rejected - premature optimization, maintainability priority
- **No Performance Constraints**: Rejected - need measurable targets

### References
- Node.js Performance Best Practices (https://github.com/goldbergyoni/nodebestpractices#4-performance)
- V8 Performance Profiling

---

## Summary

All research decisions support the **incremental modular monolith migration** strategy:

| Topic | Decision | Rationale |
|-------|----------|-----------|
| Architecture | Vertical Slice Modules | High cohesion, clear boundaries |
| Database | Centralized Database Module | Sequelize associations require central registry |
| Migration | Dependency-Order Incremental | Zero downtime, per-module rollback |
| Communication | Direct Function Calls | Simplicity, performance, easy debugging |
| Testing | Unified Integration Suite | No duplication, continuous validation |
| Exports | Explicit module.exports | Clarity, documentation |
| Performance | ≤25% memory, ≤10% latency | Maintainability prioritized |

No NEEDS CLARIFICATION remaining. All technical decisions resolved via /clarify session and best practices research.

---

**Research Complete**: 2025-10-15  
**Next Phase**: Phase 1 (Design & Contracts)

