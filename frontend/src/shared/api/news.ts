import { httpClient as apiClient } from './base';

export interface NewsItem {
  id: number;
  title: string;
  content: string;
  image_url?: string;
  brand_id?: number;
  brand?: {
    id: number;
    name: string;
    slug: string;
  };
  author?: {
    id: string;
    username: string;
  };
  likes_count: number;
  comments_count: number;
  created_at: string;
  updated_at: string;
}

export interface NewsComment {
  id: number;
  content: string;
  news_id: number;
  user_id: string;
  user?: {
    id: string;
    username: string;
    avatar?: string;
  };
  created_at: string;
}

export interface CreateNewsData {
  title: string;
  content: string;
  image?: File;
  brand_id?: number;
}

export interface CreateCommentData {
  content: string;
}

class NewsApi {
  // Получить список новостей
  async getAllNews(limit = 10, offset = 0, brandId?: number | null) {
    const params = new URLSearchParams({
      limit: limit.toString(),
      offset: offset.toString(),
    });
    
    if (brandId) {
      params.append('brand_id', brandId.toString());
    }
    
    const response = await apiClient.get<{ 
      news: NewsItem[]; 
      total: number 
    }>(`/news?${params}`);
    
    return response;
  }

  // Получить новость по ID
  async getNewsById(newsId: number) {
    const response = await apiClient.get<NewsItem>(`/news/${newsId}`);
    return response;
  }

  // Создать новость
  async createNews(data: CreateNewsData) {
    const formData = new FormData();
    formData.append('title', data.title);
    formData.append('content', data.content);
    
    if (data.brand_id) {
      formData.append('brand_id', data.brand_id.toString());
    }
    
    if (data.image) {
      formData.append('image', data.image);
    }
    
    const response = await apiClient.post<NewsItem>('/news', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    
    return response;
  }

  // Обновить новость
  async updateNews(newsId: number, data: Partial<CreateNewsData>) {
    const formData = new FormData();
    
    if (data.title) formData.append('title', data.title);
    if (data.content) formData.append('content', data.content);
    if (data.brand_id) formData.append('brand_id', data.brand_id.toString());
    if (data.image) formData.append('image', data.image);
    
    const response = await apiClient.put<NewsItem>(`/news/${newsId}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    
    return response;
  }

  // Удалить новость
  async deleteNews(newsId: number) {
    await apiClient.delete(`/news/${newsId}`);
  }

  // Лайкнуть/снять лайк с новости
  async toggleLikeNews(newsId: number) {
    const response = await apiClient.post<{ 
      liked: boolean; 
      likes_count: number 
    }>(`/news/${newsId}/like`);
    
    return response;
  }

  // Проверить, лайкнул ли пользователь новость
  async checkUserLike(newsId: number) {
    const response = await apiClient.get<{ liked: boolean }>(`/news/${newsId}/like`);
    return response;
  }

  // Получить комментарии к новости
  async getComments(newsId: number) {
    const response = await apiClient.get<{ 
      comments: NewsComment[] 
    }>(`/news/${newsId}/comments`);
    
    return response;
  }

  // Создать комментарий
  async createComment(newsId: number, data: CreateCommentData) {
    const response = await apiClient.post<NewsComment>(
      `/news/${newsId}/comments`,
      data
    );
    
    return response;
  }

  // Удалить комментарий
  async deleteComment(newsId: number, commentId: number) {
    await apiClient.delete(`/news/${newsId}/comments/${commentId}`);
  }

  // Получить новости по бренду
  async getBrandNews(brandId: number, limit = 10, offset = 0) {
    return this.getAllNews(limit, offset, brandId);
  }

  // Поиск новостей
  async searchNews(query: string, limit = 10, offset = 0) {
    const params = new URLSearchParams({
      q: query,
      limit: limit.toString(),
      offset: offset.toString(),
    });
    
    const response = await apiClient.get<{ 
      news: NewsItem[]; 
      total: number 
    }>(`/news/search?${params}`);
    
    return response;
  }
}

export const newsApi = new NewsApi();

// Legacy совместимость
export const newsService = newsApi;