import { authFetch } from './apiUtils';

export const adminService = {
  getAllItems: async () => {
    return await authFetch('/admin/items');
  },
  
  giveItemToUser: async (userId, itemId, quantity) => {
    return await authFetch('/admin/give-item', {
      method: 'POST',
      body: JSON.stringify({ userId, itemId, quantity })
    });
  },
  
  updateItem: async (itemId, itemData) => {
    return await authFetch(`/admin/items/${itemId}`, {
      method: 'PUT',
      body: JSON.stringify(itemData)
    });
  },
  
  createItem: async (itemData) => {
    return await authFetch('/admin/items', {
      method: 'POST',
      body: JSON.stringify(itemData)
    });
  },
  
  deleteItem: async (itemId) => {
    return await authFetch(`/admin/items/${itemId}`, {
      method: 'DELETE'
    });
  },
  
  getUsersList: async (page = 1, limit = 50) => {
    return await authFetch(`/admin/users?page=${page}&limit=${limit}`);
  },
  
  getUserDetails: async (userId) => {
    return await authFetch(`/admin/users/${userId}`);
  },
  
  updateUserBalance: async (userId, balanceType, amount) => {
    return await authFetch(`/admin/users/${userId}/balance`, {
      method: 'PUT',
      body: JSON.stringify({ balanceType, amount })
    });
  },
  
  banUser: async (userId, reason) => {
    return await authFetch(`/admin/users/${userId}/ban`, {
      method: 'POST',
      body: JSON.stringify({ reason })
    });
  },
  
  unbanUser: async (userId) => {
    return await authFetch(`/admin/users/${userId}/unban`, {
      method: 'POST'
    });
  },
  
  getSystemStats: async () => {
    return await authFetch('/admin/stats');
  },
  
  getAuditLogs: async (page = 1, limit = 50) => {
    return await authFetch(`/admin/audit-logs?page=${page}&limit=${limit}`);
  }
};

export default adminService;