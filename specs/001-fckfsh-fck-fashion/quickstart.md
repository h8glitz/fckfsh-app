# Quickstart: FCKFSH Platform Testing Scenarios

**Feature**: 001-fckfsh-fck-fashion  
**Phase**: 1 - Design & Contracts  
**Date**: 2025-10-01  
**Purpose**: Manual and automated test scenarios for FSD migration validation

---

## Prerequisites

**Environment Setup:**
```bash
# Backend
cd backend
npm install
# Ensure PostgreSQL running
npm run migrate  # Apply database migrations

# Frontend
cd frontend
npm install

# Start development servers
# Terminal 1: Backend
cd backend && npm run dev  # Port 5000

# Terminal 2: Frontend
cd frontend && npm run dev  # Port 5173
```

**Test User Accounts:**
- **Admin:** telegramId: `12345`, username: `admin_test`
- **Regular User 1:** telegramId: `67890`, username: `user_test1`
- **Regular User 2:** telegramId: `11111`, username: `user_test2`

**Test Data:**
- Brands: At least 2 brands with different member counts
- News: At least 5 news articles (approved) + 2 pending in NewsNoApprove
- Items: Shop with 10+ items, various rarities
- Shows: At least 2 active shows with different level requirements

---

## Test Scenario 1: User Authentication & Onboarding

**Objective:** Verify Telegram OAuth and initial user setup

**Steps:**
1. Open frontend in browser: `http://localhost:5173`
2. Telegram WebApp initializes via `@twa-dev/sdk`
3. User redirected to Telegram OAuth
4. Upon successful auth, JWT token stored
5. User receives starter pack: 100 coins, 10 donate_coins, level 1
6. Welcome modal displayed (`hasSeenWelcomeModal: false`)

**Expected Results:**
- ✅ JWT token present in localStorage/sessionStorage
- ✅ User data fetched from `/api/users/me`
- ✅ Main home screen displays user stats (coins, level)
- ✅ Welcome modal shows once, not on subsequent logins

**API Calls:**
```http
POST /api/auth/telegram
Body: { initData: "telegram_web_app_init_data" }
Response: { token: "jwt_token", user: {...} }

GET /api/users/me
Headers: { Authorization: "Bearer jwt_token" }
Response: { id, username, coins, level, ... }
```

**Frontend Components (FSD):**
- `features/auth/ui/TelegramAuth.tsx`
- `widgets/WelcomeModal.tsx`
- `pages/home/ui/HomePage.tsx`

---

## Test Scenario 2: News Feature (FSD Migration Target)

**Objective:** Validate news browsing, filtering, liking, commenting

**Steps:**
1. Navigate to News page
2. **View news list:**
   - All approved news displayed
   - Categories filterable (dropdown)
   - Search by title/content
   - Pagination works (20 per page)
3. **View news detail:**
   - Click news card → news detail page
   - View count incremented
   - Comments displayed (nested)
4. **Like news:**
   - Click like button → like count +1
   - User can unlike (toggle)
   - One like per user enforced
5. **Comment on news:**
   - Post comment → appears in comment list
   - Reply to comment → nested under parent
   - Comment timestamps displayed

**Expected Results:**
- ✅ News list loads from `/api/news`
- ✅ Filters work (category, search)
- ✅ News detail shows full content + comments
- ✅ Like/unlike works (optimistic UI update)
- ✅ Comments posted successfully (nested structure preserved)

**API Calls:**
```http
GET /api/news?category=Events&limit=20&offset=0
Response: [ { id, title, content, views, likes, ... }, ... ]

GET /api/news/123
Response: { id, title, content, comments: [...], ... }

POST /api/news/123/like
Headers: { Authorization: "Bearer jwt_token" }
Response: { message: "News liked", likes: 42 }

POST /api/news/123/comments
Headers: { Authorization: "Bearer jwt_token" }
Body: { content: "Great article!", parentId: null }
Response: { id, newsId, userId, content, ... }
```

**Frontend Components (FSD):**
- `features/news/ui/NewsPage.tsx` (migrated from `components/NewsComponents/News.jsx`)
- `features/news/ui/NewsDetailsPage.tsx` (migrated from `components/NewsComponents/NewsDetails.jsx`)
- `features/news/ui/NewsCard.tsx`
- `features/news/ui/NewsList.tsx`
- `features/news/ui/NewsFilters.tsx`
- `features/news/ui/CommentSection.tsx`
- `features/news/model/useNews.ts`
- `features/news/model/useNewsDetails.ts`
- `features/news/api/newsApi.ts`

