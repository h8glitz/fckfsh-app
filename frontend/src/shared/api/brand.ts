import { httpClient } from './base';
import { 
  Brand, 
  BrandMember, 
  BrandStats, 
  CreateBrandInput, 
  UpdateBrandInput,
  JoinBrandInput,
  BrandInvite 
} from '@/entities/brand';

export const brandApi = {
  // Получить список брендов
  async getList(params?: {
    page?: number;
    limit?: number;
    search?: string;
    isActive?: boolean;
  }): Promise<{ brands: Brand[]; total: number }> {
    const queryString = params ? '?' + new URLSearchParams(params as any).toString() : '';
    return await httpClient.get(`/brands${queryString}`);
  },

  // Получить бренд по ID
  async getById(id: number): Promise<Brand> {
    return await httpClient.get(`/brands/${id}`);
  },

  // Создать новый бренд
  async create(input: CreateBrandInput): Promise<Brand> {
    const formData = new FormData();
    formData.append('name', input.name);
    if (input.description) formData.append('description', input.description);
    if (input.logo) formData.append('logo', input.logo);
    if (input.settings) formData.append('settings', JSON.stringify(input.settings));

    return await httpClient.post('/brands', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },

  // Обновить бренд
  async update(id: number, input: UpdateBrandInput): Promise<Brand> {
    const formData = new FormData();
    if (input.name) formData.append('name', input.name);
    if (input.description) formData.append('description', input.description);
    if (input.logo) formData.append('logo', input.logo);
    if (input.settings) formData.append('settings', JSON.stringify(input.settings));

    return await httpClient.put(`/brands/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },

  // Удалить бренд
  async delete(id: number): Promise<void> {
    await httpClient.delete(`/brands/${id}`);
  },

  // Получить участников бренда
  async getMembers(brandId: number): Promise<BrandMember[]> {
    return await httpClient.get(`/brands/${brandId}/members`);
  },

  // Присоединиться к бренду
  async join(input: JoinBrandInput): Promise<BrandMember> {
    return await httpClient.post('/brands/join', input);
  },

  // Покинуть бренд
  async leave(brandId: number): Promise<void> {
    await httpClient.post(`/brands/${brandId}/leave`);
  },

  // Удалить участника из бренда
  async removeMember(brandId: number, userId: number): Promise<void> {
    await httpClient.delete(`/brands/${brandId}/members/${userId}`);
  },

  // Изменить роль участника
  async updateMemberRole(brandId: number, userId: number, role: string): Promise<BrandMember> {
    return await httpClient.put(`/brands/${brandId}/members/${userId}`, { role });
  },

  // Получить статистику бренда
  async getStats(brandId: number): Promise<BrandStats> {
    return await httpClient.get(`/brands/${brandId}/stats`);
  },

  // Создать инвайт
  async createInvite(brandId: number, maxUses?: number, expiresIn?: number): Promise<BrandInvite> {
    return await httpClient.post(`/brands/${brandId}/invites`, { maxUses, expiresIn });
  },

  // Получить список инвайтов
  async getInvites(brandId: number): Promise<BrandInvite[]> {
    return await httpClient.get(`/brands/${brandId}/invites`);
  },

  // Удалить инвайт
  async deleteInvite(brandId: number, inviteId: number): Promise<void> {
    await httpClient.delete(`/brands/${brandId}/invites/${inviteId}`);
  },

  // Получить бренды пользователя
  async getUserBrands(userId?: number): Promise<Brand[]> {
    const endpoint = userId ? `/users/${userId}/brands` : '/user/brands';
    return await httpClient.get(endpoint);
  }
};