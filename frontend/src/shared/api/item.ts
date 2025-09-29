import { httpClient } from './base';
import { 
  Item, 
  UserItem, 
  EquippedItems,
  ItemFilters,
  PurchaseItemInput,
  EquipItemInput 
} from '@/entities/item';

export const itemApi = {
  // Получить список предметов
  async getList(filters?: ItemFilters): Promise<{ items: Item[]; total: number }> {
    const queryString = filters ? '?' + new URLSearchParams(filters as any).toString() : '';
    return await httpClient.get(`/items${queryString}`);
  },

  // Получить предмет по ID
  async getById(id: number): Promise<Item> {
    return await httpClient.get(`/items/${id}`);
  },

  // Получить предметы пользователя
  async getUserItems(userId?: number): Promise<UserItem[]> {
    const endpoint = userId ? `/users/${userId}/items` : '/user/items';
    return await httpClient.get(endpoint);
  },

  // Получить экипированные предметы
  async getEquippedItems(userId?: number): Promise<EquippedItems> {
    const endpoint = userId ? `/users/${userId}/equipped` : '/user/equipped';
    return await httpClient.get(endpoint);
  },

  // Купить предмет
  async purchase(input: PurchaseItemInput): Promise<UserItem> {
    return await httpClient.post('/items/purchase', input);
  },

  // Экипировать предмет
  async equip(input: EquipItemInput): Promise<EquippedItems> {
    return await httpClient.post('/items/equip', input);
  },

  // Снять предмет
  async unequip(slot: string): Promise<EquippedItems> {
    return await httpClient.post('/items/unequip', { slot });
  },

  // Получить предметы магазина
  async getShopItems(): Promise<Item[]> {
    return await httpClient.get('/shop/items');
  },

  // Получить рекомендуемые предметы
  async getRecommended(limit: number = 8): Promise<Item[]> {
    return await httpClient.get(`/items/recommended?limit=${limit}`);
  },

  // Получить новые предметы
  async getNewArrivals(limit: number = 8): Promise<Item[]> {
    return await httpClient.get(`/items/new?limit=${limit}`);
  },

  // Получить предметы по типу
  async getByType(type: string): Promise<Item[]> {
    return await httpClient.get(`/items/type/${type}`);
  },

  // Получить предметы бренда
  async getByBrand(brandId: number): Promise<Item[]> {
    return await httpClient.get(`/brands/${brandId}/items`);
  },

  // Поиск предметов
  async search(query: string): Promise<Item[]> {
    return await httpClient.get(`/items/search?q=${encodeURIComponent(query)}`);
  }
};