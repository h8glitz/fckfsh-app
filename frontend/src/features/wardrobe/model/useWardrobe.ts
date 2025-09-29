import { useState, useRef } from 'react';
import { WardrobeState, WardrobeItem, WardrobeCategory } from './types';

// Категории гардероба
export const categories: WardrobeCategory[] = [
  { id: 'hats', name: 'Головные уборы', icon: '/icons/wardrobe/hat.svg' },
  { id: 'tops', name: 'Верхняя одежда', icon: '/icons/wardrobe/shirt.svg' },
  { id: 'bottoms', name: 'Нижняя одежда', icon: '/icons/wardrobe/pants.svg' },
  { id: 'accessories', name: 'Аксессуары', icon: '/icons/wardrobe/glasses.svg' },
  { id: 'shoes', name: 'Обувь', icon: '/icons/wardrobe/shoes.svg' },
];

// Одежда для карусели
const clothingItems: WardrobeItem[] = [
  { id: 1, img: "/icons/wardrobe/shirt.svg", category: "tops" },
  { id: 2, img: "/icons/wardrobe/pants.svg", category: "bottoms" },
  { id: 3, img: "/icons/wardrobe/pants.svg", category: "bottoms" },
  { id: 4, img: "/icons/wardrobe/pants.svg", category: "bottoms" },
];

export const useWardrobe = () => {
  const [state, setState] = useState<WardrobeState>({
    activeCategory: categories[0].id,
    selectedItems: {},
    centerIndex: 1,
  });

  const touchStartX = useRef(0);
  const touchEndX = useRef(0);

  const handleCategoryClick = (categoryId: string) => {
    setState(prev => ({
      ...prev,
      activeCategory: categoryId,
      centerIndex: 0,
    }));
  };

  const handleItemSelect = (item: WardrobeItem, index: number) => {
    setState(prev => ({
      ...prev,
      selectedItems: {
        ...prev.selectedItems,
        [item.category]: item.id,
      },
      centerIndex: index,
    }));
  };

  const filteredItems = clothingItems.filter(
    item => item.category === state.activeCategory
  );

  const nextSlide = () => {
    if (state.centerIndex < filteredItems.length - 1) {
      setState(prev => ({
        ...prev,
        centerIndex: prev.centerIndex + 1,
      }));
    }
  };

  const prevSlide = () => {
    if (state.centerIndex > 0) {
      setState(prev => ({
        ...prev,
        centerIndex: prev.centerIndex - 1,
      }));
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = () => {
    const threshold = 50;
    const diff = touchStartX.current - touchEndX.current;
    
    if (Math.abs(diff) > threshold) {
      if (diff > 0) {
        nextSlide();
      } else {
        prevSlide();
      }
    }
  };

  return {
    ...state,
    filteredItems,
    leftCategories: categories.slice(0, 3),
    rightCategories: categories.slice(3),
    
    // Actions
    handleCategoryClick,
    handleItemSelect,
    nextSlide,
    prevSlide,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
  };
};