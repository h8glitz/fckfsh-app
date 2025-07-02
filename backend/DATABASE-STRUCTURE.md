# Структура базы данных FCKFSH

## Основные модели

### User (Пользователь)
- **id**: INT, PRIMARY KEY, AUTO INCREMENT
- **telegramId**: STRING, INDEXED
- **username**: STRING, NOT NULL, INDEXED
- **avatar**: STRING, DEFAULT '/avatars/default.png'
- **coins**: INT, DEFAULT 100
- **donate_coins**: INT, DEFAULT 10
- **level**: INT, DEFAULT 1
- **experience**: INT, DEFAULT 0
- **language**: STRING, DEFAULT 'ru'
- **canReceiveTrades**: BOOLEAN, DEFAULT true, NOT NULL
- **isAdmin**: BOOLEAN, DEFAULT false, NOT NULL
- **hasSeenWelcomeModal**: BOOLEAN, DEFAULT false, NOT NULL
- **referralCode**: STRING, INDEXED
- **referredBy**: INT, FK -> User.id
- **totalReferralEarnings**: INT, DEFAULT 0
- **lastReferralPayoutDate**: DATE
- **lastClaimed**: DATE
- **lastTyperGame**: DATE
- **lastMatchGame**: DATE
- **lastGemFeverGame**: DATE
- **lastMergeGame**: DATE
- **isBanned**: BOOLEAN, DEFAULT false
- **banReason**: TEXT
- **bannedAt**: DATE
- **bannedBy**: INT, FK -> User.id
- **banExpiresAt**: DATE

### Brand (Бренд - семья)
- **id**: INT, PRIMARY KEY, AUTO INCREMENT
- **name**: STRING, NOT NULL, INDEXED
- **description**: TEXT
- **logo**: STRING, DEFAULT '/logos/default.png'
- **creatorId**: INT, NOT NULL
- **membersCount**: INT, DEFAULT 1
- **rating**: FLOAT, DEFAULT 0
- **level**: INT, DEFAULT 1
- **experience**: INT, DEFAULT 0
- **coins**: INT, DEFAULT 0
- **reputation**: INT, DEFAULT 0
- **profitability**: INT, DEFAULT 0
- **innovation**: INT, DEFAULT 0

### BrandMember (Участник бренда)
- Связывает пользователей и бренды (многие-ко-многим)
- **id**: INT, PRIMARY KEY, AUTO INCREMENT
- **userId**: INT, FK -> User.id, INDEXED
- **brandId**: INT, FK -> Brand.id, INDEXED
- **role**: ENUM('руководитель', 'креативный директор', 'дизайнер', 'менеджер', 'admin', 'member'), DEFAULT 'member'
- **joinedAt**: DATE
- **contribution**: INT, DEFAULT 0

### BrandInvite (Приглашение в бренд)
- **id**: INT, PRIMARY KEY, AUTO INCREMENT
- **brandId**: INT, FK -> Brand.id
- **userId**: INT, FK -> User.id (приглашаемый пользователь)
- **inviterId**: INT, FK -> User.id (пригласивший пользователь)
- **status**: ENUM('pending', 'accepted', 'rejected'), DEFAULT 'pending'
- **message**: TEXT

### Item (Предмет)
- Основная информация о предметах/товарах
- **id**: INT, PRIMARY KEY, AUTO INCREMENT
- **name**: STRING, NOT NULL, INDEXED
- **description**: TEXT
- **image**: STRING
- **model3d**: STRING
- **type**: ENUM('clothing', 'accessory', 'consumable', 'avatar')
- **slot**: ENUM('head', 'face', 'neck', 'chest', 'back', 'arms', 'hands', 'waist', 'legs', 'feet', 'full', 'none'), DEFAULT 'none'
- **rarity**: ENUM('common', 'rare', 'epic', 'legendary', 'mythic'), DEFAULT 'common'
- **price**: INT, DEFAULT 0
- **isAvailableInShop**: BOOLEAN, DEFAULT false
- **isLimited**: BOOLEAN, DEFAULT false
- **totalAvailable**: INT
- **remainingStock**: INT
- **stats**: JSON, DEFAULT {}
- **releaseDate**: DATE

