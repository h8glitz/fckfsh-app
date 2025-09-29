import React from 'react';
import SettingsMenuLegacy from '@/components/SettingsMenu';
import { SettingsMenuProps } from '../model/types';

export const SettingsMenu: React.FC<SettingsMenuProps> = (props) => {
  // Временно используем старый компонент
  // TODO: Мигрировать полностью на TypeScript и новую архитектуру
  return <SettingsMenuLegacy {...props} />;
};