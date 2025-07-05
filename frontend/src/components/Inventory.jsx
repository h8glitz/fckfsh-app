import { useState, useEffect } from "react";
import { userItemService } from "../services/api";
import { useTranslation } from "../utils/i18n";

// Категории инвентаря
const categories = [
  { id: "head", icon: "/icons/inventory/hat.svg", labelKey: "head" },
  { id: "chest", icon: "/icons/inventory/open/shirt.svg", labelKey: "chest" },
  { id: "legs", icon: "/icons/inventory/open/pants.svg", labelKey: "legs" },
  { id: "feet", icon: "/icons/inventory/open/shoes.svg", labelKey: "feet" },
  { id: "face", icon: "/icons/inventory/glasses.svg", labelKey: "face" },
  { id: "back", icon: "/icons/inventory/open/pack.svg", labelKey: "back" },
];

const Inventory = ({ onClose, title, onEquip, selectionMode = false, onSelectItem, onConfirmSelection, userId }) => {
  const [selectedCategory, setSelectedCategory] = useState("head");
  const [selectedId, setSelectedId] = useState(null);
  const [hatIconOpen, setHatIconOpen] = useState(false);
  const [inventoryItems, setInventoryItems] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const { t } = useTranslation();

  // Загрузка предметов пользователя при монтировании компонента
  useEffect(() => {
    const fetchUserItems = async () => {
      try {
        setIsLoading(true);
        const response = await (
          userId
            ? userItemService.getUserInventoryByUser(userId)
            : userItemService.getUserInventory()
        );
        
        // Группируем предметы по категориям (slot)
        const itemsByCategory = {};
        categories.forEach(cat => {
          itemsByCategory[cat.id] = [];
        });

        // Заполняем категории предметами
        response.forEach(item => {
          const slot = item.Item?.slot || "none";
          if (itemsByCategory[slot]) {
            itemsByCategory[slot].push({
              id: item.id,
              userItemId: item.id,
              itemId: item.itemId,
              name: item.Item?.name || "Неизвестный предмет",
              description: item.Item?.description || "",
              image: item.Item?.image || getDefaultIconForCategory(slot),
              model3d: item.Item?.model3d,
              isEquipped: item.isEquipped,
              rarity: item.Item?.rarity || "common",
              quantity: item.quantity || 1
            });
          }
        });
        
        setInventoryItems(itemsByCategory);
        setIsLoading(false);
      } catch (err) {
        console.error("Ошибка при загрузке инвентаря:", err);
        setError("Не удалось загрузить инвентарь. Пожалуйста, попробуйте позже.");
        setIsLoading(false);
      }
    };

    fetchUserItems();
  }, []);

  // Функция для получения иконки по умолчанию для категории
  const getDefaultIconForCategory = (category) => {
    const categoryObj = categories.find(cat => cat.id === category);
    return categoryObj ? categoryObj.icon : "/icons/inventory/default.svg";
  };

  const handleCategoryChange = (categoryId) => {
    setSelectedCategory(categoryId);
    setSelectedId(null);
    if (categoryId !== "head") {
      setHatIconOpen(false);
    }
  };

  // Функция для надевания/снятия предмета
  const handleToggleEquip = async (id, isCurrentlyEquipped) => {
    try {
      // Если предмет уже экипирован и пользователь кликает на него, снимаем его
      if (isCurrentlyEquipped) {
        await userItemService.toggleEquipItem(id, false);
        
        // Обновляем состояние инвентаря
        const updatedCategoryItems = inventoryItems[selectedCategory].map(item => ({
          ...item,
          isEquipped: item.id === id ? false : item.isEquipped
        }));
        
        setInventoryItems(prev => ({
          ...prev,
          [selectedCategory]: updatedCategoryItems
        }));
        
        // Удаляем модель с аватара
        onEquip && onEquip(selectedCategory, null);
      } else {
        // Если предмет не экипирован, сначала снимаем все текущие предметы в этой категории
        const currentlyEquippedItem = inventoryItems[selectedCategory].find(item => item.isEquipped);
        if (currentlyEquippedItem) {
          await userItemService.toggleEquipItem(currentlyEquippedItem.id, false);
        }
        
        // Затем экипируем новый предмет
        await userItemService.toggleEquipItem(id, true);
        
        // Обновляем состояние инвентаря - только один предмет в категории может быть экипирован
        const updatedCategoryItems = inventoryItems[selectedCategory].map(item => ({
          ...item,
          isEquipped: item.id === id
        }));
        
        setInventoryItems(prev => ({
          ...prev,
          [selectedCategory]: updatedCategoryItems
        }));
        
        // Вызываем callback для обновления аватара
        const targetItem = updatedCategoryItems.find(item => item.id === id);
        onEquip && onEquip(selectedCategory, targetItem.model3d);
      }
    } catch (error) {
      console.error("Ошибка при изменении статуса предмета:", error);
    }
  };

  const handleCheck = (id) => {
    setSelectedId(id);
    
    if (selectionMode) {
      const items = inventoryItems[selectedCategory] || [];
      const item = items.find(i => i.id === id);
      if (item && onSelectItem) {
        onSelectItem(item);
      }
    } else {
      // Если не в режиме выбора, то переключаем статус предмета (надето/не надето)
      const items = inventoryItems[selectedCategory] || [];
      const item = items.find(i => i.id === id);
      if (item) {
        handleToggleEquip(id, item.isEquipped);
      }
    }
    
    if (selectedCategory === "head") {
      setHatIconOpen(true);
    }
  };

  const getItemIconPath = (item) => {
    if (item.image) return item.image;
    
    if (selectedCategory === "head" && hatIconOpen && selectedId === item.id) {
      return "/icons/inventory/open/hat.svg";
    }
    
    return getDefaultIconForCategory(selectedCategory);
  };

  // Функция для отображения класса редкости предмета
  const getRarityClass = (rarity) => {
    return 'bg-white'; // Возвращаем одинаковый стиль для всех предметов без обводки
  };

  return (
    <div className="min-h-screen w-full flex justify-center bg-gray-100 overflow-hidden">
      <div className="flex flex-col items-center w-full max-w-[500px] overflow-hidden">
        {/* Заголовок */}
        <div className="relative bg-[#525252] text-white text-center w-full py-4 text-lg font-bold pt-[50px]">
          {title || "Инвентарь"}
        </div>

        {/* Меню категорий */}
        <div className="flex justify-center bg-[#a3a3a3] py-2 gap-7 w-full sticky top-0 z-10">
          {categories.map((category) => (
            <div 
              key={category.id} 
              className={`flex flex-col items-center cursor-pointer ${selectedCategory === category.id ? 'opacity-100' : 'opacity-50'}`}
              onClick={() => handleCategoryChange(category.id)}
            >
              <img
                src={category.icon}
                alt={t(`inventory.${category.labelKey}`)}
                className="w-8 h-8 object-contain"
              />
            </div>
          ))}
        </div>

        {/* Контейнер для скроллинга */}
        <div className="flex-grow w-full overflow-y-auto overscroll-contain h-[calc(100vh-150px)] pb-20">
          {/* Состояние загрузки */}
          {isLoading && (
            <div className="flex justify-center items-center p-10 w-full">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
            </div>
          )}

          {/* Сообщение об ошибке */}
          {error && (
            <div className="p-5 text-red-500 text-center">
              {error}
            </div>
          )}

          {/* Сообщение о пустом инвентаре */}
          {!isLoading && !error && inventoryItems[selectedCategory]?.length === 0 && (
            <div className="w-full flex flex-col items-center justify-center pt-10">
              <p className="text-gray-500 text-center">
                {t('inventory.emptyCategory')}
              </p>
            </div>
          )}

          {/* Сетка инвентаря */}
          {!isLoading && !error && (
            <div className="grid grid-cols-2 gap-10 p-7 max-w-[400px] w-full">
              {inventoryItems[selectedCategory]?.map((item) => (
                <div key={item.id} className="flex flex-col items-center">
                  <div
                    className={`flex flex-col items-center p-6 rounded-xl transition w-full 
                      ${selectedId === item.id ? 'ring-2 ring-[#525252]' : ''} 
                      ${getRarityClass(item.rarity)}`}
                    onClick={() => handleCheck(item.id)}
                  >
                    <img 
                      src={getItemIconPath(item)} 
                      alt={item.name} 
                      className="w-28 h-28 object-contain" 
                    />
                    {item.quantity > 1 && (
                      <span className="absolute bottom-1 right-1 bg-gray-800 text-white text-xs px-2 py-1 rounded-full">
                        x{item.quantity}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center mt-2 w-full">
                    <div 
                      className={`w-5 h-5 flex-shrink-0 flex items-center justify-center rounded-full border-2 border-black mr-2 ${item.isEquipped ? 'bg-black' : 'bg-transparent'}`}
                    >
                      {item.isEquipped && (
                        <span className="text-white font-bold text-sm" style={{textShadow: '0 0 1px black, 0 0 1px black, 0 0 1px black'}}>✓</span>
                      )}
                    </div>
                    <span className="text-sm text-[#424242] truncate font-gill-semibold">{item.name}</span>
                  </div>
                  {selectionMode && selectedId === item.id && (
                    <div className="w-full flex justify-center mt-4">
                      <button
                        onClick={onConfirmSelection}
                        className="bg-[#525252] text-white px-4 py-2 rounded-full"
                      >
                        Подтвердить
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Inventory;
