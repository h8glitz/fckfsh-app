# Data Model: Infrastructure Components

**Feature**: Operational Excellence - P0 Critical & P1 High Priority  
**Date**: 2025-10-16  
**Purpose**: Define infrastructure components, configurations, and relationships

---

## Overview

This feature introduces operational infrastructure components without creating new business data models. All components are configuration-based or runtime constructs.

**Key Infrastructure Components**:
1. Rate Limiter (P0)
2. Security Headers Configuration (P0)
3. Validation Schemas (P0)
4. Logger Configuration (P1)
5. Error Tracker Configuration (P1)
6. CI/CD Pipeline Structure (P1)
7. API Documentation Structure (P1)
8. Code Formatter Configuration (P1)

---

## Component 1: Rate Limiter Configuration (P0)

### Purpose
Protect API from DDoS attacks and abuse by limiting request frequency per IP address.

### Configuration Structure
```javascript
{
  windowMs: 900000,        // 15 minutes in milliseconds
  max: 100,                // Maximum requests per window
  standardHeaders: true,   // RateLimit-* headers (RFC 7231)
  legacyHeaders: false,    // Disable X-RateLimit-* headers
  message: string,         // Error message for rate-limited requests
  statusCode: 429,         // HTTP status for rate-limited requests
  skipSuccessfulRequests: false, // Count all requests
  skipFailedRequests: false,     // Count failed requests
  keyGenerator: function,   // Custom key function (default: req.ip)
  handler: function,        // Custom error handler
}
```

### Rate Limit Profiles

**Global API Limiter:**
- Window: 15 minutes
- Max: 100 requests
- Applied to: `/api/*` (all endpoints)

**Auth Limiter (Stricter):**
- Window: 15 minutes
- Max: 5 requests
- Applied to: `/api/auth/login`, `/api/auth/register`
- Skip successful requests: `true` (only count failures)

**File Upload Limiter:**
- Window: 60 minutes
- Max: 20 requests
- Applied to: `/api/files/upload`

**Health Check Bypass:**
- Skip rate limiting for `/health` endpoint

### Store Options
**Selected: In-Memory Store** (default)
- Pros: Simple, no dependencies, sufficient for single instance
- Cons: Resets on server restart, doesn't work across multiple instances

**Future (P2): Redis Store**
- Pros: Persistent, works with multiple instances
- Cons: Adds Redis dependency

### Headers Sent
```
RateLimit-Limit: 100
RateLimit-Remaining: 87
RateLimit-Reset: 1697467200
Retry-After: 120
```

### Error Response
```json
{
  "error": "Too many requests from this IP, please try again later.",
  "retryAfter": 120
}
```

---

## Component 2: Security Headers Configuration (P0)

### Purpose
Protect users from XSS, clickjacking, MIME sniffing, and other browser-based attacks.

### Helmet.js Configuration Structure
```javascript
{
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https://s3.cloud.ru"],
      connectSrc: ["'self'", "https://api.telegram.org"],
      objectSrc: ["'none'"],
      upgradeInsecureRequests: [],
    },
  },
  crossOriginEmbedderPolicy: false,
  crossOriginOpenerPolicy: { policy: "same-origin-allow-popups" },
  crossOriginResourcePolicy: { policy: "cross-origin" },
  dnsPrefetchControl: { allow: false },
  frameguard: { action: "deny" },
  hidePoweredBy: true,
  hsts: { maxAge: 15552000, includeSubDomains: true },
  ieNoOpen: true,
  noSniff: true,
  originAgentCluster: true,
  permittedCrossDomainPolicies: { permittedPolicies: "none" },
  referrerPolicy: { policy: "no-referrer" },
  xssFilter: true,
}
```

### Security Headers Applied

| Header | Value | Protection |
|--------|-------|------------|
| **X-Frame-Options** | DENY | Prevents clickjacking (no iframe embedding) |
| **X-Content-Type-Options** | nosniff | Prevents MIME type sniffing |
| **X-XSS-Protection** | 1; mode=block | Legacy XSS protection (Chrome, IE) |
| **Strict-Transport-Security** | max-age=15552000; includeSubDomains | Forces HTTPS for 180 days |
| **Content-Security-Policy** | Custom directives | Prevents XSS, unauthorized resources |
| **Referrer-Policy** | no-referrer | Don't send referrer header |
| **Permissions-Policy** | (none) | Restricts browser features |

