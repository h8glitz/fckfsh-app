import { httpClient as apiClient } from './base';

export interface PreloadData {
  user?: {
    id: string;
    username: string;
    telegram_id: number;
    coins: number;
    donate_coins: number;
    role: string;
    is_banned: boolean;
    settings?: Record<string, any>;
  };
  brands?: Array<{
    id: number;
    name: string;
    slug: string;
    description?: string;
    logo_url?: string;
    member_count: number;
    is_member: boolean;
  }>;
  items?: Array<{
    id: number;
    name: string;
    category: string;
    brand_id: number;
    price: number;
    currency: 'coins' | 'donate_coins';
    model_url?: string;
    preview_url?: string;
  }>;
  userItems?: Array<{
    id: number;
    item_id: number;
    is_equipped: boolean;
    acquired_at: string;
  }>;
  settings?: {
    app_version: string;
    features: Record<string, boolean>;
    maintenance: boolean;
  };
}

export interface PreloadOptions {
  includeUser?: boolean;
  includeBrands?: boolean;
  includeItems?: boolean;
  includeUserItems?: boolean;
  includeSettings?: boolean;
}

class PreloadApi {
  // Предзагрузить все необходимые данные для приложения
  async preloadAppData(options: PreloadOptions = {}): Promise<PreloadData> {
    const queryParams = new URLSearchParams();
    
    // По умолчанию загружаем всё
    const defaultOptions: PreloadOptions = {
      includeUser: true,
      includeBrands: true,
      includeItems: true,
      includeUserItems: true,
      includeSettings: true,
    };
    
    const finalOptions = { ...defaultOptions, ...options };
    
    Object.entries(finalOptions).forEach(([key, value]) => {
      if (value) {
        queryParams.append(key, 'true');
      }
    });
    
    const query = queryParams.toString();
    const response = await apiClient.get<PreloadData>(`/preload${query ? `?${query}` : ''}`);
    return response;
  }

  // Предзагрузить данные для конкретного пользователя
  async preloadUserData(userId?: string): Promise<{
    profile: any;
    inventory: any[];
    brands: any[];
    stats: any;
  }> {
    const endpoint = userId ? `/preload/user/${userId}` : '/preload/user';
    const response = await apiClient.get<{
      profile: any;
      inventory: any[];
      brands: any[];
      stats: any;
    }>(endpoint);
    return response;
  }

  // Предзагрузить данные для магазина
  async preloadShopData(): Promise<{
    categories: any[];
    items: any[];
    featured: any[];
    promotions: any[];
  }> {
    const response = await apiClient.get<{
      categories: any[];
      items: any[];
      featured: any[];
      promotions: any[];
    }>('/preload/shop');
    return response;
  }

  // Предзагрузить данные для инвентаря
  async preloadInventoryData(): Promise<{
    items: any[];
    equipped: any;
    categories: string[];
  }> {
    const response = await apiClient.get<{
      items: any[];
      equipped: any;
      categories: string[];
    }>('/preload/inventory');
    return response;
  }

  // Предзагрузить данные для брендов
  async preloadBrandsData(): Promise<{
    allBrands: any[];
    userBrands: any[];
    popularBrands: any[];
  }> {
    const response = await apiClient.get<{
      allBrands: any[];
      userBrands: any[];
      popularBrands: any[];
    }>('/preload/brands');
    return response;
  }

  // Предзагрузить критические ресурсы (3D модели, текстуры)
  async preloadAssets(assetList?: string[]): Promise<{
    loaded: string[];
    failed: string[];
  }> {
    const response = await apiClient.post<{
      loaded: string[];
      failed: string[];
    }>('/preload/assets', { assets: assetList });
    return response;
  }

  // Предзагрузить конфигурацию приложения
  async preloadConfig(): Promise<{
    features: Record<string, boolean>;
    limits: Record<string, number>;
    urls: Record<string, string>;
    version: string;
  }> {
    const response = await apiClient.get<{
      features: Record<string, boolean>;
      limits: Record<string, number>;
      urls: Record<string, string>;
      version: string;
    }>('/preload/config');
    return response;
  }

  // Предзагрузить локализацию
  async preloadLocalization(locale: string = 'ru'): Promise<Record<string, any>> {
    const response = await apiClient.get<Record<string, any>>(`/preload/localization/${locale}`);
    return response;
  }

  // Получить манифест для кэширования
  async getCacheManifest(): Promise<{
    version: string;
    resources: Array<{
      url: string;
      type: 'image' | 'model' | 'data';
      size: number;
      hash: string;
    }>;
  }> {
    const response = await apiClient.get<{
      version: string;
      resources: Array<{
        url: string;
        type: 'image' | 'model' | 'data';
        size: number;
        hash: string;
      }>;
    }>('/preload/manifest');
    return response;
  }

  // Проверить актуальность кэша
  async validateCache(manifest: { version: string; hashes: Record<string, string> }): Promise<{
    isValid: boolean;
    outdated: string[];
  }> {
    const response = await apiClient.post<{
      isValid: boolean;
      outdated: string[];
    }>('/preload/validate-cache', manifest);
    return response;
  }

  // Отчет о предзагрузке
  async reportPreloadMetrics(metrics: {
    loadTime: number;
    failedResources: string[];
    cacheHits: number;
    cacheMisses: number;
  }): Promise<void> {
    await apiClient.post('/preload/metrics', metrics);
  }
}

export const preloadApi = new PreloadApi();

// Legacy совместимость
export const preloadService = preloadApi;