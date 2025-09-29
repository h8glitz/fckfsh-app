import React from 'react';
import NewsDetailsLegacy from '@/components/NewsComponents/NewsDetails';
import { NewsDetailsProps } from '../model/types';

export const NewsDetails: React.FC<NewsDetailsProps> = (props) => {
  // Временно используем старый компонент
  // TODO: Мигрировать полностью на TypeScript и новую архитектуру
  return <NewsDetailsLegacy {...props} />;
};