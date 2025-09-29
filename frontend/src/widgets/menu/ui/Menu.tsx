import React from 'react';
import MenuLegacy from '@/components/Menu';
import { MenuProps } from '../model/types';

export const Menu: React.FC<MenuProps> = (props) => {
  // Временно используем старый компонент
  // TODO: Мигрировать полностью на TypeScript и новую архитектуру
  return <MenuLegacy {...props} />;
};