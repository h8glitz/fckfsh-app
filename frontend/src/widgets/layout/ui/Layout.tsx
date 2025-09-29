import React from 'react';
import LayoutLegacy from '@/components/Layout';
import { LayoutProps } from '../model/types';

export const Layout: React.FC<LayoutProps> = (props) => {
  // Временно используем старый компонент
  // TODO: Мигрировать полностью на TypeScript и новую архитектуру
  return <LayoutLegacy {...props} />;
};