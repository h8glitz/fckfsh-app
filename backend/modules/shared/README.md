# Shared Module

## Purpose

The Shared module contains **reusable infrastructure code** used across all business modules. This includes middleware, utilities, and constants. **No business logic** belongs here.

## Structure

```
shared/
├── middlewares/         # Express middleware
│   ├── authMiddleware.js
│   ├── auth.js
│   ├── optionalAuthMiddleware.js
│   ├── roleMiddleware.js
│   ├── errorHandler.js
│   ├── deduplicateMiddleware.js
│   └── uploadMiddleware.js
├── utils/               # Helper functions
│   ├── brandUtils.js
│   ├── jwtHelper.js
│   ├── telegramBot.js
│   ├── telegramHelper.js
│   ├── telegramNewsBot.js
│   ├── urlHelper.js
│   └── errors/
│       ├── BrandErrors.js
│       └── errorHandler.js
├── constants/           # Shared constants
│   └── brandConstants.js
├── index.js             # Public interface
└── README.md            # This file
```

## Public API

```javascript
const shared = require('./modules/shared');

// Access middleware
const { authMiddleware, errorHandler } = shared.middleware;

// Access utils
const { jwtHelper, telegramBot } = shared.utils;

// Access constants
const { brandConstants } = shared.constants;

// Or direct access
const { authMiddleware, jwtHelper, brandConstants } = require('./modules/shared');
```

## Dependencies

**Database Models**:
- `User` (for auth middleware)
- `BrandMember` (for brand utils)
- `File` (for brand utils)
- `NewsNoApprove` (for telegram news bot)

**External**:
- `jsonwebtoken` (JWT handling)
- `bcrypt` / `bcryptjs` (password hashing)
- `multer` (file uploads)
- `telegraf` / `telegram` (Telegram bots)

**Internal**:
- `database` module (for model access)

## Usage Examples

### Authentication Middleware

```javascript
const { authMiddleware } = require('../../shared');

router.get('/protected', authMiddleware, (req, res) => {
  // req.user is available
  res.json({ user: req.user });
});
```

### Optional Auth Middleware

```javascript
const { optionalAuthMiddleware } = require('../../shared');

router.get('/public', optionalAuthMiddleware, (req, res) => {
  // req.user is available if token was provided, otherwise null
  res.json({ user: req.user || null });
});
```

### Role Middleware

```javascript
const { roleMiddleware } = require('../../shared');

router.delete('/admin', roleMiddleware(['admin']), (req, res) => {
  // Only admins can access
});
```

### Error Handler

```javascript
const { errorHandler } = require('../../shared');

// Use as last middleware
app.use(errorHandler);

// Throw errors in routes/controllers
throw new Error('Something went wrong');
```

### JWT Helper

```javascript
const { jwtHelper } = require('../../shared');

// Ensure JWT secret exists
jwtHelper.ensureJwtSecret();

// Get JWT secret
const secret = jwtHelper.getJwtSecret();

// Generate token (use directly from jwt library with the secret)
```

### Brand Utils

```javascript
const { brandUtils } = require('../../shared');

// Get brand logo URL
const logoUrl = await brandUtils.getBrandLogoUrl(brandId);

// Check if user is brand admin
const isAdmin = await brandUtils.isUserBrandAdmin(userId, brandId);
```

### Telegram Bot

```javascript
const { telegramBot } = require('../../shared');

// Start bot
telegramBot.startBot();

// Send notification
telegramBot.sendNotification(userId, 'Message');

// Create invoice link
const link = telegramBot.createInvoiceLink(amount, description);
```

### URL Helper

```javascript
const { urlHelper } = require('../../shared');

// Construct file URL
const fileUrl = urlHelper.constructFileUrl('/uploads/image.png');

// Get base URL
const baseUrl = urlHelper.getBaseUrl(req);
```

### Brand Constants

```javascript
const { brandConstants } = require('../../shared');

const { BRAND_ROLES, INVITE_STATUS, BRAND_LEVEL_CONSTANTS } = brandConstants;

console.log(BRAND_ROLES.OWNER); // 'owner'
console.log(INVITE_STATUS.PENDING); // 'pending'
```

## What Belongs Here

✅ **DO include**:
- Authentication/authorization middleware
- Error handling middleware
- Generic utilities (JWT, URL helpers)
- Shared constants (roles, statuses)
- Third-party service wrappers (Telegram bots)

❌ **DON'T include**:
- Business logic (belongs in business modules)
- Domain-specific services (belongs in module services)
- Database models (belongs in database module)
- API routes (belongs in business modules)

## Migration Order

**Status**: ✅ Phase 1 - Complete

**Migration**: Can be migrated in parallel with Database module (no dependencies)

## Testing

Shared utilities should have unit tests:

```javascript
// Example test
describe('jwtHelper', () => {
  it('should generate JWT secret', () => {
    const secret = jwtHelper.ensureJwtSecret();
    expect(secret).toBeDefined();
  });
});
```

## Notes

- **Foundation module**: Most other modules depend on Shared
- **No business logic**: Only infrastructure code
- **Minimal dependencies**: Should not depend on business modules
- **Well-tested**: High test coverage expected for reusable code

---

**Created**: 2025-10-15  
**Module Version**: 1.0.0  
**Migration Phase**: Phase 1 (Foundation)

