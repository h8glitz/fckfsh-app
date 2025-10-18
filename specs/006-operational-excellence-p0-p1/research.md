# Research: Operational Excellence Technologies

**Feature**: Operational Excellence - P0 Critical & P1 High Priority  
**Date**: 2025-10-16  
**Purpose**: Research best practices for 8 operational technologies

---

## Research Topic 1: express-rate-limit (P0 - Rate Limiting)

### Decision
Use **express-rate-limit** with in-memory store for simple deployment, configurable per-route limits.

### Configuration Strategy
```javascript
const rateLimit = require('express-rate-limit');

// Global API rate limit
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  standardHeaders: true, // Return rate limit info in `RateLimit-*` headers
  legacyHeaders: false, // Disable `X-RateLimit-*` headers
  message: 'Too many requests from this IP, please try again later.',
});

// Stricter limit for auth endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5, // 5 login attempts per 15 minutes
  skipSuccessfulRequests: true, // Don't count successful requests
});
```

### Rationale
- **In-memory store**: Sufficient for single-instance deployment, no Redis dependency yet
- **Per-route limits**: Auth endpoints stricter than general API
- **Skip successful requests**: Only count failed login attempts (brute force protection)
- **Standard headers**: RFC 7231 compliant rate limit headers

### Alternatives Considered
1. **Redis store** (express-rate-limit-redis) - Rejected: Adds Redis dependency (P2 priority)
2. **nginx rate limiting** - Rejected: Adds infrastructure complexity
3. **Custom middleware** - Rejected: Reinventing the wheel

### Best Practices
- Bypass rate limiting for health checks (`/health`)
- Use `trustProxy: true` if behind nginx/load balancer
- Different limits for different endpoint types (auth < general API < static assets)
- Return 429 status with `Retry-After` header

### Implementation Notes
- Apply to `server.js` before routes
- Monitor rate limit hits in logs
- Adjust limits based on production metrics

---

## Research Topic 2: Helmet.js (P0 - Security Headers)

### Decision
Use **Helmet.js** with default configuration plus custom CSP for S3 pre-signed URLs.

### Configuration Strategy
```javascript
const helmet = require('helmet');

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'"], // Telegram Web App requires inline scripts
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https://s3.cloud.ru"], // S3 images
      connectSrc: ["'self'", "https://api.telegram.org"],
      objectSrc: ["'none'"],
      upgradeInsecureRequests: [],
    },
  },
  crossOriginEmbedderPolicy: false, // Telegram Web App compatibility
}));
```

### Rationale
- **Default headers**: X-Frame-Options (DENY), X-XSS-Protection (1; mode=block), X-Content-Type-Options (nosniff)
- **Custom CSP**: Allow S3 bucket for images, Telegram API for webhooks
- **Disable COEP**: Telegram Web App iframe compatibility

### Security Headers Applied
1. **X-Frame-Options**: DENY (prevent clickjacking)
2. **X-Content-Type-Options**: nosniff (prevent MIME sniffing)
3. **X-XSS-Protection**: 1; mode=block (legacy XSS protection)
4. **Strict-Transport-Security**: max-age=15552000 (HTTPS enforcement)
5. **Content-Security-Policy**: Custom rules above

### Alternatives Considered
1. **Manual header setting** - Rejected: Error-prone, miss headers
2. **Nginx headers** - Rejected: Duplicates effort, harder to test locally

### Best Practices
- Test in dev/staging before production (CSP can break functionality)
- Use helmet's defaults unless specific reason to override
- Monitor CSP violation reports
- Keep `crossOriginEmbedderPolicy: false` for Telegram compatibility

### Implementation Notes
- Apply in `server.js` before routes
- Test with Telegram Web App to ensure compatibility
- Adjust CSP based on frontend requirements

---

## Research Topic 3: express-validator (P0 - Input Validation)

### Decision
Use **express-validator** with schema-based validation in each module's `validation/` directory.

