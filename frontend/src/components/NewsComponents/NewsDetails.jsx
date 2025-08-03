import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { newsService } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { getImageUrl } from "../../utils/urlConfig";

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
  const [expandedReplies, setExpandedReplies] = useState({}); // Состояние для отслеживания раскрытых ответов
  const [selectedComment, setSelectedComment] = useState(null);
  const [lastClickTime, setLastClickTime] = useState(0);
  const [replyTo, setReplyTo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [commentsCount, setCommentsCount] = useState(0);
  const [showImageModal, setShowImageModal] = useState(false);

  useEffect(() => {
    const queryParams = new URLSearchParams(location.search);
    const id = queryParams.get("id");
    
    if (!id) {
      setError("Не указан ID новости");
      setLoading(false);
      return;
    }
    
    setNewsId(id);
    
    const fetchNewsData = async () => {
      try {
        // Загружаем данные новости
        const news = await newsService.getNewsById(id);
        setNewsData(news);
        
        // Увеличиваем счетчик просмотров
        await newsService.incrementViews(id);
        
        // Проверяем, поставил ли пользователь лайк
        if (isAuthenticated) {
          try {
            const likeData = await newsService.checkUserLike(id);
            setLiked(likeData.liked);
          } catch (likeError) {
            console.error("Ошибка при проверке лайка:", likeError);
          }
        }
        
        // Загружаем комментарии
        try {
          const response = await newsService.getComments(id);
          const commentsData = response.comments || response;
          setComments(commentsData);
          
          // Получаем общее количество комментариев из API или newsData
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
        setError("Ошибка при загрузке новости. Пожалуйста, попробуйте позже.");
        setLoading(false);
      }
    };
    
    fetchNewsData();
  }, [location.search, isAuthenticated]);

  const handleBack = () => {
    navigate(-1);
  };

  const handleLikeToggle = async () => {
    if (!isAuthenticated) {
      // Если пользователь не авторизован, можно показать сообщение или перенаправить на страницу входа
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
    
    // Проверка на пустоту
    if (trimmedText === "") {
      return "Комментарий не может быть пустым";
    }
    
    // Проверка на максимальную длину
    if (trimmedText.length > 155) {
      return `Комментарий слишком длинный (${trimmedText.length}/155 символов)`;
    }
    
    // Проверка на минимальную длину
    if (trimmedText.length < 2) {
      return "Комментарий слишком короткий (минимум 2 символа)";
    }
    
    // Проверка на спам (повторяющиеся символы)
    const repeatedCharsRegex = /(.)\1{4,}/;
    if (repeatedCharsRegex.test(trimmedText)) {
      return "Комментарий содержит слишком много повторяющихся символов";
    }
    
    // Проверка на недопустимые символы (только базовые символы)
    const allowedCharsRegex = /^[а-яёА-ЯЁa-zA-Z0-9\s.,!?;:()\-_"'№@#$%&*+=<>\/\\[\]{}|~`]+$/;
    if (!allowedCharsRegex.test(trimmedText)) {
      return "Комментарий содержит недопустимые символы";
    }
    
    return null;
  };

  const handleCommentChange = (e) => {
    const value = e.target.value;
    setNewComment(value);
    
    // Очищаем ошибку при изменении текста
    if (commentError) {
      setCommentError("");
    }
    
    // Показываем предупреждение при приближении к лимиту
    const trimmedValue = value.trim();
    if (trimmedValue.length > 140 && trimmedValue.length <= 155) {
      setCommentError(`Осталось символов: ${155 - trimmedValue.length}`);
    }
  };

  const handleAddComment = async () => {
    if (!isAuthenticated) {
      setCommentError("Необходимо авторизоваться для добавления комментариев");
      return;
    }

    // Валидация комментария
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
        
        // Проверяем, что комментарий еще не добавлен в список
        setComments(prevComments => {
          // Проверяем, существует ли уже такой комментарий
          const commentExists = prevComments.some(comment =>
            comment.id === addedComment.id ||
            (comment.content === addedComment.content &&
             comment.userId === addedComment.userId &&
             Math.abs(new Date(comment.createdAt) - new Date(addedComment.createdAt)) < 5000)
          );
          
          if (commentExists) {
            return prevComments;
          }
          
          // Если это ответ на комментарий, добавляем его в replies соответствующего родительского комментария
          if (replyTo) {
            return addReplyToComment(prevComments, replyTo, addedComment);
          } else {
            // Если это новый комментарий верхнего уровня, добавляем его в начало массива
            return [addedComment, ...prevComments];
          }
        });
        
        setNewComment("");
        setReplyTo(null);
        setCommentError("");
      } catch (err) {
        console.error("Ошибка при добавлении комментария:", err);
        setCommentError("Ошибка при отправке комментария. Попробуйте еще раз.");
      } finally {
        setIsSubmittingComment(false);
      }
    }
  };

  const handleCommentClick = (id) => {
    const now = Date.now();
  
    if (selectedComment === id && now - lastClickTime <= 1000) {
      // Двойной клик по тому же комментарию за 1 секунду
      setReplyTo(id);
      setSelectedComment(null);
      setLastClickTime(0);
    } else {
      // Первый клик или прошло больше 1 секунды
      setSelectedComment(id);
      setLastClickTime(now);
      setReplyTo(null);
    }
  };

  // Вспомогательная функция для поиска комментария по ID во всей вложенной структуре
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
  
  // Вспомогательная функция для добавления ответа в правильное место в иерархии
  const addReplyToComment = (commentsList, parentId, reply) => {
    return commentsList.map(comment => {
      // Если это целевой комментарий, добавляем к нему ответ
      if (comment.id === parentId) {
        return {
          ...comment,
          replies: [...(comment.replies || []), reply]
        };
      }
      
      // Если у комментария есть ответы, рекурсивно обрабатываем их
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
        <p className="text-lg">Загрузка новости...</p>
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
            Вернуться
          </button>
        </div>
      </div>
    );
  }

  if (!newsData) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#e2e2e2]">
        <div className="p-4">
          <p className="text-lg">Новость не найдена</p>
          <button 
            onClick={handleBack} 
            className="mt-4 px-4 py-2 bg-gray-800 text-white rounded-full"
          >
            Вернуться
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-[#e2e2e2]">
      {/* Шапка */}
      <div className="flex items-center w-full max-w-md p-4 mx-auto relative pt-[80px]">

        <div className="flex-1 flex justify-center">
          <img src="/icons/logo_news.svg" alt="Logo" className="h-[3.3rem]" />
        </div>
      </div>

      {/* Контент */}
      <div className="flex-1 overflow-y-auto px-4 pb-24">
        {/* Новость */}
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
              <p className="text-gray-500">Изображение отсутствует</p>
            </div>
          )}
          
          {/* Модальное окно для увеличенного изображения */}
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

            {/* Иконки лайк/комменты/просмотры */}
            <div className="ml-[10px] flex justify-between items-center text-gray-600 text-sm">
              <div className="flex items-center gap-[1.75rem]">
                <div className="flex items-center gap-1 cursor-pointer" onClick={handleLikeToggle}>
                  <img
                    src={liked ? "/icons/news_liked.svg" : "/icons/news_like.svg"}
                    alt="Like"
                    className="h-6 w-6"
                  />
                  <span className="font-gill-semibold text-[18px]">{newsData.likes || 0}</span>
                </div>
                <div className="flex items-center gap-1">
                  <img src="/icons/comments.svg" alt="Comment" className="h-6 w-6" />
                  <span className="font-gill-semibold text-[18px]">{commentsCount || 0}</span>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <img src="/icons/viewers.svg" alt="Views" className="h-6 w-6" />
                <span className="font-gill-light text-[20px] text-[gray]">{newsData.views || 0}</span>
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
            <p className="text-center text-gray-500">Комментариев пока нет. Будьте первым!</p>
          ) : (
            comments.map(comment => renderComment(comment, 0, handleCommentClick))
           )}
         </div>
       </div>

       {/* Поле ввода комментария */}
       <div className="pt-3 pr-3 pl-3 pb-8" style={{ backgroundColor: "#616161" }}>
         {/* Сообщение об ошибке */}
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
                 ? `Ответить на ${findCommentById(replyTo)?.User?.username || "комментарий"}`
                 : "Писать сюда"}
               className="flex-1 bg-transparent text-white outline-none placeholder-gray-400 font-gill-light"
               maxLength={200} // Жесткое ограничение на уровне input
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
                 alt="Send"
                 className={`h-6 w-6 ${!isAuthenticated || newComment.trim() === "" || isSubmittingComment || validateComment(newComment) ? "opacity-50" : "opacity-100"}`}
               />
             </button>
           </div>
         </div>
       </div>
     </div>
   );
 };
 
 // Вспомогательный компонент для рендеринга комментария и его ответов
 const renderComment = (comment, level, handleCommentClick) => {
   const marginLeft = level * 20; // Увеличиваем отступ для каждого уровня вложенности
   const cardBgColor = level % 2 === 0 ? 'bg-white' : 'bg-gray-100'; // Чередуем цвета фона
   const cardWidth = 80 - (level * 10); // Уменьшаем ширину для вложенных комментариев
   const avatarSrc = comment.User?.avatar ? comment.User.avatar : "/icons/user_placeholder.svg";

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
         <div className={`ml-3 ${cardBgColor} rounded-[2.3rem] p-4 w-[${cardWidth}%] min-h-[80px]`}>
           <div
             className="font-gill-semibold text-[18px] text-gray-800 mb-2 cursor-pointer"
             onClick={() => handleCommentClick(comment.id)}
           >
             {comment.User?.username || "Пользователь"}
           </div>

           {/* Текст комментария */}
           <div style={{ fontFamily: 'gill-light' }} className="text-black text-[17px] leading-[1.25rem] break-words whitespace-pre-line">
             {comment.content}
           </div>
         </div>
       </div>
       {/* Рендеринг ответов */}
       {comment.replies && comment.replies.length > 0 && (
         <div className="mt-4">
           {comment.replies.map(reply => renderComment(reply, level + 1, handleCommentClick))}
         </div>
       )}
     </div>
   );
 };

 export default NewsDetails;