### CSP Directive Rationale

- **defaultSrc: 'self'**: Only load resources from same origin
- **scriptSrc: 'unsafe-inline'**: Telegram Web App requires inline scripts (minimize usage)
- **imgSrc: 'https://s3.cloud.ru'**: Allow S3 pre-signed URL images
- **connectSrc: 'https://api.telegram.org'**: Telegram API webhooks
- **objectSrc: 'none'**: Block Flash, Java plugins

### Telegram Web App Compatibility
- **crossOriginEmbedderPolicy: false**: Telegram loads app in iframe
- **crossOriginOpenerPolicy: same-origin-allow-popups**: Telegram OAuth popups

---

## Component 3: Validation Schemas (P0)

### Purpose
Prevent SQL injection, XSS, and invalid data by validating all user inputs before processing.

### Schema Organization

**Per-Module Structure:**
```
backend/modules/
├── auth/
│   └── validation/
│       └── authValidation.js    # Login, register, refresh
├── brand/
│   └── validation/
│       └── brandValidation.js   # Create brand, invite member
├── shop/
│   └── validation/
│       └── shopValidation.js    # Purchase item
├── show/
│   └── validation/
│       └── showValidation.js    # Participate, vote
└── file-storage/
    └── validation/
        └── fileValidation.js    # Upload file
```

### Validation Schema Structure

**Example: Auth Module**
```javascript
// backend/modules/auth/validation/authValidation.js
const { body, param, query } = require('express-validator');

module.exports = {
  loginValidation: [
    body('username')
      .trim()
      .isLength({ min: 3, max: 50 })
      .withMessage('Username must be 3-50 characters')
      .matches(/^[a-zA-Z0-9_]+$/)
      .withMessage('Username: letters, numbers, underscore only'),
    
    body('password')
      .isLength({ min: 8 })
      .withMessage('Password must be at least 8 characters'),
  ],
  
  registerValidation: [
    body('username')./* same as login */,
    body('password')./* same as login */,
    body('email')
      .optional()
      .isEmail()
      .normalizeEmail()
      .withMessage('Invalid email format'),
    body('telegramId')
      .optional()
      .isInt()
      .withMessage('Telegram ID must be integer'),
  ],
};
```

### Validation Categories by Module

**Auth Module:**
- Username: 3-50 chars, alphanumeric + underscore
- Password: ≥8 chars (no max for hashed storage)
- Email: Valid email format
- Telegram ID: Integer

**Brand Module:**
- Brand name: 3-50 chars, no special characters
- Description: ≤500 chars
- Logo: File validation (separate)
- Invite email: Valid email format

**Shop Module:**
- Item quantity: Integer, >0
- Price: Number, ≥0
- Transaction amount: Number, >0

**Show Module:**
- Show name: 3-100 chars
- Description: ≤1000 chars
- Start/end dates: Valid ISO dates, end > start
- Max participants: Integer, >0

**File Storage Module:**
- File size: ≤50MB
- MIME types: ['image/jpeg', 'image/png', 'image/webp', 'model/gltf-binary']
- Category: Enum ['avatars', 'logos', 'news', 'items/images', 'items/models', 'shows']

### Common Validators

**Sanitization:**
- `trim()`: Remove leading/trailing whitespace
- `escape()`: HTML entity encoding
- `normalizeEmail()`: Lowercase, remove dots in Gmail

**Validation:**
- `isLength()`: String length
- `matches()`: Regex pattern
- `isEmail()`: Email format
- `isInt()`: Integer
- `isFloat()`: Float
- `isIn()`: Enum value
- `custom()`: Custom logic

### Error Response Format
```json
{
  "errors": [
    {
      "msg": "Username must be 3-50 characters",
      "param": "username",
      "location": "body"
    },
    {
      "msg": "Password must be at least 8 characters",
      "param": "password",
      "location": "body"
    }
  ]
}
```