### UserItem (Предметы пользователя)
- Связывает пользователей и предметы (многие-ко-многим)
- **id**: INT, PRIMARY KEY, AUTO INCREMENT
- **userId**: INT, FK -> User.id, INDEXED
- **itemId**: INT, FK -> Item.id, INDEXED
- **isEquipped**: BOOLEAN, DEFAULT false
- **acquiredAt**: DATE
- **quantity**: INT, DEFAULT 1

### Game (Игра)
- Информация об играх/событиях
- **id**: INT, PRIMARY KEY, AUTO INCREMENT
- **name**: STRING, NOT NULL
- **description**: TEXT
- **image**: STRING
- **type**: ENUM('match', 'minigame', 'tournament')
- **status**: ENUM('upcoming', 'live', 'completed'), DEFAULT 'upcoming'
- **startTime**: DATE
- **endTime**: DATE
- **reward**: INT, DEFAULT 0
- **participantsCount**: INT, DEFAULT 0
- **maxParticipants**: INT, DEFAULT 100
- **createdBy**: INT, FK -> User.id
- **brandId**: INT, FK -> Brand.id

### GameParticipant (Участник игры)
- Связывает пользователей и игры (многие-ко-многим)
- **id**: INT, PRIMARY KEY, AUTO INCREMENT
- **userId**: INT, FK -> User.id, INDEXED
- **gameId**: INT, FK -> Game.id, INDEXED
- **score**: INT, DEFAULT 0
- **position**: INT
- **status**: ENUM('registered', 'playing', 'completed'), DEFAULT 'registered'
- **joinedAt**: DATE

### News (Новости)
- **id**: INT, PRIMARY KEY, AUTO INCREMENT
- **title**: STRING, NOT NULL
- **content**: TEXT, NOT NULL
- **image**: STRING
- **createdBy**: INT, FK -> User.id
- **brandId**: INT, FK -> Brand.id
- **publicationDate**: DATE
- **category**: STRING
- **views**: INT, DEFAULT 0
- **likes**: INT, DEFAULT 0
- **source**: STRING
- **sourceUrl**: STRING

### NewsNoApprove (Неутвержденные новости)
- **id**: INT, PRIMARY KEY, AUTO INCREMENT
- **title**: STRING, NOT NULL
- **content**: TEXT, NOT NULL
- **image**: STRING
- **source**: STRING
- **sourceUrl**: STRING
- **category**: STRING
- **createdBy**: INT, FK -> User.id
- **brandId**: INT, FK -> Brand.id
- **importanceLevel**: INT, DEFAULT 0
- **moderationNote**: TEXT
- **status**: STRING, DEFAULT 'pending'
- **rejectionReason**: TEXT
- **moderatedBy**: INT
- **moderatedAt**: DATE

### Friend (Друзья)
- Связывает пользователей между собой (дружба)
- **id**: INT, PRIMARY KEY, AUTO INCREMENT
- **userId**: INT, FK -> User.id, INDEXED
- **friendId**: INT, FK -> User.id, INDEXED
- **status**: ENUM('pending', 'accepted', 'rejected', 'blocked'), DEFAULT 'accepted'
- **isReferral**: BOOLEAN, DEFAULT false

### Exchange (Обмен)
- Информация о выставленных на продажу предметах
- **id**: INT, PRIMARY KEY, AUTO INCREMENT
- **itemId**: INT, FK -> Item.id
- **sellerId**: INT, FK -> User.id
- **price**: INT, NOT NULL
- **quantity**: INT, DEFAULT 1
- **status**: ENUM('active', 'sold', 'cancelled'), DEFAULT 'active'
- **expiresAt**: DATE