### Configuration Strategy
```javascript
// backend/modules/auth/validation/authValidation.js
const { body, param, query } = require('express-validator');

const loginValidation = [
  body('username')
    .trim()
    .isLength({ min: 3, max: 50 })
    .withMessage('Username must be 3-50 characters')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Username can only contain letters, numbers, and underscores'),
  
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters'),
];

// In controller
const { validationResult } = require('express-validator');

async function login(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  // ... continue with login logic
}
```

### Rationale
- **Schema-based**: Centralized validation rules, reusable across controllers
- **Module-specific**: Each module owns its validation (modular monolith alignment)
- **Declarative**: Easy to read and maintain
- **Type coercion**: Automatically converts types (e.g., string to number)

### Validation Categories
1. **Auth**: Username/password format, email validation, Telegram ID validation
2. **Brand**: Brand name, description length, logo file type
3. **Shop**: Item quantity (>0), price (>=0), transaction amounts
4. **Show**: Show name, date range, participant limits
5. **File Upload**: File size (<50MB), MIME types (JPG, PNG, WEBP, GLB)

### Alternatives Considered
1. **Joi** - Rejected: Heavier, more complex for Express
2. **Yup** - Rejected: Designed for React forms, not Express
3. **Manual validation** - Rejected: Error-prone, inconsistent

### Best Practices
- Sanitize inputs (trim, escape) before validation
- Return 400 status with specific error messages
- Validate all user inputs (body, params, query, headers)
- Use custom validators for business logic (e.g., "user exists")
- Don't expose internal error details to users

### Implementation Notes
- Create `validation/` directory in each of 12 modules
- Apply validation middleware before controller
- Test with malicious inputs (SQL injection, XSS, buffer overflow)

---

## Research Topic 4: Winston (P1 - Structured Logging)

### Decision
Use **Winston** with JSON format, file + console transports, daily log rotation.

### Configuration Strategy
```javascript
// backend/config/winston.js
const winston = require('winston');
const path = require('path');

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'fckfsh-backend' },
  transports: [
    // Write all logs with level 'error' to error.log
    new winston.transports.File({ 
      filename: path.join(__dirname, '../logs/error.log'), 
      level: 'error',
      maxsize: 5242880, // 5MB
      maxFiles: 5,
    }),
    // Write all logs to combined.log
    new winston.transports.File({ 
      filename: path.join(__dirname, '../logs/combined.log'),
      maxsize: 5242880,
      maxFiles: 5,
    }),
  ],
});

// Console transport for development
if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.combine(
      winston.format.colorize(),
      winston.format.simple()
    ),
  }));
}

module.exports = logger;
```

### Log Levels
- **error**: Production incidents requiring immediate action
- **warn**: Degraded state, should be investigated
- **info**: Business events (user login, item purchased)
- **http**: HTTP requests (consider using morgan middleware)
- **debug**: Development debugging information

### Structured Logging Format
```json
{
  "timestamp": "2025-10-16 14:23:45",
  "level": "info",
  "service": "fckfsh-backend",
  "module": "auth",
  "operation": "login",
  "userId": 42,
  "duration_ms": 234,
  "status": "success",
  "message": "User logged in successfully"
}
```

### Rationale
- **JSON format**: Easily parsed by log aggregators (future: ELK stack)
- **File rotation**: Prevent logs from filling disk
- **Separate error log**: Quick access to failures
- **Console in dev**: Easy debugging during development

### Alternatives Considered
1. **Bunyan** - Rejected: Less active maintenance
2. **Pino** - Rejected: Low-level, more complex setup
3. **console.log** - Rejected: No structure, no log levels, no rotation

