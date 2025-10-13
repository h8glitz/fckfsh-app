import { ShopItem, ShopCategory, Currency, PurchaseHistory, ShopStats } from './types';

class ShopModel {
  private items: Map<number, ShopItem> = new Map();
  private categories: Map<string, ShopCategory> = new Map();
  private purchaseHistory: PurchaseHistory[] = [];

  // Инициализация товаров
  initItems(items: ShopItem[]): void {
    items.forEach(item => {
      this.items.set(item.id, item);
    });
  }

  // Инициализация категорий
  initCategories(categories: ShopCategory[]): void {
    categories.forEach(category => {
      this.categories.set(category.id, category);
    });
  }

  // Получить товар по ID
  getItem(id: number): ShopItem | undefined {
    return this.items.get(id);
  }

  // Получить все товары
  getAllItems(): ShopItem[] {
    return Array.from(this.items.values());
  }

  // Получить товары по категории
  getItemsByCategory(categoryId: string): ShopItem[] {
    return Array.from(this.items.values())
      .filter(item => item.category === categoryId);
  }

  // Получить доступные товары (с учетом stock и expires)
  getAvailableItems(): ShopItem[] {
    const now = new Date().toISOString();
    return Array.from(this.items.values())
      .filter(item => {
        if (item.stock !== undefined && item.stock <= 0) return false;
        if (item.expiresAt && item.expiresAt < now) return false;
        return true;
      });
  }

  // Получить товары со скидкой
  getDiscountedItems(): ShopItem[] {
    return Array.from(this.items.values())
      .filter(item => item.discount && item.discount > 0);
  }

  // Проверить, может ли пользователь купить товар
  canPurchase(item: ShopItem, userBalance: Record<Currency, number>, userLevel: number): {
    canBuy: boolean;
    reason?: string;
  } {
    // Проверка баланса
    const balance = userBalance[item.currency] || 0;
    if (balance < item.price) {
      return { canBuy: false, reason: 'Недостаточно средств' };
    }

    // Проверка требований
    if (item.requirements?.level && userLevel < item.requirements.level) {
      return { canBuy: false, reason: `Требуется уровень ${item.requirements.level}` };
    }

    // Проверка наличия
    if (item.stock !== undefined && item.stock <= 0) {
      return { canBuy: false, reason: 'Товар закончился' };
    }

    // Проверка срока действия
    if (item.expiresAt && new Date(item.expiresAt) < new Date()) {
      return { canBuy: false, reason: 'Предложение истекло' };
    }

    return { canBuy: true };
  }

  // Добавить покупку в историю
  addPurchase(purchase: PurchaseHistory): void {
    this.purchaseHistory.push(purchase);
    
    // Уменьшить stock если есть
    const item = this.items.get(purchase.itemId);
    if (item && item.stock !== undefined) {
      item.stock -= purchase.quantity;
    }
  }

  // Получить историю покупок
  getPurchaseHistory(userId?: number): PurchaseHistory[] {
    if (userId) {
      return this.purchaseHistory.filter(p => p.userId === userId);
    }
    return this.purchaseHistory;
  }

  // Рассчитать статистику покупок
  calculateStats(userId: number): ShopStats {
    const userPurchases = this.getPurchaseHistory(userId);
    
    const totalSpent: Record<Currency, number> = {
      coins: 0,
      sapphires: 0,
      stars: 0,
    };

    const categoryCount: Record<string, number> = {};

    userPurchases.forEach(purchase => {
      totalSpent[purchase.currency] += purchase.price * purchase.quantity;
      
      const item = this.getItem(purchase.itemId);
      if (item) {
        categoryCount[item.category] = (categoryCount[item.category] || 0) + 1;
      }
    });

    const favoriteCategory = Object.entries(categoryCount)
      .sort(([, a], [, b]) => b - a)[0]?.[0];

    const lastPurchase = userPurchases
      .sort((a, b) => b.purchasedAt.localeCompare(a.purchasedAt))[0]?.purchasedAt;

    return {
      totalPurchases: userPurchases.length,
      totalSpent,
      favoriteCategory,
      lastPurchase,
    };
  }

  // Получить все категории
  getAllCategories(): ShopCategory[] {
    return Array.from(this.categories.values())
      .sort((a, b) => a.order - b.order);
  }
}

export const shopModel = new ShopModel();