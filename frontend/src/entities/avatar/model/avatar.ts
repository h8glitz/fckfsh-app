import { 
  Avatar, 
  AvatarItem, 
  AvatarItemType,
  AvatarGender,
  AvatarCustomization,
  AvatarPreset,
  AvatarCategory,
  AvatarColor,
  AvatarColorPalette,
  AvatarValidation
} from './types';

class AvatarModel {
  private avatars: Map<number, Avatar> = new Map();
  private items: Map<number, AvatarItem> = new Map();
  private presets: Map<number, AvatarPreset> = new Map();
  private activeAvatarId: number | null = null;
  private colorPalette: AvatarColorPalette = {
    skin: [],
    hair: [],
    eyes: []
  };

  // Инициализация аватаров пользователя
  initAvatars(avatars: Avatar[]): void {
    avatars.forEach(avatar => {
      this.avatars.set(avatar.id, avatar);
      if (avatar.isActive) {
        this.activeAvatarId = avatar.id;
      }
    });
  }

  // Инициализация предметов
  initItems(items: AvatarItem[]): void {
    items.forEach(item => {
      this.items.set(item.id, item);
    });
  }

  // Инициализация пресетов
  initPresets(presets: AvatarPreset[]): void {
    presets.forEach(preset => {
      this.presets.set(preset.id, preset);
    });
  }

  // Инициализация палитры цветов
  initColorPalette(palette: AvatarColorPalette): void {
    this.colorPalette = palette;
  }

  // Получить аватар по ID
  getAvatar(id: number): Avatar | undefined {
    return this.avatars.get(id);
  }

  // Получить активный аватар
  getActiveAvatar(): Avatar | undefined {
    return this.activeAvatarId ? this.avatars.get(this.activeAvatarId) : undefined;
  }

  // Получить все аватары
  getAllAvatars(): Avatar[] {
    return Array.from(this.avatars.values());
  }

  // Получить предмет по ID
  getItem(id: number): AvatarItem | undefined {
    return this.items.get(id);
  }

  // Получить предметы по типу
  getItemsByType(type: AvatarItemType, gender?: AvatarGender): AvatarItem[] {
    return Array.from(this.items.values()).filter(item => {
      const matchesType = item.type === type;
      const matchesGender = !gender || item.gender === gender || item.gender === AvatarGender.UNISEX;
      return matchesType && matchesGender;
    });
  }

  // Получить категории предметов
  getCategories(gender?: AvatarGender): AvatarCategory[] {
    const categories: Map<AvatarItemType, AvatarCategory> = new Map();
    const categoryOrder = [
      AvatarItemType.HAIR,
      AvatarItemType.FACE,
      AvatarItemType.EYES,
      AvatarItemType.EYEBROWS,
      AvatarItemType.NOSE,
      AvatarItemType.MOUTH,
      AvatarItemType.BODY,
      AvatarItemType.TOP,
      AvatarItemType.BOTTOM,
      AvatarItemType.SHOES,
      AvatarItemType.ACCESSORY,
      AvatarItemType.BACKGROUND
    ];

    // Собираем информацию о категориях
    Array.from(this.items.values()).forEach(item => {
      if (gender && item.gender !== gender && item.gender !== AvatarGender.UNISEX) {
        return;
      }

      const existing = categories.get(item.type) || {
        type: item.type,
        name: this.getTypeName(item.type),
        order: categoryOrder.indexOf(item.type),
        availableCount: 0,
        ownedCount: 0
      };

      existing.availableCount!++;
      if (item.isOwned) {
        existing.ownedCount!++;
      }

      categories.set(item.type, existing);
    });

    return Array.from(categories.values()).sort((a, b) => a.order - b.order);
  }

  // Получить имя типа предмета
  private getTypeName(type: AvatarItemType): string {
    const names = {
      [AvatarItemType.HAIR]: 'Прическа',
      [AvatarItemType.FACE]: 'Лицо',
      [AvatarItemType.EYES]: 'Глаза',
      [AvatarItemType.EYEBROWS]: 'Брови',
      [AvatarItemType.NOSE]: 'Нос',
      [AvatarItemType.MOUTH]: 'Рот',
      [AvatarItemType.BODY]: 'Тело',
      [AvatarItemType.TOP]: 'Верх',
      [AvatarItemType.BOTTOM]: 'Низ',
      [AvatarItemType.SHOES]: 'Обувь',
      [AvatarItemType.ACCESSORY]: 'Аксессуары',
      [AvatarItemType.BACKGROUND]: 'Фон'
    };
    return names[type] || type;
  }

