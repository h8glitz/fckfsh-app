// Inventory component - FSD compliant (INV001)
import React, { useState, useEffect } from 'react';
import { userItemApi } from '@/shared/api';
import { InventoryProps, InventoryItem } from '../model/types';
import { useTheme } from '@/shared/context/ThemeContext';

// Categories configuration
const categories = [
  { id: 'head', icon: '/icons/inventory/hat.svg', labelKey: 'head' },
  { id: 'chest', icon: '/icons/inventory/open/shirt.svg', labelKey: 'chest' },
  { id: 'legs', icon: '/icons/inventory/open/pants.svg', labelKey: 'legs' },
  { id: 'feet', icon: '/icons/inventory/open/shoes.svg', labelKey: 'feet' },
  { id: 'face', icon: '/icons/inventory/glasses.svg', labelKey: 'face' },
  { id: 'back', icon: '/icons/inventory/open/pack.svg', labelKey: 'back' },
];

export const Inventory: React.FC<InventoryProps> = ({
  onClose,
  title = 'Инвентарь',
  onEquip,
  selectionMode = false,
  onSelectItem,
  onConfirmSelection,
  userId,
  selectedItemId,
}) => {
  const { isDark } = useTheme();
  const [selectedCategory, setSelectedCategory] = useState('head');
  const [selectedId, setSelectedId] = useState<number | null>(selectedItemId ?? null);
  const [hatIconOpen, setHatIconOpen] = useState(false);
  const [inventoryItems, setInventoryItems] = useState<Record<string, InventoryItem[]>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Update selectedId when selectedItemId prop changes
  useEffect(() => {
    if (selectedItemId !== undefined) {
      setSelectedId(selectedItemId);
      
      // Find the category of the selected item and switch to it
      for (const [categoryId, items] of Object.entries(inventoryItems)) {
        if (items.some(item => item.userItemId === selectedItemId)) {
          setSelectedCategory(categoryId);
          break;
        }
      }
    }
  }, [selectedItemId, inventoryItems]);

  // Load user inventory
  useEffect(() => {
    const fetchUserItems = async () => {
      try {
        setIsLoading(true);
        const response = await (userId
          ? userItemApi.getUserInventoryByUser(userId)
          : userItemApi.getUserInventory());

        // Group items by category (slot)
        const itemsByCategory: Record<string, InventoryItem[]> = {};
        categories.forEach((cat) => {
          itemsByCategory[cat.id] = [];
        });

        // Fill categories with items
        response.forEach((item: any) => {
          const slot = item.Item?.slot || 'none';

          // In selection mode, skip equipped items (they can't be traded)
          if (selectionMode && item.isEquipped) {
            return;
          }

          if (itemsByCategory[slot]) {
            itemsByCategory[slot].push({
              id: item.id,
              userItemId: item.id,
              itemId: item.itemId,
              name: item.Item?.name || 'Unknown item',
              description: item.Item?.description || '',
              image: item.Item?.image || getDefaultIconForCategory(slot),
              model3d: item.Item?.model3d,
              isEquipped: item.isEquipped,
              rarity: item.Item?.rarity || 'common',
              quantity: item.quantity || 1,
            });
          }
        });

        setInventoryItems(itemsByCategory);
        
        // In normal mode (not selection), auto-select equipped item in current category
        if (!selectionMode && !selectedItemId) {
          const equippedItem = itemsByCategory[selectedCategory]?.find(item => item.isEquipped);
          if (equippedItem) {
            setSelectedId(equippedItem.id);
          }
        }
        
        setIsLoading(false);
      } catch (err) {
        console.error('Error loading inventory:', err);
        setError('Failed to load inventory. Please try again later.');
        setIsLoading(false);
      }
    };

    fetchUserItems();
  }, [userId]);

  // Управление кнопкой "назад" в Telegram
  useEffect(() => {
    const tg = window.Telegram?.WebApp;
    if (!tg?.BackButton || !onClose) return;

    // Показываем кнопку "назад" и настраиваем ее на закрытие инвентаря
    tg.BackButton.show();
    tg.BackButton.onClick(onClose);

    // При размонтировании компонента удаляем обработчик
    return () => {
      tg.BackButton.offClick(onClose);
    };
  }, [onClose]);

  // Get default icon for category
  const getDefaultIconForCategory = (category: string): string => {
    const categoryObj = categories.find((cat) => cat.id === category);
    return categoryObj ? categoryObj.icon : '/icons/inventory/default.svg';
  };

  // Handle category change
  const handleCategoryChange = (categoryId: string) => {
    setSelectedCategory(categoryId);
    
    // In normal mode (not selection), auto-select equipped item in new category
    if (!selectionMode) {
      const equippedItem = inventoryItems[categoryId]?.find(item => item.isEquipped);
      setSelectedId(equippedItem ? equippedItem.id : null);
    } else {
      setSelectedId(null);
    }
    
    if (categoryId !== 'head') {
      setHatIconOpen(false);
    }
  };

  // Toggle item equip status
  const handleToggleEquip = async (id: number, isCurrentlyEquipped: boolean) => {
    try {
      if (isCurrentlyEquipped) {
        // Unequip item
        await userItemApi.toggleEquipItem(id, false);

        // Update inventory state
        const updatedCategoryItems = inventoryItems[selectedCategory].map((item) => ({
          ...item,
          isEquipped: item.id === id ? false : item.isEquipped,
        }));

        setInventoryItems((prev) => ({
          ...prev,
          [selectedCategory]: updatedCategoryItems,
        }));

        // Remove model from avatar
        onEquip?.(selectedCategory, null);
        
        // In normal mode, deselect the item after unequipping
        if (!selectionMode) {
          setSelectedId(null);
        }
      } else {
        // Unequip current item in this category first
        const currentlyEquippedItem = inventoryItems[selectedCategory].find(
          (item) => item.isEquipped
        );
        if (currentlyEquippedItem) {
          await userItemApi.toggleEquipItem(currentlyEquippedItem.id, false);
        }

        // Equip new item
        await userItemApi.toggleEquipItem(id, true);

        // Update inventory state - only one item per category can be equipped
        const updatedCategoryItems = inventoryItems[selectedCategory].map((item) => ({
          ...item,
          isEquipped: item.id === id,
        }));

        setInventoryItems((prev) => ({
          ...prev,
          [selectedCategory]: updatedCategoryItems,
        }));

        // Update avatar model
        const targetItem = updatedCategoryItems.find((item) => item.id === id);
        onEquip?.(selectedCategory, targetItem?.model3d || null);
        
        // Keep the item selected after equipping (it's already selected from handleCheck)
        // selectedId stays as is
      }
    } catch (error) {
      console.error('Error toggling item equip status:', error);
    }
  };

  // Handle item selection
  const handleCheck = (id: number) => {
    setSelectedId(id);

    if (selectionMode) {
      const items = inventoryItems[selectedCategory] || [];
      const item = items.find((i) => i.id === id);
      if (item && onSelectItem) {
        onSelectItem(item);
      }
    } else {
      // Toggle equip status if not in selection mode
      const items = inventoryItems[selectedCategory] || [];
      const item = items.find((i) => i.id === id);
      if (item) {
        handleToggleEquip(id, item.isEquipped);
      }
    }

    if (selectedCategory === 'head') {
      setHatIconOpen(true);
    }
  };

  // Get item icon path
  const getItemIconPath = (item: InventoryItem): string => {
    if (item.image) return item.image;

    if (selectedCategory === 'head' && hatIconOpen && selectedId === item.id) {
      return '/icons/inventory/open/hat.svg';
    }

    return getDefaultIconForCategory(selectedCategory);
  };

  // Get rarity CSS class
  const getRarityClass = (rarity: string): string => {
    return 'shadow'; // Consistent style for all items
  };

  // Радиальный градиент фона по редкости (от центра) - светлая тема
  const getRarityGradient = (rarity: string): string => {
    switch (rarity?.toUpperCase()) {
      case 'COMMON':
        return 'radial-gradient(63.41% 63.41% at 50% 50%, rgba(156,163,175,0.34) 0%, rgba(180,180,180,0.34) 30.61%, rgba(255,255,255,0.34) 79.82%), radial-gradient(50% 50% at 50% 50%, rgba(156,163,175,0.74) 0%, rgba(255,255,255,0) 87.02%), #FFFFFF';
      case 'RARE':
        return 'radial-gradient(63.41% 63.41% at 50% 50%, rgba(50,100,255,0.34) 0%, rgba(114,150,255,0.34) 30.61%, rgba(255,255,255,0.34) 79.82%), radial-gradient(50% 50% at 50% 50%, rgba(58,100,255,0.74) 0%, rgba(255,255,255,0) 87.02%), #FFFFFF';
      case 'EPIC':
        return 'radial-gradient(63.41% 63.41% at 50% 50%, rgba(173,50,255,0.34) 0%, rgba(177,114,255,0.34) 30.61%, rgba(255,255,255,0.34) 79.82%), radial-gradient(50% 50% at 50% 50%, rgba(166,58,255,0.74) 0%, rgba(255,255,255,0) 87.02%), #FFFFFF';
      case 'MYTHIC':
      case 'LEGENDARY':
        return 'radial-gradient(63.41% 63.41% at 50% 50%, rgba(255,50,50,0.34) 0%, rgba(255,114,114,0.34) 30.61%, rgba(255,255,255,0.34) 79.82%), radial-gradient(50% 50% at 50% 50%, rgba(255,58,58,0.74) 0%, rgba(255,255,255,0) 87.02%), #FFFFFF';
      default:
        return 'radial-gradient(63.41% 63.41% at 50% 50%, rgba(156,163,175,0.34) 0%, rgba(180,180,180,0.34) 30.61%, rgba(255,255,255,0.34) 79.82%), radial-gradient(50% 50% at 50% 50%, rgba(156,163,175,0.74) 0%, rgba(255,255,255,0) 87.02%), #FFFFFF';
    }
  };

  return (
    <div className="min-h-screen w-full flex justify-center bg-bg-hover overflow-hidden">
      <div className="flex flex-col items-center w-full max-w-[500px] overflow-hidden">
        {/* Header */}
        <div 
          className="relative w-full py-4 text-lg font-bold pt-[50px] flex items-center justify-center px-4"
          style={{
            backgroundColor: 'var(--inventory-header-bg, #C7C7C7)',
            color: 'var(--inventory-header-text, #383838)'
          }}
        >
          {onClose && (
            <button
              onClick={onClose}
              className="absolute left-4 hover:opacity-75 transition-opacity"
              style={{ color: 'var(--inventory-header-text, #383838)' }}
              aria-label="Close"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 19l-7-7 7-7"
                />
              </svg>
            </button>
          )}
          <span className="text-center">{title}</span>
        </div>

        {/* Category menu */}
        <div 
          className="flex justify-center py-2 gap-7 w-full sticky top-0 z-10"
          style={{ backgroundColor: 'var(--inventory-category-bg, #5c5c5c)' }}
        >
          {categories.map((category) => (
            <div
              key={category.id}
              className={`flex flex-col items-center cursor-pointer transition-opacity ${
                selectedCategory === category.id ? 'opacity-100' : 'opacity-50 hover:opacity-75'
              }`}
              onClick={() => handleCategoryChange(category.id)}
            >
              <img src={category.icon} alt={category.labelKey} className="w-8 h-8 object-contain" />
            </div>
          ))}
        </div>

        {/* Scrollable container */}
        <div className="flex-grow w-full overflow-y-auto overscroll-contain h-[calc(100vh-150px)] pb-20">
          {/* Loading state */}
          {isLoading && (
            <div className="flex justify-center items-center p-10 w-full">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-ui-spinner"></div>
            </div>
          )}

          {/* Error message */}
          {error && <div className="p-5 text-semantic-error text-center">{error}</div>}

          {/* Empty inventory message */}
          {!isLoading && !error && inventoryItems[selectedCategory]?.length === 0 && (
            <div className="w-full flex flex-col items-center justify-center pt-10">
              <p className="text-text-hint text-center">No items in this category</p>
            </div>
          )}

          {/* Inventory grid */}
          {!isLoading && !error && (
            <div className="grid grid-cols-2 gap-10 p-7 max-w-[400px] w-full mx-auto">
              {inventoryItems[selectedCategory]?.map((item) => {
                const isSelected = selectedId === item.id;
                // In selection mode: show border only for non-equipped items
                // In normal mode: show border for any selected item
                const showBorder = selectionMode 
                  ? (isSelected && !item.isEquipped) 
                  : isSelected;
                
                return (
                  <div key={item.id} className="flex flex-col items-center">
                    <div
                      className={`flex items-center justify-center rounded-xl transition w-full h-[140px] cursor-pointer relative ${getRarityClass(item.rarity)}`}
                      style={{
                        background: getRarityGradient(item.rarity),
                        ...(showBorder ? {
                          border: '6px solid var(--inventory-selected-border)',
                        } : {})
                      }}
                      onClick={() => handleCheck(item.id)}
                    >
                      <img
                        src={getItemIconPath(item)}
                        alt={item.name}
                        className="max-w-[85%] max-h-[120px] object-contain"
                      />
                      {item.quantity > 1 && (
                        <span className="absolute bottom-1 right-1 bg-gray-darkest text-text-inverse text-xs px-2 py-1 rounded-full">
                          x{item.quantity}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-center mt-2 w-full">
                      <span className="text-sm text-ui-text-label truncate font-semibold text-center">
                        {item.name}
                      </span>
                    </div>
                    {selectionMode && selectedId === item.id && (
                      <div className="w-full flex justify-center mt-4">
                        <button
                          onClick={onConfirmSelection}
                          className="px-4 py-2 rounded-full"
                          style={{ 
                            backgroundColor: isDark ? '#D7D7D7' : '#434343',
                            color: isDark ? '#000000' : '#FFFFFF'
                          }}
                        >
                          Подтвердить
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