---

## Component 4: Logger Configuration (P1)

### Purpose
Provide structured, searchable logs for debugging, monitoring, and compliance.

### Winston Configuration Structure
```javascript
{
  level: 'info',              // Minimum log level
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: {              // Added to all logs
    service: 'fckfsh-backend',
    version: '1.0.0',
  },
  transports: [               // Output destinations
    new winston.transports.File({ 
      filename: 'logs/error.log', 
      level: 'error' 
    }),
    new winston.transports.File({ 
      filename: 'logs/combined.log' 
    }),
    new winston.transports.Console(),  // Dev only
  ],
}
```

### Log Levels (RFC 5424)
- **error** (0): Production incidents requiring immediate action
- **warn** (1): Degraded state, should be investigated
- **info** (2): Business events (user login, item purchased)
- **http** (3): HTTP requests (via morgan middleware)
- **verbose** (4): Detailed information
- **debug** (5): Development debugging
- **silly** (6): Everything

### Log Entry Structure
```json
{
  "timestamp": "2025-10-16T14:23:45.123Z",
  "level": "info",
  "service": "fckfsh-backend",
  "module": "auth",
  "operation": "login",
  "userId": 42,
  "username": "john_doe",
  "ip": "192.168.1.1",
  "duration_ms": 234,
  "status": "success",
  "message": "User logged in successfully"
}
```

### Transports

**File Transport (Production):**
- `error.log`: Only errors (level: error)
- `combined.log`: All logs (level: info)
- Max size: 5MB per file
- Max files: 5 (rotation)

**Console Transport (Development):**
- Colorized output
- Simple format
- Not used in production

**Future (P3): Elasticsearch Transport**
- Centralized log aggregation
- Full-text search
- Dashboards (Kibana)

### Log Rotation
- Daily rotation: `winston-daily-rotate-file`
- Keep logs for 14 days
- Compress old logs: `.gz`

### Usage Pattern
```javascript
const logger = require('./config/winston');

// Info
logger.info('User logged in', { 
  userId: 42, 
  module: 'auth', 
  operation: 'login' 
});

// Error
logger.error('Database connection failed', { 
  module: 'database', 
  error: err.message,
  stack: err.stack,
});

// Debug (dev only)
logger.debug('Request received', { 
  method: req.method, 
  url: req.url 
});
```

---

## Component 5: Error Tracker Configuration (P1)

### Purpose
Capture and aggregate production errors with full context for rapid debugging.

### Sentry Configuration Structure

**Backend:**
```javascript
{
  dsn: 'https://[key]@[org].ingest.sentry.io/[project]',
  environment: 'production',  // or 'staging', 'development'
  release: '1.0.0',           // Git commit SHA
  tracesSampleRate: 0.1,      // 10% of transactions
  beforeSend: function(event, hint) {
    // Filter/modify events before sending
    return event;
  },
  integrations: [
    new Sentry.Integrations.Http({ tracing: true }),
  ],
}
```

**Frontend:**
```typescript
{
  dsn: 'https://[key]@[org].ingest.sentry.io/[project]',
  environment: 'production',
  release: '1.0.0',
  integrations: [
    new BrowserTracing(),     // Performance monitoring
  ],
  tracesSampleRate: 0.1,
  beforeSend: (event, hint) => {
    // Filter PII
    if (event.user) {
      delete event.user.email;
    }
    return event;
  },
}
```

### Captured Information

**Error Context:**
- Exception type and message
- Stack trace
- File and line number
- Function name

**User Context:**
- User ID
- Username
- IP address (hashed for privacy)

**Request Context (Backend):**
- HTTP method, URL, headers
- Request body (sensitive fields filtered)
- Response status

**Breadcrumbs:**
- User actions (clicks, navigation)
- API calls
- Console logs
- Database queries

**Environment:**
- OS, browser, device
- Node.js version
- Package versions

### Error Grouping
Sentry automatically groups similar errors by:
- Exception type
- Stack trace fingerprint
- Error message pattern

### Alerting Rules

**Critical (Slack notification):**
- ≥10 errors/minute
- Database connection failures
- Authentication failures spike

