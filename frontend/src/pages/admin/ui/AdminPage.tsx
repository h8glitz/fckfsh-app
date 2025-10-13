/**
 * Admin Page - Main Layout
 * FSD Layer: pages/admin/ui
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/features/auth';
import { UserManagementPanel } from './UserManagementPanel';
import { NewsModerationPanel } from './NewsModerationPanel';
import { ItemManagementPanel } from './ItemManagementPanel';
import { ShopManagementPanel } from './ShopManagementPanel';
import type { AdminTab } from '../model/types';

export const AdminPage: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<AdminTab>(
    (user?.role as string) === 'editor' ? 'news' : 'users'
  );
  const [brands, setBrands] = useState<Array<{ id: number; name: string }>>([]);

  // Available tabs based on role
  const availableTabs: Record<string, AdminTab[]> = {
    admin: ['users', 'items', 'shop', 'news'],
    moderator: ['items'],
    editor: ['news'],
  };

  const currentTabs = availableTabs[user?.role || 'user'] || [];

  // Set first available tab when role changes
  useEffect(() => {
    if (!currentTabs.includes(activeTab) && currentTabs.length > 0) {
      setActiveTab(currentTabs[0]);
    }
  }, [user?.role, currentTabs, activeTab]);

  // Fetch brands for news moderation
  useEffect(() => {
    const fetchBrands = async () => {
      try {
        // TODO: Replace with actual brand API call
        setTimeout(() => {
          setBrands([
            { id: 1, name: 'FCKFSH' },
            { id: 2, name: 'Other Brand' },
          ]);
        }, 500);
      } catch (error) {
        console.error('Error loading brands:', error);
      }
    };

    fetchBrands();
  }, []);

  const handleTabChange = (tab: AdminTab) => {
    setActiveTab(tab);
  };

  const getTabLabel = (tab: AdminTab): string => {
    const labels: Record<AdminTab, string> = {
      users: 'Users',
      items: 'Items',
      shop: 'Shop',
      news: 'News',
    };
    return labels[tab];
  };

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h3 className="text-xl font-semibold">Authentication Required</h3>
          <p className="text-gray-600">Please login to access the admin panel</p>
        </div>
      </div>
    );
  }

  if (!['admin', 'moderator', 'editor'].includes(user.role || '')) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h3 className="text-xl font-semibold">Access Denied</h3>
          <p className="text-gray-600">You don't have permissions to access this page</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Admin Panel</h1>

      {/* API mode debug info */}
      {import.meta.env.DEV && (
        <div className="text-xs bg-gray-100 p-2 mb-4 rounded">
          API URL: {import.meta.env.VITE_API_URL || '/api'} (development mode)
        </div>
      )}

      {/* Tab navigation */}
      <div className="flex mb-6 border-b border-gray-200">
        {currentTabs.map((tab) => (
          <button
            key={tab}
            onClick={() => handleTabChange(tab)}
            className={`px-4 py-2 font-medium ${
              activeTab === tab
                ? 'text-blue-500 border-b-2 border-blue-500'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {getTabLabel(tab)}
          </button>
        ))}
      </div>

      {/* Access denied message */}
      {!currentTabs.includes(activeTab) && (
        <div className="text-center py-8">
          <h3 className="text-xl font-semibold">Access Denied</h3>
          <p className="text-gray-600">You don't have permission to view this section</p>
        </div>
      )}

      {/* Tab content */}
      <div className="bg-white shadow-md rounded-lg p-6">
        {activeTab === 'users' && currentTabs.includes('users') && (
          <UserManagementPanel currentUserRole={user.role as any} />
        )}

        {activeTab === 'items' && currentTabs.includes('items') && (
          <ItemManagementPanel currentUserRole={user.role as any} />
        )}

        {activeTab === 'shop' && currentTabs.includes('shop') && (
          <ShopManagementPanel />
        )}

        {activeTab === 'news' && currentTabs.includes('news') && (
          <NewsModerationPanel brands={brands} currentUserRole={user.role as any} />
        )}
      </div>
    </div>
  );
};