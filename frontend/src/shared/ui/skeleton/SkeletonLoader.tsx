import React from 'react';

// Компонент скелетона для списка друзей
export const FriendsListSkeleton = () => {
  return (
    <div className="w-11/12 mt-6">
      <div className="h-6 bg-gray-300 rounded mb-3 w-20 mx-auto animate-pulse"></div>
      <div className="rounded-lg p-4">
        {[...Array(3)].map((_, index) => (
          <div key={index} className="flex items-center justify-between mb-3 pb-3 border-b last:border-0 bg-white rounded-full p-3">
            <div className="flex items-center">
              <div className="w-10 h-10 bg-gray-300 rounded-full animate-pulse"></div>
              <div className="ml-3">
                <div className="h-5 bg-gray-300 rounded w-24 mb-1 animate-pulse"></div>
                <div className="h-3 bg-gray-200 rounded w-16 animate-pulse"></div>
              </div>
            </div>
            <div className="h-6 bg-gray-300 rounded w-12 animate-pulse"></div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Компонент скелетона для карточки магазина
export const ShopItemSkeleton = () => {
  return (
    <div className="bg-white rounded-lg p-4 shadow-md animate-pulse">
      <div className="w-full h-32 bg-gray-300 rounded mb-3"></div>
      <div className="h-4 bg-gray-300 rounded w-3/4 mb-2"></div>
      <div className="h-3 bg-gray-200 rounded w-1/2 mb-3"></div>
      <div className="flex justify-between items-center">
        <div className="h-6 bg-gray-300 rounded w-16"></div>
        <div className="h-8 bg-gray-300 rounded w-20"></div>
      </div>
    </div>
  );
};

// Универсальный компонент скелетона
export const GenericSkeleton: React.FC<{ 
  lines?: number; 
  showAvatar?: boolean; 
  showButton?: boolean;
  className?: string;
}> = ({ 
  lines = 3, 
  showAvatar = false, 
  showButton = false,
  className = "" 
}) => {
  return (
    <div className={`animate-pulse ${className}`}>
      {showAvatar && (
        <div className="flex items-center mb-4">
          <div className="w-12 h-12 bg-gray-300 rounded-full"></div>
          <div className="ml-3">
            <div className="h-4 bg-gray-300 rounded w-24 mb-2"></div>
            <div className="h-3 bg-gray-200 rounded w-16"></div>
          </div>
        </div>
      )}
      
      {[...Array(lines)].map((_, index) => (
        <div key={index} className="mb-3">
          <div 
            className="h-4 bg-gray-300 rounded" 
            style={{ width: `${Math.random() * 40 + 60}%` }}
          ></div>
        </div>
      ))}
      
      {showButton && (
        <div className="mt-4">
          <div className="h-10 bg-gray-300 rounded w-32"></div>
        </div>
      )}
    </div>
  );
};

// Компонент для отображения состояния загрузки с анимацией
export const LoadingSpinner: React.FC<{ 
  size?: "small" | "medium" | "large"; 
  text?: string;
}> = ({ size = "medium", text = "" }) => {
  const sizeClasses = {
    small: "w-4 h-4",
    medium: "w-8 h-8", 
    large: "w-12 h-12"
  };

  return (
    <div className="flex flex-col items-center justify-center p-4">
      <div className={`${sizeClasses[size]} border-2 border-gray-300 border-t-blue-500 rounded-full animate-spin`}></div>
      {text && <p className="mt-2 text-gray-600 text-sm">{text}</p>}
    </div>
  );
};

// Компонент для плавного появления контента
export const FadeInWrapper: React.FC<{ 
  children: React.ReactNode; 
  delay?: number;
}> = ({ children, delay = 0 }) => {
  return (
    <div 
      className="animate-fadeIn"
      style={{ 
        animationDelay: `${delay}ms`,
        animationFillMode: 'both'
      }}
    >
      {children}
    </div>
  );
};

export const SkeletonLoader = {
  FriendsListSkeleton,
  ShopItemSkeleton,
  GenericSkeleton,
  LoadingSpinner,
  FadeInWrapper
};