**High Priority (Email):**
- ≥50 errors/hour
- New error types
- Unhandled promise rejections

**Low Priority (Dashboard):**
- Known errors
- Rate limit errors (429)
- Network timeouts

### Sampling Strategy
- **Development**: 100% (capture everything)
- **Staging**: 100% (verify before production)
- **Production**: 10% (balance cost vs visibility)

### Release Tracking
```bash
# Tag errors with Git commit
SENTRY_RELEASE=$(git rev-parse HEAD)
```

---

## Component 6: CI/CD Pipeline Structure (P1)

### Purpose
Automate testing, linting, and deployment to catch bugs before production.

### GitHub Actions Workflow Structure

**Pipeline Stages:**
```
Trigger (push/PR)
    ↓
┌─────────────┬─────────────┐
│  Backend    │  Frontend   │  (Parallel)
│  Job        │  Job        │
└─────────────┴─────────────┘
    ↓              ↓
  Lint           Lint
    ↓              ↓
  Test           Test
    ↓              ↓
 Coverage        Build
    ↓              ↓
  ✓ Pass         ✓ Pass
```

### Job Definitions

**Backend Job:**
1. **Setup**: Checkout code, setup Node.js 20, cache npm
2. **Services**: Start PostgreSQL 14 container
3. **Install**: `npm ci` (clean install from lock file)
4. **Lint**: `npm run lint` (ESLint + Prettier check)
5. **Test**: `npm test` (Jest + Supertest)
6. **Coverage**: `npm run test:coverage` (verify 70% target)

**Frontend Job:**
1. **Setup**: Checkout code, setup Node.js 20, cache npm
2. **Install**: `npm ci`
3. **Lint**: `npm run lint` (ESLint + Prettier check)
4. **Test**: `npm test` (Vitest)
5. **Build**: `npm run build` (verify production build)

### Caching Strategy
```yaml
- uses: actions/setup-node@v3
  with:
    node-version: '20'
    cache: 'npm'
    cache-dependency-path: backend/package-lock.json
```

Benefits:
- Faster builds (skip npm install if no changes)
- Reduced bandwidth
- Consistent dependencies

### Environment Variables (Secrets)
```yaml
env:
  DATABASE_URL: ${{ secrets.DATABASE_URL }}
  JWT_SECRET: ${{ secrets.JWT_SECRET }}
  S3_ACCESS_KEY_ID: ${{ secrets.S3_ACCESS_KEY_ID }}
  S3_SECRET_ACCESS_KEY: ${{ secrets.S3_SECRET_ACCESS_KEY }}
  SENTRY_DSN: ${{ secrets.SENTRY_DSN }}
```

### Branch Protection Rules
- Require status checks to pass before merging
- Required checks: `test-backend`, `test-frontend`
- Require PR review from ≥1 team member
- Dismiss stale reviews on new commits

### Performance Targets
- **Total pipeline time**: <5 minutes
- **Backend tests**: <2 minutes
- **Frontend tests**: <1 minute
- **Frontend build**: <1 minute

---

## Component 7: API Documentation Structure (P1)

### Purpose
Provide complete, interactive API documentation for developers and integrations.

### OpenAPI 3.0 Specification Structure

**Root Document:**
```yaml
openapi: 3.0.0
info:
  title: FCKFSH API
  version: 1.0.0
  description: API for FCKFSH fashion platform
  contact:
    name: API Support
    email: support@fckfsh.app

servers:
  - url: http://localhost:3001
    description: Development
  - url: https://api.fckfsh.app
    description: Production

security:
  - bearerAuth: []

components:
  securitySchemes:
    bearerAuth:
      type: http
      scheme: bearer
      bearerFormat: JWT

  schemas:
    User: { ... }
    Brand: { ... }
    Item: { ... }
    Error: { ... }

paths:
  /api/auth/login: { ... }
  /api/brands: { ... }
  # ... 200 endpoints
```

### Documentation Coverage by Module

