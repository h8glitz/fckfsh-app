import { httpClient } from './base';

export const userServiceApi = {
  // Проверить статус награды
  async checkRewardStatus(): Promise<any> {
    return await httpClient.get('/user/reward/status');
  },

  // Получить награду
  async claimReward(language: string = 'ru'): Promise<any> {
    return await httpClient.post('/user/reward/claim', { language });
  },

  // Получить экипированные предметы пользователя
  async getUserEquippedItems(userId?: number): Promise<any> {
    const endpoint = userId ? `/users/${userId}/equipped` : '/user/equipped';
    return await httpClient.get(endpoint);
  }
};

// Legacy совместимость
export const userService = userServiceApi;