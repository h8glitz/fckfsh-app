# Admin Module

## Purpose

The Admin module handles all administrative operations including user management, show administration, system statistics, and content moderation. This is an administrative module with strict role-based access control.

## Structure

```
admin/
├── controllers/         # HTTP request handlers
│   ├── adminUserController.js
│   └── adminShowController.js
├── services/            # Business logic
│   ├── adminUserService.js
│   └── adminShowService.js
├── routes/              # Express routes
│   ├── adminRoutes.js
│   └── adminUserRoutes.js
├── tests/               # Integration tests (TODO)
├── index.js             # Public interface
└── README.md            # This file
```

## Public API

```javascript
const adminModule = require('./modules/admin');

// User management
const { users, total, page, totalPages } = await adminModule.getAllUsers(page, limit, filters);
const stats = await adminModule.getUserStats();
const user = await adminModule.banUser(userId, reason);
const user = await adminModule.unbanUser(userId);
await adminModule.deleteUser(userId);
const user = await adminModule.changeUserRole(userId, newRole);
const result = await adminModule.adjustUserBalance(userId, amount, reason);

// Show management
const shows = await adminModule.getAllShows(status);
const show = await adminModule.createShow(showData);
const show = await adminModule.updateShow(showId, updateData);
await adminModule.deleteShow(showId);
const show = await adminModule.activateShow(showId);
const { show, winners } = await adminModule.completeShow(showId);
const stats = await adminModule.getShowStats(showId);

// Routes for server.js
app.use('/api/admin', adminModule.routes);
app.use('/api/admin/users', adminModule.userRoutes);
```

## Dependencies

**Database Models**:
- `User` - User accounts
- `Show` - Fashion shows
- `ShowStage` - Show stages
- `ShowParticipation` - User participation

**Other Modules**:
- `database` - Data access
- `shared` - Middleware (auth, roles, upload)
- `item` - Item management (via routes)
- `news` - News management (via routes)

## Endpoints

### Admin Routes (`/api/admin`)
- `GET /items` - Get all items (moderator+)
- `GET /items/:id` - Get item by ID (moderator+)
- `POST /items` - Create item (moderator+)
- `PUT /items/:id` - Update item (moderator+)
- `DELETE /items/:id` - Delete item (moderator+)
- `GET /news` - Get all news (moderator+)
- `PUT /news/:id/approve` - Approve news (editor+)
- `DELETE /news/:id` - Delete news (moderator+)
- `GET /shows` - Get all shows (admin)
- `POST /shows` - Create show (admin)
- `PUT /shows/:id` - Update show (admin)
- `DELETE /shows/:id` - Delete show (admin)
- `POST /shows/:id/activate` - Activate show (admin)
- `POST /shows/:id/complete` - Complete show (admin)

### Admin User Routes (`/api/admin/users`)
- `GET /` - Get all users (admin)
- `GET /stats` - Get user statistics (admin)
- `POST /:id/ban` - Ban user (admin)
- `POST /:id/unban` - Unban user (admin)
- `DELETE /:id` - Delete user (admin)
- `PUT /:id/role` - Change user role (admin)

## Features

### User Management
- List all users with pagination
- Search and filter users
- User statistics (total, active, banned, admins)
- Ban/unban users with reason
- Delete users
- Change user roles (user, editor, moderator, admin)
- Adjust user balance (admin override)

### Show Administration
- List all shows with participant counts
- Create and configure shows
- Update show details
- Delete shows
- Activate shows
- Complete shows and determine winners
- Show statistics

### Content Moderation
- Approve/reject news articles
- Delete inappropriate content
- Manage items catalog
- Full CRUD operations on all entities

### Role-Based Access Control
- **Admin**: Full access to all operations
- **Moderator**: Item and news management
- **Editor**: News approval
- **User**: No admin access

## Security

- All routes require authentication
- Role-based middleware enforces permissions
- Sensitive operations require admin role
- User self-modification prevented
- Audit logging for critical operations

## Migration Order

**Status**: ✅ Phase 4 - Complete

**Dependencies**: All business modules (Phase 3 complete)

**Last module**: Admin is the final module to be migrated

**Migrated**: 2025-10-16

---

**Created**: 2025-10-16  
**Module Version**: 1.0.0  
**Migration Phase**: Phase 4 (Administrative Features)

