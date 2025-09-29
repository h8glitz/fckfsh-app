import { httpClient } from './base';

export const userItemApi = {
  // Получить инвентарь текущего пользователя
  async getUserInventory(): Promise<any[]> {
    return await httpClient.get('/user/items');
  },

  // Получить инвентарь другого пользователя
  async getUserInventoryByUser(userId: number): Promise<any[]> {
    return await httpClient.get(`/users/${userId}/items`);
  },

  // Переключить статус экипировки предмета
  async toggleEquipItem(userItemId: number, equip: boolean): Promise<any> {
    return await httpClient.post(`/user/items/${userItemId}/equip`, { equip });
  },

  // Экипировать предмет
  async equipItem(userItemId: number): Promise<any> {
    return await httpClient.post(`/user/items/${userItemId}/equip`, { equip: true });
  },

  // Снять предмет
  async unequipItem(userItemId: number): Promise<any> {
    return await httpClient.post(`/user/items/${userItemId}/equip`, { equip: false });
  },

  // Получить экипированные предметы
  async getEquippedItems(): Promise<any> {
    return await httpClient.get('/user/equipped');
  },

  // Продать предмет
  async sellItem(userItemId: number, quantity: number = 1): Promise<any> {
    return await httpClient.post(`/user/items/${userItemId}/sell`, { quantity });
  },
};

// Legacy совместимость
export const userItemService = userItemApi;