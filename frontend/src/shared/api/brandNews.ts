// Используем publicFetch для публичных запросов и authFetch для защищенных
import { authFetch, publicFetch } from '@/services/api';

export interface BrandNews {
  id: number;
  brandId: number;
  title: string;
  content: string;
  imageUrl?: string;
  videoUrl?: string;
  isApproved: boolean;
  isPromoted?: boolean;
  promotedAt?: string;
  promotedBy?: number;
  createdBy?: number;
  views: number;
  likes: number;
  comments: number;
  liked?: boolean; // Лайкнул ли текущий пользователь
  createdAt: string;
  updatedAt: string;
  brand?: {
    id: number;
    name: string;
    logo: string;
    logoUrl?: string;
    membersCount?: number;
  };
  creator?: {
    id: number;
    username: string;
    avatar?: string;
  };
}

export interface CreateNewsData {
  brandId: number;
  title: string;
  content: string;
  image?: File;
  video?: File;
}

export const brandNewsApi = {
  // Получить все одобренные новости (публичный метод)
  async getApprovedNews(limit: number = 20, offset: number = 0): Promise<BrandNews[]> {
    try {
      const params = new URLSearchParams({
        limit: limit.toString(),
        offset: offset.toString()
      });
      const response = await publicFetch(`/brand-news/approved?${params}`);
      return response || [];
    } catch (error) {
      console.error('Error fetching approved news:', error);
      return [];
    }
  },

  // Получить последнюю новость (публичный метод)
  async getLatestNews(): Promise<BrandNews | null> {
    try {
      const response = await publicFetch('/brand-news/latest');
      return response;
    } catch (error) {
      console.error('Error fetching latest news:', error);
      return null;
    }
  },

  // Получить новости конкретного бренда (с авторизацией для получения liked статуса)
  async getBrandNews(brandId: number, includeUnapproved = false): Promise<BrandNews[]> {
    try {
      const params = includeUnapproved ? '?includeUnapproved=true' : '';
      const response = await authFetch(`/brand-news/brand/${brandId}${params}`);
      return response || [];
    } catch (error) {
      console.error('Error fetching brand news:', error);
      return [];
    }
  },

  // Создать новость
  async createNews(data: CreateNewsData): Promise<BrandNews | null> {
    try {
      const formData = new FormData();
      formData.append('brandId', data.brandId.toString());
      formData.append('title', data.title);
      formData.append('content', data.content);

      if (data.image) {
        formData.append('image', data.image);
      }
      if (data.video) {
        formData.append('video', data.video);
      }

      const response = await authFetch('/brand-news/create', {
        method: 'POST',
        body: formData
        // Не устанавливаем Content-Type для FormData - authFetch сам обработает
      });
      return response;
    } catch (error) {
      console.error('Error creating news:', error);
      return null;
    }
  },

  // Увеличить счетчик просмотров (публичный метод)
  async incrementViews(newsId: number): Promise<void> {
    try {
      await publicFetch(`/brand-news/view/${newsId}`, {
        method: 'POST'
      });
    } catch (error) {
      console.error('Error incrementing views:', error);
    }
  },

  // Административные методы
  async getUnapprovedNews(): Promise<BrandNews[]> {
    try {
      const response = await authFetch('/brand-news/unapproved');
      return response || [];
    } catch (error) {
      console.error('Error fetching unapproved news:', error);
      return [];
    }
  },

  async approveNews(newsId: number): Promise<boolean> {
    try {
      await authFetch(`/brand-news/approve/${newsId}`, {
        method: 'PUT'
      });
      return true;
    } catch (error) {
      console.error('Error approving news:', error);
      return false;
    }
  },

  async rejectNews(newsId: number): Promise<boolean> {
    try {
      await authFetch(`/brand-news/reject/${newsId}`, {
        method: 'DELETE'
      });
      return true;
    } catch (error) {
      console.error('Error rejecting news:', error);
      return false;
    }
  },

  // Продвижение новости в общую ленту
  async promoteNews(newsId: number): Promise<boolean> {
    try {
      await authFetch(`/brand-news/promote/${newsId}`, {
        method: 'PUT'
      });
      return true;
    } catch (error) {
      console.error('Error promoting news:', error);
      return false;
    }
  },

  async unpromoteNews(newsId: number): Promise<boolean> {
    try {
      await authFetch(`/brand-news/unpromote/${newsId}`, {
        method: 'PUT'
      });
      return true;
    } catch (error) {
      console.error('Error unpromoting news:', error);
      return false;
    }
  },

  // Получить продвинутые новости
  async getPromotedNews(limit: number = 10, offset: number = 0): Promise<BrandNews[]> {
    try {
      const params = new URLSearchParams({
        limit: limit.toString(),
        offset: offset.toString()
      });
      const response = await publicFetch(`/brand-news/promoted?${params}`);
      return response || [];
    } catch (error) {
      console.error('Error fetching promoted news:', error);
      return [];
    }
  }
};