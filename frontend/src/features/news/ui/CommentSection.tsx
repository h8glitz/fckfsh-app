import React from 'react';
import { NewsComment } from '../model/types';

export interface CommentSectionProps {
  comments: NewsComment[];
  onAddComment: (content: string, parentId?: number) => void;
  onCommentClick?: (commentId: number) => void;
  level?: number;
}

export const CommentSection: React.FC<CommentSectionProps> = ({
  comments,
  onAddComment,
  onCommentClick,
  level = 0,
}) => {
  const renderComment = (comment: NewsComment, commentLevel: number): JSX.Element => {
    const marginLeft = commentLevel * 20;
    const cardBgColor = commentLevel % 2 === 0 ? 'bg-white' : 'bg-gray-100';
    const cardWidth = 80 - commentLevel * 10;
    const user = comment.User || comment.user;
    const avatarSrc = user?.avatar || '/icons/user_placeholder.svg';
    const username = user?.username || 'Пользователь';

    return (
      <div key={comment.id} className="mb-7">
        <div
          className="relative flex items-end"
          style={{ marginLeft: `${marginLeft}px` }}
        >
          {/* Аватарка */}
          <div className="flex-shrink-0">
            <img
              src={avatarSrc}
              alt="Avatar"
              className="h-10 w-10 rounded-full border-2 border-white"
            />
          </div>

          {/* Карточка комментария */}
          <div
            className={`ml-3 ${cardBgColor} rounded-[2.3rem] p-4 min-h-[80px]`}
            style={{ width: `${cardWidth}%` }}
          >
            <div
              className="font-gill-semibold text-[18px] text-gray-800 mb-2 cursor-pointer"
              onClick={(e) => {
                e.stopPropagation();
                console.log('[CommentSection] Clicked comment:', comment.id, 'username:', username);
                onCommentClick?.(comment.id);
              }}
            >
              {username}
            </div>

            {/* Текст комментария */}
            <div
              style={{ fontFamily: 'gill-light' }}
              className="text-black text-[17px] leading-[1.25rem] break-words whitespace-pre-line"
            >
              {comment.content}
            </div>
          </div>
        </div>

        {/* Рендеринг ответов */}
        {comment.replies && comment.replies.length > 0 && (
          <div className="mt-4">
            {comment.replies.map((reply) => renderComment(reply, commentLevel + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div>
      {comments.map((comment) => renderComment(comment, level))}
    </div>
  );
};
