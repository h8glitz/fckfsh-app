// Item entity types

export interface Item {
  id: number;
  name: string;
  description?: string;
  type: ItemType;
  category: ItemCategory;
  rarity: ItemRarity;
  price: number;
  images: string[];
  modelUrl?: string;
  brandId?: number;
  createdAt: string;
  updatedAt: string;
  isAvailable: boolean;
  stock?: number;
  attributes?: ItemAttributes;
}

export enum ItemType {
  HAT = 'hat',
  JACKET = 'jacket',
  SHIRT = 'shirt',
  PANTS = 'pants',
  SHOES = 'shoes',
  ACCESSORY = 'accessory',
  GLASSES = 'glasses',
  WATCH = 'watch',
  BAG = 'bag',
}

export enum ItemCategory {
  CLOTHING = 'clothing',
  ACCESSORIES = 'accessories',
  FOOTWEAR = 'footwear',
  HEADWEAR = 'headwear',
}

export enum ItemRarity {
  COMMON = 'common',
  UNCOMMON = 'uncommon',
  RARE = 'rare',
  EPIC = 'epic',
  LEGENDARY = 'legendary',
}

export interface ItemAttributes {
  color?: string;
  material?: string;
  size?: string;
  season?: string;
  gender?: 'male' | 'female' | 'unisex';
  tags?: string[];
}

export interface UserItem {
  id: number;
  userId: number;
  itemId: number;
  purchasedAt: string;
  isEquipped: boolean;
  equippedAt?: string;
  item: Item;
}

export interface EquippedItems {
  hat?: UserItem;
  jacket?: UserItem;
  shirt?: UserItem;
  pants?: UserItem;
  shoes?: UserItem;
  accessory?: UserItem;
  glasses?: UserItem;
  watch?: UserItem;
  bag?: UserItem;
}

export interface ItemFilters {
  type?: ItemType;
  category?: ItemCategory;
  rarity?: ItemRarity;
  minPrice?: number;
  maxPrice?: number;
  brandId?: number;
  search?: string;
}

export interface PurchaseItemInput {
  itemId: number;
  quantity?: number;
}

export interface EquipItemInput {
  userItemId: number;
  slot: ItemType;
}