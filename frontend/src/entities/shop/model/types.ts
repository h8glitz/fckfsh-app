export type Currency = 'coins' | 'sapphires' | 'stars';

export interface ShopCategory {
  id: string;
  name: string;
  icon?: string;
  order: number;
}

export interface ShopItem {
  id: number;
  name: string;
  description: string;
  price: number;
  currency: Currency;
  originalPrice?: number;
  discount?: number;
  image: string;
  category: string;
  rarity?: 'common' | 'rare' | 'epic' | 'legendary';
  isNew?: boolean;
  isLimited?: boolean;
  stock?: number;
  expiresAt?: string;
  requirements?: {
    level?: number;
    items?: number[];
    achievements?: string[];
  };
}

export interface PurchaseHistory {
  id: string;
  itemId: number;
  userId: number;
  price: number;
  currency: Currency;
  purchasedAt: string;
  quantity: number;
}

export interface ShopStats {
  totalPurchases: number;
  totalSpent: Record<Currency, number>;
  favoriteCategory?: string;
  lastPurchase?: string;
}