### Best Practices
- Add request ID middleware for tracing (e.g., `correlation-id`)
- Log entry/exit of important operations
- Include user context (userId, IP) in logs
- Avoid logging sensitive data (passwords, tokens)
- Use appropriate log levels (don't log everything as error)

### Implementation Notes
- Replace ~500 `console.log` calls with `logger.info/error/warn`
- Create `logs/` directory (add to .gitignore)
- Monitor log file sizes in production
- Consider daily log rotation for high traffic

---

## Research Topic 5: Sentry (P1 - Error Tracking)

### Decision
Use **Sentry** cloud (free tier) with sampling for high-traffic endpoints.

### Configuration Strategy

**Backend (`backend/config/sentry.js`):**
```javascript
const Sentry = require('@sentry/node');

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV || 'development',
  tracesSampleRate: 0.1, // 10% of transactions for performance monitoring
  beforeSend(event, hint) {
    // Filter out low-priority errors
    if (event.exception && event.exception.values) {
      const errorMessage = event.exception.values[0].value;
      if (errorMessage.includes('ECONNRESET')) {
        return null; // Don't send network timeouts
      }
    }
    return event;
  },
});

module.exports = Sentry;
```

**Frontend (`frontend/src/shared/lib/sentry.ts`):**
```typescript
import * as Sentry from '@sentry/react';
import { BrowserTracing } from '@sentry/tracing';

Sentry.init({
  dsn: import.meta.env.VITE_SENTRY_DSN,
  integrations: [new BrowserTracing()],
  tracesSampleRate: 0.1,
  environment: import.meta.env.MODE,
});

// Error Boundary wrapper
export const SentryErrorBoundary = Sentry.ErrorBoundary;
```

### Rationale
- **Cloud hosting**: No infrastructure to manage
- **Free tier**: 5K errors/month sufficient for current scale
- **Sampling**: Reduce costs, still get error visibility
- **Breadcrumbs**: Automatic capture of user actions before error

### Features Used
1. **Error capturing**: Unhandled exceptions, promise rejections
2. **Performance monitoring**: 10% of transactions (API response times)
3. **Breadcrumbs**: User actions, API calls, console logs
4. **Stack traces**: Full context for debugging
5. **User context**: userId, email (if available)
6. **Release tracking**: Tag errors with Git commit SHA

### Alternatives Considered
1. **Self-hosted Sentry** - Rejected: Infrastructure overhead (P3 priority)
2. **Bugsnag** - Rejected: More expensive
3. **Rollbar** - Rejected: Similar pricing, less features
4. **Custom error logging** - Rejected: Lose aggregation, alerting

### Best Practices
- Set user context on login (`Sentry.setUser({ id, username })`)
- Tag errors with module/feature
- Filter out noisy errors (network timeouts, 404s)
- Configure alerting rules (e.g., >10 errors/minute → Slack)
- Use breadcrumbs for user action trail

### Implementation Notes
- Create Sentry projects (backend + frontend)
- Add DSN to .env (DO NOT commit)
- Add error boundary to React app root
- Test with intentional errors
- Configure Slack integration for alerts

---

## Research Topic 6: Swagger/OpenAPI (P1 - API Documentation)

### Decision
Use **swagger-jsdoc** to generate OpenAPI 3.0 spec from JSDoc comments, serve with **swagger-ui-express**.

### Configuration Strategy

**Swagger Setup (`backend/config/swagger.js`):**
```javascript
const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'FCKFSH API',
      version: '1.0.0',
      description: 'API documentation for FCKFSH fashion platform',
      contact: {
        name: 'API Support',
        email: 'support@fckfsh.app',
      },
    },
    servers: [
      {
        url: 'http://localhost:3001',
        description: 'Development server',
      },
      {
        url: 'https://api.fckfsh.app',
        description: 'Production server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
    security: [{ bearerAuth: [] }],
  },
  apis: ['./modules/*/routes/*.js'], // Scan all module routes
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = { swaggerSpec, swaggerUi };
```

**JSDoc Example (`backend/modules/auth/routes/authRoutes.js`):**
```javascript
/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: User login
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - username
 *               - password
 *             properties:
 *               username:
 *                 type: string
 *                 minLength: 3
 *                 maxLength: 50
 *               password:
 *                 type: string
 *                 format: password
 *                 minLength: 8
 *     responses:
 *       200:
 *         description: Login successful
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 token:
 *                   type: string
 *                   description: JWT access token
 *                 user:
 *                   $ref: '#/components/schemas/User'
 *       400:
 *         description: Invalid credentials
 *       429:
 *         description: Too many login attempts
 */
router.post('/login', authValidation.loginValidation, authController.login);
```

### Rationale
- **Code-first**: Documentation lives with code, reduces drift
- **OpenAPI 3.0**: Industry standard, compatible with many tools
- **Auto-generation**: No manual JSON editing
- **Interactive UI**: Test endpoints directly from browser

### Documentation Coverage
- **200 endpoints** across 12 modules:
  - Auth: 10 endpoints (login, logout, refresh, etc.)
  - User: 15 endpoints (profile, balance, referrals)
  - Brand: 20 endpoints (CRUD, members, invites)
  - Shop: 12 endpoints (listings, purchases, transactions)
  - Show: 18 endpoints (shows, stages, participation, voting)
  - File Storage: 8 endpoints (upload, download, metadata)
  - News: 15 endpoints (CRUD, likes, views, comments)
  - Item: 20 endpoints (catalog, inventory, equipment, games)
  - Exchange: 15 endpoints (trades, offers, status)
  - Admin: 25 endpoints (user management, show management)
  - Other modules: ~42 endpoints

### Alternatives Considered
1. **Postman collections** - Rejected: Not browsable, requires Postman
2. **README.md** - Rejected: Hard to maintain, not interactive
3. **GraphQL** - Rejected: Complete API rewrite required

### Best Practices
- Document all endpoints (even internal ones)
- Include example requests/responses
- Document error responses (400, 401, 403, 404, 500)
- Group endpoints by module using tags
- Document authentication requirements
- Include rate limit information

### Implementation Notes
- Serve at `/api-docs` route
- Add JSDoc to ~200 endpoints (parallel task)
- Test each endpoint's documentation
- Update docs when API changes

---

## Research Topic 7: Prettier (P1 - Code Formatting)

### Decision
Use **Prettier** with unified config for backend (JS) + frontend (TS), integrate with ESLint.

### Configuration Strategy

**Root `.prettierrc`:**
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
  "overrides": [
    {
      "files": "*.ts",
      "options": {
        "parser": "typescript"
      }
    },
    {
      "files": "*.tsx",
      "options": {
        "parser": "typescript"
      }
    }
  ]
}
```

**Root `.prettierignore`:**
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
```

