/**
 * Admin Page - Main Layout
 * FSD Layer: pages/admin/ui
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/features/auth';
import { UserManagementPanel } from './UserManagementPanel';
import { NewsModerationPanel } from './NewsModerationPanel';
import { BrandNewsModerationPanel } from './BrandNewsModerationPanel';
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
    admin: ['users', 'items', 'shop', 'news', 'brand-news', 'theme-debug'],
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
      'brand-news': 'Brand News',
      'theme-debug': '🎨 Theme Debug',
    };
    return labels[tab];
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-telegram-background px-md py-xl">
        <div className="max-w-4xl mx-auto">
          <div className="text-center">
            <h3 className="text-xl font-semibold text-telegram-text">Authentication Required</h3>
            <p className="text-telegram-hint">Please login to access the admin panel</p>
          </div>
        </div>
      </div>
    );
  }

  if (!['admin', 'moderator', 'editor'].includes(user.role || '')) {
    return (
      <div className="min-h-screen bg-telegram-background px-md py-xl">
        <div className="max-w-4xl mx-auto">
          <div className="text-center">
            <h3 className="text-xl font-semibold text-telegram-text">Access Denied</h3>
            <p className="text-telegram-hint">You don't have permissions to access this page</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-telegram-background px-md py-xl">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-2xl font-bold mb-lg text-telegram-text">Admin Panel</h1>

        {/* API mode debug info */}
        {import.meta.env.DEV && (
          <div className="text-xs bg-neutral-100 p-xs mb-sm rounded">
            API URL: {import.meta.env.VITE_API_URL || '/api'} (development mode)
          </div>
        )}

        {/* Tab navigation */}
        <div className="flex mb-lg border-b border-neutral-200">
          {currentTabs.map((tab) => (
            <button
              key={tab}
              onClick={() => handleTabChange(tab)}
              className={`px-sm py-xs font-medium ${
                activeTab === tab
                  ? 'text-brand-primary border-b-2 border-brand-primary'
                  : 'text-telegram-hint hover:text-telegram-text'
              }`}
            >
              {getTabLabel(tab)}
            </button>
          ))}
        </div>

        {/* Access denied message */}
        {!currentTabs.includes(activeTab) && (
          <div className="text-center py-xl">
            <h3 className="text-xl font-semibold text-telegram-text">Access Denied</h3>
            <p className="text-telegram-hint">You don't have permission to view this section</p>
          </div>
        )}

        {/* Tab content */}
        <div className="bg-telegram-surface shadow-medium rounded-lg p-lg">
          {activeTab === 'users' && currentTabs.includes('users') && (
            <UserManagementPanel currentUserRole={user.role as any} />
          )}

          {activeTab === 'items' && currentTabs.includes('items') && (
            <ItemManagementPanel currentUserRole={user.role as any} />
          )}

          {activeTab === 'shop' && currentTabs.includes('shop') && <ShopManagementPanel />}

          {activeTab === 'news' && currentTabs.includes('news') && (
            <NewsModerationPanel brands={brands} currentUserRole={user.role as any} />
          )}

          {activeTab === 'brand-news' && currentTabs.includes('brand-news') && (
            <BrandNewsModerationPanel currentUserRole={user.role as any} />
          )}
        </div>
      </div>
    </div>
  );
};
