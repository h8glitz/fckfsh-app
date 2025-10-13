# Data Model: FCKFSH Platform

**Feature**: 001-fckfsh-fck-fashion  
**Phase**: 1 - Design & Contracts  
**Date**: 2025-10-01  
**Source**: Extracted from spec.md and DATABASE-STRUCTURE.md

---

## Entity Relationship Overview

```
User ←→ UserItem ←→ Item
  ↓         ↓         ↓
Friend   Exchange  Shop
  ↓         ↓
Brand ←→ BrandMember
  ↓
News → NewsLike, NewsView, Comment
  ↓
Show → ShowStage → ShowParticipation
  ↓
Trade → TradeItem
  ↓
Transaction
  ↓
Referral
```

---

## Core Entities

### 1. User

**Description:** Platform user authenticated via Telegram OAuth

**Attributes:**
| Field | Type | Constraints | Default | Description |
|-------|------|-------------|---------|-------------|
| `id` | INTEGER | PRIMARY KEY, AUTO_INCREMENT | - | Unique identifier |
| `telegramId` | STRING | INDEXED, UNIQUE | - | Telegram user ID |
| `username` | STRING | NOT NULL, INDEXED | - | Display name |
| `avatar` | STRING | - | '/avatars/default.png' | Avatar image path |
| `coins` | INTEGER | - | 100 | Standard currency |
| `donate_coins` | INTEGER | - | 10 | Premium currency |
| `level` | INTEGER | - | 1 | User level |
| `experience` | INTEGER | - | 0 | Experience points |
| `language` | STRING | - | 'ru' | Preferred language (ru/en) |
| `canReceiveTrades` | BOOLEAN | NOT NULL | true | Trade settings flag |
| `isAdmin` | BOOLEAN | NOT NULL | false | Admin role flag |
| `hasSeenWelcomeModal` | BOOLEAN | NOT NULL | false | Onboarding flag |
| `referralCode` | STRING | INDEXED, UNIQUE | - | Unique referral code |
| `referredBy` | INTEGER | FK → User.id | null | Referrer user ID |
| `totalReferralEarnings` | INTEGER | - | 0 | Total earned from referrals |
| `lastReferralPayoutDate` | DATE | - | null | Last referral payout |
| `lastClaimed` | DATE | - | null | Last claim timestamp |
| `lastTyperGame` | DATE | - | null | Typer game cooldown |
| `lastMatchGame` | DATE | - | null | Match game cooldown |
| `lastGemFeverGame` | DATE | - | null | GemFever game cooldown |
| `lastMergeGame` | DATE | - | null | Merge game cooldown |
| `isBanned` | BOOLEAN | - | false | Ban status |
| `banReason` | TEXT | - | null | Ban reason |
| `bannedAt` | DATE | - | null | Ban timestamp |
| `bannedBy` | INTEGER | FK → User.id | null | Admin who banned |
| `banExpiresAt` | DATE | - | null | Ban expiration |
| `createdAt` | DATE | - | NOW() | Account creation |
| `updatedAt` | DATE | - | NOW() | Last update |

**Relationships:**
- `User.id` ← `User.referredBy` (Self-referencing: referral system)
- `User.id` ← `UserItem.userId` (One-to-many: owns items)
- `User.id` ← `BrandMember.userId` (Many-to-many via BrandMember: brand memberships)
- `User.id` ← `Trade.initiatorId | receiverId` (One-to-many: trade participants)
- `User.id` ← `ShowParticipation.userId` (One-to-many: show participations)
- `User.id` ← `NewsLike.userId` (Many-to-many via NewsLike: liked news)
- `User.id` ← `Friend.userId | friendId` (Many-to-many: friendships)

**Validation Rules:**
- `username`: Required, min 3 chars
- `telegramId`: Must be unique, required
- `language`: Must be 'ru' or 'en'
- `coins`, `donate_coins`: Cannot be negative
- `referralCode`: Auto-generated, unique, alphanumeric

**State Transitions:**
```
[Active] → [Banned] (admin action)
[Banned] → [Active] (ban expiration or admin unban)
```

**Indexes:**
- `telegramId` (unique lookup)
- `username` (search)
- `referralCode` (referral link resolution)

---

### 2. Brand

**Description:** Fashion brand community (family system)

