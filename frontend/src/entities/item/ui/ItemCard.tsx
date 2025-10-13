import React from 'react';
import { Item } from '../model/types';
import { itemModel } from '../model/item';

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
  className = '' 
}) => {
  const imageUrl = itemModel.getImageUrl(item);
  const price = itemModel.getFormattedPrice(item);
  const rarityColor = itemModel.getRarityColor(item.rarity);
  const rarityName = itemModel.getRarityName(item.rarity);
  const typeName = itemModel.getTypeName(item.type);
  const isInStock = itemModel.isInStock(item);
  const stockText = itemModel.getStockText(item);

  const handleBuyClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onBuyClick?.();
  };

  return (
    <div 
      className={`relative bg-white rounded-lg shadow-md overflow-hidden cursor-pointer hover:shadow-lg transition-all duration-200 ${className}`}
      onClick={onClick}
      style={{ borderTop: `3px solid ${rarityColor}` }}
    >
      {/* Статус предмета */}
      {isEquipped && (
        <div className="absolute top-2 right-2 z-10 bg-green-500 text-white text-xs px-2 py-1 rounded-full">
          Экипирован
        </div>
      )}
      {isOwned && !isEquipped && (
        <div className="absolute top-2 right-2 z-10 bg-blue-500 text-white text-xs px-2 py-1 rounded-full">
          В инвентаре
        </div>
      )}

      {/* Изображение */}
      <div className="relative h-48 bg-gray-100">
        <img 
          src={imageUrl} 
          alt={item.name}
          className="w-full h-full object-cover"
        />
        <div 
          className="absolute bottom-0 left-0 right-0 h-1"
          style={{ backgroundColor: rarityColor }}
        />
      </div>

      {/* Информация о предмете */}
      <div className="p-4">
        <div className="mb-2">
          <h3 className="text-lg font-semibold text-gray-800 line-clamp-1">
            {itemModel.getDisplayName(item)}
          </h3>
          <p className="text-sm text-gray-600">{typeName}</p>
        </div>

        {/* Редкость */}
        <div 
          className="inline-flex items-center text-xs px-2 py-1 rounded-full mb-3"
          style={{ 
            backgroundColor: `${rarityColor}20`,
            color: rarityColor 
          }}
        >
          {rarityName}
        </div>

        {/* Цена и кнопка покупки */}
        <div className="flex items-center justify-between">
          <div>
            <div className="text-lg font-bold text-gray-800">{price}</div>
            <div className="text-xs text-gray-500">{stockText}</div>
          </div>
          
          {showBuyButton && !isOwned && (
            <button
              onClick={handleBuyClick}
              disabled={!isInStock}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                isInStock 
                  ? 'bg-blue-500 text-white hover:bg-blue-600' 
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              {isInStock ? 'Купить' : 'Недоступно'}
            </button>
          )}

          {isOwned && !isEquipped && (
            <button
              onClick={handleBuyClick}
              className="px-4 py-2 rounded-lg text-sm font-medium bg-green-500 text-white hover:bg-green-600 transition-colors"
            >
              Экипировать
            </button>
          )}
        </div>
      </div>
    </div>
  );
};