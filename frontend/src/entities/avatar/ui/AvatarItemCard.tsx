import React from 'react';
import { AvatarItem } from '../model/types';

interface AvatarItemCardProps {
  item: AvatarItem;
  isSelected?: boolean;
  isEquipped?: boolean;
  onSelect?: (item: AvatarItem) => void;
  onPurchase?: (item: AvatarItem) => void;
  showPrice?: boolean;
  className?: string;
}

export const AvatarItemCard: React.FC<AvatarItemCardProps> = ({
  item,
  isSelected = false,
  isEquipped = false,
  onSelect,
  onPurchase,
  showPrice = true,
  className = '',
}) => {
  const getRarityStyles = () => {
    const rarityStyles = {
      common: 'border-gray-300',
      rare: 'border-blue-400',
      epic: 'border-purple-400',
      legendary: 'border-orange-400 animate-pulse',
    };
    return rarityStyles[item.rarity || 'common'];
  };

  const getRarityBadge = () => {
    if (!item.rarity || item.rarity === 'common') return null;

    const rarityConfig = {
      rare: { label: 'Редкий', bg: 'bg-blue-100', text: 'text-blue-800' },
      epic: { label: 'Эпический', bg: 'bg-purple-100', text: 'text-purple-800' },
      legendary: { label: 'Легендарный', bg: 'bg-orange-100', text: 'text-orange-800' },
    };

    const config = rarityConfig[item.rarity];
    return (
      <span
        className={`absolute top-1 right-1 px-1.5 py-0.5 text-xs font-medium rounded ${config.bg} ${config.text}`}
      >
        {config.label}
      </span>
    );
  };

  const handleClick = () => {
    if (item.isOwned && onSelect) {
      onSelect(item);
    } else if (!item.isOwned && item.isPurchasable && onPurchase) {
      onPurchase(item);
    }
  };

  return (
    <div
      className={`
        relative bg-white rounded-lg border-2 transition-all cursor-pointer
        ${isSelected ? 'border-blue-500 shadow-lg' : getRarityStyles()}
        ${isEquipped ? 'ring-2 ring-green-400' : ''}
        ${!item.isOwned && !item.isPurchasable ? 'opacity-50 cursor-not-allowed' : 'hover:shadow-md'}
        ${className}
      `}
      onClick={handleClick}
    >
      {/* Бейдж редкости */}
      {getRarityBadge()}

      {/* Изображение предмета */}
      <div className="aspect-square p-2">
        {item.thumbnailUrl || item.imageUrl ? (
          <img
            src={item.thumbnailUrl || item.imageUrl}
            alt={item.name}
            className="w-full h-full object-contain"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gray-100 rounded">
            <svg className="w-8 h-8 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z"
                clipRule="evenodd"
              />
            </svg>
          </div>
        )}
      </div>

      {/* Информация о предмете */}
      <div className="px-2 pb-2">
        <h4 className="text-sm font-medium text-gray-900 truncate">{item.name}</h4>

        {/* Цена или статус */}
        <div className="mt-1 flex items-center justify-between">
          {item.isOwned ? (
            <span className="text-xs text-green-600 font-medium">В наличии</span>
          ) : showPrice && item.isPurchasable ? (
            <div className="flex items-center space-x-1">
              <span className="text-sm font-bold text-gray-900">{item.price}</span>
              <span className="text-xs text-gray-500">
                {item.currency === 'coins' ? '💰' : '💎'}
              </span>
            </div>
          ) : !item.isPurchasable ? (
            <span className="text-xs text-gray-500">Недоступно</span>
          ) : null}

          {/* Требуемый уровень */}
          {item.level && !item.isOwned && (
            <span className="text-xs text-gray-500">Ур. {item.level}</span>
          )}
        </div>
      </div>

      {/* Индикатор экипировки */}
      {isEquipped && (
        <div className="absolute top-1 left-1 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
          <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
              clipRule="evenodd"
            />
          </svg>
        </div>
      )}

      {/* Тег new для новых предметов */}
      {item.tags?.includes('new') && (
        <div className="absolute top-1 left-1 px-1.5 py-0.5 bg-red-500 text-white text-xs font-bold rounded">
          NEW
        </div>
      )}

      {/* Оверлей для недоступных предметов */}
      {!item.isOwned && !item.isPurchasable && (
        <div className="absolute inset-0 bg-black bg-opacity-20 rounded-lg flex items-center justify-center">
          <svg className="w-8 h-8 text-gray-600" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z"
              clipRule="evenodd"
            />
          </svg>
        </div>
      )}
    </div>
  );
};
