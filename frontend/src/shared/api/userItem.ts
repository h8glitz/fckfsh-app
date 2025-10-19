import { httpClient } from './base';

export const userItemApi = {
  // Получить инвентарь текущего пользователя
  async getUserInventory(): Promise<any[]> {
    return await httpClient.get('/user-items/inventory');
  },

  // Получить инвентарь другого пользователя
  async getUserInventoryByUser(userId: number): Promise<any[]> {
    return await httpClient.get(`/user-items/inventory/${userId}`);
  },

  // Переключить статус экипировки предмета
  async toggleEquipItem(userItemId: number, equip: boolean): Promise<any> {
    return await httpClient.post(`/user-items/toggle-equip/${userItemId}`, { equip });
  },

  // Экипировать предмет
  async equipItem(userItemId: number): Promise<any> {
    return await httpClient.post(`/user-items/toggle-equip/${userItemId}`, { equip: true });
  },

  // Снять предмет
  async unequipItem(userItemId: number): Promise<any> {
    return await httpClient.post(`/user-items/toggle-equip/${userItemId}`, { equip: false });
  },

  // Получить экипированные предметы текущего пользователя
  async getEquippedItems(): Promise<any> {
    return await httpClient.get('/user-items/equipped/current');
  },

  // Получить экипированные предметы другого пользователя
  async getUserEquippedItems(userId: number): Promise<any> {
    return await httpClient.get(`/user-items/equipped/${userId}`);
  },
};

// Legacy совместимость
export const userItemService = userItemApi;
