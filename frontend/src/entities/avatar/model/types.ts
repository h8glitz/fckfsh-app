// Основные типы для Avatar entity

export enum AvatarItemType {
  HAIR = 'hair',
  FACE = 'face',
  EYES = 'eyes',
  EYEBROWS = 'eyebrows',
  NOSE = 'nose',
  MOUTH = 'mouth',
  BODY = 'body',
  TOP = 'top',
  BOTTOM = 'bottom',
  SHOES = 'shoes',
  ACCESSORY = 'accessory',
  BACKGROUND = 'background'
}

export enum AvatarGender {
  MALE = 'male',
  FEMALE = 'female',
  UNISEX = 'unisex'
}

// Базовая модель аватара
export interface Avatar {
  id: number;
  userId: number;
  name: string;
  gender: AvatarGender;
  customization: AvatarCustomization;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// Настройки кастомизации аватара
export interface AvatarCustomization {
  hairId?: number;
  hairColor?: string;
  faceId?: number;
  skinColor?: string;
  eyesId?: number;
  eyeColor?: string;
  eyebrowsId?: number;
  eyebrowsColor?: string;
  noseId?: number;
  mouthId?: number;
  bodyId?: number;
  topId?: number;
  bottomId?: number;
  shoesId?: number;
  accessoryIds?: number[];
  backgroundId?: number;
}

// Предмет для аватара
export interface AvatarItem {
  id: number;
  name: string;
  type: AvatarItemType;
  category?: string;
  imageUrl: string;
  thumbnailUrl?: string;
  gender: AvatarGender;
  price: number;
  currency: 'coins' | 'gems';
  level?: number;
  rarity?: 'common' | 'rare' | 'epic' | 'legendary';
  isOwned?: boolean;
  isPurchasable: boolean;
  description?: string;
  tags?: string[];
}

// Категория предметов
export interface AvatarCategory {
  type: AvatarItemType;
  name: string;
  icon?: string;
  order: number;
  availableCount?: number;
  ownedCount?: number;
}

// Готовый пресет аватара
export interface AvatarPreset {
  id: number;
  name: string;
  description?: string;
  gender: AvatarGender;
  thumbnailUrl: string;
  customization: AvatarCustomization;
  price?: number;
  isUnlocked?: boolean;
  unlockRequirements?: {
    level?: number;
    achievementId?: number;
    eventId?: number;
  };
}

// Фильтры для предметов
export interface AvatarItemFilters {
  type?: AvatarItemType;
  gender?: AvatarGender;
  category?: string;
  owned?: boolean;
  purchasable?: boolean;
  rarity?: string;
  priceRange?: {
    min?: number;
    max?: number;
  };
  search?: string;
}

// История изменений аватара
export interface AvatarHistory {
  id: number;
  avatarId: number;
  changeType: 'created' | 'edited' | 'activated';
  previousCustomization?: AvatarCustomization;
  newCustomization: AvatarCustomization;
  timestamp: string;
}

// DTO для создания аватара
export interface CreateAvatarDto {
  name: string;
  gender: AvatarGender;
  customization?: AvatarCustomization;
  presetId?: number;
}

// DTO для обновления аватара
export interface UpdateAvatarDto {
  name?: string;
  customization?: Partial<AvatarCustomization>;
  isActive?: boolean;
}

// Статистика аватара
export interface AvatarStats {
  totalAvatars: number;
  totalItems: number;
  ownedItems: number;
  totalSpent: {
    coins: number;
    gems: number;
  };
  favoriteType?: AvatarItemType;
  lastModified: string;
}

// Цвета для кастомизации
export interface AvatarColor {
  id: string;
  name: string;
  hex: string;
  category: 'skin' | 'hair' | 'eyes' | 'clothing';
  isDefault?: boolean;
  isPremium?: boolean;
}

// Набор цветов
export interface AvatarColorPalette {
  skin: AvatarColor[];
  hair: AvatarColor[];
  eyes: AvatarColor[];
  clothing?: AvatarColor[];
}

// Ответ от API со списком предметов
export interface AvatarItemsResponse {
  items: AvatarItem[];
  total: number;
  categories: AvatarCategory[];
}

// Валидация аватара
export interface AvatarValidation {
  isValid: boolean;
  errors?: {
    field: keyof AvatarCustomization;
    message: string;
  }[];
  warnings?: string[];
}