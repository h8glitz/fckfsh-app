import { ReactNode } from 'react';

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  className?: string;
  closeOnOverlay?: boolean;
  showCloseButton?: boolean;
  size?: 'small' | 'medium' | 'large' | 'fullscreen';
}

export interface ModalWindowsProps {
  children?: ReactNode;
}

export interface ModalState {
  activeModals: string[];
  zIndex: number;
}

export type ModalSize = 'small' | 'medium' | 'large' | 'fullscreen';

export interface ModalConfig {
  id: string;
  title?: string;
  content: ReactNode;
  size?: ModalSize;
  closeOnOverlay?: boolean;
  showCloseButton?: boolean;
  onClose?: () => void;
}