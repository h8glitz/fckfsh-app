import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { shopService } from '../../services/api';
import { useTranslation } from 'react-i18next';

const ShopManagement = () => {
  const { user } = useAuth();
  const { t } = useTranslation();
  const [shopItems, setShopItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [shopStatus, setShopStatus] = useState(null);

  // Загрузка данных магазина
  const fetchShopData = async () => {
    try {
      setLoading(true);
      const [items, status] = await Promise.all([
        shopService.getShopItems(),
        shopService.getShopStatus()
      ]);
      setShopItems(items);
      setShopStatus(status);
      setError(null);
    } catch (err) {
      console.error('Ошибка при загрузке данных магазина:', err);
      setError('Ошибка при загрузке данных магазина');
    } finally {
      setLoading(false);
    }
  };

  // Принудительное обновление магазина
  const handleForceRefresh = async () => {
    try {
      setRefreshing(true);
      await shopService.adminRefreshShopItems();
      await fetchShopData();
      alert('Магазин успешно обновлен!');
    } catch (err) {
      console.error('Ошибка при обновлении магазина:', err);
      alert('Ошибка при обновлении магазина: ' + err.message);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchShopData();
  }, []);

  if (!user || user.role !== 'admin') {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-red-500">Доступ запрещен. Только для администраторов.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-white rounded-lg shadow-lg">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Управление магазином</h2>
        <button
          onClick={handleForceRefresh}
          disabled={refreshing}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            refreshing
              ? 'bg-gray-400 cursor-not-allowed'
              : 'bg-blue-500 hover:bg-blue-600 text-white'
          }`}
        >
          {refreshing ? (
            <div className="flex items-center">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              Обновление...
            </div>
          ) : (
            'Обновить магазин'
          )}
        </button>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {/* Статус магазина */}
      {shopStatus && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <h3 className="text-lg font-semibold text-blue-800 mb-2">Статус магазина</h3>
          <p className="text-blue-600">
            Следующее обновление: {new Date(shopStatus.nextUpdate).toLocaleString('ru-RU')}
          </p>
        </div>
      )}

      {/* Текущие товары в магазине */}
      <div className="mb-6">
        <h3 className="text-xl font-semibold text-gray-800 mb-4">
          Текущие товары в магазине ({shopItems.length})
        </h3>
        
        {shopItems.length === 0 ? (
          <p className="text-gray-500 text-center py-8">Магазин пуст</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {shopItems.map((shopItem) => (
              <div key={shopItem.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                <div className="flex items-center mb-3">
                  {shopItem.item?.image && (
                    <img
                      src={shopItem.item.image}
                      alt={shopItem.item.name}
                      className="w-12 h-12 object-cover rounded-lg mr-3"
                    />
                  )}
                  <div>
                    <h4 className="font-semibold text-gray-800">{shopItem.item?.name || 'Неизвестный предмет'}</h4>
                    <p className="text-sm text-gray-500 capitalize">
                      {shopItem.item?.rarity || 'unknown'} • {shopItem.item?.type || 'unknown'}
                    </p>
                  </div>
                </div>
                
                <div className="flex justify-between items-center">
                  <div className="text-sm">
                    <span className="font-medium">
                      {shopItem.price} {shopItem.priceType === 'coins' ? 'монет' : 'донат-монет'}
                    </span>
                  </div>
                  <div className="text-xs text-gray-500">
                    Добавлен: {new Date(shopItem.addedAt).toLocaleDateString('ru-RU')}
                  </div>
                </div>
                
                {shopItem.item?.description && (
                  <p className="text-sm text-gray-600 mt-2 line-clamp-2">
                    {shopItem.item.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Информация об обновлении */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
        <h3 className="text-lg font-semibold text-gray-800 mb-2">Информация</h3>
        <ul className="text-sm text-gray-600 space-y-1">
          <li>• Магазин автоматически обновляется каждые 3 дня</li>
          <li>• В магазине всегда 4 товара за глэмы и 1 товар за сапфиры</li>
          <li>• Товары выбираются случайным образом из доступных предметов</li>
          <li>• Принудительное обновление доступно только администраторам</li>
        </ul>
      </div>
    </div>
  );
};

export default ShopManagement;