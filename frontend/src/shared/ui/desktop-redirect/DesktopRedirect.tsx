import React from 'react';
import DesktopRedirectLegacy from '@/components/DesktopRedirect';
import { DesktopRedirectProps } from './types';

export const DesktopRedirect: React.FC<DesktopRedirectProps> = (props) => {
  // Временно используем старый компонент
  // TODO: Мигрировать полностью на TypeScript
  return <DesktopRedirectLegacy {...props} />;
};