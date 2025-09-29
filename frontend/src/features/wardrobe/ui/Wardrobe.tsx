import React from 'react';
import WardrobeLegacy from '@/components/Wardrobe';
import { WardrobeProps } from '../model/types';

export const Wardrobe: React.FC<WardrobeProps> = (props) => {
  // Временно используем старый компонент
  // TODO: Мигрировать полностью на TypeScript и новую архитектуру
  return <WardrobeLegacy {...props} />;
};