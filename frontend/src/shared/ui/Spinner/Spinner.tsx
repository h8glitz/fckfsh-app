import React from 'react';

export interface SpinnerProps {
  size?: 'small' | 'medium' | 'large';
  color?: 'black' | 'white' | 'gray';
  className?: string;
}

const sizeClasses = {
  small: 'w-4 h-4',
  medium: 'w-8 h-8',
  large: 'w-12 h-12',
};

const colorClasses = {
  black: 'border-black border-t-transparent',
  white: 'border-white border-t-transparent',
  gray: 'border-gray-500 border-t-transparent',
};

export const Spinner: React.FC<SpinnerProps> = ({
  size = 'medium',
  color = 'black',
  className = '',
}) => {
  return (
    <div
      className={`
        animate-spin rounded-full border-2
        ${sizeClasses[size]}
        ${colorClasses[color]}
        ${className}
      `}
    />
  );
};