**Attributes:**
| Field | Type | Constraints | Default | Description |
|-------|------|-------------|---------|-------------|
| `id` | INTEGER | PRIMARY KEY, AUTO_INCREMENT | - | Unique identifier |
| `name` | STRING | NOT NULL, INDEXED | - | Brand name |
| `description` | TEXT | - | null | Brand description |
| `logo` | STRING | - | '/logos/default.png' | Logo image path |
| `creatorId` | INTEGER | FK → User.id, NOT NULL | - | Creator user ID |
| `membersCount` | INTEGER | - | 1 | Current member count |
| `maxMembers` | INTEGER | - | 10 | **Maximum 10 members (FR-025a)** |
| `rating` | FLOAT | - | 0 | Brand rating |
| `level` | INTEGER | - | 1 | Brand level |
| `experience` | INTEGER | - | 0 | Brand experience |
| `coins` | INTEGER | - | 0 | Brand coins |
| `reputation` | INTEGER | - | 0 | Brand reputation |
| `profitability` | INTEGER | - | 0 | Brand profitability |
| `innovation` | INTEGER | - | 0 | Brand innovation |
| `createdAt` | DATE | - | NOW() | Brand creation |
| `updatedAt` | DATE | - | NOW() | Last update |

**Relationships:**
- `Brand.id` ← `BrandMember.brandId` (One-to-many: members)
- `Brand.id` ← `BrandInvite.brandId` (One-to-many: invitations)
- `Brand.creatorId` → `User.id` (Many-to-one: creator)

**Validation Rules:**
- `name`: Required, min 3 chars, max 50 chars
- `membersCount`: Cannot exceed `maxMembers` (10)
- `creatorId`: Must reference existing user
- `rating`, `level`, `experience`: Cannot be negative

**Business Rules:**
- Creator automatically assigned role "руководитель" (director)
- `membersCount` incremented on member join, decremented on leave
- Brand deleted if all members leave (or configurable behavior)
- Invitations only sent by members with appropriate role

**Indexes:**
- `name` (search, uniqueness check)
- `creatorId` (creator lookup)

---

### 3. BrandMember

**Description:** Junction table for User-Brand many-to-many relationship

**Attributes:**
| Field | Type | Constraints | Default | Description |
|-------|------|-------------|---------|-------------|
| `id` | INTEGER | PRIMARY KEY, AUTO_INCREMENT | - | Unique identifier |
| `userId` | INTEGER | FK → User.id, INDEXED, NOT NULL | - | Member user ID |
| `brandId` | INTEGER | FK → Brand.id, INDEXED, NOT NULL | - | Brand ID |
| `role` | ENUM | - | 'member' | Role in brand |
| `joinedAt` | DATE | - | NOW() | Join timestamp |
| `contribution` | INTEGER | - | 0 | Member contribution |

**Enum Values (`role`):**
- 'руководитель' (director)
- 'креативный директор' (creative director)
- 'дизайнер' (designer)
- 'менеджер' (manager)
- 'admin'
- 'member'

**Relationships:**
- `BrandMember.userId` → `User.id` (Many-to-one)
- `BrandMember.brandId` → `Brand.id` (Many-to-one)

**Validation Rules:**
- Unique `(userId, brandId)` pair (user cannot join same brand twice)
- Brand cannot exceed 10 total members

