import { API_BASE_URL, MAX_RETRY_ATTEMPTS, RETRY_DELAY, STORAGE_KEYS } from '../config';
import type { ApiResponse } from '../types';
import { getToken, removeToken } from '../lib/token';

// Флаги для предотвращения повторных запросов при ошибках
const failedEndpoints = new Set<string>();
let currentRetryAttempts: Record<string, number> = {};

// Сбросить заблокированные эндпоинты при навигации
window.addEventListener('popstate', () => {
  failedEndpoints.clear();
  currentRetryAttempts = {};
});

export interface RequestConfig extends RequestInit {
  skipAuthCheck?: boolean;
}

export class HttpClient {
  private baseUrl: string;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(
    endpoint: string, 
    config: RequestConfig = {}
  ): Promise<T> {
    const { skipAuthCheck = false, ...requestConfig } = config;
    
    // Получаем токен из localStorage
    const token = this.getToken();
    
    const url = `${this.baseUrl}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;
    
    const headers: Record<string, string> = {
      ...(config.headers as Record<string, string>),
    };

    // Не устанавливаем Content-Type для FormData, браузер сделает это сам
    if (!(requestConfig.body instanceof FormData)) {
      headers['Content-Type'] = 'application/json';
    }
    
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    } else if (!skipAuthCheck && !endpoint.includes('auth/telegram-login')) {
      throw new ApiClientError('Требуется авторизация: токен отсутствует', 'AUTH_REQUIRED', 401);
    }
    
    try {
      console.log(`Fetching: ${url}`);
      
      const response = await fetch(url, {
        ...requestConfig,
        headers,
      });
      
      if (!response.ok) {
        await this.handleError(response);
      }
      
      if (response.status === 204) {
        return null as T;
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error(`Ошибка при запросе к ${endpoint}:`, error);
      
      if (error instanceof ApiClientError) {
        throw error;
      }
      
      throw new ApiClientError(
        error instanceof Error ? error.message : 'Неизвестная ошибка',
        'NETWORK_ERROR'
      );
    }
  }

  private async handleError(response: Response): Promise<never> {
    let errorData: any;
    
    try {
      errorData = await response.json();
    } catch {
      errorData = {
        message: `Ошибка запроса: ${response.status} ${response.statusText}`
      };
    }
    
    // Если ошибка авторизации, автоматически удаляем токен
    if (response.status === 401) {
      console.warn('Ошибка авторизации 401, удаляем токен');
      this.removeToken();
      // Генерируем событие для обновления состояния в AuthContext
      window.dispatchEvent(new Event('tokenRemoved'));
    }
    
    throw new ApiClientError(
      errorData.message || `Ошибка запроса: ${response.status}`,
      errorData.code,
      response.status
    );
  }

  private getToken(): string | null {
    return getToken();
  }

  private removeToken(): void {
    removeToken();
  }

  // HTTP методы
  async get<T>(endpoint: string, config?: RequestConfig): Promise<T> {
    return this.request<T>(endpoint, { ...config, method: 'GET' });
  }

  async post<T>(endpoint: string, data?: any, config?: RequestConfig): Promise<T> {
    const body = data instanceof FormData ? data : JSON.stringify(data);
    return this.request<T>(endpoint, { ...config, method: 'POST', body });
  }

  async put<T>(endpoint: string, data?: any, config?: RequestConfig): Promise<T> {
    const body = data instanceof FormData ? data : JSON.stringify(data);
    return this.request<T>(endpoint, { ...config, method: 'PUT', body });
  }

  async patch<T>(endpoint: string, data?: any, config?: RequestConfig): Promise<T> {
    const body = data instanceof FormData ? data : JSON.stringify(data);
    return this.request<T>(endpoint, { ...config, method: 'PATCH', body });
  }

  async delete<T>(endpoint: string, config?: RequestConfig): Promise<T> {
    return this.request<T>(endpoint, { ...config, method: 'DELETE' });
  }
}

// Синглтон HTTP клиента
export const httpClient = new HttpClient();

// Кастомный класс ошибки API
export class ApiClientError extends Error {
  constructor(
    message: string,
    public code?: string,
    public status?: number
  ) {
    super(message);
    this.name = 'ApiError';
  }
}