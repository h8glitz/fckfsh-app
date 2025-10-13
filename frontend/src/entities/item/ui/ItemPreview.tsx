import React from 'react';
import { Item } from '../model/types';
import { itemModel } from '../model/item';

interface ItemPreviewProps {
  item: Item;
  showDetails?: boolean;
  className?: string;
}

export const ItemPreview: React.FC<ItemPreviewProps> = ({ 
  item, 
  showDetails = false,
  className = '' 
}) => {
  const imageUrl = itemModel.getImageUrl(item);
  const rarityColor = itemModel.getRarityColor(item.rarity);
  const rarityName = itemModel.getRarityName(item.rarity);
  const typeName = itemModel.getTypeName(item.type);
  const categoryName = itemModel.getCategoryName(item.category);
  const price = itemModel.getFormattedPrice(item);

  return (
    <div className={`bg-white rounded-lg shadow-lg overflow-hidden ${className}`}>
      {/* Галерея изображений */}
      <div className="relative">
        <div className="aspect-square bg-gray-100">
          <img 
            src={imageUrl} 
            alt={item.name}
            className="w-full h-full object-cover"
          />
        </div>
        
        {/* Миниатюры дополнительных изображений */}
        {item.images.length > 1 && (
          <div className="absolute bottom-4 left-4 right-4 flex gap-2">
            {item.images.slice(1, 4).map((img, index) => (
              <div 
                key={index}
                className="w-16 h-16 bg-white rounded-lg shadow-md overflow-hidden"
              >
                <img 
                  src={img.startsWith('http') ? img : `/uploads/items/images/${img}`}
                  alt={`${item.name} ${index + 2}`}
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
            {item.images.length > 4 && (
              <div className="w-16 h-16 bg-gray-200 rounded-lg shadow-md flex items-center justify-center text-gray-600 font-medium">
                +{item.images.length - 4}
              </div>
            )}
          </div>
        )}

        {/* Полоса редкости */}
        <div 
          className="absolute top-0 left-0 right-0 h-2"
          style={{ backgroundColor: rarityColor }}
        />
      </div>

      {/* Информация о предмете */}
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-1">
              {itemModel.getDisplayName(item)}
            </h2>
            <p className="text-gray-600">{typeName} • {categoryName}</p>
          </div>
          <div 
            className="px-3 py-1 rounded-full text-sm font-medium"
            style={{ 
              backgroundColor: `${rarityColor}20`,
              color: rarityColor 
            }}
          >
            {rarityName}
          </div>
        </div>

        {/* Цена */}
        <div className="mb-6">
          <div className="text-3xl font-bold text-gray-800">{price}</div>
          <div className="text-sm text-gray-500">{itemModel.getStockText(item)}</div>
        </div>

        {/* Описание */}
        {item.description && (
          <div className="mb-6">
            <h3 className="text-lg font-semibold mb-2">Описание</h3>
            <p className="text-gray-600 leading-relaxed">{item.description}</p>
          </div>
        )}

        {/* Детали (если включены) */}
        {showDetails && item.attributes && (
          <div className="border-t pt-6">
            <h3 className="text-lg font-semibold mb-4">Характеристики</h3>
            <dl className="grid grid-cols-2 gap-4">
              {item.attributes.color && (
                <>
                  <dt className="text-sm text-gray-500">Цвет</dt>
                  <dd className="text-sm font-medium text-gray-800">{item.attributes.color}</dd>
                </>
              )}
              {item.attributes.material && (
                <>
                  <dt className="text-sm text-gray-500">Материал</dt>
                  <dd className="text-sm font-medium text-gray-800">{item.attributes.material}</dd>
                </>
              )}
              {item.attributes.size && (
                <>
                  <dt className="text-sm text-gray-500">Размер</dt>
                  <dd className="text-sm font-medium text-gray-800">{item.attributes.size}</dd>
                </>
              )}
              {item.attributes.season && (
                <>
                  <dt className="text-sm text-gray-500">Сезон</dt>
                  <dd className="text-sm font-medium text-gray-800">{item.attributes.season}</dd>
                </>
              )}
              {item.attributes.gender && (
                <>
                  <dt className="text-sm text-gray-500">Пол</dt>
                  <dd className="text-sm font-medium text-gray-800">
                    {item.attributes.gender === 'male' ? 'Мужской' : 
                     item.attributes.gender === 'female' ? 'Женский' : 'Унисекс'}
                  </dd>
                </>
              )}
            </dl>

            {/* Теги */}
            {item.attributes.tags && item.attributes.tags.length > 0 && (
              <div className="mt-6">
                <h4 className="text-sm text-gray-500 mb-2">Теги</h4>
                <div className="flex flex-wrap gap-2">
                  {item.attributes.tags.map((tag, index) => (
                    <span 
                      key={index}
                      className="px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded-full"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* 3D модель */}
        {item.modelUrl && (
          <div className="border-t pt-6 mt-6">
            <button className="w-full py-3 bg-blue-500 text-white font-medium rounded-lg hover:bg-blue-600 transition-colors flex items-center justify-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
              Посмотреть в 3D
            </button>
          </div>
        )}
      </div>
    </div>
  );
};