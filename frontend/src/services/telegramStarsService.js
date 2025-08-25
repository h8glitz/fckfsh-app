import { authFetch } from './apiUtils';

export const telegramStarsService = {
  createInvoice: async (amount, description, payload) => {
    return await authFetch('/telegram-stars/create-invoice', {
      method: 'POST',
      body: JSON.stringify({ amount, description, payload })
    });
  },
  
  verifyPayment: async (telegramPaymentChargeId) => {
    return await authFetch('/telegram-stars/verify-payment', {
      method: 'POST',
      body: JSON.stringify({ telegramPaymentChargeId })
    });
  },
  
  getPaymentHistory: async (limit = 20, offset = 0) => {
    return await authFetch(`/telegram-stars/payment-history?limit=${limit}&offset=${offset}`);
  },
  
  getStarsBalance: async () => {
    return await authFetch('/telegram-stars/balance');
  },
  
  exchangeStarsToCoins: async (starsAmount) => {
    return await authFetch('/telegram-stars/exchange-to-coins', {
      method: 'POST',
      body: JSON.stringify({ starsAmount })
    });
  },
  
  getExchangeRates: async () => {
    return await authFetch('/telegram-stars/exchange-rates');
  }
};

export default telegramStarsService;