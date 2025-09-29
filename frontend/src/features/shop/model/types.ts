export interface ShopItem {
  id: number;
  name: string;
  description: string;
  price: number;
  currency: 'coins' | 'sapphires';
  image: string;
  model3d?: string;
  rarity?: string;
  category?: string;
  quantity?: number;
  discount?: number;
  isNew?: boolean;
}

export interface ShopCategory {
  id: string;
  name: string;
  icon?: string;
}

export interface ShopProps {
  onClose?: () => void;
}

export interface ShopState {
  items: ShopItem[];
  selectedCategory: string;
  selectedItem: ShopItem | null;
  isLoading: boolean;
  error: string | null;
  balance: {
    coins: number;
    sapphires: number;
  };
  purchaseInProgress: boolean;
}

export interface PurchaseResult {
  success: boolean;
  message: string;
  newBalance?: {
    coins: number;
    sapphires: number;
  };
}