**Legacy Components to Remove:**
- ❌ `components/NewsComponents/News.jsx`
- ❌ `components/NewsComponents/NewsDetails.jsx`

---

## Test Scenario 3: Brand Creation & Management (FSD Migration Target)

**Objective:** Validate brand lifecycle with 10-member limit

**Steps:**
1. Navigate to Brands page
2. **Create brand:**
   - Click "Create Brand" button
   - Fill form: name, description
   - Upload logo (image file)
   - Submit → brand created
   - Creator assigned role "руководитель"
3. **Invite members:**
   - Click "Invite Member"
   - Select user from list
   - Send invitation
   - Invited user receives notification
4. **Accept invitation:**
   - User 2 logs in
   - Views pending invitations
   - Accepts invitation → joins brand
   - Brand `membersCount` incremented
5. **Test 10-member limit:**
   - Invite 9 more users (total 10 members)
   - Attempt to invite 11th user → ERROR
   - Error message: "Brand has reached maximum 10 members"
6. **Manage members:**
   - Change member role (дизайнер → менеджер)
   - Remove member → `membersCount` decremented
   - Can now invite new member (under 10)
7. **Update brand:**
   - Edit brand description
   - Change logo
   - Save → brand updated

**Expected Results:**
- ✅ Brand created with creator as "руководитель"
- ✅ Invitations sent and received
- ✅ Members can join (accept invitation)
- ✅ 10-member limit enforced (cannot exceed)
- ✅ Role changes persist
- ✅ Member removal works (count decremented)
- ✅ Brand updates saved

**API Calls:**
```http
POST /api/brands
Headers: { Authorization: "Bearer jwt_token" }
Body (multipart/form-data): { name, description, logo }
Response: { id, name, membersCount: 1, maxMembers: 10, ... }

POST /api/brands/42/invite
Headers: { Authorization: "Bearer jwt_token" }
Body: { userId: 123, message: "Join us!" }
Response: { id, brandId, userId, status: "pending", ... }

POST /api/brands/invites/456/accept
Headers: { Authorization: "Bearer jwt_token" }
Response: { message: "Successfully joined brand", brand: {...} }

# Attempt to invite when full (11th member)
POST /api/brands/42/invite
Body: { userId: 999 }
Response 400: { message: "Brand has reached maximum 10 members" }

PATCH /api/brands/42/members/123
Headers: { Authorization: "Bearer jwt_token" }
Body: { role: "менеджер" }
Response: { id, userId, brandId, role: "менеджер", ... }
```

**Frontend Components (FSD):**
- `features/brand/ui/BrandSelectionPage.tsx` (migrated from `components/BrandComponents/BrandSelectionPage.jsx`)
- `features/brand/ui/CreateBrandPage.tsx` (migrated from `components/BrandComponents/CreateBrandPage.jsx`)
- `features/brand/ui/BrandPage.tsx` (migrated from `components/BrandComponents/BrandPage.jsx`)
- `features/brand/ui/BrandMemberList.tsx`
- `features/brand/ui/InviteModal.tsx`
- `features/brand/model/useBrand.ts`
- `features/brand/model/useBrandMembers.ts`
- `features/brand/api/brandApi.ts`

**Legacy Components to Remove:**
- ❌ `components/BrandComponents/BrandSelectionPage.jsx`
- ❌ `components/BrandComponents/CreateBrandPage.jsx`
- ❌ `components/BrandComponents/BrandPage.jsx`
- ❌ `components/BrandComponents/BrandSelected.jsx`
- ❌ `components/BrandComponents/MemberRequest.jsx`

---

## Test Scenario 4: Shop & Inventory

**Objective:** Verify shop purchases and item management

**Steps:**
1. Navigate to Shop page
2. **Browse items:**
   - Items displayed with images, prices, rarity
   - Filter by rarity (common, rare, epic, legendary, mythic)
   - Sort by price
3. **Purchase item:**
   - Select item (price: 50 coins)
   - User has 100 coins
   - Confirm purchase
   - Coins deducted: 100 - 50 = 50
   - Item added to inventory (`UserItem` created)
4. **Insufficient funds:**
   - Select expensive item (price: 200 coins)
   - User has 50 coins
   - Purchase blocked with error message
5. **View inventory:**
   - Navigate to Inventory
   - Purchased item visible
   - Quantity displayed (if bought multiple)
6. **Equip item:**
   - Click item → "Equip" button
   - Item equipped (`isEquipped: true`)
   - Item appears in 3D wardrobe
