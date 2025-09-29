import React from 'react';
import AvatarLegacy from '@/components/Avatar';
import { AvatarProps } from '../model/types';

export const Avatar: React.FC<AvatarProps> = (props) => {
  // Временно используем старый компонент
  // TODO: Мигрировать полностью на TypeScript и новую архитектуру
  return <AvatarLegacy {...props} />;
};