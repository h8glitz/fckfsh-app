# Telegram WebApp Authentication Security

## Overview

This document describes the secure Telegram Mini App authentication implementation using HMAC-SHA256 signature verification.

**Related:** FR-078 (System MUST validate Telegram WebApp init data for security)

## Security Flow

### 1. Frontend (Telegram Mini App)

When user opens the Mini App, Telegram provides cryptographically signed data:

```javascript
// ✅ SECURE: Use initData (signed with HMAC)
const initData = window.Telegram.WebApp.initData;

// ❌ INSECURE: Never use initDataUnsafe (can be forged)
const unsafeData = window.Telegram.WebApp.initDataUnsafe; // DON'T USE!
```

**Frontend sends:**
```javascript
POST /api/auth/telegram-login
{
  "initData": "user=%7B%22id%22%3A123...&auth_date=1234567890&hash=abc123..."
}
```

### 2. Backend Validation

The backend validates the signature using `telegramAuthMiddleware`:

```javascript
// backend/modules/shared/middlewares/telegramAuthMiddleware.js

1. Extract hash from initData
2. Remove hash from parameters
3. Sort parameters alphabetically
4. Create data-check-string
5. Derive secret key: HMAC-SHA256('WebAppData', BOT_TOKEN)
6. Calculate hash: HMAC-SHA256(secret_key, data-check-string)
7. Compare hashes using constant-time comparison
8. Check auth_date freshness (< 24 hours)
9. If valid, extract user data and attach to req.telegramUser
```

### 3. Controller Processing

```javascript
// backend/modules/auth/controllers/authController.js

exports.telegramLogin = async (req, res) => {
  // req.telegramUser contains validated data
  const { telegramId, username, firstName } = req.telegramUser;
  
  // Login or create user with verified data
  const { user, token } = await authService.loginWithTelegram({
    telegramId,
    username,
    firstName,
    // ... other fields
  });
  
  res.json({ user, token });
};
```

## Security Features

### ✅ Protection Against

1. **User Impersonation** - Cannot fake another user's telegram ID
2. **Data Tampering** - Any modification to user data invalidates the signature
3. **Replay Attacks** - Expired initData (>24h) is rejected
4. **Timing Attacks** - Constant-time hash comparison

### ⚠️ Backward Compatibility

Legacy flow (without initData) is temporarily supported but will be removed:

```javascript
// Legacy flow (INSECURE - will be deprecated)
POST /api/auth/telegram-login
{
  "telegramId": 123456789,
  "username": "hacker"  // ⚠️ Can be forged!
}
```

**Migration Plan:**
1. ✅ Phase 1: Both flows accepted (current)
2. 🔜 Phase 2: Log warnings for legacy flow
3. 🔜 Phase 3: Reject legacy flow, require initData

## Implementation Files

### Backend
- `backend/modules/shared/middlewares/telegramAuthMiddleware.js` - HMAC validation middleware
- `backend/modules/auth/routes/authRoutes.js` - Applied middleware to /telegram-login
- `backend/modules/auth/controllers/authController.js` - Uses req.telegramUser from middleware
- `backend/tests/integration/auth.integration.test.js` - Security tests

### Frontend
- `frontend/src/services/api.js` - Sends initData instead of raw user data
- `frontend/src/shared/api/auth.ts` - TypeScript implementation

## Configuration

### Environment Variables

```bash
# .env
TELEGRAM_BOT_TOKEN=123456:ABC-DEF1234ghIkl-zyx57W2v1u123ew11  # Required for HMAC
```

**⚠️ CRITICAL:** Keep `TELEGRAM_BOT_TOKEN` secret. Never commit to git!

## Testing

### Unit Tests

```bash
# Run auth integration tests
cd backend
npm test -- auth.integration.test.js
```

### Test Scenarios

1. ✅ Valid HMAC signature → 200 OK
2. ✅ Invalid HMAC signature → 401 Unauthorized
3. ✅ Missing initData → 400 Bad Request
4. ✅ Expired initData (>24h) → 401 Unauthorized
5. ✅ Tampered user data → 401 Unauthorized
6. ✅ Legacy flow (backward compatibility) → 200 OK (with warning)

## Telegram Documentation

- [Validating data received via the Mini App](https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app)
- [WebApp Authentication](https://core.telegram.org/bots/webapps#initializing-mini-apps)

## Security Audit History

| Date | Vulnerability | Status | Fix |
|------|--------------|--------|-----|
| 2025-10-28 | Missing HMAC validation | ✅ Fixed | Implemented telegramAuthMiddleware |
| 2025-10-28 | Using initDataUnsafe | ✅ Fixed | Frontend now sends initData |

## Migration Checklist

- [x] Create HMAC validation middleware
- [x] Apply middleware to /telegram-login endpoint
- [x] Update authController to use validated data
- [x] Update frontend to send initData
- [x] Add integration tests for signature validation
- [x] Document security implementation
- [ ] Monitor legacy flow usage
- [ ] Set deprecation date for legacy flow
- [ ] Remove legacy flow support

## Support

For questions or security concerns:
- Review this documentation
- Check test cases in `auth.integration.test.js`
- See Telegram's official documentation
- Create issue with `security` label