**Indexes:**
- `userId` (user's brands lookup)
- `brandId` (brand's members lookup)
- Composite `(userId, brandId)` for uniqueness

---

### 4. Item

**Description:** Virtual fashion item

**Attributes:**
| Field | Type | Constraints | Default | Description |
|-------|------|-------------|---------|-------------|
| `id` | INTEGER | PRIMARY KEY, AUTO_INCREMENT | - | Unique identifier |
| `name` | STRING | NOT NULL, INDEXED | - | Item name |
| `description` | TEXT | - | null | Item description |
| `image` | STRING | - | null | Item image path |
| `model3d` | STRING | - | null | 3D model path (GLB) |
| `type` | ENUM | - | 'clothing' | Item type |
| `slot` | ENUM | - | 'none' | Equipment slot |
| `rarity` | ENUM | - | 'common' | Item rarity |
| `price` | INTEGER | - | 0 | Price in coins |
| `isAvailableInShop` | BOOLEAN | - | false | Shop availability |
| `isLimited` | BOOLEAN | - | false | Limited edition flag |
| `totalAvailable` | INTEGER | - | null | Total supply (if limited) |
| `remainingStock` | INTEGER | - | null | Remaining stock |
| `stats` | JSON | - | {} | Item stats (custom) |
| `releaseDate` | DATE | - | null | Release timestamp |
| `createdAt` | DATE | - | NOW() | Creation timestamp |
| `updatedAt` | DATE | - | NOW() | Last update |

**Enum Values:**

**`type`:**
- 'clothing'
- 'accessory'
- 'consumable'
- 'avatar'

**`slot`:**
- 'head', 'face', 'neck', 'chest', 'back', 'arms', 'hands', 'waist', 'legs', 'feet'
- 'full' (full body outfit)
- 'none' (not equippable)

**`rarity`:**
- 'common' (most frequent)
- 'rare'
- 'epic'
- 'legendary'
- 'mythic' (rarest)

**Relationships:**
- `Item.id` ← `UserItem.itemId` (Many-to-many via UserItem: ownership)
- `Item.id` ← `Shop.itemId` (One-to-many: shop listings)
- `Item.id` ← `Exchange.itemId` (One-to-many: exchange listings)

**Validation Rules:**
- `name`: Required, unique
- `price`: Cannot be negative
- `remainingStock` ≤ `totalAvailable` (if limited)
- `model3d`: Must be GLB format (validated on upload)
- `slot`: Must be compatible with `type`

**Business Rules (FR-014 to FR-018):**
- Shop updated every 3 days (cron job)
- Limited items stock decremented on purchase
- No discount system (prices fixed - Shop clarification)

**Indexes:**
- `name` (search)
- `rarity` (filtering)
- `isAvailableInShop` (shop queries)

---

### 5. UserItem

**Description:** Junction table for User-Item ownership

**Attributes:**
| Field | Type | Constraints | Default | Description |
|-------|------|-------------|---------|-------------|
| `id` | INTEGER | PRIMARY KEY, AUTO_INCREMENT | - | Unique identifier |
| `userId` | INTEGER | FK → User.id, INDEXED, NOT NULL | - | Owner user ID |
| `itemId` | INTEGER | FK → Item.id, INDEXED, NOT NULL | - | Item ID |
| `isEquipped` | BOOLEAN | - | false | Equipped status |
| `acquiredAt` | DATE | - | NOW() | Acquisition timestamp |
| `quantity` | INTEGER | - | 1 | Quantity owned |

**Relationships:**
- `UserItem.userId` → `User.id` (Many-to-one)
- `UserItem.itemId` → `Item.id` (Many-to-one)
- `UserItem.id` ← `TradeItem.userItemId` (One-to-many: trade items)

**Validation Rules:**
- `quantity`: Must be ≥ 1
- Only one item per `slot` can be equipped (`isEquipped = true`)
- Cannot equip item with `slot = 'none'`

**Business Rules:**
- Equipped items shown in 3D wardrobe (FR-070 to FR-073)
- Simplified rendering fallback for low-end devices (3D clarification)

**Indexes:**
- `userId` (user's inventory)
- `itemId` (item ownership lookup)
- `isEquipped` (equipped items query)

---

### 6. Trade

**Description:** Trade transaction between two users

**Attributes:**
| Field | Type | Constraints | Default | Description |
|-------|------|-------------|---------|-------------|
| `id` | INTEGER | PRIMARY KEY, AUTO_INCREMENT | - | Unique identifier |
| `initiatorId` | INTEGER | FK → User.id, NOT NULL | - | Trade initiator |
| `receiverId` | INTEGER | FK → User.id, NOT NULL | - | Trade receiver |
| `status` | ENUM | - | 'pending' | Trade status |
| `message` | TEXT | - | null | Trade message |
| `completedAt` | DATE | - | null | Completion timestamp |
| `createdAt` | DATE | - | NOW() | Trade creation |
| `updatedAt` | DATE | - | NOW() | Last update |

**Enum Values (`status`):**
- 'pending' (awaiting receiver response)
- 'accepted' (receiver accepted, items transferred)
- 'rejected' (receiver rejected)
- 'cancelled' (initiator cancelled)
- 'completed' (finalized)

**Relationships:**
- `Trade.initiatorId` → `User.id` (Many-to-one)
- `Trade.receiverId` → `User.id` (Many-to-one)
- `Trade.id` ← `TradeItem.tradeId` (One-to-many: trade items)

**Validation Rules:**
- `initiatorId` ≠ `receiverId` (cannot trade with self)
- Receiver must have `canReceiveTrades = true` (FR-030)
- Trade items must belong to initiator

**State Transitions (FR-028):**
```
[pending] → [accepted] → [completed] (items transferred)
[pending] → [rejected]
[pending] → [cancelled]
```

**Business Rules:**
- Items transferred only on 'accepted' status
- Transaction records created on completion (FR-031)

**Indexes:**
- `initiatorId` (user's initiated trades)
- `receiverId` (user's received trades)
- `status` (active trades query)

---

### 7. News

**Description:** Fashion industry news article

**Attributes:**
| Field | Type | Constraints | Default | Description |
|-------|------|-------------|---------|-------------|
| `id` | INTEGER | PRIMARY KEY, AUTO_INCREMENT | - | Unique identifier |
| `title` | STRING | NOT NULL | - | Article title |
| `content` | TEXT | NOT NULL | - | Article content |
| `image` | STRING | - | null | Article image |
| `createdBy` | INTEGER | FK → User.id | null | Creator user ID |
| `brandId` | INTEGER | FK → Brand.id | null | Associated brand |
| `publicationDate` | DATE | - | NOW() | Publication timestamp |
| `category` | STRING | - | null | News category |
| `views` | INTEGER | - | 0 | View count |
| `likes` | INTEGER | - | 0 | Like count |
| `source` | STRING | - | null | News source |
| `sourceUrl` | STRING | - | null | Source URL |
| `createdAt` | DATE | - | NOW() | Creation timestamp |
| `updatedAt` | DATE | - | NOW() | Last update |

**Relationships:**
- `News.createdBy` → `User.id` (Many-to-one)
- `News.brandId` → `Brand.id` (Many-to-one)
- `News.id` ← `Comment.newsId` (One-to-many: comments)
- `News.id` ← `NewsLike.newsId` (Many-to-many via NewsLike: likes)
- `News.id` ← `NewsView.newsId` (One-to-many: views)

**Validation Rules:**
- `title`: Required, max 200 chars
- `content`: Required
- `views`, `likes`: Cannot be negative

**Business Rules (FR-042 to FR-049):**
- Auto-parsed from Telegram channels via MTProto
- Saved to `NewsNoApprove` table first (moderation queue - News clarification)
- Admin/editor reviews: approve (→ `News`) or reject (delete)
- View tracking per user + IP to prevent inflation (FR-044)

**Indexes:**
- `category` (filtering)
- `publicationDate` (sorting)
- `createdBy` (author lookup)

---

### 8. Show

**Description:** Fashion show event with multiple stages

**Attributes:**
| Field | Type | Constraints | Default | Description |
|-------|------|-------------|---------|-------------|
| `id` | INTEGER | PRIMARY KEY, AUTO_INCREMENT | - | Unique identifier |
| `name` | STRING | NOT NULL | - | Show name |
| `brand` | STRING | NOT NULL | - | Associated brand name |
| `description` | STRING | NOT NULL | - | Show description |
| `requiredLevel` | INTEGER | NOT NULL | 1 | Minimum user level |
| `totalStages` | INTEGER | NOT NULL | 5 | Number of stages |
| `stageTimeMinutes` | INTEGER | NOT NULL | 3 | Time per stage |
| `waitTimeMinutes` | INTEGER | NOT NULL | 1 | Wait between stages |
| `rewardCoins` | INTEGER | NOT NULL | 0 | Completion reward |
| `backgroundImage` | STRING | - | null | Background image |
| `brandIcon` | STRING | - | null | Brand icon |
| `isActive` | BOOLEAN | - | true | Show availability |
| `maxAttemptsPerStage` | INTEGER | - | 3 | **NOT USED (Shows clarification: no attempt limits)** |
| `cooldownHours` | INTEGER | - | 24 | **NOT USED (Shows clarification: no cooldowns)** |
| `createdAt` | DATE | - | NOW() | Creation timestamp |
| `updatedAt` | DATE | - | NOW() | Last update |

**Relationships:**
- `Show.id` ← `ShowStage.showId` (One-to-many: stages)
- `Show.id` ← `ShowParticipation.showId` (One-to-many: participations)

**Validation Rules:**
- `totalStages`: Must be ≥ 1
- `requiredLevel`: Must be ≥ 1

**Business Rules (FR-050 to FR-058):**
- No cooldowns between attempts (Shows clarification)
- No attempt limits (Shows clarification)
- Users can retry indefinitely
- Level requirement enforced (FR-051)

**Indexes:**
- `isActive` (active shows query)
- `requiredLevel` (level filtering)

---

### 9. Shop

**Description:** Shop inventory item listing

**Attributes:**
| Field | Type | Constraints | Default | Description |
|-------|------|-------------|---------|-------------|
| `id` | INTEGER | PRIMARY KEY, AUTO_INCREMENT | - | Unique identifier |
| `itemId` | INTEGER | FK → Item.id, NOT NULL | - | Item reference |
| `price` | INTEGER | NOT NULL | - | **Fixed price (no discounts - Shop clarification)** |
| `isAvailable` | BOOLEAN | - | true | Availability flag |
| `stock` | INTEGER | - | null | Available quantity |
| `createdAt` | DATE | - | NOW() | Listing creation |
| `updatedAt` | DATE | - | NOW() | Last update |

**Relationships:**
- `Shop.itemId` → `Item.id` (Many-to-one)

**Validation Rules:**
- `price`: Must be > 0
- `stock`: If set, must be ≥ 0

**Business Rules (FR-014 to FR-018):**
- Shop updated every 3 days via cron job (FR-015)
- No discount system (Shop clarification)
- Stock decremented on purchase (if `stock` is set)

**Indexes:**
- `itemId` (item lookup)
- `isAvailable` (available items query)

---

### 10. Transaction

**Description:** Financial transaction record

**Attributes:**
| Field | Type | Constraints | Default | Description |
|-------|------|-------------|---------|-------------|
| `id` | INTEGER | PRIMARY KEY, AUTO_INCREMENT | - | Unique identifier |
| `userId` | INTEGER | FK → User.id, NOT NULL | - | User involved |
| `type` | ENUM | NOT NULL | - | Transaction type |
| `amount` | INTEGER | NOT NULL | - | Amount (coins) |
| `description` | TEXT | - | null | Description |
| `itemId` | INTEGER | FK → Item.id | null | Related item |
| `targetUserId` | INTEGER | FK → User.id | null | Transfer target |
| `brandId` | INTEGER | FK → Brand.id | null | Related brand |
| `gameId` | INTEGER | FK → Game.id | null | Related game |
| `telegramPaymentChargeId` | STRING | INDEXED | null | **Telegram payment ID (Donate clarification)** |
| `invoicePayload` | STRING | - | null | Payment payload |
| `createdAt` | DATE | - | NOW() | Transaction timestamp |

**Enum Values (`type`):**
- 'purchase' (shop purchase)
- 'sale' (exchange sale)
- 'reward' (game/show reward)
- 'transfer' (user-to-user)
- **'donate_purchase'** (Donate clarification: Telegram WebApp payment)

**Relationships:**
- `Transaction.userId` → `User.id` (Many-to-one)
- `Transaction.itemId` → `Item.id` (Many-to-one)
- `Transaction.targetUserId` → `User.id` (Many-to-one)

**Validation Rules:**
- `amount`: Can be negative (for purchases/sales)
- `telegramPaymentChargeId`: Required for `donate_purchase` type

**Business Rules:**
- Donate coins purchased via Telegram WebApp only (Donate clarification)
- No refund policy (Donate clarification)

**Indexes:**
- `userId` (user transactions)
- `type` (transaction type filtering)
- `telegramPaymentChargeId` (payment lookup)

---

## Summary Statistics

**Total Entities:** 10 core entities (+ additional: ShowStage, ShowParticipation, NewsLike, NewsView, Comment, Exchange, Referral, etc.)

**Relationships:**
- One-to-Many: 15+
- Many-to-Many: 5+ (via junction tables)
- Self-referencing: 2 (User referrals, Comment replies)

**Enums:** 6 enums with 30+ values total

**Indexes:** 25+ indexes for performance

**JSON Fields:** 1 (`Item.stats` for flexible metadata)

---

**Data Model Complete** | 2025-10-01

