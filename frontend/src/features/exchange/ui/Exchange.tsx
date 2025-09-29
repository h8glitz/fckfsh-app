import React from 'react';
import ExchangeLegacy from '@/components/ExchangeComponents/Exchange';
import { ExchangeProps } from '../model/types';

export const Exchange: React.FC<ExchangeProps> = (props) => {
  // Временно используем старый компонент
  // TODO: Мигрировать полностью на TypeScript и новую архитектуру
  return <ExchangeLegacy {...props} />;
};