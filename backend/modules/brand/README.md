# Brand Module

## Purpose

The Brand module handles all brand-related functionality including brand creation, member management, and invitation system. This is a business domain module for fashion brand features.

## Structure

```
brand/
├── controllers/         # HTTP request handlers
│   ├── brandController.js
│   ├── brandMemberController.js
│   ├── brandInviteController.js
│   └── index.js
├── services/            # Business logic
│   ├── BrandService.js
│   ├── BrandMemberService.js
│   └── BrandInviteService.js
├── routes/              # Express routes
│   └── brandRoutes.js
├── validation/          # Input validation (TODO)
├── tests/               # Integration tests (TODO)
├── index.js             # Public interface
└── README.md            # This file
```

## Public API

```javascript
const brandModule = require('./modules/brand');

// Brand operations
const brands = await brandModule.getAllBrands();
const brand = await brandModule.getBrandById(brandId);
const newBrand = await brandModule.createBrand(userId, data, logoFile);
await brandModule.updateBrand(brandId, userId, data, logoFile);
await brandModule.deleteBrand(brandId, userId);

// Member operations
const members = await brandModule.getBrandMembers(brandId);
await brandModule.changeMemberRole(memberId, newRole, requesterId);
await brandModule.removeMember(memberId, requesterId);

// Invite operations
await brandModule.inviteUser(brandId, userId, inviterId, role);
await brandModule.sendJoinRequest(brandId, userId);
await brandModule.acceptInvite(inviteId, userId);
await brandModule.rejectInvite(inviteId, userId);

// Routes for server.js
app.use('/api/brands', brandModule.routes);
```

## Dependencies

**Database Models**:
- `Brand` - Brand entities
- `BrandMember` - Member relationships
- `BrandInvite` - Invitations and join requests
- `User` - User accounts
- `File` - Logo files (S3)

**Other Modules**:
- `database` - Data access
- `shared` - Middleware, utilities, errors
- `user` - User balance operations (for brand creation costs)
- `file-storage` - Logo upload to S3

## Endpoints

- `GET /api/brands` - Get all brands
- `GET /api/brands/user` - Get user's brands
- `GET /api/brands/:id` - Get brand by ID
- `POST /api/brands` - Create brand
- `PUT /api/brands/:id` - Update brand
- `DELETE /api/brands/:id` - Delete brand (disband)
- `GET /api/brands/:id/members` - Get brand members
- `PUT /api/brands/member/:memberId/role` - Change member role
- `DELETE /api/brands/member/:memberId` - Remove member
- `POST /api/brands/invite` - Send invitation
- `POST /api/brands/:id/join` - Send join request
- `PUT /api/brands/invite/:id/accept` - Accept invite
- `DELETE /api/brands/invite/:id/reject` - Reject invite

## Migration Order

**Status**: ✅ Phase 3a - Complete

**Dependencies**: Database, Shared, User, File Storage, Auth modules

**Migrated**: 2025-10-15

---

**Created**: 2025-10-15  
**Module Version**: 1.0.0  
**Migration Phase**: Phase 3a (Business Features)

