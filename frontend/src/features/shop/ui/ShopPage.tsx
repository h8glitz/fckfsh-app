import React, { useState } from 'react';
import { useShop } from '../model/useShop';
import { useCart } from '../model/useCart';
import { ShopItemCard, CurrencyIcon, ShopItem } from '@/entities/shop';
import { LoadingScreen } from '@/shared/ui';
import { useAuth } from '@/features/auth';

export const ShopPage: React.FC = () => {
  const { user } = useAuth();
  const { 
    items, 
    categories, 
    loading, 
    error, 
    selectedCategory,
    filterByCategory,
    searchItems,
    refreshShop 
  } = useShop();
  
  const { 
    items: cartItems,
    totalPrice,
    totalItems,
    addToCart,
    checkout 
  } = useCart();
  
  const [showCart, setShowCart] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);
    searchItems(query);
  };

  const handlePurchase = (item: ShopItem) => {
    // Проверяем баланс пользователя
    const userBalance = item.currency === 'coins' ? user?.coins : user?.donate_coins;
    const effectivePrice = item.discount 
      ? item.price * (1 - item.discount / 100)
      : item.price;

    if (!userBalance || userBalance < effectivePrice) {
      if (window.Telegram?.WebApp?.showAlert) {
        window.Telegram.WebApp.showAlert('Недостаточно средств для покупки!');
      }
      return;
    }

    addToCart(item);
    
    // Показываем уведомление
    if (window.Telegram?.WebApp?.showAlert) {
      window.Telegram.WebApp.showAlert('Товар добавлен в корзину!');
    }
  };

  if (loading) {
    return <LoadingScreen />;
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 pt-14 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-500 mb-4">{error}</p>
          <button 
            onClick={refreshShop}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
          >
            Попробовать снова
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-14">
      {/* Шапка с балансом */}
      <div className="sticky top-14 bg-white shadow-sm z-10">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1">
              <img src="/icons/glam.svg" alt="Coins" className="w-6 h-6" />
              <span className="font-semibold">{user?.coins || 0}</span>
            </div>
            <div className="flex items-center gap-1">
              <img src="/icons/saphire.svg" alt="Sapphires" className="w-6 h-6" />
              <span className="font-semibold">{user?.donate_coins || 0}</span>
            </div>
          </div>
          
          {totalItems > 0 && (
            <button
              onClick={() => setShowCart(!showCart)}
              className="relative p-2"
            >
              <img src="/icons/shop.svg" alt="Cart" className="w-6 h-6" />
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                {totalItems}
              </span>
            </button>
          )}
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Поиск */}
        <div className="mb-6">
          <input
            type="text"
            placeholder="Поиск товаров..."
            value={searchQuery}
            onChange={handleSearch}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Категории */}
        {categories.length > 0 && (
          <div className="mb-6">
            <div className="flex gap-2 overflow-x-auto pb-2">
              <button
                onClick={() => filterByCategory(null)}
                className={`px-4 py-2 rounded-full whitespace-nowrap ${
                  !selectedCategory 
                    ? 'bg-blue-500 text-white' 
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                Все
              </button>
              {categories.map(category => (
                <button
                  key={category}
                  onClick={() => filterByCategory(category)}
                  className={`px-4 py-2 rounded-full whitespace-nowrap ${
                    selectedCategory === category 
                      ? 'bg-blue-500 text-white' 
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Список товаров */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {items.map(item => {
            const userBalance = item.currency === 'coins' ? (user?.coins || 0) : (user?.donate_coins || 0);
            const effectivePrice = item.discount
              ? item.price * (1 - item.discount / 100)
              : item.price;
            const canPurchase = userBalance >= effectivePrice;

            return (
              <ShopItemCard
                key={item.id}
                item={item}
                canPurchase={canPurchase}
                onPurchase={() => handlePurchase(item)}
              />
            );
          })}
        </div>

        {items.length === 0 && (
          <div className="text-center text-gray-500 mt-8">
            <p>Нет товаров для отображения</p>
          </div>
        )}
      </div>

      {/* Корзина (модальное окно) */}
      {showCart && totalItems > 0 && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-end">
          <div className="bg-white w-full rounded-t-2xl p-4 max-h-[70vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Корзина</h3>
              <button onClick={() => setShowCart(false)} className="p-2">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="space-y-2 mb-4">
              {cartItems.map(item => (
                <div key={item.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                  <div>
                    <p className="font-medium">{item.name}</p>
                    <p className="text-sm text-gray-500">x{item.quantity}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">
                      {item.discount 
                        ? item.price * (1 - item.discount / 100) * item.quantity
                        : item.price * item.quantity
                      }
                    </p>
                    <p className="text-sm text-gray-500">{item.currency}</p>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="border-t pt-4">
              <div className="flex items-center justify-between mb-4">
                <span className="text-lg font-semibold">Итого:</span>
                <span className="text-lg font-bold">{totalPrice}</span>
              </div>
              <button
                onClick={async () => {
                  await checkout();
                  setShowCart(false);
                }}
                className="w-full py-3 bg-blue-500 text-white rounded-lg font-semibold hover:bg-blue-600"
              >
                Оплатить
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};