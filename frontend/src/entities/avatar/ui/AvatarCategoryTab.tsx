import React from 'react';
import { AvatarCategory, AvatarItemType } from '../model/types';

interface AvatarCategoryTabProps {
  category: AvatarCategory;
  isActive?: boolean;
  onClick?: (category: AvatarCategory) => void;
  showCounts?: boolean;
  className?: string;
}

export const AvatarCategoryTab: React.FC<AvatarCategoryTabProps> = ({
  category,
  isActive = false,
  onClick,
  showCounts = true,
  className = '',
}) => {
  const getCategoryIcon = (type: AvatarItemType) => {
    const icons: Partial<Record<AvatarItemType, React.ReactElement>> = {
      [AvatarItemType.HAIR]: (
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
          <path d="M10 2a8 8 0 100 16 8 8 0 000-16zM8 7a2 2 0 114 0v1a1 1 0 11-2 0V7zm0 4a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1z" />
        </svg>
      ),
      [AvatarItemType.FACE]: (
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
          <path
            fillRule="evenodd"
            d="M10 18a8 8 0 100-16 8 8 0 000 16zM7 9a1 1 0 100-2 1 1 0 000 2zm7-1a1 1 0 11-2 0 1 1 0 012 0zm-.464 5.535a1 1 0 10-1.415-1.414 3 3 0 01-4.242 0 1 1 0 00-1.415 1.414 5 5 0 007.072 0z"
            clipRule="evenodd"
          />
        </svg>
      ),
      [AvatarItemType.EYES]: (
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
          <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
          <path
            fillRule="evenodd"
            d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z"
            clipRule="evenodd"
          />
        </svg>
      ),
      [AvatarItemType.TOP]: <img src="/icons/wardrobe.svg" alt="Top" className="w-5 h-5" />,
      [AvatarItemType.BOTTOM]: (
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
          <path d="M3 7h14v10a2 2 0 01-2 2H5a2 2 0 01-2-2V7z" />
        </svg>
      ),
      [AvatarItemType.SHOES]: (
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
          <path d="M2 16a1 1 0 001 1h14a1 1 0 001-1v-3a1 1 0 00-1-1H3a1 1 0 00-1 1v3z" />
          <path d="M7 10V7a3 3 0 016 0v3h2V7a5 5 0 00-10 0v3h2z" />
        </svg>
      ),
      [AvatarItemType.ACCESSORY]: (
        <img src="/icons/stars.svg" alt="Accessory" className="w-5 h-5" />
      ),
      [AvatarItemType.BACKGROUND]: (
        <img src="/icons/background.svg" alt="Background" className="w-5 h-5" />
      ),
    };

    // Возвращаем иконку по умолчанию для отсутствующих типов
    return (
      icons[type] || (
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
          <path
            fillRule="evenodd"
            d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-3a1 1 0 00-.867.5 1 1 0 11-1.731-1A3 3 0 0113 8a3.001 3.001 0 01-2 2.83V11a1 1 0 11-2 0v-1a1 1 0 011-1 1 1 0 100-2zm0 8a1 1 0 100-2 1 1 0 000 2z"
            clipRule="evenodd"
          />
        </svg>
      )
    );
  };

  const getProgressPercentage = () => {
    if (!category.availableCount || !category.ownedCount) return 0;
    return Math.round((category.ownedCount / category.availableCount) * 100);
  };

  return (
    <button
      onClick={() => onClick?.(category)}
      className={`
        relative flex items-center justify-between w-full px-3 py-2 rounded-lg transition-all
        ${
          isActive
            ? 'bg-action-hover border-2 border-action-primary text-action-primary'
            : 'bg-bg-surface border-2 border-border-subtle text-text-secondary hover:border-border-default hover:bg-bg-secondary'
        }
        ${className}
      `}
    >
      {/* Левая часть с иконкой и названием */}
      <div className="flex items-center space-x-3">
        <div className={isActive ? 'text-action-primary' : 'text-text-hint'}>
          {getCategoryIcon(category.type)}
        </div>
        <div className="text-left">
          <h4 className="font-medium text-sm">{category.name}</h4>
          {showCounts && category.ownedCount !== undefined && (
            <p className="text-xs text-text-hint">
              {category.ownedCount} из {category.availableCount}
            </p>
          )}
        </div>
      </div>

      {/* Правая часть с прогрессом */}
      {showCounts && category.availableCount && (
        <div className="flex items-center space-x-2">
          {/* Процент завершения */}
          <span className="text-xs font-medium text-text-subtle">{getProgressPercentage()}%</span>

          {/* Индикатор новых предметов */}
          {category.availableCount > (category.ownedCount || 0) && (
            <div className="w-2 h-2 bg-status-offline rounded-full animate-pulse" />
          )}
        </div>
      )}

      {/* Полоса прогресса внизу */}
      {showCounts && category.availableCount && (
        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-bg-hover rounded-b-lg overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${isActive ? 'bg-action-hover0' : 'bg-status-online'}`}
            style={{ width: `${getProgressPercentage()}%` }}
          />
        </div>
      )}
    </button>
  );
};
