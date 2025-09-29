import React from 'react';
import ShopLegacy from '@/components/ShopComponents/Shop';
import { ShopProps } from '../model/types';

export const Shop: React.FC<ShopProps> = (props) => {
  // Временно используем старый компонент
  // TODO: Мигрировать полностью на TypeScript и новую архитектуру
  return <ShopLegacy {...props} />;
};