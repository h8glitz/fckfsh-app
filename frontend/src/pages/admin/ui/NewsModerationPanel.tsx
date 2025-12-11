/**
 * News Moderation Panel
 * FSD Layer: pages/admin/ui
 */

import React, { useState, useEffect, useCallback } from 'react';
import { newsApi } from '../api/adminApi';
import type { NewsNoApprove, AdminNews } from '../model/types';

interface NewsModerationPanelProps {
  brands: Array<{ id: number; name: string }>;
  currentUserRole: 'admin' | 'moderator' | 'editor' | 'user';
}

export const NewsModerationPanel: React.FC<NewsModerationPanelProps> = ({
  brands,
  currentUserRole,
}) => {
  const [pendingNews, setPendingNews] = useState<NewsNoApprove[]>([]);
  const [approvedNews, setApprovedNews] = useState<AdminNews[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Create news state
  const [showNewNewsForm, setShowNewNewsForm] = useState(false);
  const [newNews, setNewNews] = useState({
    title: '',
    content: '',
    brandId: '',
    publicationDate: new Date().toISOString().split('T')[0],
  });
  const [newsImage, setNewsImage] = useState<File | null>(null);
  const [newsPreviewImage, setNewsPreviewImage] = useState<string | null>(null);

  // Edit pending news state
  const [editingPendingNews, setEditingPendingNews] = useState<NewsNoApprove | null>(null);
  const [showEditPendingNewsForm, setShowEditPendingNewsForm] = useState(false);

  // Edit approved news state
  const [editingNews, setEditingNews] = useState<AdminNews | null>(null);
  const [showEditNewsForm, setShowEditNewsForm] = useState(false);

  const fetchPendingNews = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await newsApi.getPendingNews();
      setPendingNews(response.news || []);
    } catch (error) {
      console.error('Error loading pending news:', error);
      setPendingNews([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchApprovedNews = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await newsApi.getApprovedNews();
      setApprovedNews(response.news || []);
    } catch (error) {
      console.error('Error loading approved news:', error);
      setApprovedNews([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPendingNews();
    fetchApprovedNews();
  }, [fetchPendingNews, fetchApprovedNews]);

  const handleNewNewsChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setNewNews({ ...newNews, [name]: value });
  };

  const handleNewsImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setNewsImage(file);
      const previewUrl = URL.createObjectURL(file);
      setNewsPreviewImage(previewUrl);
    }
  };

  const createNews = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await newsApi.createNews({
        ...newNews,
        image: newsImage || undefined,
      });

      setNewNews({
        title: '',
        content: '',
        brandId: '',
        publicationDate: new Date().toISOString().split('T')[0],
      });
      setNewsImage(null);
      setNewsPreviewImage(null);
      setShowNewNewsForm(false);

      alert('News successfully created!');
      await fetchPendingNews();
    } catch (error: any) {
      console.error('Error creating news:', error);
      alert('Error creating news: ' + (error.message || 'Unknown error'));
    } finally {
      setIsLoading(false);
    }
  };

  const approveNews = async (id: number) => {
    if (window.confirm('Are you sure you want to approve this news?')) {
      setIsLoading(true);
      try {
        await newsApi.approveNews(id, 'general');
        alert('News successfully approved and published!');
        await fetchPendingNews();
        await fetchApprovedNews();
      } catch (error: any) {
        console.error('Error approving news:', error);
        alert('Error approving news: ' + (error.message || 'Unknown error'));
      } finally {
        setIsLoading(false);
      }
    }
  };

  const rejectNews = async (id: number) => {
    const reason = prompt('Specify the rejection reason:');
    if (reason) {
      setIsLoading(true);
      try {
        await newsApi.rejectNews(id, reason);
        alert('News rejected!');
        await fetchPendingNews();
      } catch (error: any) {
        console.error('Error rejecting news:', error);
        alert('Error rejecting news: ' + (error.message || 'Unknown error'));
      } finally {
        setIsLoading(false);
      }
    }
  };

  const startEditingPendingNews = (news: NewsNoApprove) => {
    setEditingPendingNews(news);
    setShowEditPendingNewsForm(true);
    setNewsImage(null);
    setNewsPreviewImage(null);
  };

  const handleEditPendingNewsChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    if (!editingPendingNews) return;
    const { name, value } = e.target;
    setEditingPendingNews({ ...editingPendingNews, [name]: value });
  };

  const saveEditedPendingNews = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPendingNews) return;

    setIsLoading(true);
    try {
      await newsApi.updatePendingNews(editingPendingNews.id, {
        title: editingPendingNews.title,
        content: editingPendingNews.content,
        brandId: editingPendingNews.brandId?.toString(),
        image: newsImage || undefined,
      });

      await fetchPendingNews();
      setEditingPendingNews(null);
      setNewsImage(null);
      setNewsPreviewImage(null);
      setShowEditPendingNewsForm(false);

      alert('Pending news successfully edited!');
    } catch (error: any) {
      console.error('Error editing pending news:', error);
      alert('Error editing news: ' + (error.message || 'Unknown error'));
    } finally {
      setIsLoading(false);
    }
  };

  const approveNewsWithEdit = async (id: number) => {
    if (!editingPendingNews) return;

    if (window.confirm('Are you sure you want to approve this news with the changes?')) {
      setIsLoading(true);
      try {
        await newsApi.updatePendingNews(id, {
          title: editingPendingNews.title,
          content: editingPendingNews.content,
          brandId: editingPendingNews.brandId?.toString(),
          image: newsImage || undefined,
        });

        await newsApi.approveNews(id, 'general');

        await fetchPendingNews();
        await fetchApprovedNews();

        setEditingPendingNews(null);
        setShowEditPendingNewsForm(false);
        setNewsImage(null);
        setNewsPreviewImage(null);

        alert('News successfully edited, approved, and published!');
      } catch (error: any) {
        console.error('Error approving news:', error);
        alert('Error approving news: ' + (error.message || 'Unknown error'));
      } finally {
        setIsLoading(false);
      }
    }
  };

  const startEditingNews = (news: AdminNews) => {
    setEditingNews(news);
    setShowEditNewsForm(true);
    setNewsImage(null);
    setNewsPreviewImage(null);
  };

  const handleEditNewsChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    if (!editingNews) return;
    const { name, value } = e.target;
    setEditingNews({ ...editingNews, [name]: value });
  };

  const saveEditedNews = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingNews) return;

    setIsLoading(true);
    try {
      await newsApi.updateNews(editingNews.id, {
        title: editingNews.title,
        content: editingNews.content,
        brandId: editingNews.brandId?.toString(),
        image: newsImage || undefined,
      });

      await fetchApprovedNews();
      setEditingNews(null);
      setNewsImage(null);
      setNewsPreviewImage(null);
      setShowEditNewsForm(false);

      alert('News successfully updated!');
    } catch (error: any) {
      console.error('Error updating news:', error);
      alert('Error updating news: ' + (error.message || 'Unknown error'));
    } finally {
      setIsLoading(false);
    }
  };

  const deleteNews = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this news?')) {
      setIsLoading(true);
      try {
        await newsApi.deleteNews(id);
        await fetchApprovedNews();
        alert('News successfully deleted!');
      } catch (error: any) {
        console.error('Error deleting news:', error);
        alert('Error deleting news: ' + (error.message || 'Unknown error'));
      } finally {
        setIsLoading(false);
      }
    }
  };

  if (isLoading && pendingNews.length === 0 && approvedNews.length === 0) {
    return (
      <div className="mb-xl">
        <div className="flex justify-center items-center py-xl">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-action-primary"></div>
          <span className="ml-sm">Loading news...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="mb-xl">
      <div className="flex justify-between items-center mb-sm">
        <h2 className="text-xl font-semibold">News Management</h2>
        {currentUserRole !== 'moderator' && (
          <button
            onClick={() => setShowNewNewsForm(!showNewNewsForm)}
            className="bg-semantic-success hover:bg-action-success-hover text-text-inverse px-sm py-xs rounded-md"
          >
            {showNewNewsForm ? 'Cancel' : 'Create News'}
          </button>
        )}
      </div>

      {/* Create news form */}
      {showNewNewsForm && (
        <div className="bg-neutral-50 p-lg mb-lg rounded-lg">
          <h3 className="text-lg font-semibold mb-sm">New News</h3>
          <form onSubmit={createNews} className="grid grid-cols-1 md:grid-cols-2 gap-sm">
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1">News Title</label>
              <input
                type="text"
                name="title"
                value={newNews.title}
                onChange={handleNewNewsChange}
                className="w-full px-sm py-xs border border-neutral-300 rounded-md"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1">
                Brand (optional)
              </label>
              <select
                name="brandId"
                value={newNews.brandId}
                onChange={handleNewNewsChange}
                className="w-full px-sm py-xs border border-neutral-300 rounded-md"
              >
                <option value="">Select brand</option>
                {brands.map((brand) => (
                  <option key={brand.id} value={brand.id}>
                    {brand.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1">
                Publication Date
              </label>
              <input
                type="date"
                name="publicationDate"
                value={newNews.publicationDate}
                onChange={handleNewNewsChange}
                className="w-full px-sm py-xs border border-neutral-300 rounded-md"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1">News Image</label>
              <input
                type="file"
                accept="image/*"
                onChange={handleNewsImageChange}
                className="w-full px-sm py-xs border border-neutral-300 rounded-md"
              />
              {newsPreviewImage && (
                <div className="mt-xs">
                  <img
                    src={newsPreviewImage}
                    alt="Preview"
                    className="h-20 w-auto object-cover rounded"
                  />
                </div>
              )}
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-neutral-700 mb-1">News Content</label>
              <textarea
                name="content"
                value={newNews.content}
                onChange={handleNewNewsChange}
                rows={5}
                className="w-full px-sm py-xs border border-neutral-300 rounded-md"
                required
              />
            </div>

            <div className="md:col-span-2">
              <button
                type="submit"
                className="w-full bg-action-active hover:bg-action-primary-hover text-text-inverse font-bold py-xs px-sm rounded"
              >
                Publish News
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit pending news form */}
      {showEditPendingNewsForm && editingPendingNews && (
        <div className="bg-neutral-50 p-lg mb-lg rounded-lg">
          <h3 className="text-lg font-semibold mb-sm">Edit News Before Publication</h3>
          <form onSubmit={saveEditedPendingNews} className="grid grid-cols-1 md:grid-cols-2 gap-sm">
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1">News Title</label>
              <input
                type="text"
                name="title"
                value={editingPendingNews.title}
                onChange={handleEditPendingNewsChange}
                className="w-full px-sm py-xs border border-neutral-300 rounded-md"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1">
                Brand (optional)
              </label>
              <select
                name="brandId"
                value={editingPendingNews.brandId || ''}
                onChange={handleEditPendingNewsChange}
                className="w-full px-sm py-xs border border-neutral-300 rounded-md"
              >
                <option value="">Select brand</option>
                {brands.map((brand) => (
                  <option key={brand.id} value={brand.id}>
                    {brand.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1">News Image</label>
              <input
                type="file"
                accept="image/*"
                onChange={handleNewsImageChange}
                className="w-full px-sm py-xs border border-neutral-300 rounded-md"
              />
              {newsPreviewImage ? (
                <div className="mt-xs">
                  <img
                    src={newsPreviewImage}
                    alt="Preview"
                    className="h-20 w-auto object-cover rounded"
                  />
                </div>
              ) : (
                editingPendingNews.image && (
                  <div className="mt-xs">
                    <img
                      src={
                        editingPendingNews.image.startsWith('http')
                          ? editingPendingNews.image
                          : `/uploads${editingPendingNews.image}`
                      }
                      alt="Current"
                      className="h-20 w-auto object-cover rounded"
                    />
                    <p className="text-xs text-neutral-500 mt-1">
                      Current image (leave empty to keep)
                    </p>
                  </div>
                )
              )}
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-neutral-700 mb-1">News Content</label>
              <textarea
                name="content"
                value={editingPendingNews.content}
                onChange={handleEditPendingNewsChange}
                rows={5}
                className="w-full px-sm py-xs border border-neutral-300 rounded-md"
                required
              />
            </div>

            <div className="md:col-span-2 flex justify-end space-x-xs">
              <button
                type="button"
                onClick={() => {
                  setShowEditPendingNewsForm(false);
                  setEditingPendingNews(null);
                  setNewsImage(null);
                  setNewsPreviewImage(null);
                }}
                className="px-sm py-xs border border-neutral-300 rounded-md text-neutral-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-sm py-xs bg-action-active hover:bg-action-primary-hover text-text-inverse font-bold rounded"
              >
                Save Changes
              </button>
              <button
                type="button"
                onClick={() => approveNewsWithEdit(editingPendingNews.id)}
                className="px-sm py-xs bg-action-success-hover hover:bg-action-success-active text-text-inverse font-bold rounded"
              >
                Approve and Publish
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit approved news form */}
      {showEditNewsForm && editingNews && (
        <div className="bg-neutral-50 p-lg mb-lg rounded-lg">
          <h3 className="text-lg font-semibold mb-sm">Edit News</h3>
          <form onSubmit={saveEditedNews} className="grid grid-cols-1 md:grid-cols-2 gap-sm">
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1">News Title</label>
              <input
                type="text"
                name="title"
                value={editingNews.title}
                onChange={handleEditNewsChange}
                className="w-full px-sm py-xs border border-neutral-300 rounded-md"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1">
                Brand (optional)
              </label>
              <select
                name="brandId"
                value={editingNews.brandId || ''}
                onChange={handleEditNewsChange}
                className="w-full px-sm py-xs border border-neutral-300 rounded-md"
              >
                <option value="">Select brand</option>
                {brands.map((brand) => (
                  <option key={brand.id} value={brand.name}>
                    {brand.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1">News Image</label>
              <input
                type="file"
                accept="image/*"
                onChange={handleNewsImageChange}
                className="w-full px-sm py-xs border border-neutral-300 rounded-md"
              />
              {newsPreviewImage ? (
                <div className="mt-xs">
                  <img
                    src={newsPreviewImage}
                    alt="Preview"
                    className="h-20 w-auto object-cover rounded"
                  />
                </div>
              ) : (
                editingNews.image && (
                  <div className="mt-xs">
                    <img
                      src={
                        editingNews.image.startsWith('http')
                          ? editingNews.image
                          : `/uploads${editingNews.image}`
                      }
                      alt="Current"
                      className="h-20 w-auto object-cover rounded"
                    />
                    <p className="text-xs text-neutral-500 mt-1">
                      Current image (leave empty to keep)
                    </p>
                  </div>
                )
              )}
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-neutral-700 mb-1">News Content</label>
              <textarea
                name="content"
                value={editingNews.content}
                onChange={handleEditNewsChange}
                rows={5}
                className="w-full px-sm py-xs border border-neutral-300 rounded-md"
                required
              />
            </div>

            <div className="md:col-span-2 flex justify-end space-x-xs">
              <button
                type="button"
                onClick={() => {
                  setShowEditNewsForm(false);
                  setEditingNews(null);
                  setNewsImage(null);
                  setNewsPreviewImage(null);
                }}
                className="px-sm py-xs border border-neutral-300 rounded-md text-neutral-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-sm py-xs bg-action-active hover:bg-action-primary-hover text-text-inverse font-bold rounded"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Pending news table */}
      <div className="mb-xl">
        <h3 className="text-lg font-semibold mb-sm">News Pending Moderation</h3>
        {pendingNews.length === 0 ? (
          <p className="text-neutral-500">No news requiring moderation</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full bg-bg-surface">
              <thead>
                <tr className="bg-neutral-100 text-neutral-600 uppercase text-sm leading-normal">
                  <th className="py-sm px-lg text-left">ID</th>
                  <th className="py-sm px-lg text-left">Title</th>
                  <th className="py-sm px-lg text-left">Creation Date</th>
                  <th className="py-sm px-lg text-left">Brand</th>
                  <th className="py-sm px-lg text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="text-neutral-600">
                {pendingNews.map((news) => (
                  <tr key={news.id} className="border-b border-neutral-200 hover:bg-neutral-50">
                    <td className="py-sm px-lg text-left">{news.id}</td>
                    <td className="py-sm px-lg text-left">{news.title}</td>
                    <td className="py-sm px-lg text-left">
                      {new Date(news.createdAt).toLocaleDateString('en-US')}
                    </td>
                    <td className="py-sm px-lg text-left">{news.Brand ? news.Brand.name : 'None'}</td>
                    <td className="py-sm px-lg text-center">
                        <button
                          onClick={() => startEditingPendingNews(news)}
                          className="bg-action-primary text-text-inverse active:bg-action-active text-xs font-bold uppercase px-sm py-1 rounded outline-none mr-xs mb-1"
                        >
                          Edit
                        </button>
                      <button
                        onClick={() => approveNews(news.id)}
                        className="bg-semantic-success text-text-inverse active:bg-action-success-hover text-xs font-bold uppercase px-sm py-1 rounded outline-none mr-xs mb-1"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => rejectNews(news.id)}
                        className="bg-semantic-error text-text-inverse active:bg-semantic-error text-xs font-bold uppercase px-sm py-1 rounded outline-none mr-1 mb-1"
                      >
                        Reject
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Published news table */}
      <div>
        <h3 className="text-lg font-semibold mb-sm">Published News</h3>
        {approvedNews.length === 0 ? (
          <p className="text-neutral-500">No published news</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full bg-bg-surface">
              <thead>
                <tr className="bg-neutral-100 text-neutral-600 uppercase text-sm leading-normal">
                  <th className="py-sm px-lg text-left">ID</th>
                  <th className="py-sm px-lg text-left">Title</th>
                  <th className="py-sm px-lg text-left">Publication Date</th>
                  <th className="py-sm px-lg text-left">Views</th>
                  <th className="py-sm px-lg text-left">Likes</th>
                  <th className="py-sm px-lg text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="text-neutral-600">
                {approvedNews.map((news) => (
                  <tr key={news.id} className="border-b border-neutral-200 hover:bg-neutral-50">
                    <td className="py-sm px-lg text-left">{news.id}</td>
                    <td className="py-sm px-lg text-left">{news.title}</td>
                    <td className="py-sm px-lg text-left">
                      {new Date(news.createdAt).toLocaleDateString('en-US')}
                    </td>
                    <td className="py-sm px-lg text-left">{news.views || 0}</td>
                    <td className="py-sm px-lg text-left">{news.likes || 0}</td>
                    <td className="py-sm px-lg text-center">
                        <button
                          onClick={() => startEditingNews(news)}
                          className="bg-action-primary text-text-inverse active:bg-action-active text-xs font-bold uppercase px-sm py-1 rounded outline-none mr-xs mb-1"
                        >
                          Edit
                        </button>
                      <button
                        onClick={() => deleteNews(news.id)}
                        className="bg-semantic-error text-text-inverse active:bg-semantic-error text-xs font-bold uppercase px-sm py-1 rounded outline-none mr-1 mb-1"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