### Transaction (Транзакция)
- **id**: INT, PRIMARY KEY, AUTO INCREMENT
- **userId**: INT, FK -> User.id
- **type**: ENUM('purchase', 'sale', 'reward', 'transfer')
- **amount**: INT, NOT NULL
- **description**: TEXT
- **itemId**: INT, FK -> Item.id
- **targetUserId**: INT, FK -> User.id
- **brandId**: INT, FK -> Brand.id
- **gameId**: INT, FK -> Game.id
- **telegramPaymentChargeId**: STRING, INDEXED
- **invoicePayload**: STRING

### Pack (Пак/Набор)
- **id**: INT, PRIMARY KEY, AUTO INCREMENT
- **name**: STRING, NOT NULL
- **description**: TEXT
- **image**: STRING
- **price**: INT, NOT NULL, DEFAULT 0
- **originalPrice**: INT, DEFAULT 0
- **discount**: INT, DEFAULT 0
- **rarity**: ENUM('common', 'rare', 'epic', 'legendary', 'mythic'), DEFAULT 'common'
- **brandId**: INT, FK -> Brand.id
- **isAvailable**: BOOLEAN, DEFAULT true
- **isLimited**: BOOLEAN, DEFAULT false
- **totalAvailable**: INT
- **remainingStock**: INT
- **startSalesDate**: DATE
- **endSalesDate**: DATE

### PackItem (Предметы в наборе)
- Связывает наборы и предметы (многие-ко-многим)
- **id**: INT, PRIMARY KEY, AUTO INCREMENT
- **packId**: INT, FK -> Pack.id, INDEXED
- **itemId**: INT, FK -> Item.id, INDEXED
- **quantity**: INT, NOT NULL, DEFAULT 1

### ItemHistory (История предмета)
- **id**: INT, PRIMARY KEY, AUTO INCREMENT
- **itemId**: INT, FK -> Item.id
- **userId**: INT, FK -> User.id
- **action**: ENUM('acquire', 'equip', 'unequip', 'trade', 'sell', 'buy', 'use', 'delete')
- **details**: TEXT
- **quantity**: INT, DEFAULT 1
- **relatedUserId**: INT, FK -> User.id
- **relatedItemId**: INT, FK -> Item.id
- **transactionId**: INT, FK -> Transaction.id

### Trade (Обмен/Торговля)
- **id**: INT, PRIMARY KEY, AUTO INCREMENT
- **initiatorId**: INT, FK -> User.id
- **receiverId**: INT, FK -> User.id
- **status**: ENUM('pending', 'accepted', 'rejected', 'cancelled', 'completed'), DEFAULT 'pending'
- **message**: TEXT
- **completedAt**: DATE

### TradeItem (Предметы в обмене)
- **id**: INT, PRIMARY KEY, AUTO INCREMENT
- **tradeId**: INT, FK -> Trade.id
- **userItemId**: INT, FK -> UserItem.id
- **userId**: INT, FK -> User.id
- **quantity**: INT, DEFAULT 1

### Comment (Комментарий)
- **id**: INT, PRIMARY KEY, AUTO INCREMENT
- **newsId**: INT, FK -> News.id, INDEXED
- **userId**: INT, FK -> User.id, INDEXED
- **content**: TEXT, NOT NULL, INDEXED
- **parentId**: INT, FK -> Comment.id, INDEXED
- **createdAt**: DATE, INDEXED

### NewsLike (Лайк новости)
- **newsId**: INT, PRIMARY KEY, FK -> News.id
- **userId**: INT, PRIMARY KEY, FK -> User.id

### NewsView (Просмотр новости)
- **id**: INT, PRIMARY KEY, AUTO INCREMENT
- **newsId**: INT, FK -> News.id, INDEXED
- **userId**: INT, FK -> User.id, INDEXED
- **ipAddress**: STRING, NOT NULL, INDEXED
- **viewedAt**: DATE

### Show (Шоу)
- **id**: INT, PRIMARY KEY, AUTO INCREMENT
- **name**: STRING, NOT NULL
- **brand**: STRING, NOT NULL
- **description**: STRING, NOT NULL
- **requiredLevel**: INT, DEFAULT 1, NOT NULL
- **totalStages**: INT, DEFAULT 5, NOT NULL
- **stageTimeMinutes**: INT, DEFAULT 3, NOT NULL
- **waitTimeMinutes**: INT, DEFAULT 1, NOT NULL
- **rewardCoins**: INT, DEFAULT 0, NOT NULL
- **backgroundImage**: STRING
- **brandIcon**: STRING
- **isActive**: BOOLEAN, DEFAULT true
- **maxAttemptsPerStage**: INT, DEFAULT 3
- **cooldownHours**: INT, DEFAULT 24

