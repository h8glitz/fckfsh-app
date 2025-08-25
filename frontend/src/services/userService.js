import { authFetch } from './apiUtils';

export const userService = {
  searchUsers: async (searchTerm) => {
    return await authFetch(`/users/search?q=${encodeURIComponent(searchTerm)}`);
  },
  
  claimReward: async (language) => {
    return await authFetch('/users/claim-reward', {
      method: 'POST',
      body: JSON.stringify({ language })
    });
  },
  
  checkRewardStatus: async () => {
    return await authFetch('/users/reward-status');
  },
  
  updateTradeStatus: async (canReceiveTrades) => {
    return await authFetch('/users/trade-status', {
      method: 'PUT',
      body: JSON.stringify({ canReceiveTrades })
    });
  },
  
  getTradeStatus: async () => {
    return await authFetch('/users/trade-status');
  }
};

export default userService;