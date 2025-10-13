// Exchange API client for FSD architecture (T024)
import { ExchangeOffer, CreateOfferData, ExchangeFilters } from '../model/types';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

// Helper function to get auth token
const getAuthToken = (): string | null => {
  return localStorage.getItem('token');
};

// Helper function for authenticated fetch
const authFetch = async (url: string, options: RequestInit = {}) => {
  const token = getAuthToken();
  
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  // Merge with existing headers
  if (options.headers) {
    Object.assign(headers, options.headers);
  }
  
  const response = await fetch(`${API_BASE_URL}${url}`, {
    ...options,
    headers,
  });
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({
      message: `Request error: ${response.status} ${response.statusText}`
    }));
    throw new Error(error.message || `Request error: ${response.status}`);
  }
  
  if (response.status === 204) {
    return null;
  }
  
  return response.json();
};

export const exchangeApi = {
  /**
   * Get all exchange listings with optional filters
   */
  getAll: async (filters?: ExchangeFilters): Promise<ExchangeOffer[]> => {
    const queryParams = new URLSearchParams();
    
    if (filters?.rarity) queryParams.append('rarity', filters.rarity);
    if (filters?.priceMin) queryParams.append('priceMin', filters.priceMin.toString());
    if (filters?.priceMax) queryParams.append('priceMax', filters.priceMax.toString());
    if (filters?.category) queryParams.append('category', filters.category);
    if (filters?.search) queryParams.append('search', filters.search);
    
    const queryString = queryParams.toString();
    const url = `/trades${queryString ? `?${queryString}` : ''}`;
    
    return authFetch(url);
  },

  /**
   * Get a specific exchange listing by ID
   */
  getById: async (id: number): Promise<ExchangeOffer> => {
    return authFetch(`/trades/${id}`);
  },

  /**
   * Create a new exchange listing
   */
  createListing: async (data: CreateOfferData): Promise<ExchangeOffer> => {
    // Генерируем уникальный idempotency key для предотвращения дублирования
    const idempotencyKey = `trade-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    return await authFetch('/trades', {
      method: 'POST',
      headers: {
        'X-Idempotency-Key': idempotencyKey
      },
      body: JSON.stringify(data),
    });
  },

  /**
   * Accept an exchange offer
   */
  acceptOffer: async (exchangeId: number): Promise<void> => {
    return authFetch(`/trades/${exchangeId}/accept`, {
      method: 'POST',
    });
  },

  /**
   * Reject an exchange offer
   */
  rejectOffer: async (exchangeId: number): Promise<void> => {
    return authFetch(`/trades/${exchangeId}/reject`, {
      method: 'POST',
    });
  },

  /**
   * Cancel an exchange listing (initiator only)
   */
  cancelListing: async (exchangeId: number): Promise<void> => {
    return authFetch(`/trades/${exchangeId}/cancel`, {
      method: 'POST',
    });
  },

  /**
   * Get sent trades (trades initiated by current user)
   */
  getSentTrades: async (userId: number): Promise<ExchangeOffer[]> => {
    const trades = await authFetch('/trades');
    
    // Filter trades where current user is initiator  
    const sentTrades = trades
      .filter((trade: any) => trade.initiatorId === userId)
      .map((trade: any) => mapTradeToOffer(trade));
    
    // Remove duplicates by id
    const uniqueTrades = Array.from(
      new Map(sentTrades.map((trade: ExchangeOffer) => [trade.id, trade])).values()
    ) as ExchangeOffer[];
    
    return uniqueTrades;
  },

  /**
   * Get received trades (trades where current user is receiver)
   */
  getReceivedTrades: async (userId: number): Promise<ExchangeOffer[]> => {
    const trades = await authFetch('/trades');
    
    // Filter trades where current user is receiver
    const receivedTrades = trades
      .filter((trade: any) => trade.receiverId === userId)
      .map((trade: any) => mapTradeToOffer(trade));
    
    // Remove duplicates by id
    const uniqueTrades = Array.from(
      new Map(receivedTrades.map((trade: ExchangeOffer) => [trade.id, trade])).values()
    ) as ExchangeOffer[];
    
    return uniqueTrades;
  },
};

// Helper function to map backend trade to frontend ExchangeOffer
function mapTradeToOffer(trade: any): ExchangeOffer {
  // Map TradeItems to initiator and receiver items
  const initiatorItems: any[] = [];
  const receiverItems: any[] = [];
  
  if (trade.TradeItems && Array.isArray(trade.TradeItems)) {
    trade.TradeItems.forEach((tradeItem: any) => {
      const item = tradeItem.UserItem?.Item;
      if (!item) return;
      
      const mappedItem = {
        id: item.id,
        userItemId: tradeItem.userItemId,
        name: item.name,
        image: item.image || null,
        rarity: item.rarity,
        category: item.type || '',
        model3d: item.model3d,
        type: item.type,
        slot: item.slot,
      };
      
      if (tradeItem.userId === trade.initiatorId) {
        initiatorItems.push(mappedItem);
      } else {
        receiverItems.push(mappedItem);
      }
    });
  }
  
  const mapped = {
    id: trade.id,
    initiatorId: trade.initiatorId,
    receiverId: trade.receiverId,
    initiatorName: trade.initiator?.username || 'Unknown',
    receiverName: trade.receiver?.username || 'Unknown',
    initiatorItems,
    receiverItems,
    status: trade.status,
    createdAt: trade.createdAt,
    message: trade.message || '',
  };
  
  return mapped;
}

