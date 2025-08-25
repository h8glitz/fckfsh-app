import { authFetch } from './apiUtils';

export const tradeService = {
  createTrade: async (receiverId, offeredItems, requestedItems) => {
    return await authFetch('/trades', {
      method: 'POST',
      body: JSON.stringify({ receiverId, offeredItems, requestedItems })
    });
  },
  
  acceptTrade: async (tradeId) => {
    return await authFetch(`/trades/${tradeId}/accept`, { method: 'POST' });
  },
  
  rejectTrade: async (tradeId) => {
    return await authFetch(`/trades/${tradeId}/reject`, { method: 'POST' });
  },
  
  cancelTrade: async (tradeId) => {
    return await authFetch(`/trades/${tradeId}/cancel`, { method: 'POST' });
  },
  
  getSentTrades: async (status = null) => {
    const params = status ? `?status=${status}` : '';
    return await authFetch(`/trades/sent${params}`);
  },
  
  getReceivedTrades: async (status = null) => {
    const params = status ? `?status=${status}` : '';
    return await authFetch(`/trades/received${params}`);
  },
  
  getTradeById: async (tradeId) => {
    return await authFetch(`/trades/${tradeId}`);
  },
  
  getTradeHistory: async (limit = 20, offset = 0) => {
    return await authFetch(`/trades/history?limit=${limit}&offset=${offset}`);
  }
};

export default tradeService;