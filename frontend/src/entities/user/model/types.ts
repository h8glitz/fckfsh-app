// Роли пользователя
export enum UserRole {
  USER = 'user',
  ADMIN = 'admin',
  MODERATOR = 'moderator',
  BRAND = 'brand'
}

// Статус пользователя
export enum UserStatus {
  ACTIVE = 'active',
  BANNED = 'banned',
  SUSPENDED = 'suspended',
  INACTIVE = 'inactive'
}

// Базовая модель пользователя
export interface User {
  id: number;
  username: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  role: UserRole;
  status: UserStatus;
  balance: number;
  experience: number;
  level: number;
  avatar?: string;
  telegramId?: string;
  referralCode?: string;
  referredBy?: number;
  createdAt: string;
  updatedAt: string;
}

// Профиль пользователя с расширенной информацией
export interface UserProfile extends User {
  stats: UserStats;
  achievements: Achievement[];
  inventory: UserItem[];
  preferences: UserPreferences;
}

// Статистика пользователя
export interface UserStats {
  totalGames: number;
  gamesWon: number;
  totalShows: number;
  showsCompleted: number;
  totalTrades: number;
  itemsCollected: number;
  totalSpent: number;
  totalEarned: number;
  referralsCount: number;
}

// Достижение пользователя
export interface Achievement {
  id: number;
  name: string;
  description: string;
  icon: string;
  unlockedAt: string;
}

// Предмет в инвентаре пользователя
export interface UserItem {
  id: number;
  itemId: number;
  itemName: string;
  itemImage: string;
  quantity: number;
  equipped: boolean;
  acquiredAt: string;
}

// Настройки пользователя
export interface UserPreferences {
  language: string;
  notifications: boolean;
  soundEnabled: boolean;
  theme: 'light' | 'dark';
}

// DTO для создания пользователя
export interface CreateUserDto {
  username: string;
  email?: string;
  telegramId?: string;
  referralCode?: string;
}

// DTO для обновления пользователя
export interface UpdateUserDto {
  username?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  avatar?: string;
  preferences?: Partial<UserPreferences>;
}

// Ответ авторизации
export interface AuthResponse {
  user: User;
  token: string;
  refreshToken?: string;
}

// Информация о балансе
export interface UserBalance {
  balance: number;
  pendingBalance: number;
  history: BalanceTransaction[];
}

// Транзакция баланса
export interface BalanceTransaction {
  id: number;
  userId: number;
  amount: number;
  type: 'credit' | 'debit';
  reason: string;
  createdAt: string;
}

// Фильтры для поиска пользователей
export interface UserFilters {
  role?: UserRole;
  status?: UserStatus;
  search?: string;
  minLevel?: number;
  maxLevel?: number;
  limit?: number;
  offset?: number;
}

// Ответ со списком пользователей
export interface UsersResponse {
  users: User[];
  total: number;
  limit: number;
  offset: number;
}

// Реферальная статистика
export interface ReferralStats {
  referralCode: string;
  totalReferrals: number;
  activeReferrals: number;
  totalEarned: number;
  referrals: ReferralUser[];
}

// Реферал
export interface ReferralUser {
  id: number;
  username: string;
  avatar?: string;
  joinedAt: string;
  earned: number;
  isActive: boolean;
}