import { authFetch } from './apiUtils';

export const userItemService = {
  getUserInventory: async (filters = {}) => {
    const queryString = new URLSearchParams(filters).toString();
    return await authFetch(`/user-items${queryString ? `?${queryString}` : ''}`);
  },
  
  getUserInventoryByUser: async (userId, filters = {}) => {
    const queryString = new URLSearchParams(filters).toString();
    return await authFetch(`/user-items/user/${userId}${queryString ? `?${queryString}` : ''}`);
  },
  
  getUserItemById: async (userItemId, userId = null) => {
    const params = new URLSearchParams();
    if (userId) {
      params.append('userId', userId);
    }
    const queryString = params.toString();
    return await authFetch(`/user-items/${userItemId}${queryString ? `?${queryString}` : ''}`);
  },
  
  toggleEquipItem: async (userItemId, equip) => {
    return await authFetch(`/user-items/${userItemId}/equip`, {
      method: 'PUT',
      body: JSON.stringify({ equip })
    });
  },
  
  getUserEquippedItems: async (userId) => {
    return await authFetch(`/user-items/equipped/${userId}`);
  },
  
  discardItem: async (userItemId, quantity) => {
    return await authFetch(`/user-items/${userItemId}/discard`, {
      method: 'DELETE',
      body: JSON.stringify({ quantity })
    });
  },
  
  transferItem: async (userItemId, receiverId, quantity) => {
    return await authFetch(`/user-items/${userItemId}/transfer`, {
      method: 'POST',
      body: JSON.stringify({ receiverId, quantity })
    });
  }
};

export default userItemService;