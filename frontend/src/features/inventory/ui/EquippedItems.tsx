import React from 'react';
import { ItemType, UserItem } from '@/entities/item';
import { itemModel } from '@/entities/item/model/item';

interface EquippedItemsProps {
  equippedItems: Record<ItemType, UserItem | null>;
  onUnequip?: (slot: ItemType) => void;
  onItemClick?: (item: UserItem) => void;
  className?: string;
}

export const EquippedItems: React.FC<EquippedItemsProps> = ({
  equippedItems,
  onUnequip,
  onItemClick,
  className = '',
}) => {
  const slots: { type: ItemType; label: string; icon: string }[] = [
    { type: ItemType.HAT, label: 'Головной убор', icon: '🎩' },
    { type: ItemType.GLASSES, label: 'Очки', icon: '🕶️' },
    { type: ItemType.JACKET, label: 'Куртка', icon: '🧥' },
    { type: ItemType.SHIRT, label: 'Рубашка', icon: '👔' },
    { type: ItemType.PANTS, label: 'Брюки', icon: '👖' },
    { type: ItemType.SHOES, label: 'Обувь', icon: '👟' },
    { type: ItemType.ACCESSORY, label: 'Аксессуар', icon: '💍' },
    { type: ItemType.WATCH, label: 'Часы', icon: '⌚' },
    { type: ItemType.BAG, label: 'Сумка', icon: '👜' },
  ];

  return (
    <div className={`bg-bg-surface rounded-lg shadow-md p-6 ${className}`}>
      <h3 className="text-lg font-semibold mb-4">Экипированные предметы</h3>

      <div className="grid grid-cols-3 gap-4">
        {slots.map(({ type, label, icon }) => {
          const item = equippedItems[type];
          const isEmpty = !item;

          return (
            <div
              key={type}
              className={`relative aspect-square rounded-lg border-2 ${
                isEmpty ? 'border-dashed border-border-default' : 'border-solid border-border-default'
              } flex flex-col items-center justify-center p-2 ${
                !isEmpty && onItemClick ? 'cursor-pointer hover:shadow-md transition-shadow' : ''
              }`}
              onClick={() => item && onItemClick?.(item)}
            >
              {isEmpty ? (
                <>
                  <span className="text-3xl mb-1 opacity-30">{icon}</span>
                  <span className="text-xs text-text-hint text-center">{label}</span>
                </>
              ) : (
                <>
                  {/* Изображение предмета */}
                  <img
                    src={itemModel.getImageUrl(item.item)}
                    alt={item.item.name}
                    className="absolute inset-0 w-full h-full object-cover rounded-lg"
                  />

                  {/* Оверлей с информацией */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent rounded-lg">
                    <div className="absolute bottom-0 left-0 right-0 p-2">
                      <p className="text-text-inverse text-xs font-medium truncate">{item.item.name}</p>
                    </div>
                  </div>

                  {/* Индикатор редкости */}
                  <div
                    className="absolute top-1 right-1 w-2 h-2 rounded-full"
                    style={{ backgroundColor: itemModel.getRarityColor(item.item.rarity) }}
                  />

                  {/* Кнопка снятия */}
                  {onUnequip && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onUnequip(type);
                      }}
                      className="absolute top-1 left-1 p-1 bg-bg-surface/90 rounded-full opacity-0 hover:opacity-100 transition-opacity shadow-md"
                      title="Снять"
                    >
                      <svg
                        className="w-4 h-4 text-semantic-error"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M6 18L18 6M6 6l12 12"
                        />
                      </svg>
                    </button>
                  )}
                </>
              )}
            </div>
          );
        })}
      </div>

      {/* Статистика экипировки */}
      <div className="mt-6 pt-4 border-t">
        <div className="flex justify-between items-center">
          <span className="text-sm text-text-subtle">Экипировано предметов:</span>
          <span className="text-sm font-medium">
            {Object.values(equippedItems).filter(Boolean).length} / {slots.length}
          </span>
        </div>

        {/* Общая стоимость */}
        <div className="flex justify-between items-center mt-2">
          <span className="text-sm text-text-subtle">Общая стоимость:</span>
          <span className="text-sm font-medium">
            {Object.values(equippedItems)
              .filter(Boolean)
              .reduce((sum, item) => sum + (item?.item.price || 0), 0)
              .toLocaleString()}{' '}
            ₽
          </span>
        </div>
      </div>
    </div>
  );
};
