import { httpClient } from './base';
import { API_ENDPOINTS } from '../config';
import type { AuthResponse, LoginData, User } from '../types';

export class AuthApi {
  async loginByTelegramId(userData: LoginData): Promise<AuthResponse> {
    console.log('Отправка данных для авторизации:', {
      ...userData,
      telegramId: userData.telegramId ? String(userData.telegramId).substring(0, 4) + '...' : null
    });
    
    try {
      const data = await httpClient.post<AuthResponse>(
        API_ENDPOINTS.auth.login,
        userData,
        { skipAuthCheck: true }
      );
      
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
    return httpClient.get(
      `${API_ENDPOINTS.auth.checkUser}/${telegramId}`,
      { skipAuthCheck: true }
    );
  }

  async getProfile(): Promise<User> {
    return httpClient.get<User>(API_ENDPOINTS.auth.profile);
  }

  async updateProfile(profileData: Partial<User>): Promise<User> {
    return httpClient.put<User>(API_ENDPOINTS.auth.profile, profileData);
  }

  // Методы для работы с друзьями и рефералами
  async getFriends(params?: { search?: string; page?: number; limit?: number }): Promise<any> {
    const queryParams = new URLSearchParams();
    if (params?.search) queryParams.append('search', params.search);
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    
    const query = queryParams.toString();
    return httpClient.get(`/friends${query ? `?${query}` : ''}`);
  }

  async getReferralStats(): Promise<any> {
    return httpClient.get('/referral-stats');
  }

  async generateFriendReferralLink(): Promise<{ referralLink: string }> {
    return httpClient.post('/generate-referral-link');
  }
}

export const authApi = new AuthApi();