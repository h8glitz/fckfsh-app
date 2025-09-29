import React from 'react';
import ModalWindowsLegacy from '@/components/ModalWindows';
import { ModalWindowsProps } from '../model/types';

export const ModalWindows: React.FC<ModalWindowsProps> = (props) => {
  // Временно используем старый компонент
  // TODO: Мигрировать полностью на TypeScript и новую архитектуру
  return <ModalWindowsLegacy {...props} />;
};