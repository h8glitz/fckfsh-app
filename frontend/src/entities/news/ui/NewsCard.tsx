import React from 'react';
import { News } from '../model/types';
import { newsModel } from '../model/news';

interface NewsCardProps {
  news: News;
  onClick?: () => void;
  showAuthor?: boolean;
  showStats?: boolean;
  className?: string;
}

export const NewsCard: React.FC<NewsCardProps> = ({ 
  news, 
  onClick,
  showAuthor = true,
  showStats = true,
  className = '' 
}) => {
  const imageUrl = newsModel.getImageUrl(news);
  const formattedDate = newsModel.getFormattedDate(news);
  const excerpt = newsModel.getExcerpt(news);
  const readingTime = newsModel.getReadingTime(news.content);

  return (
    <article 
      className={`bg-white rounded-lg shadow-md overflow-hidden cursor-pointer hover:shadow-lg transition-shadow ${className}`}
      onClick={onClick}
    >
      {/* Изображение */}
      <div className="relative h-48 bg-gray-100">
        <img 
          src={imageUrl} 
          alt={news.title}
          className="w-full h-full object-cover"
        />
        
        {/* Метки */}
        <div className="absolute top-2 left-2 flex gap-2">
          {newsModel.isNew(news) && (
            <span className="px-2 py-1 bg-blue-500 text-white text-xs rounded-full">
              Новое
            </span>
          )}
          {newsModel.isPopular(news) && (
            <span className="px-2 py-1 bg-red-500 text-white text-xs rounded-full">
              🔥 Популярное
            </span>
          )}
        </div>

        {/* Время чтения */}
        <div className="absolute bottom-2 right-2 px-2 py-1 bg-black bg-opacity-70 text-white text-xs rounded">
          {readingTime} мин чтения
        </div>
      </div>

      {/* Контент */}
      <div className="p-4">
        {/* Заголовок */}
        <h3 className="text-lg font-semibold text-gray-800 mb-2 line-clamp-2">
          {newsModel.getDisplayTitle(news)}
        </h3>

        {/* Описание */}
        <p className="text-gray-600 text-sm mb-4 line-clamp-3">
          {excerpt}
        </p>

        {/* Теги */}
        {news.tags && news.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {news.tags.slice(0, 3).map((tag, index) => (
              <span 
                key={index}
                className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full"
              >
                #{tag}
              </span>
            ))}
            {news.tags.length > 3 && (
              <span className="text-xs text-gray-500">
                +{news.tags.length - 3}
              </span>
            )}
          </div>
        )}

        {/* Футер */}
        <div className="flex items-center justify-between pt-4 border-t">
          {/* Автор и дата */}
          <div className="flex items-center gap-3">
            {showAuthor && news.author && (
              <div className="flex items-center gap-2">
                <img 
                  src={newsModel.getAuthorAvatar(news)} 
                  alt={news.author.username}
                  className="w-6 h-6 rounded-full"
                />
                <span className="text-sm text-gray-700">
                  {news.author.username}
                </span>
              </div>
            )}
            <span className="text-sm text-gray-500">{formattedDate}</span>
          </div>

          {/* Статистика */}
          {showStats && (
            <div className="flex items-center gap-3 text-sm text-gray-500">
              {/* Просмотры */}
              <div className="flex items-center gap-1">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" 
                  />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                    d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" 
                  />
                </svg>
                <span>{newsModel.formatViewCount(news.viewCount)}</span>
              </div>

              {/* Лайки */}
              <div className="flex items-center gap-1">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                    d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" 
                  />
                </svg>
                <span>{newsModel.formatLikeCount(news.likeCount)}</span>
              </div>

              {/* Комментарии */}
              <div className="flex items-center gap-1">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                    d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" 
                  />
                </svg>
                <span>{news.commentCount}</span>
              </div>
            </div>
          )}
        </div>

        {/* Бренд */}
        {news.brand && (
          <div className="mt-3 pt-3 border-t flex items-center gap-2">
            <img 
              src={news.brand.logo || '/default-brand-logo.png'} 
              alt={news.brand.name}
              className="w-5 h-5 rounded"
            />
            <span className="text-xs text-gray-600">{news.brand.name}</span>
          </div>
        )}
      </div>
    </article>
  );
};