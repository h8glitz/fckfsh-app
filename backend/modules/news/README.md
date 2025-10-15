# News Module

## Purpose

The News module handles all news/blog functionality including article management, likes, views, comments, and approval workflow. This is a business domain module for content management features.

## Structure

```
news/
├── controllers/         # HTTP request handlers
│   ├── newsController.js
│   └── commentController.js
├── services/            # Business logic
│   ├── newsService.js
│   └── commentService.js
├── routes/              # Express routes
│   └── newsRoutes.js
├── tests/               # Integration tests (TODO)
├── index.js             # Public interface
└── README.md            # This file
```

## Public API

```javascript
const newsModule = require('./modules/news');

// News operations
const news = await newsModule.getAllNews(limit, offset, includeUnapproved);
const newsItem = await newsModule.getNewsById(newsId);
const liked = await newsModule.likeNews(newsId, userId);
const unliked = await newsModule.unlikeNews(newsId, userId);
await newsModule.recordView(newsId, userId);
await newsModule.approveNews(newsId);
await newsModule.deleteNews(newsId);

// Comment operations
const comments = await newsModule.getCommentsByNewsId(newsId, limit, offset);
const comment = await newsModule.createComment(newsId, userId, text);
await newsModule.deleteComment(commentId, userId);
await newsModule.deleteCommentAdmin(commentId);

// Routes for server.js
app.use('/api/news', newsModule.routes);
```

## Dependencies

**Database Models**:
- `News` - News articles
- `NewsNoApprove` - Unapproved news queue
- `NewsLike` - User likes on news
- `NewsView` - News view tracking
- `Comment` - News comments
- `User` - User accounts
- `Brand` - Brand association
- `File` - News images (S3)

**Other Modules**:
- `database` - Data access
- `shared` - Middleware (auth, optional auth, upload)
- `file-storage` - S3 image upload

## Endpoints

- `GET /api/news` - Get all approved news (optional auth)
- `GET /api/news/:id` - Get news by ID (optional auth)
- `POST /api/news` - Create news (requires auth)
- `PUT /api/news/:id` - Update news (requires auth)
- `DELETE /api/news/:id` - Delete news (requires auth)
- `POST /api/news/:id/like` - Like news (requires auth)
- `DELETE /api/news/:id/like` - Unlike news (requires auth)
- `POST /api/news/:id/view` - Record view (optional auth)
- `GET /api/news/:id/comments` - Get comments
- `POST /api/news/:id/comments` - Add comment (requires auth)
- `DELETE /api/news/comments/:id` - Delete comment (requires auth)

## Features

### News Management
- Create, read, update, delete news articles
- News approval workflow
- Image upload to S3
- Brand association
- Author tracking

### Engagement Features
- Like/unlike news
- View tracking
- Comment system
- Engagement analytics

### Comment System
- Nested comments on news
- Comment moderation
- User comment management
- Admin comment deletion

### Content Moderation
- Approval workflow for new news
- Admin news management
- NewsNoApprove queue for pending items

## Migration Order

**Status**: ✅ Phase 3d - Complete

**Dependencies**: Database, Shared, File Storage modules

**Can run in parallel with**: Brand, Item, Shop (different files)

**Migrated**: 2025-10-15

---

**Created**: 2025-10-15  
**Module Version**: 1.0.0  
**Migration Phase**: Phase 3d (Business Features)