  // Создать новый аватар
  addAvatar(avatar: Avatar): void {
    this.avatars.set(avatar.id, avatar);
    if (avatar.isActive) {
      // Деактивировать предыдущий активный аватар
      if (this.activeAvatarId && this.activeAvatarId !== avatar.id) {
        const prevActive = this.avatars.get(this.activeAvatarId);
        if (prevActive) {
          prevActive.isActive = false;
        }
      }
      this.activeAvatarId = avatar.id;
    }
  }

  // Обновить аватар
  updateAvatar(id: number, updates: Partial<Avatar>): void {
    const avatar = this.avatars.get(id);
    if (avatar) {
      Object.assign(avatar, updates);
      if (updates.isActive) {
        this.setActiveAvatar(id);
      }
    }
  }

  // Установить активный аватар
  setActiveAvatar(id: number): void {
    // Деактивировать текущий активный
    if (this.activeAvatarId) {
      const current = this.avatars.get(this.activeAvatarId);
      if (current) {
        current.isActive = false;
      }
    }

    // Активировать новый
    const newActive = this.avatars.get(id);
    if (newActive) {
      newActive.isActive = true;
      this.activeAvatarId = id;
    }
  }

  // Удалить аватар
  deleteAvatar(id: number): void {
    this.avatars.delete(id);
    if (this.activeAvatarId === id) {
      // Установить другой аватар как активный
      const remaining = this.getAllAvatars();
      if (remaining.length > 0) {
        this.setActiveAvatar(remaining[0].id);
      } else {
        this.activeAvatarId = null;
      }
    }
  }

  // Применить пресет к аватару
  applyPreset(avatarId: number, presetId: number): boolean {
    const avatar = this.avatars.get(avatarId);
    const preset = this.presets.get(presetId);
    
    if (avatar && preset) {
      avatar.customization = { ...preset.customization };
      avatar.gender = preset.gender;
      return true;
    }
    
    return false;
  }

  // Валидировать кастомизацию
  validateCustomization(customization: AvatarCustomization, gender: AvatarGender): AvatarValidation {
    const errors: AvatarValidation['errors'] = [];
    const warnings: string[] = [];

    // Проверка обязательных частей
    const requiredParts: (keyof AvatarCustomization)[] = ['faceId', 'bodyId'];
    
    requiredParts.forEach(part => {
      if (!customization[part]) {
        errors.push({
          field: part,
          message: `${part} обязательно для заполнения`
        });
      }
    });

    // Проверка соответствия пола предметов
    Object.entries(customization).forEach(([key, value]) => {
      if (key.endsWith('Id') && value) {
        const item = this.items.get(value as number);
        if (item && item.gender !== AvatarGender.UNISEX && item.gender !== gender) {
          warnings.push(`Предмет "${item.name}" не соответствует полу аватара`);
        }
      }
    });

    return {
      isValid: errors.length === 0,
      errors: errors.length > 0 ? errors : undefined,
      warnings: warnings.length > 0 ? warnings : undefined
    };
  }

  // Получить цвета для типа
  getColors(category: 'skin' | 'hair' | 'eyes'): AvatarColor[] {
    return this.colorPalette[category] || [];
  }

  // Получить владение предметами
  getOwnedItems(): AvatarItem[] {
    return Array.from(this.items.values()).filter(item => item.isOwned);
  }

  // Пометить предмет как купленный
  markItemAsOwned(itemId: number): void {
    const item = this.items.get(itemId);
    if (item) {
      item.isOwned = true;
    }
  }

  // Подсчитать стоимость кастомизации
  calculateCustomizationCost(customization: AvatarCustomization): { coins: number; gems: number } {
    let coins = 0;
    let gems = 0;

    Object.values(customization).forEach(value => {
      if (typeof value === 'number') {
        const item = this.items.get(value);
        if (item && !item.isOwned && item.isPurchasable) {
          if (item.currency === 'coins') {
            coins += item.price;
          } else {
            gems += item.price;
          }
        }
      } else if (Array.isArray(value)) {
        // Для accessoryIds
        value.forEach(id => {
          const item = this.items.get(id);
          if (item && !item.isOwned && item.isPurchasable) {
            if (item.currency === 'coins') {
              coins += item.price;
            } else {
              gems += item.price;
            }
          }
        });
      }
    });

    return { coins, gems };
  }
}

export const avatarModel = new AvatarModel();