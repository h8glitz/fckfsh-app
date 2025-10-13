/**
 * Shop Management Panel
 * FSD Layer: pages/admin/ui
 */

import React, { useState, useEffect } from 'react';
import { shopService } from '@/services/api';

interface ShopItem {
  id: number;
  itemId: number;
  price: number;
  priceType: 'coins' | 'donate_coins';
  addedAt: string;
  item?: {
    id: number;
    name: string;
    image?: string;
    rarity?: string;
    type?: string;
    description?: string;
  };
}

interface ShopStatus {
  nextUpdate: string;
}

export const ShopManagementPanel: React.FC = () => {
  const [shopItems, setShopItems] = useState<ShopItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shopStatus, setShopStatus] = useState<ShopStatus | null>(null);

  // Load shop data
  const fetchShopData = async () => {
    try {
      setLoading(true);
      const [items, status] = await Promise.all([
        shopService.getShopItems(),
        shopService.getShopStatus(),
      ]);
      setShopItems(items as ShopItem[]);
      setShopStatus(status as ShopStatus);
      setError(null);
    } catch (err: any) {
      console.error('Error loading shop data:', err);
      setError('Error loading shop data');
    } finally {
      setLoading(false);
    }
  };

  // Force refresh shop
  const handleForceRefresh = async () => {
    try {
      setRefreshing(true);
      await shopService.adminRefreshShopItems();
      await fetchShopData();
      alert('Shop successfully refreshed!');
    } catch (err: any) {
      console.error('Error refreshing shop:', err);
      alert('Error refreshing shop: ' + err.message);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchShopData();
  }, []);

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
        <h2 className="text-2xl font-bold text-gray-800">Shop Management</h2>
        <button
          onClick={handleForceRefresh}
          disabled={refreshing}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            refreshing ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-500 hover:bg-blue-600 text-white'
          }`}
        >
          {refreshing ? (
            <div className="flex items-center">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              Refreshing...
            </div>
          ) : (
            'Refresh Shop'
          )}
        </button>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">{error}</div>
      )}

      {/* Shop status */}
      {shopStatus && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <h3 className="text-lg font-semibold text-blue-800 mb-2">Shop Status</h3>
          <p className="text-blue-600">
            Next update: {new Date(shopStatus.nextUpdate).toLocaleString('en-US')}
          </p>
        </div>
      )}

      {/* Current shop items */}
      <div className="mb-6">
        <h3 className="text-xl font-semibold text-gray-800 mb-4">
          Current Shop Items ({shopItems.length})
        </h3>

        {shopItems.length === 0 ? (
          <p className="text-gray-500 text-center py-8">Shop is empty</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {shopItems.map((shopItem) => (
              <div
                key={shopItem.id}
                className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex items-center mb-3">
                  {shopItem.item?.image && (
                    <img
                      src={shopItem.item.image}
                      alt={shopItem.item.name}
                      className="w-12 h-12 object-cover rounded-lg mr-3"
                    />
                  )}
                  <div>
                    <h4 className="font-semibold text-gray-800">
                      {shopItem.item?.name || 'Unknown item'}
                    </h4>
                    <p className="text-sm text-gray-500 capitalize">
                      {shopItem.item?.rarity || 'unknown'} • {shopItem.item?.type || 'unknown'}
                    </p>
                  </div>
                </div>

                <div className="flex justify-between items-center">
                  <div className="text-sm">
                    <span className="font-medium">
                      {shopItem.price} {shopItem.priceType === 'coins' ? 'coins' : 'sapphires'}
                    </span>
                  </div>
                  <div className="text-xs text-gray-500">
                    Added: {new Date(shopItem.addedAt).toLocaleDateString('en-US')}
                  </div>
                </div>

                {shopItem.item?.description && (
                  <p className="text-sm text-gray-600 mt-2 line-clamp-2">{shopItem.item.description}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Refresh information */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
        <h3 className="text-lg font-semibold text-gray-800 mb-2">Information</h3>
        <ul className="text-sm text-gray-600 space-y-1">
          <li>• Shop automatically refreshes every 3 days</li>
          <li>• Shop always has 4 items for coins and 1 item for sapphires</li>
          <li>• Items are randomly selected from available items</li>
          <li>• Force refresh is only available to administrators</li>
        </ul>
      </div>
    </div>
  );
};