7. **3D Wardrobe (BabylonJS):**
   - Navigate to Wardrobe page
   - 3D avatar renders with equipped items
   - Camera controls work (rotate, zoom)
   - On low-end device: simplified rendering (no heavy effects)

**Expected Results:**
- ✅ Shop items load from `/api/shop`
- ✅ Purchase successful with coin deduction
- ✅ Insufficient funds blocked
- ✅ Item added to inventory
- ✅ Item equipping works (slot logic)
- ✅ 3D wardrobe renders equipped items
- ✅ Fallback rendering on low-end devices

**API Calls:**
```http
GET /api/shop
Response: [ { id, itemId, price, stock, item: {...} }, ... ]

POST /api/shop/purchase
Headers: { Authorization: "Bearer jwt_token" }
Body: { itemId: 42 }
Response: { message: "Purchase successful", userItem: {...}, remainingCoins: 50 }

POST /api/shop/purchase (insufficient funds)
Body: { itemId: 99 }
Response 400: { message: "Insufficient coins" }

GET /api/user-items
Headers: { Authorization: "Bearer jwt_token" }
Response: [ { id, itemId, quantity, isEquipped, item: {...} }, ... ]

PATCH /api/user-items/123/equip
Headers: { Authorization: "Bearer jwt_token" }
Response: { id, isEquipped: true, ... }
```

**Frontend Components (FSD):**
- `features/shop/ui/ShopPage.tsx` ✅ Already migrated
- `features/wardrobe/ui/WardrobePage.tsx` (migrated from `components/Wardrobe.jsx`)
- `features/3d-models/model/useModel.ts` ✅ Already migrated
- `shared/ui/ItemCard.tsx`

---

## Test Scenario 5: Games with Cooldowns

**Objective:** Verify mini-games and cooldown enforcement

**Steps:**
1. Navigate to Games page
2. **Play Typer game:**
   - Click "Typer" game
   - Complete game (type words)
   - Score recorded
   - Coins awarded (based on score)
   - Cooldown timer starts: 4 hours
3. **Attempt replay before cooldown:**
   - Try to play Typer again
   - Blocked with message: "Cooldown: 3h 45m remaining"
4. **Play Match game (different cooldown):**
   - Click "Match" game
   - Complete game
   - Coins awarded
   - Cooldown timer starts: 2 hours
5. **Play GemFever game:**
   - Click "GemFever" game
   - Complete game
   - Cooldown timer starts: 6 hours
6. **Wait for cooldown expiration:**
   - After 4 hours, Typer game available again
   - Play again → coins awarded

**Expected Results:**
- ✅ Games playable when no cooldown
- ✅ Cooldown enforced per game (Typer: 4h, Match: 2h, GemFever: 6h)
- ✅ Coins awarded on game completion
- ✅ Score recorded in user profile
- ✅ Session time verified server-side (anti-cheat)

**API Calls:**
```http
POST /api/games/typer/start
Headers: { Authorization: "Bearer jwt_token" }
Response: { sessionId: "uuid", startTime: "timestamp" }

POST /api/games/typer/end
Headers: { Authorization: "Bearer jwt_token" }
Body: { sessionId: "uuid", score: 850, endTime: "timestamp" }
Response: { coinsAwarded: 50, newBalance: 150, cooldownExpires: "timestamp" }

POST /api/games/typer/start (during cooldown)
Response 400: { message: "Cooldown active", remainingTime: "3h 45m" }
```

**Frontend Components (FSD):**
- `features/games/ui/GamesPage.tsx` ✅ Already migrated
- `features/games/ui/TyperGame.tsx` ✅ Already migrated
- `features/games/ui/MatchGame.tsx` ✅ Already migrated
- `features/games/ui/GemFeverGame.tsx` ✅ Already migrated
- `features/games/model/useGames.ts` ✅ Already migrated
- `features/games/config/gameConstants.ts` ✅ Already created

---

## Test Scenario 6: Shows (No Cooldowns, No Limits)

**Objective:** Verify fashion show participation without restrictions

**Steps:**
1. Navigate to Shows page
2. **View available shows:**
   - Shows displayed with level requirements
   - User level 1 can see show requiring level 1
   - User level 1 cannot see show requiring level 5
3. **Start show:**
   - Click "Start Show"
   - Show has 5 stages
   - Each stage has time limit (3 minutes)
4. **Complete stages:**
   - Stage 1: No captcha → wait 1 minute
   - Stage 2: Button color captcha → solve
   - Stage 3: Math captcha → solve
   - Stage 4: No captcha
   - Stage 5: Image select captcha → solve
   - Show completed
   - Coins awarded
