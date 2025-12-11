import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useNewsDetails } from '../model/useNewsDetails';
import { CommentSection } from './CommentSection';
import { getImageUrl } from '../../../utils/urlConfig';
import { useAuth } from '@/features/auth';
import { newsApi } from '../api/newsApi';

export const NewsDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const newsId = parseInt(id || '0', 10);
  const { isAuthenticated } = useAuth();

  const { news, comments, loading, error, likeNews, unlikeNews, addComment } =
    useNewsDetails(newsId);

  const [showImageModal, setShowImageModal] = useState(false);
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const isSubmittingRef = useRef(false);

  // Состояние для ответов на комментарии
  const [replyTo, setReplyTo] = useState<number | null>(null);
  const [selectedComment, setSelectedComment] = useState<number | null>(null);
  const [lastClickTime, setLastClickTime] = useState(0);

  // Поиск комментария по ID (рекурсивно)
  const findCommentById = useCallback(
    (commentId: number, commentsList = comments): any => {
      if (!commentsList || commentsList.length === 0) {
        console.log('[NewsDetailsPage] findCommentById: commentsList is empty');
        return null;
      }

      for (const comment of commentsList) {
        if (comment.id === commentId) {
          console.log('[NewsDetailsPage] findCommentById found:', comment);
          return comment;
        }
        if (comment.replies && comment.replies.length > 0) {
          const found = findCommentById(commentId, comment.replies);
          if (found) return found;
        }
      }
      console.log('[NewsDetailsPage] findCommentById not found:', commentId);
      return null;
    },
    [comments]
  );

  // Логирование изменения replyTo
  useEffect(() => {
    console.log('[NewsDetailsPage] replyTo changed:', replyTo);
    if (replyTo !== null) {
      const comment = findCommentById(replyTo);
      console.log('[NewsDetailsPage] Reply target comment:', comment);
    }
  }, [replyTo, findCommentById]);

  const handleImageClick = () => {
    setShowImageModal(true);
  };

  const closeImageModal = () => {
    setShowImageModal(false);
  };

  const handleLikeToggle = () => {
    console.log('[NewsDetailsPage] handleLikeToggle called:', {
      isAuthenticated,
      liked: news?.liked,
      isLikedByUser: news?.isLikedByUser,
      likes: news?.likes,
    });

    if (!isAuthenticated) {
      return;
    }

    if (news?.liked || news?.isLikedByUser) {
      console.log('[NewsDetailsPage] Unliking news');
      unlikeNews();
    } else {
      console.log('[NewsDetailsPage] Liking news');
      likeNews();
    }
  };

  // Обработка двойного клика по комментарию для ответа
  const handleCommentClick = (commentId: number) => {
    const now = Date.now();
    const timeSinceLastClick = now - lastClickTime;

    console.log('[NewsDetailsPage] handleCommentClick called:', {
      commentId,
      selectedComment,
      timeSinceLastClick,
      isDoubleClick: selectedComment === commentId && timeSinceLastClick <= 1000,
    });

    if (selectedComment === commentId && timeSinceLastClick <= 1000) {
      // Двойной клик - устанавливаем ответ на комментарий
      const comment = findCommentById(commentId);
      console.log(
        '[NewsDetailsPage] Double click detected! Setting reply to:',
        commentId,
        'comment:',
        comment
      );
      setReplyTo(commentId);
      setSelectedComment(null);
      setLastClickTime(0);
    } else {
      // Первый клик
      console.log('[NewsDetailsPage] First click, selecting comment:', commentId);
      setSelectedComment(commentId);
      setLastClickTime(now);
      setReplyTo(null);
    }
  };

  // Логирование изменений news
  useEffect(() => {
    if (news) {
      console.log('[NewsDetailsPage] News updated:', {
        id: news.id,
        liked: news.liked,
        isLikedByUser: news.isLikedByUser,
        likes: news.likes,
      });
    }
  }, [news]);

  // Increment views on mount
  useEffect(() => {
    if (newsId) {
      newsApi.incrementViews(newsId).catch((err) => {
        console.error('Ошибка при увеличении просмотров:', err);
      });
    }
  }, [newsId]);

  // Управление кнопкой "назад" в Telegram
  useEffect(() => {
    const tg = window.Telegram?.WebApp;
    if (!tg?.BackButton) return;

    const handleBack = () => navigate('/news');

    tg.BackButton.show();
    tg.BackButton.onClick(handleBack);

    return () => {
      tg.BackButton.offClick(handleBack);
    };
  }, [navigate]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-ui-page-bg">
        <p className="text-lg">Загрузка новости...</p>
      </div>
    );
  }

  if (error || !news) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-ui-page-bg">
        <div className="p-4">
          <p className="text-lg text-semantic-error">{error || 'Новость не найдена'}</p>
          <button
            onClick={() => navigate('/news')}
            className="mt-4 px-4 py-2 bg-gray-darkest text-text-inverse rounded-full"
          >
            Вернуться
          </button>
        </div>
      </div>
    );
  }

  // Use presigned imageUrl from backend if available, fallback to getImageUrl
  const formatImageUrl = (image?: string | null) => {
    return news?.imageUrl || (image ? getImageUrl(image) : '');
  };

  return (
    <div className="flex flex-col h-screen bg-ui-page-bg">
      {/* Шапка */}
      <div className="flex items-center w-full max-w-md p-4 mx-auto relative pt-[80px]">
        <div className="flex-1 flex justify-center">
          <img src="/icons/logo_news.svg" alt="Logo" className="h-[3.3rem]" />
        </div>
      </div>

      {/* Контент */}
      <div className="flex-1 overflow-y-auto px-4 pb-[120px]">
        {/* Новость */}
        <div className="bg-bg-surface rounded-[2.3rem] w-full max-w-md mx-auto mb-6">
          {news.image ? (
            <img
              src={formatImageUrl(news.image)}
              alt={news.title}
              className="w-full h-48 object-cover rounded-t-[2.3rem] cursor-pointer"
              onClick={handleImageClick}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = '/static/images/news-example.jpg';
              }}
            />
          ) : (
            <div className="w-full h-48 bg-bg-hover rounded-t-[2.3rem] flex items-center justify-center">
              <p className="text-text-hint">Изображение отсутствует</p>
            </div>
          )}

          {/* Модальное окно для увеличенного изображения */}
          {showImageModal && news.image && (
            <div
              className="fixed inset-0 bg-bg-primary bg-opacity-80 flex items-center justify-center z-50"
              onClick={closeImageModal}
            >
              <div className="relative max-w-[90%] max-h-[90%]">
                <img
                  src={formatImageUrl(news.image)}
                  alt={news.title}
                  className="max-w-full max-h-[90vh] object-contain"
                />
                <button
                  className="absolute top-4 right-4 text-text-inverse text-3xl font-bold bg-bg-primary bg-opacity-50 w-10 h-10 rounded-full flex items-center justify-center"
                  onClick={closeImageModal}
                >
                  &times;
                </button>
              </div>
            </div>
          )}

          <div className="p-4">
            <div className="text-[28px] leading-[1.7rem] font-gill-condensed-black text-neutral-medium mb-2">
              {news.title}
            </div>
            <p
              style={{ fontFamily: 'gill-light' }}
              className="text-text-primary text-[17px] leading-[1.25rem] mb-4"
            >
              {news.content}
            </p>

            {/* Иконки лайк/комменты/просмотры */}
            <div className="ml-[10px] flex justify-between items-center text-text-subtle text-sm">
              <div className="flex items-center gap-[1.75rem]">
                <div className="flex items-center gap-1 cursor-pointer" onClick={handleLikeToggle}>
                  <img
                    src={
                      news.liked || news.isLikedByUser
                        ? '/icons/news_liked.svg'
                        : '/icons/news_like.svg'
                    }
                    alt="Like"
                    className="h-6 w-6"
                  />
                  <span className="font-gill-semibold text-[18px]">{news.likes || 0}</span>
                </div>
                <div className="flex items-center gap-1">
                  <img src="/icons/comments.svg" alt="Comment" className="h-6 w-6" />
                  <span className="font-gill-semibold text-[18px]">{comments.length || 0}</span>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <img src="/icons/viewers.svg" alt="Views" className="h-6 w-6" />
                <span className="font-gill-light text-[20px] text-[gray]">{news.views || 0}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Комментарии */}
        <div className="w-full max-w-md mx-auto">
          <h3 className="text-[20px] leading-[1.7rem] font-gill-semibold text-[black] text-center mb-4">
            Обсуждение:
          </h3>
          {comments.length === 0 ? (
            <p className="text-center text-text-hint">Комментариев пока нет. Будьте первым!</p>
          ) : (
            comments.map((comment) => (
              <CommentSection
                key={comment.id}
                comments={[comment]}
                onAddComment={addComment}
                onCommentClick={handleCommentClick}
                level={0}
              />
            ))
          )}
        </div>
      </div>

      {/* Поле ввода комментария - фиксировано внизу экрана */}
      <div
        className="fixed bottom-0 left-0 right-0 pt-3 pr-3 pl-3 pb-8 z-50"
        style={{ backgroundColor: '#616161' }}
      >
        {/* Индикатор ответа на комментарий */}
        {replyTo !== null && (
          <div className="max-w-md mx-auto mb-2 flex items-center justify-between bg-neutral-very-dark rounded-2xl px-4 py-2">
            <span className="text-text-inverse text-sm font-gill-light">
              Ответ на{' '}
              {findCommentById(replyTo)?.User?.username ||
                findCommentById(replyTo)?.user?.username ||
                'комментарий'}
            </span>
            <button
              type="button"
              onClick={() => setReplyTo(null)}
              className="text-text-inverse hover:text-text-hint ml-2"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                  clipRule="evenodd"
                />
              </svg>
            </button>
          </div>
        )}

        <form
          className="flex items-center gap-2 max-w-md mx-auto"
          onSubmit={async (e) => {
            e.preventDefault();
            console.log('[NewsDetailsPage] Form submitted, replyTo:', replyTo);

            // Немедленная проверка и блокировка через ref
            if (isSubmittingRef.current) {
              console.log('[NewsDetailsPage] Already submitting, skipping...');
              return;
            }

            const formData = new FormData(e.currentTarget);
            const comment = formData.get('comment') as string;

            if (!comment?.trim()) {
              console.log('[NewsDetailsPage] Empty comment, skipping...');
              return;
            }

            // Устанавливаем флаг блокировки НЕМЕДЛЕННО
            isSubmittingRef.current = true;
            setIsSubmittingComment(true);

            e.currentTarget.reset();

            try {
              console.log('[NewsDetailsPage] Calling addComment with parentId:', replyTo);
              await addComment(comment.trim(), replyTo || undefined);
              // Очищаем replyTo после успешной отправки
              setReplyTo(null);
              console.log('[NewsDetailsPage] addComment completed');
            } catch (err) {
              console.error('[NewsDetailsPage] Failed to add comment:', err);
            } finally {
              isSubmittingRef.current = false;
              setIsSubmittingComment(false);
            }
          }}
        >
          <div
            className="flex items-center flex-1 px-4 py-2 rounded-[2.3rem]"
            style={{ backgroundColor: '#343434' }}
          >
            <input
              type="text"
              name="comment"
              placeholder={
                replyTo !== null
                  ? `Ответить на ${findCommentById(replyTo)?.User?.username || findCommentById(replyTo)?.user?.username || 'комментарий'}`
                  : 'Писать сюда'
              }
              className="flex-1 bg-transparent text-text-inverse outline-none placeholder-gray-400 font-gill-light"
              maxLength={155}
              disabled={isSubmittingComment}
            />
            <button type="submit" disabled={isSubmittingComment}>
              <img
                src="/icons/send.svg"
                alt="Send"
                className={`h-6 w-6 ${isSubmittingComment ? 'opacity-50' : 'opacity-100'}`}
              />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
