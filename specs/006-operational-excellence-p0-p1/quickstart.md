# Quickstart: Operational Excellence Validation

**Feature**: Operational Excellence - P0 Critical & P1 High Priority  
**Date**: 2025-10-16  
**Purpose**: Validate P0 security hardening and P1 operational improvements

---

## Prerequisites

**Environment Setup:**
- Node.js 20.x installed
- PostgreSQL 14.x running
- Backend and frontend code cloned
- Dependencies installed (`npm install`)
- `.env` file configured with all secrets

**Required Environment Variables:**
```bash
# Backend .env
DATABASE_URL=postgresql://user:password@localhost:5432/fckfsh
JWT_SECRET=your-rotated-secret
S3_ACCESS_KEY_ID=your-rotated-key
S3_SECRET_ACCESS_KEY=your-rotated-secret
TELEGRAM_BOT_TOKEN=your-rotated-token
SENTRY_DSN=your-sentry-dsn
NODE_ENV=development
LOG_LEVEL=debug

# Frontend .env
VITE_API_URL=http://localhost:3001
VITE_SENTRY_DSN=your-sentry-dsn
```

---

## Scenario 1: P0 Security - Rate Limiting (CRITICAL)

### Objective
Verify rate limiting blocks excessive requests while allowing legitimate traffic.

### Steps

1. **Start backend server:**
   ```bash
   cd backend
   npm run dev
   ```

2. **Test normal request (should succeed):**
   ```bash
   curl -X GET http://localhost:3001/api/brands
   ```
   
   **Expected**: 200 OK, list of brands returned
   
   **Expected Headers**:
   ```
   RateLimit-Limit: 100
   RateLimit-Remaining: 99
   RateLimit-Reset: <timestamp>
   ```

3. **Test rapid requests (simulate attack):**
   ```bash
   # Send 101 requests in quick succession
   for i in {1..101}; do
     curl -X GET http://localhost:3001/api/brands
   done
   ```
   
   **Expected**: 
   - First 100 requests: 200 OK
   - 101st request: 429 Too Many Requests
   
   **Expected Response (429)**:
   ```json
   {
     "error": "Too many requests from this IP, please try again later.",
     "retryAfter": 900
   }
   ```
   
   **Expected Headers (429)**:
   ```
   RateLimit-Limit: 100
   RateLimit-Remaining: 0
   RateLimit-Reset: <timestamp>
   Retry-After: 900
   ```

4. **Test auth endpoint rate limiting (stricter):**
   ```bash
   # Send 6 failed login attempts
   for i in {1..6}; do
     curl -X POST http://localhost:3001/api/auth/login \
       -H "Content-Type: application/json" \
       -d '{"username":"test","password":"wrong"}'
   done
   ```
   
   **Expected**:
   - First 5 requests: 401 Unauthorized (wrong password)
   - 6th request: 429 Too Many Requests (rate limited)

5. **Test health check bypass:**
   ```bash
   # Send many health check requests
   for i in {1..200}; do
     curl -X GET http://localhost:3001/health
   done
   ```
   
   **Expected**: All requests succeed (200 OK), no rate limiting

### Validation Criteria
- ✅ Rate limiting applies to API endpoints
- ✅ Health check endpoint bypasses rate limiting
- ✅ Auth endpoints have stricter limits (5 vs 100)
- ✅ Rate limit headers present in responses
- ✅ 429 status returned when limit exceeded
- ✅ Retry-After header guides client

---

## Scenario 2: P0 Security - Security Headers (CRITICAL)

### Objective
Verify Helmet.js applies security headers to protect against XSS, clickjacking, etc.

### Steps

1. **Test security headers presence:**
   ```bash
   curl -I http://localhost:3001/api/brands
   ```
   
   **Expected Headers**:
   ```
   X-Frame-Options: DENY
   X-Content-Type-Options: nosniff
   X-XSS-Protection: 1; mode=block
   Strict-Transport-Security: max-age=15552000; includeSubDomains
   Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; ...
   Referrer-Policy: no-referrer
   ```

