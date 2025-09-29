import React from 'react';
import BanScreenLegacy from '@/components/BanScreen';
import { BanScreenProps } from './types';

export const BanScreen: React.FC<BanScreenProps> = (props) => {
  // Временно используем старый компонент
  // TODO: Мигрировать полностью на TypeScript
  return <BanScreenLegacy {...props} />;
};