import React from 'react';

export interface LogoProps {
  size?: 'small' | 'medium' | 'large';
  animated?: boolean;
  className?: string;
}

const sizeClasses = {
  small: 'w-16 h-16',
  medium: 'w-32 h-32',
  large: 'w-64 h-64',
};

export const Logo: React.FC<LogoProps> = ({
  size = 'medium',
  animated = false,
  className = '',
}) => {
  return (
    <img
      src="/icons/LoadingLogo.svg"
      alt="FCK FSH"
      className={`
        ${sizeClasses[size]}
        ${animated ? 'animate-pulse' : ''}
        ${className}
      `}
    />
  );
};