2. **Test CSP allows S3 images:**
   ```bash
   # Frontend should load S3 images without CSP violations
   curl -X GET http://localhost:3001/api/files/123
   ```
   
   **Expected**: Pre-signed S3 URL returned, CSP allows loading

3. **Test iframe embedding blocked:**
   Create `test.html`:
   ```html
   <!DOCTYPE html>
   <html>
   <body>
     <iframe src="http://localhost:3001/api-docs"></iframe>
   </body>
   </html>
   ```
   
   Open in browser.
   
   **Expected**: Browser console shows: `Refused to display ... in a frame because it set 'X-Frame-Options' to 'deny'.`

4. **Test MIME sniffing prevention:**
   ```bash
   # Try to serve a text file as JavaScript
   curl -H "Accept: application/javascript" \
        http://localhost:3001/api/brands
   ```
   
   **Expected**: Content-Type remains `application/json`, X-Content-Type-Options: nosniff prevents browser from reinterpreting

### Validation Criteria
- ✅ All security headers present
- ✅ CSP allows necessary resources (S3, Telegram)
- ✅ CSP blocks unauthorized resources
- ✅ Iframe embedding blocked (X-Frame-Options: DENY)
- ✅ MIME sniffing prevented
- ✅ HTTPS enforced (Strict-Transport-Security)

---

## Scenario 3: P0 Security - Input Validation (CRITICAL)

### Objective
Verify input validation rejects malicious inputs and returns specific error messages.

### Steps

1. **Test SQL injection attempt (should be blocked):**
   ```bash
   curl -X POST http://localhost:3001/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{"username":"admin'\'' OR '\''1'\''='\''1","password":"anything"}'
   ```
   
   **Expected**: 400 Bad Request
   ```json
   {
     "errors": [
       {
         "msg": "Username can only contain letters, numbers, and underscores",
         "param": "username",
         "location": "body"
       }
     ]
   }
   ```

2. **Test XSS attempt (should be blocked):**
   ```bash
   curl -X POST http://localhost:3001/api/brands \
     -H "Content-Type: application/json" \
     -H "Authorization: Bearer <token>" \
     -d '{"name":"<script>alert(\"XSS\")</script>","description":"Test"}'
   ```
   
   **Expected**: 400 Bad Request, validation error for special characters

3. **Test invalid data types:**
   ```bash
   # String instead of number for quantity
   curl -X POST http://localhost:3001/api/shop/purchase \
     -H "Content-Type: application/json" \
     -H "Authorization: Bearer <token>" \
     -d '{"itemId":123,"quantity":"abc"}'
   ```
   
   **Expected**: 400 Bad Request
   ```json
   {
     "errors": [
       {
         "msg": "Quantity must be a positive integer",
         "param": "quantity",
         "location": "body"
       }
     ]
   }
   ```

4. **Test length violations:**
   ```bash
   # Username too short (< 3 chars)
   curl -X POST http://localhost:3001/api/auth/register \
     -H "Content-Type: application/json" \
     -d '{"username":"ab","password":"12345678"}'
   ```
   
   **Expected**: 400 Bad Request, "Username must be 3-50 characters"

5. **Test valid input (should succeed):**
   ```bash
   curl -X POST http://localhost:3001/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{"username":"testuser","password":"ValidPass123"}'
   ```
   
   **Expected**: 200 OK, JWT token returned

### Validation Criteria
- ✅ SQL injection attempts blocked
- ✅ XSS attempts blocked
- ✅ Invalid data types rejected
- ✅ Length constraints enforced
- ✅ Specific error messages returned
- ✅ Valid inputs accepted

---

## Scenario 4: P0 Testing - Integration Tests Pass (CRITICAL)

### Objective
Verify integration tests cover critical paths and achieve 70% backend coverage.

### Steps

1. **Run auth module integration tests:**
   ```bash
   cd backend
   npm test -- tests/integration/auth.integration.test.js
   ```
   
   **Expected Output**:
   ```
   PASS tests/integration/auth.integration.test.js
     Auth Integration
       ✓ POST /api/auth/login - successful login (234ms)
       ✓ POST /api/auth/login - invalid credentials (123ms)
       ✓ POST /api/auth/refresh - refresh token (156ms)
       ✓ POST /api/auth/logout - logout (89ms)
   
   Tests: 4 passed, 4 total
   ```

