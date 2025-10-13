/**
 * Admin API Client
 * FSD Layer: pages/admin/api
 * 
 * This module wraps the existing adminService with TypeScript types
 * and provides a clean FSD-compliant API interface.
 */

import { adminService } from '@/services/api';
import type {
  NewsNoApprove,
  AdminUser,
  AdminItem,
  AdminNews,
  BanUserPayload,
  CreateItemPayload,
  UsersResponse,
  ItemsResponse,
  NewsResponse,
  ApprovedNewsResponse,
} from '../model/types';

/**
 * News Moderation API
 */
export const newsApi = {
  // Get pending news for moderation
  getPendingNews: async (): Promise<NewsResponse> => {
    const result = await adminService.getNewsForModeration();
    return result as unknown as NewsResponse;
  },

  // Get approved news
  getApprovedNews: async (): Promise<ApprovedNewsResponse> => {
    const result = await adminService.getAllApprovedNews();
    return result as unknown as ApprovedNewsResponse;
  },

  // Approve news
  approveNews: async (id: number, category: string = 'general'): Promise<void> => {
    await adminService.approveNews(id, category);
  },

  // Reject news
  rejectNews: async (id: number, rejectionReason: string): Promise<void> => {
    await adminService.rejectNews(id, rejectionReason);
  },

  // Create news
  createNews: async (newsData: {
    title: string;
    content: string;
    brandId?: string;
    publicationDate?: string;
    image?: File;
  }): Promise<NewsNoApprove> => {
    const result = await adminService.createNews(newsData);
    return result as unknown as NewsNoApprove;
  },

  // Update pending news
  updatePendingNews: async (id: number, newsData: {
    title?: string;
    content?: string;
    brandId?: string;
    image?: File;
  }): Promise<NewsNoApprove> => {
    const result = await adminService.updateNewsNoApprove(id, newsData);
    return result as unknown as NewsNoApprove;
  },

  // Update approved news
  updateNews: async (id: number, newsData: {
    title?: string;
    content?: string;
    brandId?: string;
    image?: File;
  }): Promise<AdminNews> => {
    const result = await adminService.updateNews(id, newsData);
    return result as unknown as AdminNews;
  },

  // Delete news
  deleteNews: async (id: number): Promise<void> => {
    await adminService.deleteNews(id);
  },
};

/**
 * User Management API
 */
export const usersApi = {
  // Get all users with pagination and search
  getAllUsers: async (page: number = 1, limit: number = 20, search: string = ''): Promise<UsersResponse> => {
    const result = await adminService.getAllUsers(page, limit, search);
    return result as unknown as UsersResponse;
  },

  // Ban user
  banUser: async (userId: number, payload: BanUserPayload): Promise<{ message: string; user: AdminUser }> => {
    const result = await adminService.banUser(userId, payload.reason, payload.duration as any);
    return result as unknown as { message: string; user: AdminUser };
  },

  // Unban user
  unbanUser: async (userId: number): Promise<{ message: string; user: AdminUser }> => {
    const result = await adminService.unbanUser(userId);
    return result as unknown as { message: string; user: AdminUser };
  },

  // Delete user
  deleteUser: async (userId: number): Promise<{ message: string }> => {
    await adminService.deleteUser(userId);
    return { message: 'User successfully deleted' };
  },

  // Change user role
  changeUserRole: async (userId: number, role: 'user' | 'editor' | 'moderator' | 'admin'): Promise<{ message: string; user: AdminUser }> => {
    const result = await adminService.changeUserRole(userId, role);
    return result as unknown as { message: string; user: AdminUser };
  },
};

/**
 * Item Management API
 */
export const itemsApi = {
  // Get all items with pagination and search
  getAllItems: async (page: number = 1, limit: number = 20, search: string = ''): Promise<ItemsResponse> => {
    const result = await adminService.getAllItems(page, limit, search);
    return result as unknown as ItemsResponse;
  },

  // Create item
  createItem: async (itemData: CreateItemPayload): Promise<{ item: AdminItem }> => {
    const result = await adminService.createItem(itemData);
    return result as unknown as { item: AdminItem };
  },

  // Delete item
  deleteItem: async (itemId: number): Promise<{ message: string }> => {
    await adminService.deleteItem(itemId);
    return { message: 'Item successfully deleted' };
  },

  // Give item to user
  giveItemToUser: async (itemId: number, username: string, quantity: number): Promise<{ message: string }> => {
    const result = await adminService.giveItemToUser(itemId, username, quantity);
    return result as unknown as { message: string };
  },
};

/**
 * Combined admin API
 */
export const adminApi = {
  news: newsApi,
  users: usersApi,
  items: itemsApi,
};

export default adminApi;

