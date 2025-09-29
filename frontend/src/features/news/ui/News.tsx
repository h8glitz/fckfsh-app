import React from 'react';
import NewsLegacy from '@/components/NewsComponents/News';
import { NewsProps } from '../model/types';

export const News: React.FC<NewsProps> = (props) => {
  // Временно используем старый компонент
  // TODO: Мигрировать полностью на TypeScript и новую архитектуру
  return <NewsLegacy {...props} />;
};