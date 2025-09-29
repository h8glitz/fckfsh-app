export interface WardrobeCategory {
  id: string;
  name: string;
  icon: string;
}

export interface WardrobeItem {
  id: number;
  img: string;
  category: string;
}

export interface WardrobeProps {
  onClose?: () => void;
}

export interface WardrobeState {
  activeCategory: string;
  selectedItems: Record<string, number>;
  centerIndex: number;
}

export interface WardrobeActions {
  handleCategoryClick: (categoryId: string) => void;
  handleItemSelect: (item: WardrobeItem, index: number) => void;
  nextSlide: () => void;
  prevSlide: () => void;
}