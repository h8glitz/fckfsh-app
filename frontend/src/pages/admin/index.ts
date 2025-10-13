/**
 * Admin Page Public API
 * FSD Layer: pages/admin
 */

export { AdminPage } from './ui/AdminPage';
export { UserManagementPanel } from './ui/UserManagementPanel';
export { NewsModerationPanel } from './ui/NewsModerationPanel';
export { ItemManagementPanel } from './ui/ItemManagementPanel';
export { ShopManagementPanel } from './ui/ShopManagementPanel';

// Export types
export type {
  NewsNoApprove,
  AdminUser,
  AdminItem,
  AdminNews,
  BanUserPayload,
  CreateItemPayload,
  AdminAction,
  AdminLog,
  AdminTab,
  AdminTabConfig,
  PaginatedResponse,
  UsersResponse,
  ItemsResponse,
  NewsResponse,
  ApprovedNewsResponse,
} from './model/types';

// Export API
export { adminApi } from './api/adminApi';