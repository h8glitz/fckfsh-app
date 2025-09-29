import React from 'react';
import GamesLegacy from '@/components/GameComponents/Games';
import { GamesProps } from '../model/types';

export const Games: React.FC<GamesProps> = (props) => {
  // Временно используем старый компонент
  // TODO: Мигрировать полностью на TypeScript и новую архитектуру
  return <GamesLegacy {...props} />;
};