2. **Run brand module integration tests:**
   ```bash
   npm test -- tests/integration/brand.integration.test.js
   ```
   
   **Expected Tests**:
   - Create brand (success)
   - Create brand (validation errors)
   - Invite member (success)
   - Invite member (brand not found)
   - Accept invitation (success)

3. **Run shop module integration tests:**
   ```bash
   npm test -- tests/integration/shop.integration.test.js
   ```
   
   **Expected Tests**:
   - Purchase item (success)
   - Purchase item (insufficient balance)
   - Purchase item (item not available)
   - Transaction history retrieval

4. **Run show module integration tests:**
   ```bash
   npm test -- tests/integration/show.integration.test.js
   ```
   
   **Expected Tests**:
   - Participate in show (success)
   - Participate in show (already participated)
   - Vote for participant (success)
   - Vote (show not active)

5. **Run file-storage module integration tests:**
   ```bash
   npm test -- tests/integration/file-storage.integration.test.js
   ```
   
   **Expected Tests**:
   - Upload file to S3 (success)
   - Upload file (invalid MIME type)
   - Upload file (exceeds size limit)
   - Generate pre-signed URL (success)
   - Batch pre-signed URLs (success)

6. **Check overall test coverage:**
   ```bash
   npm run test:coverage
   ```
   
   **Expected Output**:
   ```
   ----------------------|---------|----------|---------|---------|
   File                  | % Stmts | % Branch | % Funcs | % Lines |
   ----------------------|---------|----------|---------|---------|
   All files             |   72.34 |    68.12 |   75.45 |   71.89 |
   ----------------------|---------|----------|---------|---------|
   
   Coverage: 72% statements (target: 70%) ✓
   ```

### Validation Criteria
- ✅ All 5 critical modules have integration tests
- ✅ Each test suite covers success and failure cases
- ✅ Overall backend coverage ≥70%
- ✅ Tests run against real PostgreSQL database
- ✅ Tests are independent (can run in any order)

---

## Scenario 5: P1 Operations - CI/CD Pipeline Runs on PR

### Objective
Verify GitHub Actions CI/CD pipeline runs automatically on pull requests.

### Steps

1. **Create test branch:**
   ```bash
   git checkout -b test/ci-cd-validation
   ```

2. **Make a small change:**
   ```bash
   echo "// Test change" >> backend/server.js
   git add backend/server.js
   git commit -m "test(ci): validate CI/CD pipeline"
   ```

3. **Push to GitHub:**
   ```bash
   git push origin test/ci-cd-validation
   ```

4. **Create Pull Request on GitHub:**
   - Navigate to repository
   - Click "New Pull Request"
   - Select `test/ci-cd-validation` → `dev`
   - Click "Create Pull Request"

5. **Wait for CI/CD pipeline:**
   GitHub Actions tab shows:
   ```
   ✓ test-backend (2m 34s)
     - Lint backend      ✓ (23s)
     - Test backend      ✓ (1m 45s)
     - Check coverage    ✓ (26s)
   
   ✓ test-frontend (1m 12s)
     - Lint frontend     ✓ (18s)
     - Test frontend     ✓ (34s)
     - Build frontend    ✓ (20s)
   ```

6. **Verify branch protection:**
   - Try to merge PR without CI passing
   
   **Expected**: "Merge blocked: CI checks must pass"

7. **Test failing CI (intentional):**
   ```bash
   # Add syntax error
   echo "const broken = " >> backend/server.js
   git add backend/server.js
   git commit -m "test(ci): verify failing checks block merge"
   git push
   ```
   
   **Expected**: CI fails, merge blocked

### Validation Criteria
- ✅ CI/CD runs automatically on PR creation
- ✅ Backend job lints, tests, checks coverage
- ✅ Frontend job lints, tests, builds
- ✅ Jobs run in parallel (<5 minutes total)
- ✅ Passing checks required for merge
- ✅ Failing checks block merge

---

## Scenario 6: P1 Operations - Errors Captured in Sentry

