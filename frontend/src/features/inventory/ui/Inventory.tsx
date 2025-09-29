import React from 'react';
import InventoryLegacy from '@/components/Inventory';
import { InventoryProps } from '../model/types';

export const Inventory: React.FC<InventoryProps> = (props) => {
  // Временно используем старый компонент
  // TODO: Мигрировать полностью на TypeScript и новую архитектуру
  return <InventoryLegacy {...props} />;
};