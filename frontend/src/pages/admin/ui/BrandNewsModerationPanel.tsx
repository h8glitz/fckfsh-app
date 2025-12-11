/**
 * Brand News Moderation Panel
 * Panel for moderating brand news in admin dashboard
 */

import React, { useState, useEffect } from 'react';
import { brandNewsApi, type BrandNews } from '@/shared/api/brandNews';
import { brandApi } from '@/features/brand/api/brandApi';

interface BrandNewsModerationPanelProps {
  currentUserRole: 'admin' | 'moderator' | 'editor' | 'user';
}

export const BrandNewsModerationPanel: React.FC<BrandNewsModerationPanelProps> = ({
  currentUserRole,
}) => {
  const [unapprovedNews, setUnapprovedNews] = useState<BrandNews[]>([]);
  const [approvedNews, setApprovedNews] = useState<BrandNews[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState<'pending' | 'approved'>('pending');

  // Fetch unapproved news
  const fetchUnapprovedNews = async () => {
    try {
      const news = await brandNewsApi.getUnapprovedNews();
      setUnapprovedNews(news);
    } catch (error) {
      console.error('Error loading unapproved news:', error);
      setUnapprovedNews([]);
    }
  };

  // Fetch approved news
  const fetchApprovedNews = async () => {
    try {
      const news = await brandNewsApi.getApprovedNews();
      setApprovedNews(news);
    } catch (error) {
      console.error('Error loading approved news:', error);
      setApprovedNews([]);
    }
  };

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      await Promise.all([fetchUnapprovedNews(), fetchApprovedNews()]);
      setIsLoading(false);
    };
    loadData();
  }, []);

  const handleApprove = async (newsId: number) => {
    if (!confirm('Вы уверены, что хотите одобрить эту новость?')) return;

    const success = await brandNewsApi.approveNews(newsId);
    if (success) {
      alert('Новость успешно одобрена');
      // Refresh data
      await fetchUnapprovedNews();
      await fetchApprovedNews();
    } else {
      alert('Ошибка при одобрении новости');
    }
  };

  const handleReject = async (newsId: number) => {
    if (!confirm('Вы уверены, что хотите отклонить эту новость? Она будет удалена.')) return;

    const success = await brandNewsApi.rejectNews(newsId);
    if (success) {
      alert('Новость успешно отклонена');
      // Refresh data
      await fetchUnapprovedNews();
    } else {
      alert('Ошибка при отклонении новости');
    }
  };

  const handlePromote = async (newsId: number) => {
    if (!confirm('Продвинуть эту новость в общую ленту?')) return;

    const success = await brandNewsApi.promoteNews(newsId);
    if (success) {
      alert('Новость успешно продвинута в общую ленту');
      // Refresh data
      await fetchApprovedNews();
    } else {
      alert('Ошибка при продвижении новости');
    }
  };

  const handleUnpromote = async (newsId: number) => {
    if (!confirm('Убрать эту новость из общей ленты?')) return;

    const success = await brandNewsApi.unpromoteNews(newsId);
    if (success) {
      alert('Новость убрана из общей ленты');
      // Refresh data
      await fetchApprovedNews();
    } else {
      alert('Ошибка при снятии продвижения');
    }
  };

  if (currentUserRole !== 'admin') {
    return (
      <div className="p-md text-center text-neutral-500">
        Только администраторы могут модерировать новости брендов
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-xl">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="brand-news-moderation">
      {/* Tabs */}
      <div className="flex gap-sm mb-lg border-b border-neutral-200 dark:border-neutral-700">
        <button
          onClick={() => setSelectedTab('pending')}
          className={`px-md py-sm font-semibold ${
            selectedTab === 'pending'
              ? 'text-blue-500 border-b-2 border-blue-500'
              : 'text-neutral-500'
          }`}
        >
          На модерации ({unapprovedNews.length})
        </button>
        <button
          onClick={() => setSelectedTab('approved')}
          className={`px-md py-sm font-semibold ${
            selectedTab === 'approved'
              ? 'text-blue-500 border-b-2 border-blue-500'
              : 'text-neutral-500'
          }`}
        >
          Одобренные ({approvedNews.length})
        </button>
      </div>

      {/* Content */}
      {selectedTab === 'pending' && (
        <div>
          <h3 className="text-lg font-bold mb-md text-black dark:text-white">
            Новости на модерации
          </h3>
          {unapprovedNews.length === 0 ? (
            <p className="text-neutral-500">Нет новостей на модерации</p>
          ) : (
            <div className="space-y-md">
              {unapprovedNews.map((news) => (
                <div key={news.id} className="bg-white dark:bg-neutral-900 p-md rounded-xl">
                  <div className="flex items-start justify-between mb-sm">
                    <div>
                      <h4 className="font-bold text-black dark:text-white">{news.title}</h4>
                      {news.brand && (
                        <p className="text-sm text-neutral-500">
                          Бренд: {news.brand.name}
                        </p>
                      )}
                      {news.creator && (
                        <p className="text-sm text-neutral-500">
                          Автор: {news.creator.username}
                        </p>
                      )}
                      <p className="text-xs text-neutral-400">
                        {new Date(news.createdAt).toLocaleString('ru-RU')}
                      </p>
                    </div>
                    <div className="flex gap-xs">
                      <button
                        onClick={() => handleApprove(news.id)}
                        className="bg-green-500 text-white px-sm py-xs rounded-lg text-sm hover:bg-green-600"
                      >
                        Одобрить
                      </button>
                      <button
                        onClick={() => handleReject(news.id)}
                        className="bg-red-500 text-white px-sm py-xs rounded-lg text-sm hover:bg-red-600"
                      >
                        Отклонить
                      </button>
                    </div>
                  </div>
                  <p className="text-sm text-neutral-600 dark:text-neutral-400 mb-sm">
                    {news.content}
                  </p>
                  {news.imageUrl && (
                    <img
                      src={news.imageUrl}
                      alt={news.title}
                      className="w-full h-[200px] object-cover rounded-lg"
                    />
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {selectedTab === 'approved' && (
        <div>
          <h3 className="text-lg font-bold mb-md text-black dark:text-white">
            Одобренные новости
          </h3>
          {approvedNews.length === 0 ? (
            <p className="text-neutral-500">Нет одобренных новостей</p>
          ) : (
            <div className="space-y-md">
              {approvedNews.slice(0, 10).map((news) => (
                <div key={news.id} className="bg-white dark:bg-neutral-900 p-md rounded-xl">
                  <div className="flex items-start justify-between mb-sm">
                    <div className="flex-1">
                      <div className="flex items-center gap-sm mb-xs">
                        <h4 className="font-bold text-black dark:text-white">{news.title}</h4>
                        {news.isPromoted && (
                          <span className="bg-blue-500 text-white text-xs px-xs py-0.5 rounded">
                            В общей ленте
                          </span>
                        )}
                      </div>
                      {news.brand && (
                        <p className="text-sm text-neutral-500">
                          Бренд: {news.brand.name}
                        </p>
                      )}
                      <p className="text-xs text-neutral-400">
                        {new Date(news.createdAt).toLocaleString('ru-RU')}
                      </p>
                      {news.promotedAt && (
                        <p className="text-xs text-blue-500">
                          Продвинуто: {new Date(news.promotedAt).toLocaleString('ru-RU')}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-col items-end gap-sm">
                      <div className="flex items-center gap-sm text-xs text-neutral-500">
                        <span>👁 {news.views}</span>
                        <span>❤️ {news.likes}</span>
                        <span>💬 {news.comments}</span>
                      </div>
                      {news.isPromoted ? (
                        <button
                          onClick={() => handleUnpromote(news.id)}
                          className="bg-orange-500 text-white px-sm py-xs rounded-lg text-sm hover:bg-orange-600 whitespace-nowrap"
                        >
                          Убрать из ленты
                        </button>
                      ) : (
                        <button
                          onClick={() => handlePromote(news.id)}
                          className="bg-blue-500 text-white px-sm py-xs rounded-lg text-sm hover:bg-blue-600 whitespace-nowrap"
                        >
                          Продвинуть в ленту
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="text-sm text-neutral-600 dark:text-neutral-400 line-clamp-2">
                    {news.content}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};