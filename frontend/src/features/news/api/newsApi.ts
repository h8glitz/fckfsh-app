/**
 * News API Service
 * Implements all news-related API calls according to news-api.yaml contract
 */

import {
  News,
  NewsDetailed,
  NewsFilters,
  NewsComment,
  LikeResponse,
  CommentPostRequest,
} from '../model/types';

// Import authFetch from existing services
// @ts-ignore - Using existing JS service
import { newsService } from '../../../services/api';

/**
 * Build query string from filters object
 */
const buildQueryString = (filters?: NewsFilters): string => {
  if (!filters) return '';

  const params = new URLSearchParams();

  if (filters.category) params.append('category', filters.category);
  if (filters.search) params.append('search', filters.search);
  if (filters.brandId !== undefined)
    params.append('brandId', filters.brandId.toString());
  if (filters.limit !== undefined)
    params.append('limit', filters.limit.toString());
  if (filters.offset !== undefined)
    params.append('offset', filters.offset.toString());

  const queryString = params.toString();
  return queryString ? `?${queryString}` : '';
};

/**
 * News API client
 */
export const newsApi = {
  /**
   * Get all news articles with optional filtering
   * GET /api/news
   */
  async getAll(filters?: NewsFilters): Promise<News[]> {
    // Use existing newsService.getAll
    const limit = filters?.limit || 20;
    const offset = filters?.offset || 0;
    const category = filters?.category || null;

    // Call existing service
    const response = await newsService.getAll(limit, offset, category);
    return response || [];
  },

  /**
   * Get news by ID with full details
   * GET /api/news/:id
   */
  async getById(id: number): Promise<NewsDetailed> {
    // Use existing newsService.getNewsById
    const response = await newsService.getNewsById(id);
    return response;
  },

  /**
   * Like a news article
   * POST /api/news/:id/like
   */
  async like(newsId: number): Promise<LikeResponse | null> {
    try {
      // Use existing newsService.toggleLikeNews
      const response = await newsService.toggleLikeNews(newsId);
      return {
        message: response.message || 'News liked successfully',
        likes: response.likes || 0,
      };
    } catch (err: any) {
      // Игнорируем ошибку 429 (duplicate request)
      if (err?.message?.includes('429') || err?.message?.includes('Duplicate request')) {
        console.log('[newsApi] Duplicate like request detected (429), ignoring');
        return null;
      }
      throw err;
    }
  },

  /**
   * Unlike a news article
   * DELETE /api/news/:id/like
   */
  async unlike(newsId: number): Promise<boolean> {
    try {
      // Use existing newsService.toggleLikeNews
      await newsService.toggleLikeNews(newsId);
      return true;
    } catch (err: any) {
      // Игнорируем ошибку 429 (duplicate request)
      if (err?.message?.includes('429') || err?.message?.includes('Duplicate request')) {
        console.log('[newsApi] Duplicate unlike request detected (429), ignoring');
        return false;
      }
      throw err;
    }
  },

  /**
   * Get comments for a news article
   * GET /api/news/:id/comments
   */
  async getComments(newsId: number): Promise<NewsComment[]> {
    // Use existing newsService.getComments
    const response = await newsService.getComments(newsId);
    // Response can be { comments: [...] } or just [...]
    return response.comments || response || [];
  },

  /**
   * Add a comment to news article
   * POST /api/news/:id/comments
   */
  async addComment(
    newsId: number,
    data: CommentPostRequest
  ): Promise<NewsComment | null> {
    console.log('[newsApi] addComment called with:', { newsId, data });
    try {
      // Use existing newsService.addComment
      const response = await newsService.addComment(
        newsId,
        data.content,
        data.parentId || null
      );
      console.log('[newsApi] addComment response:', response);
      return response;
    } catch (err: any) {
      // Игнорируем ошибку 429 (duplicate request) - первый запрос уже создал комментарий
      if (err?.message?.includes('429') || err?.message?.includes('Duplicate request')) {
        console.log('[newsApi] Duplicate request detected (429), ignoring - comment will be created by first request');
        return null; // Возвращаем null, чтобы не падать с ошибкой
      }
      // Прокидываем другие ошибки
      throw err;
    }
  },

  /**
   * Increment news views
   * (Not in contract, but used by existing implementation)
   */
  async incrementViews(newsId: number): Promise<any> {
    // Use existing newsService.incrementViews
    const response = await newsService.incrementViews(newsId);
    return response;
  },
};