| Module | Endpoints | Tags | Priority |
|--------|-----------|------|----------|
| Auth | 10 | Authentication | P0 |
| User | 15 | Users | P1 |
| Brand | 20 | Brands | P1 |
| Shop | 12 | Shop | P1 |
| Show | 18 | Shows | P1 |
| File Storage | 8 | Files | P0 |
| News | 15 | News | P1 |
| Item | 20 | Items | P1 |
| Exchange | 15 | Trading | P1 |
| Admin | 25 | Administration | P1 |
| **Total** | **~200** | **10** | **Mixed** |

### Endpoint Documentation Template
```javascript
/**
 * @swagger
 * /api/brands:
 *   get:
 *     summary: List all brands
 *     tags: [Brands]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 50
 *     responses:
 *       200:
 *         description: List of brands
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Brand'
 *                 pagination:
 *                   type: object
 *       401:
 *         description: Unauthorized
 *       429:
 *         description: Rate limit exceeded
 */
```

### Swagger UI Configuration
- **URL**: `http://localhost:3001/api-docs`
- **Theme**: Default (clean, professional)
- **Try it out**: Enabled (test endpoints directly)
- **Persist authorization**: Yes (save JWT token)

---

## Component 8: Code Formatter Configuration (P1)

### Purpose
Enforce consistent code style across team, eliminate style debates, reduce PR diff noise.

### Prettier Configuration Structure
```json
{
  "semi": true,
  "trailingComma": "es5",
  "singleQuote": true,
  "printWidth": 100,
  "tabWidth": 2,
  "useTabs": false,
  "endOfLine": "lf",
  "arrowParens": "always",
  "bracketSpacing": true,
  "jsxBracketSameLine": false,
  "jsxSingleQuote": false
}
```

### Configuration Rationale

| Option | Value | Reason |
|--------|-------|--------|
| **semi** | true | Prevents ASI bugs |
| **singleQuote** | true | Consistent with backend convention |
| **printWidth** | 100 | Balance readability vs vertical space |
| **tabWidth** | 2 | Matches ESLint config |
| **useTabs** | false | Spaces for consistency |
| **trailingComma** | es5 | Cleaner diffs |
| **arrowParens** | always | Explicit, TS-compatible |

### Ignore Patterns
```
node_modules/
dist/
build/
coverage/
*.min.js
*.log
.env
backend/logs/
backend/uploads/
frontend/public/icons/
```

### ESLint Integration
```json
{
  "extends": [
    "eslint:recommended",
    "plugin:prettier/recommended"
  ]
}
```

Prettier handles formatting, ESLint handles code quality.

### File Coverage
- **Backend**: ~500 JS files
- **Frontend**: ~300 TS/TSX files
- **Config**: JSON, YAML, Markdown

---

## Infrastructure Dependencies

### Dependency Graph
```
Rate Limiter
    ↓
Security Headers
    ↓
Input Validation ←─┐
    ↓              │
Logger             │
    ↓              │
Error Tracker      │
    ↓              │
CI/CD Pipeline ────┘
    ↓
API Documentation
    ↓
Code Formatter
```

### Deployment Order
1. **P0 Security** (Week 1): Rate limiter → Headers → Validation → Tests
2. **P0 Credentials** (Week 1): Rotate all secrets
3. **P1 Logging** (Week 2): Winston (needed for Sentry context)
4. **P1 Monitoring** (Week 2): Sentry (depends on Winston)
5. **P1 CI/CD** (Week 2): GitHub Actions (enforces quality)
6. **P1 Documentation** (Week 3): Swagger (independent)
7. **P1 Formatting** (Week 3): Prettier (last to avoid conflicts)

---

## Summary

**Infrastructure Components**: 8 total
- **P0**: 3 components (rate limiter, security headers, validation)
- **P1**: 5 components (logger, error tracker, CI/CD, API docs, formatter)

**Configuration Files**: 8 new files
- `server.js` (updated with middleware)
- `config/winston.js`
- `config/sentry.js`
- `config/swagger.js`
- `.prettierrc`
- `.prettierignore`
- `.github/workflows/ci.yml`
- 12× `modules/*/validation/*.js`

**No Database Changes**: All components are configuration-based, no schema migrations required.

**Next Phase**: quickstart.md (validation scenarios)

