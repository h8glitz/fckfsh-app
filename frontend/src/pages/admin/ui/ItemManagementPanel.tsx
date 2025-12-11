/**
 * Item Management Panel
 * FSD Layer: pages/admin/ui
 */

import React, { useState, useEffect, useCallback } from 'react';
import { itemsApi } from '../api/adminApi';
import type { AdminItem } from '../model/types';

interface ItemManagementPanelProps {
  currentUserRole: 'admin' | 'moderator' | 'editor' | 'user';
}

export const ItemManagementPanel: React.FC<ItemManagementPanelProps> = ({ currentUserRole }) => {
  const [items, setItems] = useState<AdminItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchTimeout, setSearchTimeout] = useState<NodeJS.Timeout | null>(null);

  // Give item modal
  const [showGiveItemModal, setShowGiveItemModal] = useState(false);
  const [selectedItemId, setSelectedItemId] = useState<number | null>(null);
  const [usernameToGive, setUsernameToGive] = useState('');
  const [quantityToGive, setQuantityToGive] = useState(1);
  const [giveItemStatus, setGiveItemStatus] = useState({ message: '', isError: false });

  const fetchItems = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await itemsApi.getAllItems(currentPage, itemsPerPage, searchQuery);
      if (response.items && response.totalItems !== undefined) {
        setItems(response.items);
        setTotalPages(response.totalPages || 1);
        setTotalItems(response.totalItems || 0);
      } else {
        setItems(response as any);
        setTotalPages(1);
        setTotalItems((response as any).length || 0);
      }
    } catch (error) {
      console.error('Error loading items:', error);
      setItems([]);
      setTotalPages(1);
      setTotalItems(0);
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, itemsPerPage, searchQuery]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  // Debounced search
  useEffect(() => {
    if (searchTimeout) {
      clearTimeout(searchTimeout);
    }

    if (searchQuery.trim() !== '') {
      const timeout = setTimeout(() => {
        setCurrentPage(1);
        fetchItems();
      }, 500);
      setSearchTimeout(timeout);
    } else {
      fetchItems();
    }

    return () => {
      if (searchTimeout) clearTimeout(searchTimeout);
    };
  }, [searchQuery]);

  const deleteItem = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this item?')) {
      setIsLoading(true);
      try {
        await itemsApi.deleteItem(id);
        await fetchItems();
        alert('Item successfully deleted!');
      } catch (error: any) {
        console.error('Error deleting item:', error);
        alert('Error deleting item: ' + (error.message || 'Unknown error'));
      } finally {
        setIsLoading(false);
      }
    }
  };

  const openGiveItemModal = (itemId: number) => {
    setSelectedItemId(itemId);
    setUsernameToGive('');
    setQuantityToGive(1);
    setGiveItemStatus({ message: '', isError: false });
    setShowGiveItemModal(true);
  };

  const handleGiveItemToUser = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedItemId || !usernameToGive || quantityToGive < 1) {
      setGiveItemStatus({
        message: 'Please fill all fields correctly',
        isError: true,
      });
      return;
    }

    setIsLoading(true);
    try {
      await itemsApi.giveItemToUser(selectedItemId, usernameToGive, quantityToGive);

      setGiveItemStatus({
        message: `Item successfully given to user ${usernameToGive}`,
        isError: false,
      });

      setTimeout(() => {
        setShowGiveItemModal(false);
      }, 1500);
    } catch (error: any) {
      console.error('Error giving item to user:', error);
      setGiveItemStatus({
        message: error.message || 'Error giving item',
        isError: true,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handlePageChange = (pageNumber: number) => {
    setCurrentPage(pageNumber);
  };

  const handleItemsPerPageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setItemsPerPage(Number(e.target.value));
    setCurrentPage(1);
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    setCurrentPage(1);
  };

  const getRarityColor = (rarity: string): string => {
    const colors: Record<string, string> = {
      common: 'bg-bg-secondary0',
      rare: 'bg-action-hover0',
      epic: 'bg-purple',
      mythic: 'bg-semantic-error',
      legendary: 'bg-semantic-warning',
    };
    return colors[rarity] || 'bg-bg-secondary0';
  };

  const getRarityLabel = (rarity: string): string => {
    const labels: Record<string, string> = {
      common: 'Common',
      rare: 'Rare',
      epic: 'Epic',
      mythic: 'Mythic',
      legendary: 'Legendary',
    };
    return labels[rarity] || rarity;
  };

  const getSlotLabel = (slot: string): string => {
    const labels: Record<string, string> = {
      head: 'Head',
      chest: 'Chest',
      legs: 'Legs',
      feet: 'Feet',
    };
    return labels[slot] || slot;
  };

  // Pagination component
  const Pagination = () => {
    const pageNumbers: number[] = [];
    const maxVisiblePages = 5;

    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pageNumbers.push(i);
    }

    return (
      <div className="flex flex-col items-center mt-lg space-y-4">
        <div className="flex items-center space-x-1">
          <button
            onClick={() => handlePageChange(1)}
            disabled={currentPage === 1}
            className={`px-sm py-1 rounded ${
              currentPage === 1
                ? 'bg-neutral-200 text-neutral-500'
                : 'bg-action-hover0 text-text-inverse hover:bg-action-active'
            }`}
          >
            &laquo;
          </button>
          <button
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className={`px-sm py-1 rounded ${
              currentPage === 1
                ? 'bg-neutral-200 text-neutral-500'
                : 'bg-action-hover0 text-text-inverse hover:bg-action-active'
            }`}
          >
            &lsaquo;
          </button>

          {pageNumbers.map((number) => (
            <button
              key={number}
              onClick={() => handlePageChange(number)}
              className={`px-sm py-1 rounded ${
                currentPage === number
                  ? 'bg-action-primary-hover text-text-inverse'
                  : 'bg-action-hover0 text-text-inverse hover:bg-action-active'
              }`}
            >
              {number}
            </button>
          ))}

          <button
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className={`px-sm py-1 rounded ${
              currentPage === totalPages
                ? 'bg-neutral-200 text-neutral-500'
                : 'bg-action-hover0 text-text-inverse hover:bg-action-active'
            }`}
          >
            &rsaquo;
          </button>
          <button
            onClick={() => handlePageChange(totalPages)}
            disabled={currentPage === totalPages}
            className={`px-sm py-1 rounded ${
              currentPage === totalPages
                ? 'bg-neutral-200 text-neutral-500'
                : 'bg-action-hover0 text-text-inverse hover:bg-action-active'
            }`}
          >
            &raquo;
          </button>
        </div>
        <div className="flex items-center space-x-xs text-sm">
          <span>
            Showing {(currentPage - 1) * itemsPerPage + 1} -{' '}
            {Math.min(currentPage * itemsPerPage, totalItems)} of {totalItems}
          </span>
          <select
            value={itemsPerPage}
            onChange={handleItemsPerPageChange}
            className="px-xs py-1 border rounded"
          >
            <option value="5">5</option>
            <option value="10">10</option>
            <option value="20">20</option>
            <option value="50">50</option>
          </select>
        </div>
      </div>
    );
  };

  return (
    <div className="mb-xl">
      <div className="flex justify-between items-center mb-sm">
        <h2 className="text-xl font-semibold">Item Management</h2>
      </div>

      <div className="flex justify-between items-center mb-sm">
        <input
          type="text"
          placeholder="Search items..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full px-sm py-xs border border-neutral-300 rounded-md mr-xs"
        />
        <button onClick={handleClearSearch} className="px-sm py-xs bg-semantic-error text-text-inverse rounded-md">
          Clear
        </button>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center py-xl">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-action-primary"></div>
          <span className="ml-sm">Loading data...</span>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="min-w-full bg-bg-surface">
              <thead>
                <tr className="bg-neutral-100 text-neutral-600 uppercase text-sm leading-normal">
                  <th className="py-sm px-lg text-left">ID</th>
                  <th className="py-sm px-lg text-left">Image</th>
                  <th className="py-sm px-lg text-left">Name</th>
                  <th className="py-sm px-lg text-left">Type</th>
                  <th className="py-sm px-lg text-left">Rarity</th>
                  <th className="py-sm px-lg text-left">Price</th>
                  <th className="py-sm px-lg text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="text-neutral-600">
                {items.map((item) => (
                  <tr key={item.id} className="border-b border-neutral-200 hover:bg-neutral-50">
                    <td className="py-sm px-lg text-left">{item.id}</td>
                    <td className="py-sm px-lg text-left">
                      {item.image && (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-12 h-12 object-cover rounded"
                        />
                      )}
                    </td>
                    <td className="py-sm px-lg text-left">{item.name}</td>
                    <td className="py-sm px-lg text-left">{getSlotLabel(item.slot)}</td>
                    <td className="py-sm px-lg text-left">
                      <span
                        className={`px-xs py-1 rounded-full text-xs text-text-inverse ${getRarityColor(item.rarity)}`}
                      >
                        {getRarityLabel(item.rarity)}
                      </span>
                    </td>
                    <td className="py-sm px-lg text-left">{item.price}</td>
                    <td className="py-sm px-lg text-center">
                      <button
                        onClick={() => deleteItem(item.id)}
                        className="bg-semantic-error text-text-inverse active:bg-semantic-error text-xs font-bold uppercase px-sm py-1 rounded outline-none mr-1 mb-1"
                      >
                        Delete
                      </button>
                      <button
                        onClick={() => openGiveItemModal(item.id)}
                        className="bg-semantic-success text-text-inverse active:bg-action-success-hover text-xs font-bold uppercase px-sm py-1 rounded outline-none mr-1 mb-1"
                      >
                        Give to User
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Pagination />
        </>
      )}

      {/* Give item modal */}
      {showGiveItemModal && (
        <div className="fixed inset-0 z-50 overflow-auto flex bg-bg-primary bg-opacity-50">
          <div className="relative p-lg bg-bg-surface w-full max-w-md m-auto flex-col flex rounded-lg">
            <h3 className="text-lg font-semibold mb-sm">Give Item to User</h3>

            {selectedItemId && (
              <div className="mb-sm p-sm bg-neutral-50 rounded-md">
                <p className="text-sm">
                  <strong>Item ID:</strong> {selectedItemId}
                </p>
                <p className="text-sm">
                  <strong>Name:</strong> {items.find((item) => item.id === selectedItemId)?.name}
                </p>
              </div>
            )}

            <form onSubmit={handleGiveItemToUser}>
              <div className="mb-sm">
                <label className="block text-sm font-medium text-neutral-700 mb-1">Username</label>
                <input
                  type="text"
                  value={usernameToGive}
                  onChange={(e) => setUsernameToGive(e.target.value)}
                  className="w-full px-sm py-xs border border-neutral-300 rounded-md"
                  required
                />
              </div>

              <div className="mb-sm">
                <label className="block text-sm font-medium text-neutral-700 mb-1">Quantity</label>
                <input
                  type="number"
                  value={quantityToGive}
                  onChange={(e) => setQuantityToGive(parseInt(e.target.value) || 1)}
                  className="w-full px-sm py-xs border border-neutral-300 rounded-md"
                  min="1"
                  required
                />
              </div>

              {giveItemStatus.message && (
                <div
                  className={`mb-sm p-sm rounded-md ${
                    giveItemStatus.isError
                      ? 'bg-admin-error-bg text-admin-error-text'
                      : 'bg-status-success text-status-success-text'
                  }`}
                >
                  {giveItemStatus.message}
                </div>
              )}

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowGiveItemModal(false)}
                  className="mr-xs px-sm py-xs text-neutral-500 hover:text-neutral-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-sm py-xs bg-action-success-hover hover:bg-action-success-active text-text-inverse font-medium rounded-md"
                  disabled={isLoading}
                >
                  {isLoading ? 'Loading...' : 'Give'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
