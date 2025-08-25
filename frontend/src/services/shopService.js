import { authFetch } from './apiUtils';

export const shopService = {
  getShopItems: async (filters = {}) => {
    const queryString = new URLSearchParams(filters).toString();
    return await authFetch(`/shop/items${queryString ? `?${queryString}` : ''}`);
  },
  
  purchaseItem: async (itemId, quantity, currencyType = "coins") => {
    return await authFetch('/shop/purchase', {
      method: 'POST',
      body: JSON.stringify({ itemId, quantity, currencyType })
    });
  },
  
  purchasePack: async (packId, currencyType = "coins") => {
    return await authFetch('/shop/purchase-pack', {
      method: 'POST',
      body: JSON.stringify({ packId, currencyType })
    });
  },
  
  purchaseDonateCoins: async (donateCoinsPackId) => {
    return await authFetch('/shop/purchase-donate-coins', {
      method: 'POST',
      body: JSON.stringify({ donateCoinsPackId })
    });
  },
  
  confirmTelegramPayment: async (telegramPaymentChargeId, donateCoinsPackId, payload) => {
    return await authFetch('/shop/confirm-telegram-payment', {
      method: 'POST',
      body: JSON.stringify({ telegramPaymentChargeId, donateCoinsPackId, payload })
    });
  },
  
  getItemDetails: async (itemId) => {
    return await authFetch(`/shop/items/${itemId}`);
  },
  
  getShopStatus: async () => {
    return await authFetch('/shop/status');
  },
  
  adminRefreshShopItems: async () => {
    return await authFetch('/shop/admin/refresh', {
      method: 'POST'
    });
  },
  
  addItemToShop: async (itemData) => {
    return await authFetch('/shop/items', {
      method: 'POST',
      body: JSON.stringify(itemData)
    });
  }
};

export default shopService;