### Rationale
- **Consistent style**: Eliminate style debates
- **Auto-format**: Saves time, reduces diffs
- **ESLint compatible**: Prettier for formatting, ESLint for code quality
- **Multi-language**: Handles JS, TS, JSON, YAML, Markdown

### Integration with ESLint
```bash
npm install --save-dev eslint-config-prettier eslint-plugin-prettier
```

**In `eslint.config.js`:**
```javascript
module.exports = {
  extends: [
    'eslint:recommended',
    'plugin:prettier/recommended', // Enables prettier rules
  ],
};
```

### Alternatives Considered
1. **Manual formatting** - Rejected: Inconsistent, time-consuming
2. **ESLint only** - Rejected: ESLint for quality, Prettier for format
3. **Standard.js** - Rejected: Opinionated, no semicolons

### Best Practices
- Format entire codebase in one commit
- Add pre-commit hook (husky + lint-staged) - P2 priority
- Run `prettier --check` in CI/CD
- Configure editor to format on save

### Implementation Notes
- Format backend: ~500 files
- Format frontend: ~300 files
- Verify no behavioral changes (run tests after formatting)
- Add to CI/CD pipeline

---

## Research Topic 8: GitHub Actions (P1 - CI/CD)

### Decision
Use **GitHub Actions** with matrix strategy for parallel jobs, PostgreSQL service, caching.

