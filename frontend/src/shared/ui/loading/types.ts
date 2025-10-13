export interface LoadingProps {
  size?: 'small' | 'medium' | 'large';
  text?: string;
  fullScreen?: boolean;
  className?: string;
  onLoadingComplete?: () => void;
  initialProgress?: number;
}