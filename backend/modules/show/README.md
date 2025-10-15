# Show Module

## Purpose

The Show module handles all fashion show functionality including show management, user participation, stage progression, voting system, and leaderboards. This is a business domain module for fashion show events.

## Structure

```
show/
├── controllers/         # HTTP request handlers
│   └── showController.js
├── services/            # Business logic
│   ├── showService.js
│   └── showStageService.js
├── routes/              # Express routes
│   └── showRoutes.js
├── tests/               # Integration tests (TODO)
├── index.js             # Public interface
└── README.md            # This file
```

## Public API

```javascript
const showModule = require('./modules/show');

// Show operations
const shows = await showModule.getAllShows(status);
const show = await showModule.getShowById(showId);
const { participation, created } = await showModule.participate(showId, userId);
const leaderboard = await showModule.getLeaderboard(showId, limit);

// Stage operations
const stages = await showModule.getStagesByShowId(showId);
const currentStage = await showModule.getCurrentStage(showId);
const nextStage = await showModule.completeStage(stageId);
const participation = await showModule.submitVote(stageId, userId, participationId, score);

// Routes for server.js
app.use('/api/shows', showModule.routes);
```

## Dependencies

**Database Models**:
- `Show` - Fashion shows
- `ShowParticipation` - User participation records
- `ShowStage` - Show stage progression
- `User` - User accounts
- `Brand` - Brand association
- `Transaction` - Show entry fees
- `File` - Show scenario files (S3)

**Other Modules**:
- `database` - Data access
- `shared` - Middleware (auth)
- `brand` - Brand shows
- `file-storage` - Scenario file uploads

## Endpoints

- `GET /api/shows` - Get all shows (requires auth)
- `POST /api/shows/:id/start` - Start show participation (requires auth)
- `GET /api/shows/:id/participation` - Get participation status (requires auth)
- `POST /api/shows/:id/stage/complete` - Complete current stage (requires auth)
- `GET /api/shows/:id/leaderboard` - Get leaderboard (requires auth)
- `POST /api/shows/:id/vote` - Submit vote (requires auth)

## Features

### Show Management
- Create and manage fashion shows
- Show status (pending, active, completed)
- Brand-associated shows
- Entry fee support
- Scenario file management (S3)

### Participation System
- User participation tracking
- Join/leave shows
- Participation status
- Entry fee handling

### Stage Progression
- Multi-stage show flow
- Sequential stage activation
- Stage completion tracking
- Stage-specific requirements

### Voting & Scoring
- User voting system
- Score accumulation
- Real-time leaderboards
- Winner determination

### Leaderboards
- Top participants ranking
- Score-based sorting
- Limited result sets
- Participation statistics

## Migration Order

**Status**: ✅ Phase 3e - Complete

**Dependencies**: Brand module (for brand-associated shows)

**Can run in parallel with**: Item, Shop, News (different files)

**Migrated**: 2025-10-15

---

**Created**: 2025-10-15  
**Module Version**: 1.0.0  
**Migration Phase**: Phase 3e (Business Features)

