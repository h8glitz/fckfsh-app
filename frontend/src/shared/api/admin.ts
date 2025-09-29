import { httpClient as apiClient } from './base';

export interface AdminStats {
  totalUsers: number;
  activeUsers: number;
  totalBrands: number;
  totalItems: number;
  totalTransactions: number;
  revenue: {
    daily: number;
    weekly: number;
    monthly: number;
  };
}

export interface UserManagement {
  id: string;
  username: string;
  telegramId: number;
  role: string;
  coins: number;
  donate_coins: number;
  is_banned: boolean;
  created_at: string;
  last_active: string;
}

export interface TransactionRecord {
  id: number;
  user_id: string;
  type: 'purchase' | 'reward' | 'donation' | 'refund';
  amount: number;
  currency: 'coins' | 'donate_coins' | 'stars';
  description: string;
  created_at: string;
  status: 'pending' | 'completed' | 'failed';
}

class AdminApi {
  // Получить статистику системы
  async getSystemStats() {
    const response = await apiClient.get<AdminStats>('/admin/stats');
    return response;
  }

  // Управление пользователями
  async getUsers(params?: {
    page?: number;
    limit?: number;
    search?: string;
    role?: string;
    is_banned?: boolean;
  }) {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.search) queryParams.append('search', params.search);
    if (params?.role) queryParams.append('role', params.role);
    if (params?.is_banned !== undefined) queryParams.append('is_banned', params.is_banned.toString());
    
    const query = queryParams.toString();
    const response = await apiClient.get<{
      users: UserManagement[];
      total: number;
    }>(`/admin/users${query ? `?${query}` : ''}`);
    
    return response;
  }

  // Получить пользователя по ID
  async getUserById(userId: string) {
    const response = await apiClient.get<UserManagement>(`/admin/users/${userId}`);
    return response;
  }

  // Обновить пользователя
  async updateUser(userId: string, data: Partial<UserManagement>) {
    const response = await apiClient.put<UserManagement>(`/admin/users/${userId}`, data);
    return response;
  }

  // Забанить пользователя
  async banUser(userId: string, reason?: string) {
    const response = await apiClient.post(`/admin/users/${userId}/ban`, { reason });
    return response;
  }

  // Разбанить пользователя
  async unbanUser(userId: string) {
    const response = await apiClient.post(`/admin/users/${userId}/unban`);
    return response;
  }

  // Управление балансом пользователя
  async updateUserBalance(userId: string, data: {
    coins?: number;
    donate_coins?: number;
    operation: 'add' | 'subtract' | 'set';
    reason?: string;
  }) {
    const response = await apiClient.post(`/admin/users/${userId}/balance`, data);
    return response;
  }

  // Получить транзакции
  async getTransactions(params?: {
    page?: number;
    limit?: number;
    user_id?: string;
    type?: string;
    status?: string;
    date_from?: string;
    date_to?: string;
  }) {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.user_id) queryParams.append('user_id', params.user_id);
    if (params?.type) queryParams.append('type', params.type);
    if (params?.status) queryParams.append('status', params.status);
    if (params?.date_from) queryParams.append('date_from', params.date_from);
    if (params?.date_to) queryParams.append('date_to', params.date_to);
    
    const query = queryParams.toString();
    const response = await apiClient.get<{
      transactions: TransactionRecord[];
      total: number;
    }>(`/admin/transactions${query ? `?${query}` : ''}`);
    
    return response;
  }

  // Создать транзакцию вручную
  async createTransaction(data: {
    user_id: string;
    type: string;
    amount: number;
    currency: string;
    description: string;
  }) {
    const response = await apiClient.post<TransactionRecord>('/admin/transactions', data);
    return response;
  }

  // Управление брендами
  async getBrandsAdmin(params?: {
    page?: number;
    limit?: number;
    search?: string;
    is_active?: boolean;
  }) {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.search) queryParams.append('search', params.search);
    if (params?.is_active !== undefined) queryParams.append('is_active', params.is_active.toString());
    
    const query = queryParams.toString();
    const response = await apiClient.get(`/admin/brands${query ? `?${query}` : ''}`);
    return response;
  }

  // Активировать/деактивировать бренд
  async toggleBrandStatus(brandId: number, is_active: boolean) {
    const response = await apiClient.put(`/admin/brands/${brandId}/status`, { is_active });
    return response;
  }

  // Управление предметами
  async getItemsAdmin(params?: {
    page?: number;
    limit?: number;
    search?: string;
    brand_id?: number;
    category?: string;
  }) {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.search) queryParams.append('search', params.search);
    if (params?.brand_id) queryParams.append('brand_id', params.brand_id.toString());
    if (params?.category) queryParams.append('category', params.category);
    
    const query = queryParams.toString();
    const response = await apiClient.get(`/admin/items${query ? `?${query}` : ''}`);
    return response;
  }

  // Удалить предмет
  async deleteItem(itemId: number) {
    await apiClient.delete(`/admin/items/${itemId}`);
  }

  // Системные настройки
  async getSystemSettings() {
    const response = await apiClient.get('/admin/settings');
    return response;
  }

  // Обновить системные настройки
  async updateSystemSettings(settings: Record<string, any>) {
    const response = await apiClient.put('/admin/settings', settings);
    return response;
  }

  // Логи системы
  async getSystemLogs(params?: {
    page?: number;
    limit?: number;
    level?: 'error' | 'warn' | 'info' | 'debug';
    module?: string;
    date_from?: string;
    date_to?: string;
  }) {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.level) queryParams.append('level', params.level);
    if (params?.module) queryParams.append('module', params.module);
    if (params?.date_from) queryParams.append('date_from', params.date_from);
    if (params?.date_to) queryParams.append('date_to', params.date_to);
    
    const query = queryParams.toString();
    const response = await apiClient.get(`/admin/logs${query ? `?${query}` : ''}`);
    return response;
  }

  // Экспорт данных
  async exportData(type: 'users' | 'transactions' | 'brands' | 'items', format: 'csv' | 'json' = 'csv') {
    const response = await apiClient.get(`/admin/export/${type}?format=${format}`, {
      responseType: 'blob'
    } as any);
    return response;
  }
}

export const adminApi = new AdminApi();

// Legacy совместимость
export const adminService = adminApi;