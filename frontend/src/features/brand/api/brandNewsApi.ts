/**
 * Brand News API Client
 *
 * Handles all brand news-related API calls
 */

import { authFetch } from '@/services/api';

export interface BrandNews {
  id: number;
  brandId: number;
  title: string;
  content: string;
  imageUrl?: string;
  videoUrl?: string;
  isApproved: boolean;
  approvedBy?: number;
  approvedAt?: string;
  views: number;
  likes: number;
  comments: number;
  createdBy: number;
  createdAt: string;
  updatedAt: string;
  brand?: {
    id: number;
    name: string;
    logo: string;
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
  /**
   * Get all approved news for feed
   */
  async getNewsFeed(limit = 20, offset = 0): Promise<BrandNews[]> {
    return authFetch(`/brand-news/feed?limit=${limit}&offset=${offset}`);
  },

  /**
   * Get latest approved news
   */
  async getLatestNews(): Promise<BrandNews | null> {
    try {
      return await authFetch('/brand-news/latest');
    } catch (error) {
      console.log('Нет последних новостей');
      return null;
    }
  },

  /**
   * Get news for specific brand
   */
  async getBrandNews(brandId: number, limit = 10, offset = 0): Promise<BrandNews[]> {
    return authFetch(`/brand-news/brand/${brandId}?limit=${limit}&offset=${offset}`);
  },

  /**
   * Create news for brand
   */
  async createNews(data: CreateNewsData): Promise<BrandNews> {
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

    return authFetch('/brand-news', {
      method: 'POST',
      body: formData,
    });
  },

  /**
   * Get unapproved news (admin only)
   */
  async getUnapprovedNews(): Promise<BrandNews[]> {
    return authFetch('/brand-news/unapproved');
  },

  /**
   * Approve news (admin only)
   */
  async approveNews(newsId: number): Promise<void> {
    return authFetch(`/brand-news/${newsId}/approve`, {
      method: 'POST',
    });
  },

  /**
   * Reject news (admin only)
   */
  async rejectNews(newsId: number): Promise<void> {
    return authFetch(`/brand-news/${newsId}/reject`, {
      method: 'DELETE',
    });
  },

  /**
   * Increment view count
   */
  async incrementViews(newsId: number): Promise<{ views: number }> {
    return authFetch(`/brand-news/${newsId}/view`, {
      method: 'POST',
    });
  },

  /**
   * Toggle like on news
   */
  async toggleLike(newsId: number): Promise<{ liked: boolean; likesCount: number }> {
    return authFetch(`/brand-news/${newsId}/like`, {
      method: 'POST',
    });
  },

  /**
   * Check if user liked news
   */
  async checkUserLike(newsId: number): Promise<{ liked: boolean }> {
    return authFetch(`/brand-news/${newsId}/like`);
  },
};