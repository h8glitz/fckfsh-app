/**
 * Admin Page Types
 * FSD Layer: pages/admin/model
 */

// News moderation types
export interface NewsNoApprove {
  id: number;
  title: string;
  content: string;
  image?: string;
  brandId?: number;
  Brand?: {
    id: number;
    name: string;
  };
  status: 'pending' | 'approved' | 'rejected';
  importanceLevel?: number;
  moderationNote?: string;
  createdAt: string;
  updatedAt: string;
}

// User management types
export interface AdminUser {
  id: number;
  username: string;
  telegramId: string;
  avatar?: string;
  coins: number;
  donate_coins: number;
  level: number;
  experience: number;
  role: 'user' | 'editor' | 'moderator' | 'admin';
  isBanned: boolean;
  banReason?: string;
  bannedAt?: string;
  bannedBy?: number;
  bannedByUsername?: string;
  banExpiresAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BanUserPayload {
  reason: string;
  duration?: number; // hours, null = permanent
}

// Item management types
export interface AdminItem {
  id: number;
  name: string;
  description?: string;
  type: 'clothing' | 'accessory';
  slot: 'head' | 'chest' | 'legs' | 'feet';
  rarity: 'common' | 'rare' | 'epic' | 'mythic' | 'legendary';
  price: number;
  shopPriceType: 'coins' | 'donate_coins';
  image?: string;
  model3d?: string;
  isAvailableInShop: boolean;
  isLimited: boolean;
  totalAvailable?: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateItemPayload {
  name: string;
  description?: string;
  type: 'clothing' | 'accessory';
  slot: 'head' | 'chest' | 'legs' | 'feet';
  rarity: 'common' | 'rare' | 'epic' | 'mythic' | 'legendary';
  price: number;
  shopPriceType: 'coins' | 'donate_coins';
  image?: File;
  model3d?: File;
  isAvailableInShop: boolean;
  isLimited: boolean;
  totalAvailable?: number;
}

// Admin actions
export type AdminAction = 
  | 'player_management'
  | 'item_management'
  | 'brand_management'
  | 'news_moderation'
  | 'user_ban'
  | 'user_unban'
  | 'user_delete'
  | 'user_role_change'
  | 'item_create'
  | 'item_delete'
  | 'item_give'
  | 'news_approve'
  | 'news_reject'
  | 'news_create'
  | 'news_update'
  | 'news_delete';

// Admin logs
export interface AdminLog {
  id: number;
  adminId: number;
  adminUsername?: string;
  action: AdminAction;
  targetId?: number;
  targetType?: 'user' | 'item' | 'news' | 'brand';
  details?: Record<string, any>;
  timestamp: string;
}

// News types
export interface AdminNews {
  id: number;
  title: string;
  content: string;
  image?: string;
  brandId?: number;
  Brand?: {
    id: number;
    name: string;
  };
  category?: string;
  views: number;
  likes: number;
  createdAt: string;
  updatedAt: string;
}

// Pagination types
export interface PaginatedResponse<T> {
  items: T[];
  totalItems: number;
  totalPages: number;
  currentPage: number;
}

export interface UsersResponse {
  users: AdminUser[];
  totalUsers: number;
  totalPages: number;
  currentPage: number;
}

export interface ItemsResponse {
  items: AdminItem[];
  totalItems: number;
  totalPages: number;
  currentPage: number;
}

export interface NewsResponse {
  news: NewsNoApprove[];
  totalNews?: number;
  totalPages?: number;
  currentPage?: number;
}

export interface ApprovedNewsResponse {
  news: AdminNews[];
  totalNews?: number;
  totalPages?: number;
  currentPage?: number;
}

// Tab management
export type AdminTab = 'users' | 'items' | 'shop' | 'news';

export interface AdminTabConfig {
  admin: AdminTab[];
  moderator: AdminTab[];
  editor: AdminTab[];
}

