// Основные типы для Friend entity

export enum FriendRequestStatus {
  PENDING = 'pending',
  ACCEPTED = 'accepted',
  DECLINED = 'declined',
  CANCELLED = 'cancelled'
}

export enum FriendOnlineStatus {
  ONLINE = 'online',
  OFFLINE = 'offline',
  AWAY = 'away',
  BUSY = 'busy'
}

// Базовая модель друга
export interface Friend {
  id: number;
  userId: number;
  friendId: number;
  friendName: string;
  friendUsername?: string;
  friendAvatar?: string;
  friendLevel?: number;
  onlineStatus: FriendOnlineStatus;
  lastOnline?: string;
  mutualFriendsCount?: number;
  createdAt: string;
  updatedAt?: string;
}

// Заявка в друзья
export interface FriendRequest {
  id: number;
  fromUserId: number;
  fromUserName: string;
  fromUserUsername?: string;
  fromUserAvatar?: string;
  fromUserLevel?: number;
  toUserId: number;
  toUserName?: string;
  message?: string;
  status: FriendRequestStatus;
  createdAt: string;
  respondedAt?: string;
}

// Статистика дружбы
export interface FriendshipStats {
  totalFriends: number;
  onlineFriends: number;
  pendingRequests: number;
  sentRequests: number;
  mutualFriends: number;
}

// Статус дружбы между двумя пользователями
export interface FriendshipStatus {
  isFriend: boolean;
  isPending: boolean;
  isBlocked: boolean;
  requestId?: number;
  requestDirection?: 'sent' | 'received';
}

// Фильтры для поиска друзей
export interface FriendFilters {
  search?: string;
  onlineStatus?: FriendOnlineStatus;
  sortBy?: 'name' | 'online' | 'level' | 'added';
  limit?: number;
  offset?: number;
}

// DTO для отправки заявки в друзья
export interface SendFriendRequestDto {
  toUserId: number;
  message?: string;
}

// DTO для ответа на заявку
export interface RespondFriendRequestDto {
  requestId: number;
  accept: boolean;
}

// Ответ от API со списком друзей
export interface FriendsResponse {
  friends: Friend[];
  total: number;
  limit: number;
  offset: number;
}

// Ответ от API со списком заявок
export interface FriendRequestsResponse {
  requests: FriendRequest[];
  total: number;
  limit: number;
  offset: number;
}

// Активность друга
export interface FriendActivity {
  friendId: number;
  activityType: 'game_played' | 'achievement_unlocked' | 'show_completed' | 'item_purchased';
  activityDetails: any;
  timestamp: string;
}

// Рекомендация друга
export interface FriendSuggestion {
  userId: number;
  userName: string;
  userUsername?: string;
  userAvatar?: string;
  userLevel?: number;
  mutualFriendsCount: number;
  commonInterests?: string[];
  reason?: string;
}

// Настройки приватности для друзей
export interface FriendPrivacySettings {
  allowFriendRequests: boolean;
  showOnlineStatus: boolean;
  showActivity: boolean;
  allowMessagesFromFriends: boolean;
  allowMessagesFromAnyone: boolean;
}