### Objective
Verify Sentry captures backend and frontend errors with full context.

### Steps

1. **Test backend error capture:**
   ```bash
   # Trigger intentional error
   curl -X GET http://localhost:3001/api/test-error
   ```
   
   **Expected**:
   - Error logged to Winston
   - Error captured by Sentry
   - Sentry dashboard shows new error

2. **Check Sentry dashboard:**
   - Navigate to Sentry project
   - View "Issues" tab
   
   **Expected Issue Details**:
   ```
   Error: Test error for Sentry validation
   
   Stack Trace:
     at testErrorController (backend/controllers/testController.js:42:11)
     at Layer.handle (express/lib/router/layer.js:95:5)
     ...
   
   Context:
     - User ID: 42
     - Username: testuser
     - Request: GET /api/test-error
     - Environment: development
     - Server: backend
   
   Breadcrumbs:
     1. User logged in
     2. GET /api/brands (200)
     3. GET /api/test-error (500)
   ```

3. **Test frontend error capture:**
   - Open frontend in browser
   - Click button that triggers error (e.g., "Test Sentry")
   
   **Expected**:
   - Error boundary catches error
   - Error captured by Sentry
   - User sees friendly error message

4. **Check Sentry frontend issue:**
   **Expected Details**:
   ```
   Error: Frontend test error
   
   Stack Trace:
     at TestComponent (frontend/src/features/test/TestComponent.tsx:15:11)
     ...
   
   Context:
     - User ID: 42
     - Browser: Chrome 118
     - OS: Windows 10
     - URL: http://localhost:5173/test
   
   Breadcrumbs:
     1. User clicked button
     2. API call to /api/brands
     3. Error thrown
   ```

5. **Test alerting:**
   - Trigger 10+ errors rapidly
   
   **Expected**: Slack notification (if configured)

### Validation Criteria
- ✅ Backend errors captured with stack trace
- ✅ Frontend errors captured with stack trace
- ✅ User context included (ID, username)
- ✅ Request context included (URL, method)
- ✅ Breadcrumbs show user actions
- ✅ Errors grouped by fingerprint
- ✅ Alerting works for high-volume errors

---

## Scenario 7: P1 Operations - API Documentation Accessible

### Objective
Verify Swagger UI displays complete API documentation for all 200 endpoints.

### Steps

1. **Access Swagger UI:**
   ```bash
   # Open in browser
   http://localhost:3001/api-docs
   ```
   
   **Expected**: Swagger UI loads with FCKFSH API documentation

2. **Verify endpoint coverage:**
   **Expected Tags** (10 total):
   - Authentication (10 endpoints)
   - Users (15 endpoints)
   - Brands (20 endpoints)
   - Shop (12 endpoints)
   - Shows (18 endpoints)
   - Files (8 endpoints)
   - News (15 endpoints)
   - Items (20 endpoints)
   - Trading (15 endpoints)
   - Administration (25 endpoints)

3. **Test endpoint documentation quality:**
   Expand `POST /api/auth/login`:
   
   **Expected Details**:
   - Summary: "User login"
   - Description: Comprehensive explanation
   - Request body schema (username, password)
   - Response schemas (200, 400, 401, 429)
   - Example requests/responses
   - Security: Bearer token required (No for login)

4. **Test "Try it out" functionality:**
   - Click "Try it out" on `GET /api/brands`
   - Enter JWT token in "Authorize" (if required)
   - Click "Execute"
   
   **Expected**:
   - Request sent to backend
   - Response displayed (200 OK, list of brands)
   - Response headers shown

5. **Verify authentication documentation:**
   - Click "Authorize" button
   - Enter JWT token: `Bearer <token>`
   - Click "Authorize"
   
   **Expected**: Token saved, all authenticated endpoints now testable

6. **Check schema definitions:**
   - Scroll to "Schemas" section
   
   **Expected Schemas**:
   - User
   - Brand
   - Item
   - Shop
   - Show
   - News
   - Error
   - (All business entities)

