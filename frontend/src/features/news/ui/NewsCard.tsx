import React from 'react';
import { News } from '../model/types';
import { getImageUrl } from '../../../utils/urlConfig';

export interface NewsCardProps {
  news: News;
  onClick: () => void;
  onLike?: () => void;
}

export const NewsCard: React.FC<NewsCardProps> = ({ news, onClick, onLike }) => {
  const imageUrl = getImageUrl(news.image);

  return (
    <div
      data-news-id={news.id}
      className="bg-white rounded-[2.3rem] w-full max-w-md overflow-hidden mb-6 shadow-lg"
    >
      <div className="relative cursor-pointer" onClick={onClick}>
        <img
          src={imageUrl}
          alt={news.title}
          className="w-full h-52 object-cover rounded-t-[2.3rem]"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = '/static/images/news-example.jpg';
          }}
        />
      </div>

      <div className="p-4">
        <div
          className="text-[28px] leading-[1.7rem] font-gill-condensed-black text-[#606060] mb-2 cursor-pointer"
          onClick={onClick}
        >
          {news.title}
        </div>

        <p style={{ fontFamily: 'gill-light' }} className="text-black text-[17px] leading-[1.25rem] mb-4">
          {news.content &&
            (news.content.length > 150
              ? `${news.content.substring(0, 150)}...`
              : news.content)}
        </p>

        <div className="ml-[10px] flex justify-between items-center text-gray-600 text-sm">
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

            <div className="flex items-center gap-1 cursor-pointer" onClick={onClick}>
              <img src="/icons/comments.svg" alt="Comments" className="h-6 w-6" />
              <span className="font-gill-semibold text-[18px]">{news.commentsCount || 0}</span>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <img src="/icons/viewers.svg" alt="Views" className="h-6 w-6" />
            <span className="font-gill-light text-[20px] text-[gray]">{news.views || 0}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
