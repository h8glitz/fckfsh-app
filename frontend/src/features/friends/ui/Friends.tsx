import React from 'react';
import FriendsLegacy from '@/components/Friends';
import { FriendsProps } from '../model/types';

export const Friends: React.FC<FriendsProps> = (props) => {
  // Временно используем старый компонент
  // TODO: Мигрировать полностью на TypeScript и новую архитектуру
  return <FriendsLegacy {...props} />;
};