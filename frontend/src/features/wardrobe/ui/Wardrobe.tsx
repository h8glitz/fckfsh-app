import React, { useState, useRef, useEffect } from 'react';
import { WardrobeProps } from '../model/types';

// Категории гардероба (порядок изменен в соответствии с фото)
const categories = [
  { id: 'hats', name: 'Головные уборы', icon: '/icons/wardrobe/hat.svg' },
  { id: 'tops', name: 'Верхняя одежда', icon: '/icons/wardrobe/shirt.svg' },
  { id: 'bottoms', name: 'Нижняя одежда', icon: '/icons/wardrobe/pants.svg' },
  { id: 'accessories', name: 'Аксессуары', icon: '/icons/wardrobe/glasses.svg' },
  { id: 'shoes', name: 'Обувь', icon: '/icons/wardrobe/shoes.svg' },
];

// Одежда для карусели
const clothingItems = [
  { id: 1, img: '/icons/wardrobe/shirt.svg', category: 'tops' },
  { id: 2, img: '/icons/wardrobe/pants.svg', category: 'bottoms' },
  { id: 3, img: '/icons/wardrobe/pants.svg', category: 'bottoms' },
  { id: 4, img: '/icons/wardrobe/pants.svg', category: 'bottoms' },
];

// Компонент IconWithLabel такой же как в Main.jsx для единого стиля
const IconWithLabel: React.FC<{
  label: string;
  icon: string;
  isActive?: boolean;
  onClick: () => void;
  position?: 'left' | 'right';
}> = ({ label, icon, isActive, onClick, position }) => (
  <div className="flex flex-col items-center text-text-primary text-sm cursor-pointer" onClick={onClick}>
    <div
      className={`w-14 h-14 bg-bg-primary rounded-full flex justify-center items-center shadow-md ${isActive ? 'ring-2 ring-white' : ''} ${position === 'left' ? '-ml-4' : ''}`}
    >
      <img src={icon} alt={label} className="w-8 h-8" style={{ width: '2rem', height: '2rem' }} />
    </div>
    <span className="mt-1 text-text-inverse text-xs">{label}</span>
  </div>
);

export const Wardrobe: React.FC<WardrobeProps> = ({ onClose }) => {
  const [activeCategory, setActiveCategory] = useState(categories[0].id);
  const [selectedItems, setSelectedItems] = useState<Record<string, number>>({});
  const [centerIndex, setCenterIndex] = useState(1); // центральный элемент карусели
  const carouselRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef(0);
  const touchEndX = useRef(0);

  // Управление кнопкой "назад" в Telegram
  useEffect(() => {
    const tg = window.Telegram?.WebApp;
    if (!tg?.BackButton) return;

    // Показываем кнопку "назад" и настраиваем ее на закрытие гардероба
    tg.BackButton.show();
    tg.BackButton.onClick(onClose);

    // При размонтировании компонента удаляем обработчик
    return () => {
      tg.BackButton.offClick(onClose);
    };
  }, [onClose]);

  const handleCategoryClick = (categoryId: string) => {
    setActiveCategory(categoryId);
    setCenterIndex(0);
  };

  const handleItemSelect = (item: any, index: number) => {
    setSelectedItems({
      ...selectedItems,
      [item.category]: item.id,
    });
    setCenterIndex(index);
  };

  // Переключение на следующий элемент карусели
  const nextSlide = () => {
    const filteredItems = clothingItems.filter((item) => item.category === activeCategory);
    if (centerIndex < filteredItems.length - 1) {
      setCenterIndex(centerIndex + 1);
    }
  };

  // Переключение на предыдущий элемент карусели
  const prevSlide = () => {
    if (centerIndex > 0) {
      setCenterIndex(centerIndex - 1);
    }
  };

  // Обработчики свайпа
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = () => {
    const threshold = 50; // минимальное расстояние для свайпа
    const diff = touchStartX.current - touchEndX.current;

    if (Math.abs(diff) > threshold) {
      if (diff > 0) {
        // Свайп влево
        nextSlide();
      } else {
        // Свайп вправо
        prevSlide();
      }
    }
  };

  // Фильтрация элементов для текущей категории
  const filteredItems = clothingItems.filter((item) => item.category === activeCategory);

  // Разделяем категории на левые и правые
  const leftCategories = categories.slice(0, 3);
  const rightCategories = categories.slice(3);

  return (
    <div className="min-h-screen w-full flex flex-col bg-transparent">
      {/* Заголовок с кнопкой назад - без фона */}
      <div className="relative text-center w-full py-4 text-lg font-bold">
        <span className="text-text-primary">Гардероб</span>
      </div>

      {/* Кнопки категорий - такое же расположение как на главной странице */}
      <>
        <div className="absolute top-1/2 left-[8px] transform -translate-y-1/2 flex flex-col gap-6 z-20">
          {leftCategories.map((category) => (
            <IconWithLabel
              key={category.id}
              label={category.name}
              icon={category.icon}
              isActive={activeCategory === category.id}
              onClick={() => handleCategoryClick(category.id)}
              position="left"
            />
          ))}
        </div>
        <div className="absolute top-1/2 right-[8px] transform -translate-y-1/2 flex flex-col gap-6 z-20">
          {rightCategories.map((category) => (
            <IconWithLabel
              key={category.id}
              label={category.name}
              icon={category.icon}
              isActive={activeCategory === category.id}
              onClick={() => handleCategoryClick(category.id)}
            />
          ))}
        </div>
      </>

      {/* Нижняя часть с каруселью и кнопкой в стиле как на фото */}
      <div className="mt-auto w-full">
        {/* Карусель с одеждой */}
        <div
          className="flex justify-center items-center h-36 mb-4 px-8"
          ref={carouselRef}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          {filteredItems.map((item, index) => (
            <div
              key={item.id}
              className={`transition-all duration-300 cursor-pointer ${
                index === centerIndex ? 'w-28 h-28 mx-4 z-10' : 'w-20 h-20 mx-1 opacity-80'
              }`}
              onClick={() => handleItemSelect(item, index)}
            >
              <div className={`w-full h-full bg-bg-surface rounded-xl overflow-hidden shadow-md`}>
                <img
                  src={item.img}
                  alt="Clothing item"
                  className="w-full h-full object-contain"
                  style={{ width: '2rem', height: '2rem', margin: 'auto' }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Кнопка "Одеть" */}
        <div className="py-4 px-10 mb-4">
          <button className="w-full py-3 bg-game-darker text-text-inverse font-semibold rounded-full shadow-md">
            Одеть
          </button>
        </div>
      </div>
    </div>
  );
};