### Validation Criteria
- ✅ Swagger UI accessible at /api-docs
- ✅ All 200 endpoints documented
- ✅ Endpoints grouped by 10 tags (modules)
- ✅ Each endpoint has request/response schemas
- ✅ "Try it out" works for all endpoints
- ✅ Authentication documented (Bearer token)
- ✅ All schemas defined

---

## Scenario 8: P1 Operations - Code Formatted with Prettier

### Objective
Verify Prettier formats code consistently across backend and frontend.

### Steps

1. **Check formatting status:**
   ```bash
   # Backend
   cd backend
   npx prettier --check "**/*.js"
   
   # Frontend
   cd frontend
   npx prettier --check "src/**/*.{ts,tsx}"
   ```
   
   **Expected**: "All matched files use Prettier code style!"

2. **Test formatting fix:**
   ```bash
   # Create unformatted file
   cat > backend/test-format.js << 'EOF'
   const x={a:1,b:2};
   function test(  ){
   return x;
   }
   EOF
   
   # Run Prettier
   npx prettier --write backend/test-format.js
   ```
   
   **Expected Output** (formatted):
   ```javascript
   const x = { a: 1, b: 2 };
   function test() {
     return x;
   }
   ```

3. **Verify CI/CD checks formatting:**
   ```bash
   # Add unformatted file
   echo "const x={a:1};" > backend/unformatted.js
   git add backend/unformatted.js
   git commit -m "test(prettier): verify CI checks formatting"
   git push
   ```
   
   **Expected**: CI fails with "Code style issues found"

4. **Test editor integration:**
   - Open any `.js` or `.ts` file
   - Add unformatted code: `const x={a:1};`
   - Save file (if format-on-save enabled)
   
   **Expected**: Code automatically formatted to `const x = { a: 1 };`

5. **Verify entire codebase formatted:**
   ```bash
   # Count unformatted files
   cd backend
   npx prettier --check "**/*.js" | grep -c "\.js$"
   ```
   
   **Expected**: 0 (all files formatted)

### Validation Criteria
- ✅ All backend files formatted (500 files)
- ✅ All frontend files formatted (300 files)
- ✅ Prettier check passes in CI/CD
- ✅ Unformatted code fails CI check
- ✅ Editor integration works (format-on-save)
- ✅ Consistent style across codebase

---

## Scenario 9: P0 Security - Credentials Rotated

### Objective
Verify all credentials have been rotated and old credentials removed from Git history.

### Steps

1. **Check current credentials:**
   ```bash
   # Verify new credentials in .env
   cat backend/.env | grep -E "(DATABASE_URL|JWT_SECRET|S3_ACCESS_KEY_ID|TELEGRAM_BOT_TOKEN)"
   ```
   
   **Expected**: All values different from previous .env

2. **Test database connection with new credentials:**
   ```bash
   cd backend
   node -e "
   require('dotenv').config();
   const { sequelize } = require('./modules/database');
   sequelize.authenticate()
     .then(() => console.log('Database connected with new credentials'))
     .catch(err => console.error('Connection failed:', err));
   "
   ```
   
   **Expected**: "Database connected with new credentials"

3. **Test S3 with new credentials:**
   ```bash
   curl -X POST http://localhost:3001/api/files/upload \
     -H "Authorization: Bearer <token>" \
     -F "file=@test-image.jpg" \
     -F "category=avatars"
   ```
   
   **Expected**: 200 OK, file uploaded to S3 successfully

4. **Test JWT with new secret:**
   ```bash
   # Login to get new token
   curl -X POST http://localhost:3001/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{"username":"testuser","password":"ValidPass123"}'
   ```
   
   **Expected**: New JWT token generated with new secret

5. **Verify old credentials removed from Git:**
   ```bash
   # Search Git history for old credentials
   git log --all --full-history --source --pickaxe-all -S "old-database-password"
   ```
   
   **Expected**: No results (old credentials removed)

6. **Check .env.example:**
   ```bash
   cat backend/.env.example
   ```
   
   **Expected**:
   ```
   DATABASE_URL=postgresql://user:password@localhost:5432/fckfsh
   JWT_SECRET=your-secret-here
   S3_ACCESS_KEY_ID=your-key-here
   S3_SECRET_ACCESS_KEY=your-secret-here
   TELEGRAM_BOT_TOKEN=your-token-here
   ```
   (Placeholder values, not actual secrets)

