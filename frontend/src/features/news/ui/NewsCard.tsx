import React from 'react';
import { News } from '../model/types';
import { getImageUrl } from '../../../utils/urlConfig';
import { useNavigate } from 'react-router-dom';

export interface NewsCardProps {
  news: News;
  onClick: () => void;
  onLike?: () => void;
}

export const NewsCard: React.FC<NewsCardProps> = ({ news, onClick, onLike }) => {
  // Use presigned imageUrl from backend if available, fallback to getImageUrl only if image exists
  const imageUrl = news.imageUrl || (news.image ? getImageUrl(news.image) : null);
  const navigate = useNavigate();

  // Debug logging
  if (news.source === 'brand') {
    console.log('Brand news FULL DATA:', {
      source: news.source,
      brandId: news.brandId,
      'brand.id': news.brand?.id,
      'brand.name': news.brand?.name,
      'brand.logo': news.brand?.logo,
      'brand.logoUrl': news.brand?.logoUrl,
      'full brand object': news.brand,
    });
  }

  const handleBrandClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (news.source === 'brand' && news.brand) {
      console.log('Navigating to brand:', news.brand.id);
      navigate(`/brand/${news.brand.id}`);
    }
  };

  return (
    <div
      data-news-id={news.id}
      className="bg-bg-surface dark:bg-[#000000] rounded-[2.3rem] w-full max-w-md overflow-hidden mb-6"
    >
      {/* Шапка для новостей брендов */}
      {news.source === 'brand' && news.brand && typeof news.brand === 'object' && (
        <div className="flex items-center justify-between px-3 pt-3 pb-1 bg-white dark:bg-[#000000] rounded-t-[2.3rem]">
          <div className="flex items-center gap-3">
            <img
              src={
                news.brand.logoUrl ||
                news.brand.logo ||
                'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="48" height="48"%3E%3Crect width="48" height="48" fill="%23ccc"/%3E%3C/svg%3E'
              }
              alt={news.brand.name || 'Brand'}
              className="w-12 h-12 rounded-full object-cover bg-gray-200"
              onError={(e) => {
                console.error('Failed to load brand logo:', news.brand?.logoUrl || news.brand?.logo);
                e.currentTarget.onerror = null;
                e.currentTarget.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="48" height="48"%3E%3Crect width="48" height="48" fill="%23ccc"/%3E%3C/svg%3E';
              }}
            />
            <span className="font-gill-semibold text-[20px] text-text-primary">{news.brand.name || 'Бренд'}</span>
          </div>
          <button
            onClick={handleBrandClick}
            className="px-4 py-1 bg-neutral-400 dark:bg-neutral-600 text-white rounded-xl font-gill-semibold text-[16px] hover:bg-neutral-500 dark:hover:bg-neutral-500 transition-colors"
          >
            Перейти
          </button>
        </div>
      )}

      {imageUrl && (
        <div
          className={`relative ${news.source === 'brand' ? '' : 'cursor-pointer'}`}
          onClick={news.source === 'brand' ? undefined : onClick}
        >
          <img
            src={imageUrl}
            alt={news.title}
            className="w-full h-52 object-cover bg-gray-200"
            style={news.source === 'brand' ? {} : { borderTopLeftRadius: '2.3rem', borderTopRightRadius: '2.3rem' }}
            onError={(e) => {
              console.error('Failed to load news image:', imageUrl);
              e.currentTarget.onerror = null;
              // Скрываем изображение при ошибке загрузки
              e.currentTarget.style.display = 'none';
            }}
          />
        </div>
      )}

      <div
        className="p-4"
        style={!imageUrl && news.source !== 'brand' ? { borderTopLeftRadius: '2.3rem', borderTopRightRadius: '2.3rem' } : {}}
      >
        <div
          className={`text-[28px] leading-[1.7rem] font-gill-condensed-black text-neutral-medium mb-2 ${news.source === 'brand' ? '' : 'cursor-pointer'}`}
          onClick={news.source === 'brand' ? undefined : onClick}
        >
          {news.title}
        </div>

        <p
          style={{ fontFamily: 'gill-light' }}
          className="text-text-primary text-[17px] leading-[1.25rem] mb-4"
        >
          {news.content &&
            (news.content.length > 150 ? `${news.content.substring(0, 150)}...` : news.content)}
        </p>

        <div className="flex justify-between items-center text-text-subtle text-sm">
          <div className="flex items-center gap-[1.75rem]">
            <div
              className="flex items-center gap-1 cursor-pointer"
              onClick={(e) => {
                e.stopPropagation();
                onLike?.();
              }}
            >
              <img
                src={news.liked ? '/icons/news_liked.svg' : '/icons/news_like.svg'}
                alt="Like"
                className="h-6 w-6"
              />
              <span className="font-gill-semibold text-[18px]">{news.likes || 0}</span>
            </div>

            {news.source !== 'brand' && (
              <div
                className="flex items-center gap-1 cursor-pointer"
                onClick={onClick}
              >
                <img src="/icons/comments.svg" alt="Comments" className="h-6 w-6" />
                <span className="font-gill-semibold text-[18px]">{news.commentsCount || 0}</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1">
            <img src="/icons/viewers.svg" alt="Views" className="h-6 w-6 -mt-[3px]" />
            <span className="font-gill-light text-[20px] text-[gray]">{news.views || 0}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
