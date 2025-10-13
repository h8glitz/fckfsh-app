export interface MenuItem {
  id: string;
  title: string;
  icon?: string;
  path: string;
  badge?: number | string;
  disabled?: boolean;
  visible?: boolean;
}

export interface MenuProps {
  items?: MenuItem[];
  activeItem?: string;
  onItemClick?: (item: MenuItem) => void;
  className?: string;
}

export interface MenuState {
  isOpen: boolean;
  activeItemId: string | null;
}