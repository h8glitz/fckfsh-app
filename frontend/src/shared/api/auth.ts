import { httpClient } from './base';
import { API_ENDPOINTS } from '../config';
import type { AuthResponse, LoginData, User } from '../types';

export class AuthApi {
  async loginByTelegramId(userData: LoginData): Promise<AuthResponse> {
    // P0 SECURITY: Send initData for HMAC verification (FR-078)
    const tg = (window as any).Telegram?.WebApp;
    const initData = tg?.initData;

    if (!initData) {
      console.warn('⚠️ No Telegram initData available - using legacy unsafe flow');
      console.log('Отправка данных для авторизации (legacy):', {
        ...userData,
        telegramId: userData.telegramId ? String(userData.telegramId).substring(0, 4) + '...' : null,
      });
    } else {
      console.log('✅ Отправка безопасных данных с initData (HMAC-подписанные)');
    }

    try {
      // Send cryptographically signed initData to backend
      const requestBody = initData 
        ? { initData } // Secure flow with HMAC signature
        : userData;    // Legacy flow (backward compatibility)

      const data = await httpClient.post<AuthResponse>(API_ENDPOINTS.auth.login, requestBody, {
        skipAuthCheck: true,
      });

      if (!data || !data.token) {
        throw new Error('Сервер не вернул токен авторизации');
      }

      console.log('Авторизация успешна, получен токен');
      return data;
    } catch (error) {
      console.error('Детали ошибки авторизации:', error);
      throw error;
    }
  }

  async checkTelegramUser(telegramId: number): Promise<{ exists: boolean }> {
    return httpClient.get(`${API_ENDPOINTS.auth.checkUser}/${telegramId}`, { skipAuthCheck: true });
  }

  async getProfile(): Promise<User> {
    return httpClient.get<User>(API_ENDPOINTS.auth.profile);
  }

  async updateProfile(profileData: Partial<User>): Promise<User> {
    return httpClient.put<User>(API_ENDPOINTS.auth.profile, profileData);
  }

  // Методы для работы с друзьями и рефералами
  async getFriends(params?: {
    search?: string;
    page?: number;
    limit?: number;
    offset?: number;
  }): Promise<any> {
    const queryParams = new URLSearchParams();
    if (params?.search) queryParams.append('search', params.search);
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.offset !== undefined) queryParams.append('offset', params.offset.toString());

    const query = queryParams.toString();
    return httpClient.get(`/referral/friends${query ? `?${query}` : ''}`);
  }

  async getReferralStats(): Promise<any> {
    return httpClient.get('/referral/stats');
  }

  async generateFriendReferralLink(): Promise<{ referralLink: string; code: string }> {
    const response = await httpClient.get<{ referralCode: string }>('/referral/code');
    // Backend возвращает { referralCode }, формируем URL самостоятельно
    const botUsername = 'fckfshbot'; // TODO: вынести в конфиг
    const referralLink = `https://t.me/${botUsername}?start=ref_${response.referralCode}`;
    return {
      referralLink,
      code: response.referralCode,
    };
  }

  async withdrawReferralEarnings(): Promise<{
    success: boolean;
    message: string;
    withdrawnAmount: number;
    newBalance: number;
  }> {
    return httpClient.post('/referral/withdraw');
  }
}

export const authApi = new AuthApi();