### Validation Criteria
- ✅ All credentials rotated (DB, S3, JWT, Telegram)
- ✅ System works with new credentials
- ✅ Old credentials removed from Git history
- ✅ .env.example has placeholder values only
- ✅ .env in .gitignore (not committed)

---

## Scenario 10: P1 Operations - Structured Logging Active

### Objective
Verify Winston replaces console.log with structured JSON logging.

### Steps

1. **Check log files created:**
   ```bash
   ls -lh backend/logs/
   ```
   
   **Expected**:
   ```
   combined.log    (5.2 MB)
   error.log       (1.1 MB)
   ```

2. **Trigger log entries:**
   ```bash
   # Make some API calls
   curl http://localhost:3001/api/brands
   curl http://localhost:3001/api/users/42
   ```

3. **Check combined.log format:**
   ```bash
   tail -n 5 backend/logs/combined.log | jq
   ```
   
   **Expected Output**:
   ```json
   {
     "timestamp": "2025-10-16T14:23:45.123Z",
     "level": "info",
     "service": "fckfsh-backend",
     "module": "brand",
     "operation": "getBrands",
     "userId": null,
     "duration_ms": 45,
     "status": "success",
     "message": "Retrieved brands list"
   }
   ```

4. **Trigger error and check error.log:**
   ```bash
   # Trigger error
   curl http://localhost:3001/api/test-error
   
   # Check error log
   tail -n 1 backend/logs/error.log | jq
   ```
   
   **Expected**:
   ```json
   {
     "timestamp": "2025-10-16T14:24:12.456Z",
     "level": "error",
     "service": "fckfsh-backend",
     "module": "test",
     "operation": "testError",
     "error": "Test error message",
     "stack": "Error: Test error...",
     "message": "Error occurred in test endpoint"
   }
   ```

5. **Verify no console.log in production:**
   ```bash
   # Search for console.log in backend
   grep -r "console\.log" backend/modules/
   ```
   
   **Expected**: No matches (all replaced with logger)

6. **Test log levels:**
   ```bash
   # Set LOG_LEVEL=error in .env
   # Restart server
   # Make API call
   curl http://localhost:3001/api/brands
   ```
   
   **Expected**: No "info" logs written (only errors)

### Validation Criteria
- ✅ Winston configured with JSON format
- ✅ Logs written to combined.log and error.log
- ✅ Structured log format (timestamp, level, module, operation)
- ✅ No console.log remaining in codebase
- ✅ Log levels work correctly
- ✅ Log rotation prevents disk fill

---

## Summary Checklist

### P0 Security (Week 1)
- [ ] Scenario 1: Rate limiting blocks excessive requests
- [ ] Scenario 2: Security headers prevent XSS/clickjacking
- [ ] Scenario 3: Input validation blocks malicious inputs
- [ ] Scenario 4: Integration tests achieve 70% coverage
- [ ] Scenario 9: Credentials rotated and removed from Git

### P1 Operations (Weeks 2-3)
- [ ] Scenario 5: CI/CD pipeline runs on PR
- [ ] Scenario 6: Errors captured in Sentry
- [ ] Scenario 7: API documentation accessible
- [ ] Scenario 8: Code formatted with Prettier
- [ ] Scenario 10: Structured logging active

### Success Criteria
- ✅ 0 credentials in Git history
- ✅ 100% API endpoints have rate limiting
- ✅ 100% API endpoints have security headers
- ✅ 100% user inputs validated
- ✅ 70% backend test coverage
- ✅ 100% CI/CD adoption (all PRs tested)
- ✅ 100% errors tracked (Sentry)
- ✅ 100% API endpoints documented (Swagger)
- ✅ 0 console.log usage (100% Winston)
- ✅ 100% code formatted (Prettier)

**Total Validation Time**: ~4 hours (all scenarios)  
**Validation Environment**: Development (localhost)  
**Production Deployment**: After all scenarios pass

---

**Next Phase**: tasks.md (task breakdown for implementation)

