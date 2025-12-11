import React from 'react';
import { News, NewsComment } from '../model/types';
import { newsModel } from '../model/news';

interface NewsPreviewProps {
  news: News;
  comments?: NewsComment[];
  isLiked?: boolean;
  onLike?: () => void;
  onComment?: (content: string) => void;
  onShare?: () => void;
  className?: string;
}

export const NewsPreview: React.FC<NewsPreviewProps> = ({
  news,
  comments = [],
  isLiked = false,
  onLike,
  onComment,
  onShare,
  className = '',
}) => {
  const imageUrl = newsModel.getImageUrl(news);
  const formattedDate = newsModel.getFormattedDate(news);
  const readingTime = newsModel.getReadingTime(news.content);
  const status = newsModel.getStatus(news);
  const statusColor = newsModel.getStatusColor(news);

  return (
    <article className={`bg-bg-surface rounded-lg shadow-lg overflow-hidden ${className}`}>
      {/* Шапка */}
      <div className="p-6 border-b">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-4">
            {/* Автор */}
            {news.author && (
              <div className="flex items-center gap-3">
                <img
                  src={newsModel.getAuthorAvatar(news)}
                  alt={news.author.username}
                  className="w-12 h-12 rounded-full"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-semibold text-text-primary">{news.author.username}</h4>
                    {news.author.isVerified && (
                      <svg
                        className="w-4 h-4 text-action-primary"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                          clipRule="evenodd"
                        />
                      </svg>
                    )}
                  </div>
                  <p className="text-sm text-text-hint">{formattedDate}</p>
                </div>
              </div>
            )}
          </div>

          {/* Статус */}
          <div className="flex items-center gap-2">
            <span
              className="px-3 py-1 text-xs font-medium rounded-full"
              style={{
                backgroundColor: `${statusColor}20`,
                color: statusColor,
              }}
            >
              {status}
            </span>
            <span className="text-sm text-text-hint">{readingTime} мин</span>
          </div>
        </div>

        {/* Заголовок */}
        <h1 className="text-3xl font-bold text-text-primary mb-2">{newsModel.getDisplayTitle(news)}</h1>

        {/* Бренд */}
        {news.brand && (
          <div className="flex items-center gap-2 text-sm text-text-subtle">
            <img
              src={news.brand.logo || '/default-brand-logo.png'}
              alt={news.brand.name}
              className="w-5 h-5 rounded"
            />
            <span>для</span>
            <span className="font-medium">{news.brand.name}</span>
          </div>
        )}
      </div>

      {/* Изображение */}
      {news.image && (
        <div className="relative h-96 bg-bg-hover">
          <img src={imageUrl} alt={news.title} className="w-full h-full object-cover" />
        </div>
      )}

      {/* Контент */}
      <div className="p-6">
        <div
          className="prose prose-lg max-w-none"
          dangerouslySetInnerHTML={{ __html: news.content }}
        />

        {/* Теги */}
        {news.tags && news.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-6 pt-6 border-t">
            {news.tags.map((tag, index) => (
              <span
                key={index}
                className="px-3 py-1 bg-bg-hover text-text-secondary text-sm rounded-full hover:bg-bg-hover transition-colors cursor-pointer"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Действия */}
      <div className="px-6 py-4 border-t bg-bg-secondary">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            {/* Лайк */}
            <button
              onClick={onLike}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                isLiked ? 'bg-admin-error-bg text-semantic-error' : 'bg-bg-hover text-text-subtle hover:bg-bg-hover'
              }`}
            >
              <svg
                className="w-5 h-5"
                fill={isLiked ? 'currentColor' : 'none'}
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                />
              </svg>
              <span className="font-medium">{newsModel.formatLikeCount(news.likeCount)}</span>
            </button>

            {/* Поделиться */}
            {onShare && (
              <button
                onClick={onShare}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-bg-hover text-text-subtle hover:bg-bg-hover transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m9.632 4.316C18.114 15.562 18 15.518 18 15c0-.482.114-.938.316-1.342m0 2.684a3 3 0 110-2.684M6.316 9.342a3 3 0 110-2.684M15 21a3 3 0 110-6 3 3 0 010 6zm0-9a3 3 0 110-6 3 3 0 010 6zM9 21a3 3 0 110-6 3 3 0 010 6z"
                  />
                </svg>
                <span className="font-medium">Поделиться</span>
              </button>
            )}
          </div>

          {/* Статистика */}
          <div className="flex items-center gap-6 text-sm text-text-hint">
            <div className="flex items-center gap-1">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                />
              </svg>
              <span>{newsModel.formatViewCount(news.viewCount)}</span>
            </div>
            <div className="flex items-center gap-1">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                />
              </svg>
              <span>{news.commentCount}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Комментарии */}
      {comments.length > 0 && (
        <div className="px-6 py-4 border-t">
          <h3 className="font-semibold text-lg mb-4">Комментарии ({comments.length})</h3>
          <div className="space-y-4">
            {comments.slice(0, 5).map((comment) => (
              <div key={comment.id} className="flex gap-3">
                <img
                  src={comment.user?.avatar || '/default-avatar.png'}
                  alt={comment.user?.username}
                  className="w-10 h-10 rounded-full flex-shrink-0"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-text-primary">
                      {comment.user?.username || 'Пользователь'}
                    </span>
                    <span className="text-sm text-text-hint">
                      {new Date(comment.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-text-secondary">{comment.content}</p>
                  {comment.likeCount > 0 && (
                    <button className="mt-2 text-sm text-text-hint hover:text-text-secondary">
                      👍 {comment.likeCount}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </article>
  );
};