### ShowStage (Этап шоу)
- **id**: INT, PRIMARY KEY, AUTO INCREMENT
- **showId**: INT, FK -> Show.id, NOT NULL, INDEXED
- **stageNumber**: INT, NOT NULL, INDEXED
- **title**: STRING, NOT NULL
- **description**: TEXT
- **hasCaptcha**: BOOLEAN, DEFAULT false
- **captchaType**: ENUM('button_color', 'math', 'image_select'), DEFAULT 'button_color'
- **timeMinutes**: INT, DEFAULT 3
- **waitTimeMinutes**: INT, DEFAULT 1

### ShowParticipation (Участие в шоу)
- **id**: INT, PRIMARY KEY, AUTO INCREMENT
- **userId**: INT, FK -> User.id, NOT NULL, INDEXED
- **showId**: INT, FK -> Show.id, NOT NULL, INDEXED
- **currentStage**: INT, DEFAULT 1
- **status**: ENUM('active', 'completed', 'failed', 'abandoned'), DEFAULT 'active', INDEXED
- **stageStartTime**: DATE
- **stageEndTime**: DATE
- **completedStages**: JSON, DEFAULT []
- **totalTimeSpent**: INT, DEFAULT 0 // в секундах
- **rewardClaimed**: BOOLEAN, DEFAULT false
- **lastActivityTime**: DATE, DEFAULT NOW
- **attemptsCount**: INT, DEFAULT 1

## Связи между таблицами

Все связи между таблицами определены в файле `models/index.js`, включая:
- Отношения один-ко-многим
- Отношения многие-ко-многим с использованием промежуточных таблиц
- Каскадные удаления и обновления

### Основные связи:

1. **User - Brand (через BrandMember)**
   - Многие-ко-многим
   - Пользователь может быть участником нескольких брендов
   - Бренд может иметь нескольких участников

2. **User - Item (через UserItem)**
   - Многие-ко-многим
   - Пользователь может владеть несколькими предметами
   - Предмет может принадлежать разным пользователям

3. **User - Game (через GameParticipant)**
   - Многие-ко-многим
   - Пользователь может участвовать в нескольких играх
   - В игре могут участвовать несколько пользователей

4. **User - User (через Friend)**
   - Многие-ко-многим (самоссылающаяся)
   - Пользователь может иметь несколько друзей
   - Связь двусторонняя

5. **Pack - Item (через PackItem)**
   - Многие-ко-многим
   - Пак может содержать несколько предметов
   - Предмет может входить в разные паки

6. **News - User (через NewsLike)**
   - Многие-ко-многим
   - Пользователь может лайкнуть несколько новостей
   - Новость может быть лайкнута разными пользователями

7. **User - Show (через ShowParticipation)**
   - Многие-ко-многим
   - Пользователь может участвовать в нескольких шоу
   - В шоу могут участвовать несколько пользователей

8. **Show - ShowStage**
   - Один-ко-многим
   - Шоу имеет несколько этапов
   - Этап принадлежит только одному шоу

9. **Comment - Comment (самоссылка через parentId)**
   - Один-ко-многим
   - Комментарий может иметь несколько ответов
   - Ответ принадлежит только одному родительскому комментарию

10. **User - User (через referredBy)**
    - Один-ко-многим
    - Пользователь может пригласить нескольких пользователей (реферальная система)
    - У пользователя может быть только один пригласивший

## Миграции и обновления

При изменении структуры базы данных рекомендуется:
1. Обновить соответствующие модели
2. Обновить связи в `models/index.js` при необходимости
3. Запустить `node initDb.js` с флагом `force: false` для безопасного обновления существующих таблиц