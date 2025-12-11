/**
 * User Management Panel
 * FSD Layer: pages/admin/ui
 */

import React, { useState, useEffect, useCallback } from 'react';
import { usersApi } from '../api/adminApi';
import type { AdminUser } from '../model/types';

interface UserManagementPanelProps {
  currentUserRole: 'admin' | 'moderator' | 'editor' | 'user';
}

export const UserManagementPanel: React.FC<UserManagementPanelProps> = ({ currentUserRole }) => {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchTimeout, setSearchTimeout] = useState<NodeJS.Timeout | null>(null);

  // User action modal state
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);
  const [showUserModal, setShowUserModal] = useState(false);
  const [userAction, setUserAction] = useState<'ban' | 'unban' | 'delete'>('ban');
  const [banReason, setBanReason] = useState('');
  const [banDuration, setBanDuration] = useState(24);

  const fetchUsers = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await usersApi.getAllUsers(currentPage, itemsPerPage, searchQuery);
      setUsers(response.users || []);
      setTotalPages(response.totalPages || 1);
      setTotalItems(response.totalUsers || 0);
    } catch (error) {
      console.error('Error loading users:', error);
      setUsers([]);
      setTotalPages(1);
      setTotalItems(0);
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, itemsPerPage, searchQuery]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // Debounced search
  useEffect(() => {
    if (searchTimeout) {
      clearTimeout(searchTimeout);
    }

    if (searchQuery.trim() !== '') {
      const timeout = setTimeout(() => {
        setCurrentPage(1);
        fetchUsers();
      }, 500);
      setSearchTimeout(timeout);
    } else {
      fetchUsers();
    }

    return () => {
      if (searchTimeout) clearTimeout(searchTimeout);
    };
  }, [searchQuery]);

  const openUserModal = (user: AdminUser, action: 'ban' | 'unban' | 'delete') => {
    setSelectedUser(user);
    setUserAction(action);
    setShowUserModal(true);
    setBanReason('');
    setBanDuration(24);
  };

  const handleUserAction = async () => {
    if (!selectedUser) return;

    setIsLoading(true);
    try {
      switch (userAction) {
        case 'ban':
          await usersApi.banUser(selectedUser.id, {
            reason: banReason,
            duration: banDuration,
          });
          alert(`User ${selectedUser.username} has been banned`);
          break;
        case 'unban':
          await usersApi.unbanUser(selectedUser.id);
          alert(`User ${selectedUser.username} has been unbanned`);
          break;
        case 'delete':
          if (window.confirm(`Are you sure you want to delete user ${selectedUser.username}?`)) {
            await usersApi.deleteUser(selectedUser.id);
            alert(`User ${selectedUser.username} has been deleted`);
          }
          break;
      }
      await fetchUsers();
      setShowUserModal(false);
    } catch (error: any) {
      console.error('Error performing action:', error);
      alert('Error: ' + (error.message || 'Unknown error'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleRoleChange = async (
    userId: number,
    newRole: 'user' | 'editor' | 'moderator' | 'admin'
  ) => {
    try {
      await usersApi.changeUserRole(userId, newRole);
      alert('User role successfully changed');
      await fetchUsers();
    } catch (error: any) {
      console.error('Error changing role:', error);
      alert('Error changing role: ' + (error.message || 'Unknown error'));
    }
  };

  const getRoleDisplayName = (role: string) => {
    const roleNames: Record<string, string> = {
      admin: 'Administrator',
      moderator: 'Moderator',
      editor: 'Editor',
      user: 'User',
    };
    return roleNames[role] || role;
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
      <h2 className="text-xl font-semibold mb-sm">User Management</h2>
      <div className="flex justify-between items-center mb-sm">
        <input
          type="text"
          placeholder="Search users..."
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
            {users.length === 0 && searchQuery.trim() !== '' ? (
              <div className="text-center text-neutral-500 py-xl">User not found</div>
            ) : (
              <table className="min-w-full bg-bg-surface">
                <thead>
                  <tr className="bg-neutral-100 text-neutral-600 uppercase text-sm leading-normal">
                    <th className="py-sm px-lg text-left">ID</th>
                    <th className="py-sm px-lg text-left">Username</th>
                    <th className="py-sm px-lg text-left">Telegram ID</th>
                    <th className="py-sm px-lg text-left">Role</th>
                    <th className="py-sm px-lg text-left">Status</th>
                    <th className="py-sm px-lg text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="text-neutral-600">
                  {users.map((user) => (
                    <tr key={user.id} className="border-b border-neutral-200 hover:bg-neutral-50">
                      <td className="py-sm px-lg text-left">{user.id}</td>
                      <td className="py-sm px-lg text-left">{user.username}</td>
                      <td className="py-sm px-lg text-left">{user.telegramId}</td>
                      <td className="py-sm px-lg text-left">
                        <select
                          value={user.role}
                          onChange={(e) =>
                            handleRoleChange(
                              user.id,
                              e.target.value as 'user' | 'editor' | 'moderator' | 'admin'
                            )
                          }
                          className="px-xs py-1 border border-neutral-300 rounded text-sm"
                        >
                          <option value="user">User</option>
                          <option value="editor">Editor</option>
                          <option value="moderator">Moderator</option>
                          <option value="admin">Administrator</option>
                        </select>
                      </td>
                      <td className="py-sm px-lg text-left">
                        <span
                          className={`px-xs py-1 rounded text-xs ${
                            user.isBanned
                              ? 'bg-admin-error-bg text-admin-error-warning-text'
                              : 'bg-status-success text-status-success-text'
                          }`}
                        >
                          {user.isBanned ? 'Banned' : 'Active'}
                        </span>
                      </td>
                      <td className="py-sm px-lg text-center">
                        {user.isBanned ? (
                          <button
                            onClick={() => openUserModal(user, 'unban')}
                            className="bg-semantic-success text-text-inverse active:bg-action-success-hover text-xs font-bold uppercase px-sm py-1 rounded outline-none mr-xs mb-1"
                          >
                            Unban
                          </button>
                        ) : (
                          <button
                            onClick={() => openUserModal(user, 'ban')}
                            className="bg-semantic-warning text-text-inverse active:bg-action-warning-hover text-xs font-bold uppercase px-sm py-1 rounded outline-none mr-xs mb-1"
                          >
                            Ban
                          </button>
                        )}
                        <button
                          onClick={() => openUserModal(user, 'delete')}
                          className="bg-semantic-error text-text-inverse active:bg-semantic-error text-xs font-bold uppercase px-sm py-1 rounded outline-none mr-1 mb-1"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {totalPages > 1 && <Pagination />}
        </>
      )}

      {/* User action modal */}
      {showUserModal && selectedUser && (
        <div className="fixed inset-0 bg-bg-primary bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-bg-surface p-lg rounded-lg max-w-md w-full mx-sm">
            <h3 className="text-lg font-semibold mb-sm">
              {userAction === 'ban' && 'Ban User'}
              {userAction === 'unban' && 'Unban User'}
              {userAction === 'delete' && 'Delete User'}
            </h3>

            <p className="mb-sm">
              User: <strong>{selectedUser.username}</strong>
            </p>

            {userAction === 'ban' && (
              <div className="mb-sm">
                <label className="block text-sm font-medium text-neutral-700 mb-xs">Ban Reason:</label>
                <textarea
                  value={banReason}
                  onChange={(e) => setBanReason(e.target.value)}
                  className="w-full px-sm py-xs border border-neutral-300 rounded-md"
                  rows={3}
                  placeholder="Specify ban reason"
                />

                <label className="block text-sm font-medium text-neutral-700 mb-xs mt-sm">
                  Duration (hours):
                </label>
                <input
                  type="number"
                  value={banDuration}
                  onChange={(e) => setBanDuration(parseInt(e.target.value))}
                  className="w-full px-sm py-xs border border-neutral-300 rounded-md"
                  min="1"
                  max="8760"
                />
              </div>
            )}

            {userAction === 'delete' && (
              <div className="mb-sm p-sm bg-admin-error-warning-bg border border-admin-error-warning-border rounded">
                <p className="text-admin-error-warning-text text-sm">
                  ⚠️ Warning! This action cannot be undone. All user data will be deleted.
                </p>
              </div>
            )}

            <div className="flex justify-end space-x-xs">
              <button
                onClick={() => setShowUserModal(false)}
                className="px-sm py-xs border border-neutral-300 rounded-md text-neutral-700 hover:bg-neutral-50"
              >
                Cancel
              </button>
              <button
                onClick={handleUserAction}
                className={`px-sm py-xs rounded-md text-text-inverse font-medium ${
                  userAction === 'delete'
                    ? 'bg-semantic-error hover:bg-action-error-active'
                    : userAction === 'ban'
                      ? 'bg-action-warning-hover hover:bg-action-warning-active'
                      : 'bg-action-success-hover hover:bg-action-success-active'
                }`}
              >
                {userAction === 'ban' && 'Ban'}
                {userAction === 'unban' && 'Unban'}
                {userAction === 'delete' && 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
