import { useState, useEffect, useCallback, useMemo } from 'react';
import { itemApi } from '@/shared/api';
import { UserItem, ItemType, EquippedItems, ItemRarity } from '@/entities/item';
import { itemModel } from '@/entities/item/model/item';
import { InventoryState, InventoryFilters, InventorySortOption, InventoryStats } from './types';

export const useInventory = () => {
  const [state, setState] = useState<InventoryState>({
    items: [],
    equippedItems: {} as Record<ItemType, UserItem | null>,
    filters: {},
    sortBy: InventorySortOption.NEWEST,
    loading: true,
    error: null,
  });

  // Загрузка инвентаря
  const loadInventory = useCallback(async () => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }));
      
      const [items, equipped] = await Promise.all([
        itemApi.getUserItems(),
        itemApi.getEquippedItems()
      ]);

      // Преобразуем экипированные предметы в нужный формат
      const equippedItems: Record<ItemType, UserItem | null> = {} as any;
      Object.entries(equipped).forEach(([slot, userItem]) => {
        if (userItem) {
          equippedItems[slot as ItemType] = userItem;
        }
      });

      setState(prev => ({
        ...prev,
        items,
        equippedItems,
        loading: false,
      }));
    } catch (error) {
      setState(prev => ({
        ...prev,
        loading: false,
        error: error instanceof Error ? error.message : 'Ошибка загрузки инвентаря'
      }));
    }
  }, []);

  // Экипировать предмет
  const equipItem = useCallback(async (userItem: UserItem) => {
    try {
      setState(prev => ({ ...prev, loading: true }));
      
      const equipped = await itemApi.equip({
        userItemId: userItem.id,
        slot: userItem.item.type
      });

      // Обновляем состояние
      const equippedItems: Record<ItemType, UserItem | null> = {} as any;
      Object.entries(equipped).forEach(([slot, item]) => {
        if (item) {
          equippedItems[slot as ItemType] = item;
        }
      });

      setState(prev => ({
        ...prev,
        equippedItems,
        items: prev.items.map(item => 
          item.id === userItem.id 
            ? { ...item, isEquipped: true, equippedAt: new Date().toISOString() }
            : item.item.type === userItem.item.type 
              ? { ...item, isEquipped: false, equippedAt: undefined }
              : item
        ),
        loading: false,
      }));
    } catch (error) {
      setState(prev => ({
        ...prev,
        loading: false,
        error: error instanceof Error ? error.message : 'Ошибка экипировки'
      }));
    }
  }, []);

  // Снять предмет
  const unequipItem = useCallback(async (slot: ItemType) => {
    try {
      setState(prev => ({ ...prev, loading: true }));
      
      const equipped = await itemApi.unequip(slot);

      // Обновляем состояние
      const equippedItems: Record<ItemType, UserItem | null> = {} as any;
      Object.entries(equipped).forEach(([s, item]) => {
        if (item) {
          equippedItems[s as ItemType] = item;
        }
      });

      setState(prev => ({
        ...prev,
        equippedItems,
        items: prev.items.map(item => 
          item.item.type === slot 
            ? { ...item, isEquipped: false, equippedAt: undefined }
            : item
        ),
        loading: false,
      }));
    } catch (error) {
      setState(prev => ({
        ...prev,
        loading: false,
        error: error instanceof Error ? error.message : 'Ошибка снятия предмета'
      }));
    }
  }, []);

  // Применить фильтры
  const setFilters = useCallback((filters: InventoryFilters) => {
    setState(prev => ({ ...prev, filters }));
  }, []);

  // Установить сортировку
  const setSortBy = useCallback((sortBy: InventorySortOption) => {
    setState(prev => ({ ...prev, sortBy }));
  }, []);

  // Отфильтрованные и отсортированные предметы
  const filteredItems = useMemo(() => {
    let filtered = [...state.items];

    // Применяем фильтры
    if (state.filters.type) {
      filtered = filtered.filter(item => item.item.type === state.filters.type);
    }
    if (state.filters.category) {
      filtered = filtered.filter(item => item.item.category === state.filters.category);
    }
    if (state.filters.rarity) {
      filtered = filtered.filter(item => item.item.rarity === state.filters.rarity);
    }
    if (state.filters.equipped !== undefined) {
      filtered = filtered.filter(item => item.isEquipped === state.filters.equipped);
    }
    if (state.filters.search) {
      const searchLower = state.filters.search.toLowerCase();
      filtered = filtered.filter(item => 
        item.item.name.toLowerCase().includes(searchLower) ||
        item.item.description?.toLowerCase().includes(searchLower)
      );
    }

    // Применяем сортировку
    switch (state.sortBy) {
      case InventorySortOption.NEWEST:
        filtered.sort((a, b) => new Date(b.purchasedAt).getTime() - new Date(a.purchasedAt).getTime());
        break;
      case InventorySortOption.OLDEST:
        filtered.sort((a, b) => new Date(a.purchasedAt).getTime() - new Date(b.purchasedAt).getTime());
        break;
      case InventorySortOption.NAME_ASC:
        filtered.sort((a, b) => a.item.name.localeCompare(b.item.name));
        break;
      case InventorySortOption.NAME_DESC:
        filtered.sort((a, b) => b.item.name.localeCompare(a.item.name));
        break;
      case InventorySortOption.RARITY_ASC:
        filtered = itemModel.sortItems(filtered.map(ui => ui.item), 'rarity', 'asc')
          .map((item) => filtered.find(ui => ui.item.id === item.id)!);
        break;
      case InventorySortOption.RARITY_DESC:
        filtered = itemModel.sortItems(filtered.map(ui => ui.item), 'rarity', 'desc')
          .map((item) => filtered.find(ui => ui.item.id === item.id)!);
        break;
    }

    return filtered;
  }, [state.items, state.filters, state.sortBy]);

  // Статистика инвентаря
  const stats = useMemo((): InventoryStats => {
    const byType: Record<ItemType, number> = {} as any;
    const byRarity: Record<string, number> = {};
    let totalValue = 0;
    let equippedCount = 0;

    state.items.forEach(userItem => {
      const { item } = userItem;
      
      // По типу
      byType[item.type] = (byType[item.type] || 0) + 1;
      
      // По редкости
      byRarity[item.rarity] = (byRarity[item.rarity] || 0) + 1;
      
      // Общая стоимость
      totalValue += item.price;
      
      // Экипированные
      if (userItem.isEquipped) equippedCount++;
    });

    return {
      totalItems: state.items.length,
      equippedItems: equippedCount,
      byType,
      byRarity: byRarity as Record<ItemRarity, number>,
      totalValue
    };
  }, [state.items]);

  // Загружаем инвентарь при монтировании
  useEffect(() => {
    loadInventory();
  }, [loadInventory]);

  return {
    items: filteredItems,
    equippedItems: state.equippedItems,
    filters: state.filters,
    sortBy: state.sortBy,
    loading: state.loading,
    error: state.error,
    stats,
    
    // Методы
    loadInventory,
    equipItem,
    unequipItem,
    setFilters,
    setSortBy,
  };
};