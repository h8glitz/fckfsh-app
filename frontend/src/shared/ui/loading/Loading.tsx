import React from 'react';
import LoadingLegacy from '@/components/Loading';
import { LoadingProps } from './types';

export const Loading: React.FC<LoadingProps> = (props) => {
  // Временно используем старый компонент
  // TODO: Мигрировать полностью на TypeScript
  return <LoadingLegacy {...props} />;
};