5. **Retry immediately:**
   - Start same show again
   - No cooldown or attempt limit
   - Can retry indefinitely
6. **Abandon show:**
   - Start show
   - Exit mid-stage
   - Show marked as "abandoned"
   - Can start again immediately

**Expected Results:**
- ✅ Shows filterable by user level
- ✅ Stages completed sequentially
- ✅ Captchas work (optional per stage)
- ✅ Coins awarded on completion
- ✅ No cooldowns (can replay immediately)
- ✅ No attempt limits (can retry infinitely)
- ✅ Abandoned shows can be restarted

**API Calls:**
```http
GET /api/shows
Response: [ { id, name, requiredLevel, totalStages, rewardCoins, ... }, ... ]

POST /api/shows/42/start
Headers: { Authorization: "Bearer jwt_token" }
Response: { participationId: 123, currentStage: 1, stageEndTime: "timestamp" }

POST /api/shows/participation/123/complete-stage
Headers: { Authorization: "Bearer jwt_token" }
Body: { stageNumber: 1, captchaAnswer: "blue" }
Response: { currentStage: 2, stageEndTime: "timestamp" }

POST /api/shows/participation/123/complete-stage
Body: { stageNumber: 5 }
Response: { status: "completed", coinsAwarded: 100, newBalance: 250 }

# Retry immediately (no cooldown)
POST /api/shows/42/start
Response: { participationId: 124, currentStage: 1, ... }
```

**Frontend Components (FSD):**
- `features/shows/ui/ShowListPage.tsx` ✅ Partially migrated
- `features/shows/ui/StagesShowPage.tsx` (migrated from `components/ShowComponents/StagesShow.jsx`)
- `features/shows/ui/ShowStagePage.tsx` (migrated from `components/ShowComponents/ShowStage.jsx`)
- `features/shows/ui/ShowResultsPage.tsx` (migrated from `components/ShowComponents/ShowResults.jsx`)
- `features/shows/model/useShows.ts`
- `features/shows/model/useShowStage.ts`
- `features/shows/api/showsApi.ts`

**Legacy Components to Remove:**
- ❌ `components/ShowComponents/StagesShow.jsx`
- ❌ `components/ShowComponents/ShowStage.jsx`
- ❌ `components/ShowComponents/ShowResults.jsx`

---

## Test Scenario 7: Admin News Moderation

**Objective:** Verify news moderation workflow (admin-only)

**Steps:**
1. Login as admin user
2. Navigate to Admin panel → News Moderation
3. **View pending news:**
   - Pending news from `NewsNoApprove` table displayed
   - 2 pending news visible
   - Each has: title, content, source, importance level
4. **Approve news:**
   - Click "Approve" on news #1
   - Add moderation note: "Quality content"
   - News moved to `News` table
   - Now visible on public News page
5. **Reject news:**
   - Click "Reject" on news #2
   - Enter rejection reason: "Inappropriate content"
   - News deleted from `NewsNoApprove`
   - Not visible anywhere
6. **Audit log:**
   - Admin action logged (Clarification: player, item, brand, news management)
   - Log entry: "Admin admin_test approved news ID 123"

**Expected Results:**
- ✅ Admin can view pending news
- ✅ Approve moves news to public table
- ✅ Reject deletes news
- ✅ Moderation notes saved
- ✅ Admin actions logged

**API Calls:**
```http
GET /api/admin/news/noapprove
Headers: { Authorization: "Bearer admin_jwt_token" }
Response: [ { id, title, content, status: "pending", ... }, ... ]

POST /api/admin/news/noapprove/789/approve
Headers: { Authorization: "Bearer admin_jwt_token" }
Body: { moderationNote: "Quality content" }
Response: { message: "News approved", newsId: 123 }

POST /api/admin/news/noapprove/790/reject
Headers: { Authorization: "Bearer admin_jwt_token" }
Body: { rejectionReason: "Inappropriate content" }
Response: { message: "News rejected and deleted" }
```

**Frontend Components (FSD):**
- `pages/admin/ui/AdminPage.tsx` (migrated from `components/AdminPage.jsx`)
- `features/news/ui/NewsModerationPanel.tsx`
- `features/news/ui/ModerationQueue.tsx`

**Legacy Components to Remove:**
- ❌ `components/AdminPage.jsx`

---

## Test Scenario 8: Donate Coins Purchase (Telegram WebApp)

