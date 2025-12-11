import React from 'react';
import { News } from '../model/types';
import { NewsCard } from './NewsCard';
import { useNavigate } from 'react-router-dom';

export interface NewsListProps {
  news: News[];
  loading: boolean;
  onLike?: (newsId: number, index: number) => void;
}

export const NewsList: React.FC<NewsListProps> = ({ news, loading, onLike }) => {
  const navigate = useNavigate();

  const handleNewsClick = (newsItem: News) => {
    // Don't navigate for brand news - only the "Перейти" button should work
    if (newsItem.source === 'brand') {
      return;
    }
    navigate(`/news/${newsItem.id}`);
  };

  // Loading skeleton
  if (loading && !news.length) {
    return (
      <div className="w-full max-w-md space-y-6 mx-auto">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="bg-bg-surface rounded-[2.3rem] w-full overflow-hidden mb-6 shadow-lg"
          >
            <div className="animate-pulse">
              <div className="bg-bg-hover h-52 w-full rounded-t-[2.3rem]"></div>
              <div className="p-4">
                <div className="h-8 bg-bg-hover rounded mb-2"></div>
                <div className="h-4 bg-bg-hover rounded mb-2 w-3/4"></div>
                <div className="h-4 bg-bg-hover rounded mb-4 w-1/2"></div>
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-[1.75rem]">
                    <div className="flex items-center gap-1">
                      <div className="h-6 w-6 bg-bg-hover rounded-full"></div>
                      <div className="h-4 w-4 bg-bg-hover rounded"></div>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="h-6 w-6 bg-bg-hover rounded-full"></div>
                      <div className="h-4 w-4 bg-bg-hover rounded"></div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <div className="h-6 w-6 bg-bg-hover rounded-full"></div>
                    <div className="h-4 w-8 bg-bg-hover rounded"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  // Empty state
  if (!news || news.length === 0) {
    return <p className="text-lg text-center mt-8 text-text-primary">Нет доступных новостей</p>;
  }

  // News list
  return (
    <div className="flex flex-col items-center w-full">
      {news.map((newsItem, index) => (
        <NewsCard
          key={`${newsItem.source || 'news'}-${newsItem.id}`}
          news={newsItem}
          onClick={() => handleNewsClick(newsItem)}
          onLike={() => onLike?.(newsItem.id, index)}
        />
      ))}
    </div>
  );
};
