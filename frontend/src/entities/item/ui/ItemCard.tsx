import React from 'react';
import { Item } from '../model/types';
import { itemModel } from '../model/item';

// Радиальный градиент фона по редкости (от центра) - светлая тема
const getRarityGradient = (rarity: string): string => {
  switch (rarity?.toUpperCase()) {
    case 'COMMON':
      return 'radial-gradient(63.41% 63.41% at 50% 50%, rgba(156,163,175,0.34) 0%, rgba(180,180,180,0.34) 30.61%, rgba(255,255,255,0.34) 79.82%), radial-gradient(50% 50% at 50% 50%, rgba(156,163,175,0.74) 0%, rgba(255,255,255,0) 87.02%), #FFFFFF';
    case 'RARE':
      return 'radial-gradient(63.41% 63.41% at 50% 50%, rgba(50,100,255,0.34) 0%, rgba(114,150,255,0.34) 30.61%, rgba(255,255,255,0.34) 79.82%), radial-gradient(50% 50% at 50% 50%, rgba(58,100,255,0.74) 0%, rgba(255,255,255,0) 87.02%), #FFFFFF';
    case 'EPIC':
      return 'radial-gradient(63.41% 63.41% at 50% 50%, rgba(173,50,255,0.34) 0%, rgba(177,114,255,0.34) 30.61%, rgba(255,255,255,0.34) 79.82%), radial-gradient(50% 50% at 50% 50%, rgba(166,58,255,0.74) 0%, rgba(255,255,255,0) 87.02%), #FFFFFF';
    case 'MYTHIC':
    case 'LEGENDARY':
      return 'radial-gradient(63.41% 63.41% at 50% 50%, rgba(255,50,50,0.34) 0%, rgba(255,114,114,0.34) 30.61%, rgba(255,255,255,0.34) 79.82%), radial-gradient(50% 50% at 50% 50%, rgba(255,58,58,0.74) 0%, rgba(255,255,255,0) 87.02%), #FFFFFF';
    default:
      return 'radial-gradient(63.41% 63.41% at 50% 50%, rgba(156,163,175,0.34) 0%, rgba(180,180,180,0.34) 30.61%, rgba(255,255,255,0.34) 79.82%), radial-gradient(50% 50% at 50% 50%, rgba(156,163,175,0.74) 0%, rgba(255,255,255,0) 87.02%), #FFFFFF';
  }
};

interface ItemCardProps {
  item: Item;
  onClick?: () => void;
  onBuyClick?: () => void;
  showBuyButton?: boolean;
  isOwned?: boolean;
  isEquipped?: boolean;
  className?: string;
}

export const ItemCard: React.FC<ItemCardProps> = ({
  item,
  onClick,
  onBuyClick,
  showBuyButton = true,
  isOwned = false,
  isEquipped = false,
  className = '',
}) => {
  const imageUrl = itemModel.getImageUrl(item);
  const price = itemModel.getFormattedPrice(item);
  const rarityColor = itemModel.getRarityColor(item.rarity);
  const rarityName = itemModel.getRarityName(item.rarity);
  const typeName = itemModel.getTypeName(item.type);
  const isInStock = itemModel.isInStock(item);
  const stockText = itemModel.getStockText(item);
  const rarityGradient = getRarityGradient(item.rarity);

  const handleBuyClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onBuyClick?.();
  };

  return (
    <div
      className={`relative bg-bg-surface rounded-lg shadow-md overflow-hidden cursor-pointer hover:shadow-lg transition-all duration-200 ${className}`}
      onClick={onClick}
      style={{ borderTop: `3px solid ${rarityColor}` }}
    >
      {/* Статус предмета */}
      {isEquipped && (
        <div className="absolute top-2 right-2 z-10 bg-semantic-success text-text-inverse text-xs px-2 py-1 rounded-full">
          Экипирован
        </div>
      )}
      {isOwned && !isEquipped && (
        <div className="absolute top-2 right-2 z-10 bg-action-hover0 text-text-inverse text-xs px-2 py-1 rounded-full">
          В инвентаре
        </div>
      )}

      {/* Изображение */}
      <div 
        className="relative h-48 rounded-[20px] overflow-hidden"
        style={{ background: rarityGradient }}
      >
        <img src={imageUrl} alt={item.name} className="w-full h-full object-contain" />
        <div
          className="absolute bottom-0 left-0 right-0 h-1"
          style={{ backgroundColor: rarityColor }}
        />
      </div>

      {/* Информация о предмете */}
      <div className="p-4">
        <div className="mb-2">
          <h3 className="text-lg font-semibold text-text-primary line-clamp-1">
            {itemModel.getDisplayName(item)}
          </h3>
          <p className="text-sm text-text-subtle">{typeName}</p>
        </div>

        {/* Редкость */}
        <div
          className="inline-flex items-center text-xs px-2 py-1 rounded-full mb-3"
          style={{
            backgroundColor: `${rarityColor}20`,
            color: rarityColor,
          }}
        >
          {rarityName}
        </div>

        {/* Цена и кнопка покупки */}
        <div className="flex items-center justify-between">
          <div>
            <div className="text-lg font-bold text-text-primary">{price}</div>
            <div className="text-xs text-text-hint">{stockText}</div>
          </div>

          {showBuyButton && !isOwned && (
            <button
              onClick={handleBuyClick}
              disabled={!isInStock}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                isInStock
                  ? 'bg-action-hover0 text-text-inverse hover:bg-action-active'
                  : 'bg-bg-active text-text-hint cursor-not-allowed'
              }`}
            >
              {isInStock ? 'Купить' : 'Недоступно'}
            </button>
          )}

          {isOwned && !isEquipped && (
            <button
              onClick={handleBuyClick}
              className="px-4 py-2 rounded-lg text-sm font-medium bg-semantic-success text-text-inverse hover:bg-action-success-hover transition-colors"
            >
              Экипировать
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
