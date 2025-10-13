import { User, UserRole } from '@/entities/user';

// Расширенный тип User с полями для валюты
export interface ExtendedUser extends Omit<User, 'role'> {
  coins: number;
  donate_coins: number;
  isBanned?: boolean;
  role: UserRole | 'editor'; // Добавляем поддержку роли 'editor'
}

// Утилитарные функции для работы с User
export const isAdminOrModerator = (user: ExtendedUser | null): boolean => {
  return user?.role === UserRole.ADMIN || user?.role === UserRole.MODERATOR || user?.role === 'editor';
};

// Типы для утилит
export interface TranslationFunction {
  (key: string): string;
  language: string;
}

export interface TelegramUser {
  id: number;
  username?: string;
  firstName?: string;
  lastName?: string;
  photoUrl?: string;
  languageCode?: string;
  isPremium?: boolean;
}