import { UserItem, ItemType, EquippedItems } from '@/entities/item';

export interface InventoryItem {
  id: number;
  userItemId: number;
  itemId: number;
  name: string;
  description: string;
  image: string;
  model3d?: string;
  isEquipped: boolean;
  rarity: string;
  quantity: number;
}

export interface InventoryCategory {
  id: string;
  icon: string;
  labelKey: string;
}

export interface InventoryProps {
  onClose?: () => void;
  title?: string;
  onEquip?: (slot: string, model3d: string | null) => void;
  selectionMode?: boolean;
  onSelectItem?: (item: InventoryItem) => void;
  onConfirmSelection?: () => void;
  userId?: number;
}

export interface InventoryState {
  items: UserItem[];
  equippedItems: Record<ItemType, UserItem | null>;
  filters: InventoryFilters;
  sortBy: InventorySortOption;
  loading: boolean;
  error: string | null;
}

// Дополнительные типы для существующей структуры
export interface InventoryFilters {
  type?: string;
  category?: string;
  rarity?: string;
  equipped?: boolean;
  search?: string;
}

export enum InventorySortOption {
  NEWEST = 'newest',
  OLDEST = 'oldest',
  NAME_ASC = 'name_asc',
  NAME_DESC = 'name_desc',
  RARITY_ASC = 'rarity_asc',
  RARITY_DESC = 'rarity_desc'
}

export interface InventoryStats {
  totalItems: number;
  equippedCount: number;
  byRarity: Record<string, number>;
  byType: Record<string, number>;
  totalValue?: number;
}

export interface InventoryEvents {
  onEquip?: (item: UserItem) => void;
  onUnequip?: (item: UserItem) => void;
  onSelect?: (item: UserItem) => void;
  onDelete?: (itemId: number) => void;
  onView?: (item: UserItem) => void;
  onTrade?: (item: UserItem) => void;
  onSell?: (item: UserItem) => void;
}