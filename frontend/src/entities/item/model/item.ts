// Item entity model
import { Item, ItemType, ItemCategory, ItemRarity, UserItem, EquippedItems } from './types';

export const itemModel = {
  // Получить отображаемое имя предмета
  getDisplayName(item: Item): string {
    return item.name || 'Unnamed Item';
  },

  // Получить URL первого изображения
  getImageUrl(item: Item): string {
    if (item.images && item.images.length > 0) {
      const image = item.images[0];
      return image.startsWith('http') 
        ? image 
        : `/uploads/items/images/${image}`;
    }
    return '/default-item.png';
  },

  // Получить URL 3D модели
  getModelUrl(item: Item): string | null {
    if (!item.modelUrl) return null;
    return item.modelUrl.startsWith('http')
      ? item.modelUrl
      : `/uploads/items/models/${item.modelUrl}`;
  },

  // Форматировать цену
  getFormattedPrice(item: Item): string {
    return `${item.price.toLocaleString()} ₽`;
  },

  // Получить цвет редкости
  getRarityColor(rarity: ItemRarity): string {
    const colors: Record<ItemRarity, string> = {
      [ItemRarity.COMMON]: '#9CA3AF',
      [ItemRarity.UNCOMMON]: '#10B981',
      [ItemRarity.RARE]: '#3B82F6',
      [ItemRarity.EPIC]: '#8B5CF6',
      [ItemRarity.LEGENDARY]: '#F59E0B',
    };
    return colors[rarity] || '#9CA3AF';
  },

  // Получить название редкости
  getRarityName(rarity: ItemRarity): string {
    const names: Record<ItemRarity, string> = {
      [ItemRarity.COMMON]: 'Обычный',
      [ItemRarity.UNCOMMON]: 'Необычный',
      [ItemRarity.RARE]: 'Редкий',
      [ItemRarity.EPIC]: 'Эпический',
      [ItemRarity.LEGENDARY]: 'Легендарный',
    };
    return names[rarity] || rarity;
  },

  // Получить название типа предмета
  getTypeName(type: ItemType): string {
    const names: Record<ItemType, string> = {
      [ItemType.HAT]: 'Головной убор',
      [ItemType.JACKET]: 'Куртка',
      [ItemType.SHIRT]: 'Рубашка',
      [ItemType.PANTS]: 'Брюки',
      [ItemType.SHOES]: 'Обувь',
      [ItemType.ACCESSORY]: 'Аксессуар',
      [ItemType.GLASSES]: 'Очки',
      [ItemType.WATCH]: 'Часы',
      [ItemType.BAG]: 'Сумка',
    };
    return names[type] || type;
  },

  // Получить название категории
  getCategoryName(category: ItemCategory): string {
    const names: Record<ItemCategory, string> = {
      [ItemCategory.CLOTHING]: 'Одежда',
      [ItemCategory.ACCESSORIES]: 'Аксессуары',
      [ItemCategory.FOOTWEAR]: 'Обувь',
      [ItemCategory.HEADWEAR]: 'Головные уборы',
    };
    return names[category] || category;
  },

  // Проверить доступность предмета
  isInStock(item: Item): boolean {
    return item.isAvailable && (item.stock === undefined || item.stock > 0);
  },

  // Получить текст наличия
  getStockText(item: Item): string {
    if (!item.isAvailable) return 'Недоступен';
    if (item.stock === undefined) return 'В наличии';
    if (item.stock === 0) return 'Нет в наличии';
    if (item.stock < 5) return `Осталось: ${item.stock}`;
    return 'В наличии';
  },

  // Проверить, экипирован ли предмет
  isEquipped(userItem: UserItem): boolean {
    return userItem.isEquipped;
  },

  // Получить слот для типа предмета
  getSlotForType(type: ItemType): keyof EquippedItems {
    return type as keyof EquippedItems;
  },

  // Проверить, можно ли экипировать предмет
  canEquip(item: Item, equippedItems: EquippedItems): boolean {
    const slot = this.getSlotForType(item.type);
    return !equippedItems[slot];
  },

  // Фильтровать предметы
  filterItems(items: Item[], filters: any): Item[] {
    return items.filter(item => {
      if (filters.type && item.type !== filters.type) return false;
      if (filters.category && item.category !== filters.category) return false;
      if (filters.rarity && item.rarity !== filters.rarity) return false;
      if (filters.minPrice && item.price < filters.minPrice) return false;
      if (filters.maxPrice && item.price > filters.maxPrice) return false;
      if (filters.brandId && item.brandId !== filters.brandId) return false;
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        const matchesName = item.name.toLowerCase().includes(searchLower);
        const matchesDescription = item.description?.toLowerCase().includes(searchLower);
        if (!matchesName && !matchesDescription) return false;
      }
      return true;
    });
  },

  // Сортировать предметы
  sortItems(items: Item[], sortBy: 'price' | 'rarity' | 'name', order: 'asc' | 'desc' = 'asc'): Item[] {
    const sorted = [...items];
    
    sorted.sort((a, b) => {
      let result = 0;
      
      switch (sortBy) {
        case 'price':
          result = a.price - b.price;
          break;
        case 'rarity':
          const rarityOrder = [
            ItemRarity.COMMON,
            ItemRarity.UNCOMMON,
            ItemRarity.RARE,
            ItemRarity.EPIC,
            ItemRarity.LEGENDARY
          ];
          result = rarityOrder.indexOf(a.rarity) - rarityOrder.indexOf(b.rarity);
          break;
        case 'name':
          result = a.name.localeCompare(b.name);
          break;
      }
      
      return order === 'desc' ? -result : result;
    });
    
    return sorted;
  }
};