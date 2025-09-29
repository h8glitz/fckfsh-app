import { User } from '@/entities/user';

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
  isNewUser?: boolean;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

export interface AuthContextValue extends AuthState {
  token: string | null;
  loginByTelegramId: (telegramId: number, username: string, additionalData?: Partial<LoginData>) => Promise<void>;
  checkTelegramUser: (telegramId: number) => Promise<{ exists: boolean }>;
  logout: () => void;
  updateProfile: (profileData: Partial<User>) => Promise<User>;
  updateUser: (updatedUserData: Partial<User>) => void;
  updateUserData: (userData: User) => void;
  clearError: () => void;
}