/**
 * useNewsDetails Hook
 * Custom hook for fetching single news article with comments
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { newsApi } from '../api/newsApi';
import { NewsDetailed, NewsComment } from './types';

export interface UseNewsDetailsReturn {
  news: NewsDetailed | null;
  comments: NewsComment[];
  loading: boolean;
  error: string | null;
  likeNews: () => Promise<void>;
  unlikeNews: () => Promise<void>;
  addComment: (content: string, parentId?: number) => Promise<void>;
  refetch: () => Promise<void>;
}

/**
 * Hook for fetching and managing single news article details
 * @param newsId - News article ID
 * @returns News details, comments, loading state, and action functions
 */
export const useNewsDetails = (newsId: number): UseNewsDetailsReturn => {
  const [news, setNews] = useState<NewsDetailed | null>(null);
  const [comments, setComments] = useState<NewsComment[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const isAddingCommentRef = useRef<boolean>(false);

  const fetchNewsDetails = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch news details
      const newsData = await newsApi.getById(newsId);

      // Нормализуем поле liked (может прийти как число или булево)
      if (newsData) {
        newsData.isLikedByUser = Boolean(newsData.liked);
        newsData.liked = Boolean(newsData.liked);
        console.log('[useNewsDetails] Fetched news:', {
          id: newsData.id,
          liked: newsData.liked,
          isLikedByUser: newsData.isLikedByUser,
          likes: newsData.likes,
        });
      }

      setNews(newsData);

      // Fetch comments separately
      try {
        const commentsData = await newsApi.getComments(newsId);
        setComments(commentsData || []);
      } catch (commentErr) {
        console.error('Error fetching comments:', commentErr);
        setComments([]);
      }
    } catch (err) {
      console.error('Error fetching news details:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch news details');
      setNews(null);
      setComments([]);
    } finally {
      setLoading(false);
    }
  }, [newsId]);

  // Fetch news details on mount and when newsId changes
  useEffect(() => {
    fetchNewsDetails();
  }, [fetchNewsDetails]);

  /**
   * Like news with optimistic UI update
   */
  const likeNews = useCallback(async () => {
    if (!news) return;

    // Optimistic update
    const previousLikes = news.likes;
    const previousIsLiked = news.liked || news.isLikedByUser;

    setNews((prev) =>
      prev
        ? {
            ...prev,
            likes: prev.likes + 1,
            liked: true,
            isLikedByUser: true,
          }
        : null
    );

    try {
      const result = await newsApi.like(newsId);

      if (result === null) {
        // Duplicate request (429), игнорируем - optimistic update уже применен
        console.log('[useNewsDetails] Like request was duplicate (429), keeping optimistic update');
      }

      // НЕ делаем fetchNewsDetails() - используем только optimistic update
      console.log('[useNewsDetails] Like completed, using optimistic update only');
    } catch (err) {
      console.error('Error liking news:', err);
      // Rollback on error
      setNews((prev) =>
        prev
          ? {
              ...prev,
              likes: previousLikes,
              liked: previousIsLiked,
              isLikedByUser: previousIsLiked,
            }
          : null
      );
    }
  }, [news, newsId]);

  /**
   * Unlike news with optimistic UI update
   */
  const unlikeNews = useCallback(async () => {
    if (!news) return;

    // Optimistic update
    const previousLikes = news.likes;
    const previousIsLiked = news.liked || news.isLikedByUser;

    setNews((prev) =>
      prev
        ? {
            ...prev,
            likes: Math.max(0, prev.likes - 1),
            liked: false,
            isLikedByUser: false,
          }
        : null
    );

    try {
      const result = await newsApi.unlike(newsId);

      if (result === false) {
        // Duplicate request (429), игнорируем - optimistic update уже применен
        console.log(
          '[useNewsDetails] Unlike request was duplicate (429), keeping optimistic update'
        );
      }

      // НЕ делаем fetchNewsDetails() - используем только optimistic update
      console.log('[useNewsDetails] Unlike completed, using optimistic update only');
    } catch (err) {
      console.error('Error unliking news:', err);
      // Rollback on error
      setNews((prev) =>
        prev
          ? {
              ...prev,
              likes: previousLikes,
              liked: previousIsLiked,
              isLikedByUser: previousIsLiked,
            }
          : null
      );
    }
  }, [news, newsId]);

  /**
   * Helper: Добавить комментарий в дерево рекурсивно
   */
  const addCommentToTree = useCallback(
    (
      commentsList: NewsComment[],
      newComment: NewsComment,
      parentId: number | null
    ): NewsComment[] => {
      console.log('[useNewsDetails] addCommentToTree called:', {
        commentsListLength: commentsList.length,
        newCommentId: newComment.id,
        parentId,
      });

      if (parentId === null) {
        // Добавляем в корень
        console.log('[useNewsDetails] Adding comment to root');
        return [newComment, ...commentsList];
      }

      // Ищем родительский комментарий и добавляем в его replies
      let found = false;
      const result = commentsList.map((comment) => {
        if (comment.id === parentId) {
          found = true;
          console.log('[useNewsDetails] Found parent comment:', comment.id, 'adding reply');
          return {
            ...comment,
            replies: [...(comment.replies || []), newComment],
          };
        }
        if (comment.replies && comment.replies.length > 0) {
          return {
            ...comment,
            replies: addCommentToTree(comment.replies, newComment, parentId),
          };
        }
        return comment;
      });

      if (!found) {
        console.log('[useNewsDetails] Parent comment not found in current level');
      }

      return result;
    },
    []
  );

  /**
   * Add comment with optimistic update
   */
  const addComment = useCallback(
    async (content: string, parentId?: number) => {
      console.log('[useNewsDetails] addComment called with:', {
        content,
        parentId,
        newsId,
        isAddingComment: isAddingCommentRef.current,
      });

      // Блокируем одновременную отправку комментариев
      if (isAddingCommentRef.current) {
        console.log('[useNewsDetails] Already adding comment, skipping...');
        return;
      }

      try {
        isAddingCommentRef.current = true;
        console.log('[useNewsDetails] Calling newsApi.addComment...');
        const result = await newsApi.addComment(newsId, {
          content,
          parentId: parentId || null,
        });

        if (result === null) {
          console.log('[useNewsDetails] Comment request was duplicate (429), ignoring');
          // НЕ делаем return - нужно пройти через finally для снятия блокировки!
        } else {
          console.log('[useNewsDetails] Comment added successfully:', result);

          // Добавляем комментарий в локальное состояние (optimistic update)
          // Используем функциональное обновление для получения актуального состояния
          setComments((prevComments) => {
            console.log('[useNewsDetails] Current comments in setState:', prevComments.length);
            const updatedComments = addCommentToTree(prevComments, result, parentId || null);
            console.log('[useNewsDetails] Updated comments after adding:', updatedComments.length);
            return updatedComments;
          });

          // Увеличиваем счетчик комментариев в новости
          setNews((prev) =>
            prev ? { ...prev, commentsCount: (prev.commentsCount || 0) + 1 } : null
          );

          console.log('[useNewsDetails] Comment added to local state');
        }
      } catch (err) {
        console.error('[useNewsDetails] Error adding comment:', err);
        throw err; // Re-throw to allow UI to handle error
      } finally {
        console.log('[useNewsDetails] Unlocking comment submission');
        isAddingCommentRef.current = false;
      }
    },
    [newsId, addCommentToTree]
  );

  return {
    news,
    comments,
    loading,
    error,
    likeNews,
    unlikeNews,
    addComment,
    refetch: fetchNewsDetails,
  };
};
