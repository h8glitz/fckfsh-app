import React from 'react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'success';
  size?: 'small' | 'medium' | 'large';
  loading?: boolean;
  children: React.ReactNode;
}

const variantClasses = {
  primary: 'bg-black text-white border-black hover:bg-gray-800',
  secondary: 'bg-white text-black border-black hover:bg-gray-100',
  danger: 'bg-red-600 text-white border-red-600 hover:bg-red-700',
  success: 'bg-green-600 text-white border-green-600 hover:bg-green-700',
};

const sizeClasses = {
  small: 'px-3 py-1 text-sm h-8',
  medium: 'px-4 py-2 text-base h-10',
  large: 'px-6 py-3 text-lg h-12',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'medium',
  loading = false,
  disabled,
  className = '',
  children,
  ...props
}) => {
  const isDisabled = disabled || loading;

  return (
    <button
      className={`
        ${variantClasses[variant]}
        ${sizeClasses[size]}
        border-2 rounded-full font-bold
        transition-colors duration-200
        flex items-center justify-center gap-2
        ${isDisabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
        ${className}
      `}
      disabled={isDisabled}
      {...props}
    >
      {loading && (
        <div className="animate-spin rounded-full h-4 w-4 border-2 border-current border-t-transparent" />
      )}
      {children}
    </button>
  );
};