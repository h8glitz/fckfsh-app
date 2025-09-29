import React from 'react';
import SkeletonLoaderLegacy from '@/components/SkeletonLoader';
import { SkeletonLoaderProps } from './types';

export const SkeletonLoader: React.FC<SkeletonLoaderProps> = (props) => {
  // Временно используем старый компонент
  // TODO: Мигрировать полностью на TypeScript
  return <SkeletonLoaderLegacy {...props} />;
};