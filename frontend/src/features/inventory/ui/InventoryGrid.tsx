import React from 'react';
import { UserItem } from '@/entities/item';
import { ItemCard } from '@/entities/item/ui/ItemCard';
import { InventoryEvents } from '../model/types';

interface InventoryGridProps {
  items: UserItem[];
  loading?: boolean;
  emptyMessage?: string;
  events?: InventoryEvents;
  className?: string;
}

export const InventoryGrid: React.FC<InventoryGridProps> = ({
  items,
  loading = false,
  emptyMessage = 'Инвентарь пуст',
  events = {},
  className = '',
}) => {
  if (loading) {
    return (
      <div className={`grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 ${className}`}>
        {[...Array(8)].map((_, index) => (
          <div key={index} className="animate-pulse">
            <div className="bg-bg-hover rounded-lg h-64"></div>
          </div>
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className={`flex flex-col items-center justify-center py-20 ${className}`}>
        <svg
          className="w-24 h-24 text-text-hint mb-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
          />
        </svg>
        <p className="text-text-hint text-lg">{emptyMessage}</p>
      </div>
    );
  }

  const handleItemClick = (userItem: UserItem) => {
    events.onView?.(userItem);
  };

  const handleActionClick = (userItem: UserItem) => {
    if (userItem.isEquipped) {
      events.onUnequip?.(userItem);
    } else {
      events.onEquip?.(userItem);
    }
  };

  return (
    <div className={`grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 ${className}`}>
      {items.map((userItem) => (
        <div key={userItem.id} className="relative">
          <ItemCard
            item={userItem.item}
            isOwned={true}
            isEquipped={userItem.isEquipped}
            showBuyButton={false}
            onClick={() => handleItemClick(userItem)}
            onBuyClick={() => handleActionClick(userItem)}
          />

          {/* Дополнительные действия */}
          <div className="absolute top-2 left-2 flex gap-1">
            {events.onTrade && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  events.onTrade!(userItem);
                }}
                className="p-1.5 bg-bg-surface rounded-full shadow-md hover:shadow-lg transition-shadow"
                title="Обменять"
              >
                <svg
                  className="w-4 h-4 text-text-subtle"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"
                  />
                </svg>
              </button>
            )}
            {events.onSell && !userItem.isEquipped && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  events.onSell!(userItem);
                }}
                className="p-1.5 bg-bg-surface rounded-full shadow-md hover:shadow-lg transition-shadow"
                title="Продать"
              >
                <svg
                  className="w-4 h-4 text-text-subtle"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </button>
            )}
          </div>

          {/* Дата покупки */}
          <div className="absolute bottom-2 left-2 text-xs text-text-hint bg-bg-surface px-2 py-1 rounded-full shadow-sm">
            {new Date(userItem.purchasedAt).toLocaleDateString()}
          </div>
        </div>
      ))}
    </div>
  );
};
