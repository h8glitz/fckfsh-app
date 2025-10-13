import { ReactNode } from 'react';

export interface LayoutProps {
  children: ReactNode;
  header?: boolean;
  footer?: boolean;
  className?: string;
}

export interface LayoutState {
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  screenWidth: number;
  screenHeight: number;
}