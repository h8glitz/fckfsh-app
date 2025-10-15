# Auth Module

## Purpose

The Auth module handles authentication and authorization for the application. It supports Telegram OAuth, JWT token generation and verification, and user session management.

## Structure

```
auth/
├── controllers/         # HTTP request handlers
│   └── authController.js
├── services/            # Business logic
│   └── authService.js
├── routes/              # Express routes
│   └── authRoutes.js
├── validation/          # Input validation
│   └── authValidation.js
├── tests/               # Integration tests
│   └── auth.integration.test.js
├── index.js             # Public interface
└── README.md            # This file
```

## Public API

```javascript
const authModule = require('./modules/auth');

// Service functions
const { user, token } = await authModule.loginWithTelegram(telegramData);
const profile = await authModule.getUserProfile(userId);
await authModule.updateUserProfile(userId, updateData);
const friends = await authModule.getUserFriends(userId);
const token = authModule.generateToken(user);
const payload = authModule.verifyToken(token);

// Routes for server.js
app.use('/api/auth', authModule.routes);
```

## Dependencies

**Database Models**:
- `User` - User accounts and profiles
- `Referral` - Referral tracking
- `File` - Avatar file metadata (S3)

**Other Modules**:
- `database` - Data access
- `shared` - Middleware (authMiddleware), utilities (jwtHelper), file uploads

**External Services**:
- S3StorageService (for avatar uploads)

## Endpoints

### Public Endpoints

- `POST /api/auth/telegram-login` - Login via Telegram
- `POST /api/auth/check-user` - Check if user exists
- `POST /api/auth/logout` - Logout (JWT is stateless, handled client-side)

### Protected Endpoints (require authentication)

- `GET /api/auth/profile` - Get current user profile
- `PUT /api/auth/profile` - Update profile (username, avatar)
- `GET /api/auth/user/:userId` - Get user profile by ID
- `GET /api/auth/friends` - Get user's friends (referrals)

## Usage Examples

### Login with Telegram

```javascript
const response = await fetch('/api/auth/telegram-login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    telegramId: '123456789',
    username: 'testuser',
    firstName: 'Test',
    photoUrl: 'https://example.com/avatar.jpg',
    languageCode: 'en',
    referralCode: 'INVITE123' // Optional
  })
});

const { user, token } = await response.json();
// Store token in localStorage/sessionStorage
```

### Get User Profile

```javascript
const response = await fetch('/api/auth/profile', {
  headers: { 'Authorization': `Bearer ${token}` }
});

const profile = await response.json();
console.log(profile.username, profile.coins, profile.level);
```

### Update Profile

```javascript
const formData = new FormData();
formData.append('username', 'newusername');
formData.append('avatar', avatarFile); // File object

const response = await fetch('/api/auth/profile', {
  method: 'PUT',
  headers: { 'Authorization': `Bearer ${token}` },
  body: formData
});

const updatedProfile = await response.json();
```

### Get Friends (Referrals)

```javascript
const response = await fetch('/api/auth/friends', {
  headers: { 'Authorization': `Bearer ${token}` }
});

const { friends, referrer, hasReferrals } = await response.json();
```

## Business Logic

### Authentication Flow

1. User initiates Telegram login
2. Server validates Telegram data
3. Check if user exists in database
4. If new user:
   - Create user record
   - Process referral code (if provided)
   - Grant referral bonuses (50 coins to new user, 100 to referrer)
5. If existing user:
   - Update username/photo if changed
6. Check if user is banned
7. Generate JWT token (365 day expiry)
8. Return user data + token

### Referral System

- New users can provide a referral code
- Referral codes are unique per user
- Bonuses:
  - New user: +50 coins
  - Referrer: +100 coins
- Each user can only use one referral code
- Users cannot refer themselves

### Token Management

- JWT tokens expire after 365 days
- Tokens contain: id, telegramId, username, role
- Secret stored in environment variable or auto-generated
- Verification handled by authMiddleware from Shared module

## Migration Order

**Status**: ✅ Phase 2a - Complete

**Dependencies**: Database, Shared modules

**Migrated**: 2025-10-15

## Testing

Run integration tests:

```bash
npm test -- auth
```

Tests cover:
- Telegram login (new users, existing users, referrals)
- User existence check
- Profile retrieval
- Profile updates
- Friends/referrals
- Logout

## Notes

- **First business module**: Auth is the first module to be migrated from the layered architecture
- **JWT is stateless**: Logout is handled client-side by removing the token
- **Referral bonuses**: Automatically credited on successful referral link
- **Avatar storage**: Avatars stored in S3 with pre-signed URLs for access
- **Ban system**: Temporary and permanent bans supported with expiration dates

---

**Created**: 2025-10-15  
**Module Version**: 1.0.0  
**Migration Phase**: Phase 2a (Core Services)

