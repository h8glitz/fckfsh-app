import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { newsService } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { getImageUrl } from "../../utils/urlConfig";
import { useTranslation } from "../../utils/i18n";

const NewsDetails = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const [newsId, setNewsId] = useState(null);
  const [newsData, setNewsData] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [commentError, setCommentError] = useState("");
  const [liked, setLiked] = useState(false);
  const [expandedReplies, setExpandedReplies] = useState({});
  const [selectedComment, setSelectedComment] = useState(null);
  const [lastClickTime, setLastClickTime] = useState(0);
  const [replyTo, setReplyTo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [commentsCount, setCommentsCount] = useState(0);
  const [showImageModal, setShowImageModal] = useState(false);
  const { t } = useTranslation();

  useEffect(() => {
    const queryParams = new URLSearchParams(location.search);
    const id = queryParams.get("id");
    
    if (!id) {
      setError(t('news.noId'));
      setLoading(false);
      return;
    }
    
    setNewsId(id);
    
    const fetchNewsData = async () => {
      try {
        const news = await newsService.getNewsById(id);
        setNewsData(news);
        
        await newsService.incrementViews(id);
        
        if (isAuthenticated) {
          try {
            const likeData = await newsService.checkUserLike(id);
            setLiked(likeData.liked);
          } catch (likeError) {
            console.error("Ошибка при проверке лайка:", likeError);
          }
        }
        
        try {
          const response = await newsService.getComments(id);
          const commentsData = response.comments || response;
          setComments(commentsData);
          
          if (response.totalCount !== undefined) {
            setCommentsCount(response.totalCount);
          } else if (news.commentsCount !== undefined) {
            setCommentsCount(news.commentsCount);
          } else {
            setCommentsCount(commentsData.length);
          }
        } catch (commentsError) {
          console.error("Ошибка при загрузке комментариев:", commentsError);
        }
        
        setLoading(false);
      } catch (err) {
        console.error("Ошибка при загрузке новости:", err);
        setError(t('news.loadOneError'));
        setLoading(false);
      }
    };
    
    fetchNewsData();
  }, [location.search, isAuthenticated, t]);

  const handleBack = () => {
    navigate(-1);
  };

  const handleLikeToggle = async () => {
    if (!isAuthenticated) {
      return;
    }

    try {
      const response = await newsService.toggleLikeNews(newsId);
      setLiked(response.liked);
      if (newsData) {
        setNewsData({
          ...newsData,
          likes: response.likes
        });
      }
    } catch (err) {
      console.error("Ошибка при обновлении лайка:", err);
    }
  };

  const validateComment = (text) => {
    const trimmedText = text.trim();
    
    if (trimmedText === "") {
      return t('news.commentEmpty');
    }
    
    if (trimmedText.length > 155) {
      return `${t('news.commentTooLong')} (${trimmedText.length}/155 ${t('news.characters')})`;
    }
    
    if (trimmedText.length < 2) {
      return t('news.commentTooShort');
    }
    
    const repeatedCharsRegex = /(.)\1{4,}/;
    if (repeatedCharsRegex.test(trimmedText)) {
      return t('news.commentRepeats');
    }
    
    const allowedCharsRegex = /^[а-яёА-ЯЁa-zA-Z0-9\s.,!?;:()\-_'"№@#$%&*+=<>\/\\\[\]{}|~`]+$/;
    if (!allowedCharsRegex.test(trimmedText)) {
      return t('news.commentInvalidChars');
    }
    
    return null;
  };

  const handleCommentChange = (e) => {
    const value = e.target.value;
    setNewComment(value);
    
    if (commentError) {
      setCommentError("");
    }
    
    const trimmedValue = value.trim();
    if (trimmedValue.length > 140 && trimmedValue.length <= 155) {
      setCommentError(`${t('news.charsLeft')}: ${155 - trimmedValue.length}`);
    }
  };

  const handleAddComment = async () => {
    if (!isAuthenticated) {
      setCommentError(t('news.authRequired'));
      return;
    }

    const validationError = validateComment(newComment);
    if (validationError) {
      setCommentError(validationError);
      return;
    }

    if (!isSubmittingComment) {
      setIsSubmittingComment(true);
      setCommentError("");
      
      try {
        const addedComment = await newsService.addComment(
          newsId,
          newComment.trim(),
          replyTo
        );
        
        setComments(prevComments => {
          const commentExists = prevComments.some(comment =>
            comment.id === addedComment.id ||
            (comment.content === addedComment.content &&
             comment.userId === addedComment.userId &&
             Math.abs(new Date(comment.createdAt) - new Date(addedComment.createdAt)) < 5000)
          );
          
          if (commentExists) {
            return prevComments;
          }
          
          if (replyTo) {
            return addReplyToComment(prevComments, replyTo, addedComment);
          } else {
            return [addedComment, ...prevComments];
          }
        });
        
        setNewComment("");
        setReplyTo(null);
        setCommentError("");
      } catch (err) {
        console.error("Ошибка при добавлении комментария:", err);
        setCommentError(t('news.commentSendError'));
      } finally {
        setIsSubmittingComment(false);
      }
    }
  };

  const handleCommentClick = (id) => {
    const now = Date.now();
  
    if (selectedComment === id && now - lastClickTime <= 1000) {
      setReplyTo(id);
      setSelectedComment(null);
      setLastClickTime(0);
    } else {
      setSelectedComment(id);
      setLastClickTime(now);
      setReplyTo(null);
    }
  };

  const findCommentById = (id, commentsList = comments) => {
    for (const comment of commentsList) {
      if (comment.id === id) {
        return comment;
      }
      if (comment.replies && comment.replies.length > 0) {
        const found = findCommentById(id, comment.replies);
        if (found) {
          return found;
        }
      }
    }
    return null;
  };
  
  const addReplyToComment = (commentsList, parentId, reply) => {
    return commentsList.map(comment => {
      if (comment.id === parentId) {
        return {
          ...comment,
          replies: [...(comment.replies || []), reply]
        };
      }
      
      if (comment.replies && comment.replies.length > 0) {
        return {
          ...comment,
          replies: addReplyToComment(comment.replies, parentId, reply)
        };
      }
      
      return comment;
    });
  };

  const formatImageUrl = getImageUrl;

  const handleImageClick = () => {
    setShowImageModal(true);
  };

  const closeImageModal = () => {
    setShowImageModal(false);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#e2e2e2]">
        <p className="text-lg">{t('news.loadingOne')}</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#e2e2e2]">
        <div className="p-4">
          <p className="text-lg text-red-500">{error}</p>
          <button 
            onClick={handleBack} 
            className="mt-4 px-4 py-2 bg-gray-800 text-white rounded-full"
          >
            {t('news.back')}
          </button>
        </div>
      </div>
    );
  }

  if (!newsData) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#e2e2e2]">
        <div className="p-4">
          <p className="text-lg">{t('news.notFound')}</p>
          <button 
            onClick={handleBack} 
            className="mt-4 px-4 py-2 bg-gray-800 text-white rounded-full"
          >
            {t('news.back')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-[#e2e2e2]">
      <div className="flex items-center w-full max-w-md p-4 mx-auto relative pt-[80px]">
        <div className="flex-1 flex justify-center">
          <img src="/icons/logo_news.svg" alt="Logo" className="h-[3.3rem]" />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 pb-24">
        <div className="bg-white rounded-[2.3rem] w-full max-w-md mx-auto mb-6">
          {newsData.image ? (
            <img 
              src={formatImageUrl(newsData.image)} 
              alt={newsData.title} 
              className="w-full h-48 object-cover rounded-t-[2.3rem] cursor-pointer"
              onClick={handleImageClick}
              onError={(e) => { e.target.onerror = null; e.target.src="/static/images/news-example.jpg"; }}
            />
          ) : (
            <div className="w-full h-48 bg-gray-200 rounded-t-[2.3rem] flex items-center justify-center">
              <p className="text-gray-500">{t('news.noImage')}</p>
            </div>
          )}
          
          {showImageModal && newsData.image && (
            <div 
              className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50"
              onClick={closeImageModal}
            >
              <div className="relative max-w-[90%] max-h-[90%]">
                <img 
                  src={formatImageUrl(newsData.image)} 
                  alt={newsData.title} 
                  className="max-w-full max-h-[90vh] object-contain"
                />
                <button 
                  className="absolute top-4 right-4 text-white text-3xl font-bold bg-black bg-opacity-50 w-10 h-10 rounded-full flex items-center justify-center"
                  onClick={closeImageModal}
                >
                  &times;
                </button>
              </div>
            </div>
          )}
          
          <div className="p-4">
            <div className="text-[28px] leading-[1.7rem] font-gill-condensed-black text-[#606060] mb-2">
              {newsData.title}
            </div>
            <p style={{ fontFamily: 'gill-light' }} className="text-black text-[17px] leading-[1.25rem] mb-4">
              {newsData.content}
            </p>

            <div className="ml-[10px] flex justify-between items-center text-gray-600 text-sm">
              <div className="flex items-center gap-[1.75rem]">
                <div className="flex items-center gap-1 cursor-pointer" onClick={handleLikeToggle}>
                  <img
                    src={liked ? "/icons/news_liked.svg" : "/icons/news_like.svg"}
                    alt={t('news.altLike')}
                    className="h-6 w-6"
                  />
                  <span className="font-gill-semibold text-[18px]">{newsData.likes || 0}</span>
                </div>
                <div className="flex items-center gap-1">
                  <img src="/icons/comments.svg" alt={t('news.altComment')} className="h-6 w-6" />
                  <span className="font-gill-semibold text-[18px]">{commentsCount || 0}</span>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <img src="/icons/viewers.svg" alt={t('news.altViews')} className="h-6 w-6" />
                <span className="font-gill-light text-[20px] text-[gray]">{newsData.views || 0}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="w-full max-w-md mx-auto">
          <h3 className="text-[20px] leading-[1.7rem] font-gill-semibold text-[black] text-center mb-4">
            {t('news.discussion')}
          </h3>
          {comments.length === 0 ? (
            <p className="text-center text-gray-500">{t('news.noComments')}</p>
          ) : (
            comments.map(comment => renderComment(comment, 0, handleCommentClick, t))
           )}
         </div>
       </div>

       <div className="pt-3 pr-3 pl-3 pb-8" style={{ backgroundColor: "#616161" }}>
         {commentError && (
           <div className="mb-2 px-4 py-2 bg-red-500 text-white text-sm rounded-[1.5rem] mx-auto max-w-md">
             {commentError}
           </div>
         )}
         <div className="flex items-center gap-2">
           <div className="flex items-center flex-1 px-4 py-2 rounded-[2.3rem]" style={{ backgroundColor: "#343434" }}>
             <input
               type="text"
               value={newComment}
               onChange={handleCommentChange}
               placeholder={replyTo !== null
                 ? `${t('news.replyTo')} ${findCommentById(replyTo)?.User?.username || t('news.altComment')}`
                 : t('news.inputPlaceholder')}
               className="flex-1 bg-transparent text-white outline-none placeholder-gray-400 font-gill-light"
               maxLength={200}
             />
             <div className="text-gray-400 text-xs mr-2">
               {newComment.trim().length}/155
             </div>
             <button
               onClick={handleAddComment}
               disabled={!isAuthenticated || newComment.trim() === "" || isSubmittingComment || validateComment(newComment)}
             >
               <img
                 src="/icons/send.svg"
                 alt={t('news.altSend')}
                 className={`h-6 w-6 ${!isAuthenticated || newComment.trim() === "" || isSubmittingComment || validateComment(newComment) ? "opacity-50" : "opacity-100"}`}
               />
             </button>
           </div>
         </div>
       </div>
     </div>
   );
 };
 
 const renderComment = (comment, level, handleCommentClick, t) => {
   const marginLeft = level * 20;
   const cardBgColor = level % 2 === 0 ? 'bg-white' : 'bg-gray-100';
   const cardWidth = 80 - (level * 10);
   const avatarSrc = comment.User?.avatar ? comment.User.avatar : "/icons/user_placeholder.svg";

   return (
     <div key={comment.id} className="mb-7">
       <div
         className="relative flex items-end"
         style={{ marginLeft: `${marginLeft}px` }}
       >
         <div className="flex-shrink-0">
           <img
             src={avatarSrc}
             alt={t('news.altAvatar')}
             className="h-10 w-10 rounded-full border-2 border-white"
           />
         </div>

         <div className={`ml-3 ${cardBgColor} rounded-[2.3rem] p-4 w-[${cardWidth}%] min-h-[80px]`}>
           <div
             className="font-gill-semibold text-[18px] text-gray-800 mb-2 cursor-pointer"
             onClick={() => handleCommentClick(comment.id)}
           >
             {comment.User?.username || t('news.user')}
           </div>

           <div style={{ fontFamily: 'gill-light' }} className="text-black text-[17px] leading-[1.25rem] break-words whitespace-pre-line">
             {comment.content}
           </div>
         </div>
       </div>
       {comment.replies && comment.replies.length > 0 && (
         <div className="mt-4">
           {comment.replies.map(reply => renderComment(reply, level + 1, handleCommentClick, t))}
         </div>
       )}
     </div>
   );
 };

 export default NewsDetails;