### Configuration Strategy

**Workflow (`.github/workflows/ci.yml`):**
```yaml
name: CI

on:
  push:
    branches: [main, dev]
  pull_request:
    branches: [main, dev]

jobs:
  test-backend:
    runs-on: ubuntu-latest
    
    services:
      postgres:
        image: postgres:14
        env:
          POSTGRES_DB: fckfsh_test
          POSTGRES_USER: postgres
          POSTGRES_PASSWORD: postgres
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
        ports:
          - 5432:5432
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '20'
          cache: 'npm'
          cache-dependency-path: backend/package-lock.json
      
      - name: Install dependencies
        working-directory: ./backend
        run: npm ci
      
      - name: Run linter
        working-directory: ./backend
        run: npm run lint
      
      - name: Run tests
        working-directory: ./backend
        run: npm test
        env:
          DATABASE_URL: postgresql://postgres:postgres@localhost:5432/fckfsh_test
          JWT_SECRET: test-secret
          NODE_ENV: test
      
      - name: Check coverage
        working-directory: ./backend
        run: npm run test:coverage
  
  test-frontend:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '20'
          cache: 'npm'
          cache-dependency-path: frontend/package-lock.json
      
      - name: Install dependencies
        working-directory: ./frontend
        run: npm ci
      
      - name: Run linter
        working-directory: ./frontend
        run: npm run lint
      
      - name: Run tests
        working-directory: ./frontend
        run: npm test
      
      - name: Build
        working-directory: ./frontend
        run: npm run build
```

### Rationale
- **Parallel jobs**: Backend and frontend test simultaneously
- **PostgreSQL service**: Tests run against real database
- **Caching**: Faster builds (cache node_modules)
- **Matrix strategy**: Can test multiple Node versions (future)

### Jobs Structure
1. **test-backend**:
   - Lint backend code
   - Run backend unit tests
   - Run backend integration tests
   - Check coverage (target: 70%)
   
2. **test-frontend**:
   - Lint frontend code
   - Run frontend unit tests
   - Build frontend
   - Check bundle size (future)

### Alternatives Considered
1. **Jenkins** - Rejected: Self-hosted infrastructure
2. **CircleCI** - Rejected: GitHub Actions integrated
3. **GitLab CI** - Rejected: Not using GitLab
4. **Manual testing** - Rejected: Human error, slow

### Best Practices
- Run on every push and PR
- Fail fast (lint before tests)
- Cache dependencies for speed
- Separate jobs for parallelism
- Use secrets for sensitive data (Sentry DSN, etc.)
- Branch protection: Require passing checks

### Implementation Notes
- Create `.github/workflows/` directory
- Add secrets to GitHub repository settings
- Test workflow with sample PR
- Configure branch protection after pipeline works
- Monitor pipeline execution time (target: <5 minutes)

---

## Summary of Decisions

| Technology | Primary Use | Configuration Location | Deployment Priority |
|-----------|-------------|------------------------|-------------------|
| express-rate-limit | DDoS protection | `server.js` | P0 - Week 1 |
| Helmet.js | Security headers | `server.js` | P0 - Week 1 |
| express-validator | Input validation | Each module's `validation/` | P0 - Week 1 |
| Winston | Structured logging | `config/winston.js` | P1 - Week 2 |
| Sentry | Error tracking | `config/sentry.js`, frontend | P1 - Week 2 |
| Swagger | API documentation | `config/swagger.js` | P1 - Week 3 |
| Prettier | Code formatting | `.prettierrc` | P1 - Week 3 |
| GitHub Actions | CI/CD pipeline | `.github/workflows/ci.yml` | P1 - Week 2 |

**Total Research Effort**: 8 technologies researched  
**Implementation Readiness**: ✅ All technologies selected with clear configuration strategies  
**Next Phase**: data-model.md (infrastructure components model)

