import { authFetch } from './apiUtils';

export const newsService = {
  getAllNews: async (limit = 10, offset = 0, brandId) => {
    const params = new URLSearchParams({ limit, offset });
    if (brandId) params.append('brandId', brandId);
    return await authFetch(`/news?${params.toString()}`);
  },
  
  getNewsById: async (newsId) => {
    return await authFetch(`/news/${newsId}`);
  },
  
  createNews: async (newsData) => {
    const formData = new FormData();
    formData.append('title', newsData.title);
    formData.append('content', newsData.content);
    formData.append('category', newsData.category);
    if (newsData.brandId) formData.append('brandId', newsData.brandId);
    if (newsData.image) formData.append('image', newsData.image);
    
    return await authFetch('/news', {
      method: 'POST',
      body: formData
    });
  },
  
  updateNews: async (newsId, newsData) => {
    const formData = new FormData();
    Object.keys(newsData).forEach(key => {
      if (newsData[key] !== undefined && newsData[key] !== null) {
        formData.append(key, newsData[key]);
      }
    });
    
    return await authFetch(`/news/${newsId}`, {
      method: 'PUT',
      body: formData
    });
  },
  
  deleteNews: async (newsId) => {
    return await authFetch(`/news/${newsId}`, { method: 'DELETE' });
  },
  
  toggleLikeNews: async (newsId) => {
    return await authFetch(`/news/${newsId}/like`, {
      method: 'POST'
    });
  },

  checkUserLike: async (newsId) => {
    return await authFetch(`/news/${newsId}/like-status`);
  },
  
  incrementViews: async (newsId) => {
    try {
      return await authFetch(`/news/${newsId}/view`, {
        method: 'POST'
      });
    } catch (error) {
      console.error('Ошибка при увеличении просмотров:', error);
      return null;
    }
  },
  
  getComments: async (newsId) => {
    return await authFetch(`/news/${newsId}/comments`);
  },
  
  addComment: async (newsId, content, parentId = null) => {
    return await authFetch(`/news/${newsId}/comments`, {
      method: 'POST',
      body: JSON.stringify({ content, parentId })
    });
  },
  
  updateComment: async (commentId, content) => {
    return await authFetch(`/comments/${commentId}`, {
      method: 'PUT',
      body: JSON.stringify({ content })
    });
  },
  
  deleteComment: async (commentId) => {
    return await authFetch(`/comments/${commentId}`, {
      method: 'DELETE'
    });
  }
};

export default newsService;