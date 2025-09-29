import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/features/auth';
import { ShopItem } from '@/entities/shop';
import { itemModel } from '@/entities/item';

interface UseShopResult {
  items: ShopItem[];
  categories: string[];
  loading: boolean;
  error: string | null;
  selectedCategory: string | null;
  filterByCategory: (category: string | null) => void;
  searchItems: (query: string) => void;
  refreshShop: () => Promise<void>;
}

export const useShop = (): UseShopResult => {
  const { user } = useAuth();
  const [items, setItems] = useState<ShopItem[]>([]);
  const [filteredItems, setFilteredItems] = useState<ShopItem[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const loadShopItems = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // TODO: Заменить на реальный API вызов
      // const response = await shopApi.getItems();
      
      // Временные данные
      const mockItems: ShopItem[] = [
        {
          id: 1,
          name: 'Модная футболка',
          description: 'Стильная футболка из новой коллекции',
          price: 500,
          currency: 'coins',
          category: 'Одежда',
          image: '/icons/T-shirt.png',
          stock: 10,
          discount: 0,
        },
        {
          id: 2,
          name: 'Эксклюзивные кроссовки',
          description: 'Лимитированная серия',
          price: 1500,
          currency: 'coins',
          category: 'Обувь',
          image: '/icons/shoes.svg',
          stock: 5,
          discount: 10,
        },
      ];

      setItems(mockItems);
      setFilteredItems(mockItems);

      // Извлекаем уникальные категории
      const uniqueCategories = Array.from(
        new Set(mockItems.map(item => item.category).filter(Boolean))
      ) as string[];
      setCategories(uniqueCategories);

    } catch (err) {
      console.error('Ошибка загрузки товаров:', err);
      setError('Не удалось загрузить товары');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadShopItems();
  }, [loadShopItems]);

  // Фильтрация по категории и поиску
  useEffect(() => {
    let filtered = items;

    // Фильтр по категории
    if (selectedCategory) {
      filtered = filtered.filter(item => item.category === selectedCategory);
    }

    // Фильтр по поиску
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(item =>
        item.name.toLowerCase().includes(query) ||
        item.description?.toLowerCase().includes(query)
      );
    }

    setFilteredItems(filtered);
  }, [items, selectedCategory, searchQuery]);

  const filterByCategory = useCallback((category: string | null) => {
    setSelectedCategory(category);
  }, []);

  const searchItems = useCallback((query: string) => {
    setSearchQuery(query);
  }, []);

  const refreshShop = useCallback(async () => {
    await loadShopItems();
  }, [loadShopItems]);

  return {
    items: filteredItems,
    categories,
    loading,
    error,
    selectedCategory,
    filterByCategory,
    searchItems,
    refreshShop,
  };
};