**Objective:** Verify premium currency purchase (Telegram payment)

**Steps:**
1. Navigate to Shop or Profile
2. Click "Buy Donate Coins" button
3. Telegram payment sheet opens (via TWA SDK)
4. Select donate package (e.g., 100 donate_coins for $5)
5. Complete payment via Telegram Stars/payment method
6. **Payment success:**
   - Telegram sends payment confirmation to backend
   - Backend records transaction with `telegramPaymentChargeId`
   - User's `donate_coins` incremented
   - Transaction type: `donate_purchase`
7. **Telegram bot notification:**
   - User receives message via Telegram bot
   - Message: "Payment successful! 100 donate coins added"
8. **No refund policy:**
   - No refund button available
   - Terms displayed during purchase: "No refunds"

**Expected Results:**
- ✅ Telegram payment sheet opens
- ✅ Payment processed via Telegram
- ✅ Donate coins added to user balance
- ✅ Transaction recorded with charge ID
- ✅ Bot sends payment notification
- ✅ No refund option available

**API Calls:**
```http
POST /api/telegram/payment-webhook
Body (from Telegram): { chargeId: "telegram_charge_id", userId: 123, amount: 100 }
Response: { success: true }

# Transaction created
{
  userId: 123,
  type: "donate_purchase",
  amount: 100,
  telegramPaymentChargeId: "telegram_charge_id",
  ...
}
```

**Frontend Components:**
- `features/shop/ui/DonatePurchase.tsx`
- `shared/api/telegramPayment.ts`

**Backend:**
- `controllers/paymentController.js` (Telegram webhook handler)
- `utils/telegramBot.js` (sends notification)

---

## Test Scenario 9: Telegram Bot Commands

**Objective:** Verify bot functionality (minimal commands)

**Steps:**
1. Open Telegram app
2. Start bot: `/start`
3. **Bot response:**
   - Menu displayed with button: "Open FCKFSH App"
   - Button opens Telegram WebApp (MiniApp link)
4. **Payment notification:**
   - Purchase donate coins (Scenario 8)
   - Bot sends notification: "Payment successful!"
5. **No other commands:**
   - Try `/help` → no response (not implemented)
   - Try `/profile` → no response (not implemented)
   - Only `/start` and payment notifications active

**Expected Results:**
- ✅ `/start` command opens menu with MiniApp link
- ✅ Payment notifications sent
- ✅ No other commands respond (as clarified)

**Backend:**
- `utils/telegramBot.js` (Telegraf bot)
- Bot command: `/start` registered
- Payment webhook handler triggers notification

---

## Automation Testing Framework

**Backend (Jest + Supertest):**
```javascript
// backend/tests/integration/news-api.test.js
describe('News API Integration Tests', () => {
  it('GET /api/news - returns list of news', async () => {
    // Test implementation
  });
  
  it('POST /api/news/:id/like - user can like news', async () => {
    // Test implementation
  });
  
  it('POST /api/admin/news/noapprove/:id/approve - admin approves news', async () => {
    // Test implementation
  });
});
```

**Frontend (Vitest + RTL):**
```typescript
// frontend/tests/integration/news-flow.test.tsx
describe('News Feature Flow', () => {
  it('displays news list and allows filtering', () => {
    // Test implementation
  });
  
  it('likes news article and updates count', () => {
    // Test implementation
  });
  
  it('posts comment and displays in list', () => {
    // Test implementation
  });
});
```

---

## Success Criteria

**All scenarios pass when:**
- ✅ All API calls return expected responses
- ✅ Frontend components render correctly
- ✅ State management works (Zustand stores)
- ✅ Navigation between pages functional
- ✅ Error handling displays user-friendly messages
- ✅ Performance: API < 200ms, FCP < 1.5s
- ✅ No console errors or React warnings
- ✅ Mobile responsive (Telegram WebApp)
- ✅ 3D wardrobe renders (or fallback on low-end)
- ✅ All FSD migrated features work identically to legacy

---

## Regression Testing Checklist

After FSD migration, verify:
- [ ] All existing features still work
- [ ] No broken imports or missing components
- [ ] Navigation remains functional
- [ ] API contracts unchanged (backward compatible)
- [ ] User sessions persist correctly
- [ ] 3D wardrobe still renders
- [ ] Telegram WebApp integration works
- [ ] Bot notifications still sent
- [ ] Admin panel accessible and functional
- [ ] Legacy components removed (no dead code)
- [ ] Legacy contexts removed (no imports)

---

**Quickstart Complete** | 2025-10-01

