// Common types
export interface BaseEntity {
  id: number;
  createdAt: string;
  updatedAt: string;
}

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// User types
export interface User extends BaseEntity {
  telegramId: number;
  username: string;
  firstName?: string;
  lastName?: string;
  photoUrl?: string;
  languageCode?: string;
  isPremium?: boolean;
  level: number;
  coins: number;
  donate_coins: number;
  role: 'user' | 'admin' | 'moderator' | 'editor';
  isBanned: boolean;
  banReason?: string;
  banUntil?: string;
}

// Auth types
export interface LoginData {
  telegramId: number;
  username: string;
  firstName?: string;
  lastName?: string;
  photoUrl?: string;
  languageCode?: string;
  isPremium?: boolean;
  referralCode?: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

// Token types
export interface TokenPayload {
  userId: number;
  telegramId: number;
  role: string;
  iat: number;
  exp: number;
}

// Error types
export interface ApiError {
  message: string;
  code?: string;
  status?: number;
}

// Theme types
export type Theme = 'light' | 'dark';
export type Language = 'ru' | 'en';

// 3D Scene types
export interface CameraPosition {
  alpha: number;
  beta: number;
  radius: number;
  target: { x: number; y: number; z: number };
}

export interface LightSettings {
  hemisphericIntensity: number;
  pointIntensity: number;
  pointPositionY: number;
  ambientColor: string;
}

// Utility types
export type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;
export type RequireAtLeastOne<T, Keys extends keyof T = keyof T> = 
  Pick<T, Exclude<keyof T, Keys>> & 
  { [K in Keys]-?: Required<Pick<T, K>> & Partial<Pick<T, Keys>> }[Keys];