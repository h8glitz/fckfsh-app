import React, { useState, useEffect } from "react";
import { userItemService } from "../../services/api";

const ModifiedInventory = ({
  isPlayerInventory = false,
  selectedPlayer,
  handleCloseInventory,
  handleInventoryItemSelect,
  handleConfirmItemSelection,
  selectedInventoryItem
}) => {
  const [selectedCategory, setSelectedCategory] = useState("hat");
  const [selectedId, setSelectedId] = useState(null);
  const [inventoryItemsByCategory, setInventoryItemsByCategory] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const footer = document.querySelector('.fixed.bottom-0.left-0.right-0.bg-black');
    if (footer) {
      footer.style.display = 'none';
    }
  }, []);

  useEffect(() => {
    const fetchInventory = async () => {
      setIsLoading(true);
      try {
        const items = await userItemService.getUserInventory();
        const grouped = {};
        const categoriesList = ["hat","shirt","pants","shoes","glasses","pack"];
        categoriesList.forEach(cat => { grouped[cat] = []; });
        items.forEach(userItem => {
          const slot = userItem.Item.slot;
          if (grouped[slot]) {
            grouped[slot].push({
              id: userItem.id,
              svg: userItem.Item.image,
              label: userItem.Item.name
            });
          }
        });
        setInventoryItemsByCategory(grouped);
      } catch (err) {
        console.error("Ошибка при загрузке инвентаря:", err);
        setError("Не удалось загрузить инвентарь");
      }
      setIsLoading(false);
    };
    fetchInventory();
  }, []);

  const categories = [
    { id: "hat", icon: "/icons/inventory/hat.svg", label: "Шляпа" },
    { id: "shirt", icon: "/icons/inventory/open/shirt.svg", label: "Верх" },
    { id: "pants", icon: "/icons/inventory/open/pants.svg", label: "Низ" },
    { id: "shoes", icon: "/icons/inventory/open/shoes.svg", label: "Обувь" },
    { id: "glasses", icon: "/icons/inventory/glasses.svg", label: "Очки" },
    { id: "pack", icon: "/icons/inventory/open/pack.svg", label: "Рюкзак" },
  ];

  const handleCategoryChange = (categoryId) => {
    setSelectedCategory(categoryId);
    setSelectedId(null);
  };

  const handleItemSelect = (id) => {
    setSelectedId(id);
    const items = inventoryItemsByCategory[selectedCategory] || [];
    const selected = items.find(item => item.id === id);
    if (selected) {
      handleInventoryItemSelect({
        id: selected.id,
        name: selected.label,
        image: selected.svg,
        category: selectedCategory
      });
    }
  };

  const inventoryTitle = isPlayerInventory && selectedPlayer ? selectedPlayer.name : "Инвентарь";

  return (
    <div className="min-h-screen w-full flex justify-center bg-gray-100 overflow-y-auto">
      <div className="flex flex-col items-center w-full max-w-[500px]">
        <div className="relative bg-[#525252] text-white text-center w-full py-4 text-lg font-bold">
          {inventoryTitle}
        </div>
        <div className="flex justify-center bg-[#a3a3a3] py-2 gap-7 w-full">
          {categories.map((category) => (
            <div
              key={category.id}
              className={`flex flex-col items-center cursor-pointer ${selectedCategory === category.id ? 'opacity-100' : 'opacity-50'}`}
              onClick={() => handleCategoryChange(category.id)}
            >
              <img
                src={category.icon}
                alt={category.label}
                className="w-8 h-8 object-contain"
              />
            </div>
          ))}
        </div>
        {isLoading && (
          <div className="flex justify-center items-center p-10 w-full">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
          </div>
        )}
        {error && (
          <div className="p-5 text-red-500 text-center">
            {error}
          </div>
        )}
        {!isLoading && !error && (inventoryItemsByCategory[selectedCategory] || []).length === 0 && (
          <div className="p-10 text-gray-500 text-center">
            У вас нет предметов в этой категории
          </div>
        )}
        {!isLoading && !error && inventoryItemsByCategory[selectedCategory] && (
          <div className="grid grid-cols-2 gap-10 p-7 max-w-[400px] w-full">
            {inventoryItemsByCategory[selectedCategory].map((item) => (
              <div key={item.id} className="flex flex-col items-center">
                <div
                  className={`flex flex-col items-center p-6 rounded-xl bg-white shadow transition w-full ${selectedId === item.id ? 'ring-2 ring-blue-500' : ''}`}
                  onClick={() => handleItemSelect(item.id)}
                >
                  <img
                    src={item.svg}
                    alt={item.label}
                    className="w-28 h-32 object-contain"
                  />
                </div>
                <span className="text-sm text-gray-700 text-center mt-2">{item.label}</span>
              </div>
            ))}
          </div>
        )}
        <button
          className={`bg-[#333] text-white font-bold py-3 px-4 rounded-full w-[200px] fixed bottom-10 left-1/2 transform -translate-x-1/2 z-10 ${!selectedId ? 'opacity-50 cursor-not-allowed' : ''}`}
          onClick={handleConfirmItemSelection}
          disabled={!selectedId}
        >
          Выбрать
        </button>
      </div>
    </div>
  );
};

export default ModifiedInventory;