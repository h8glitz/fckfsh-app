import React, { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { newsService } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { useData } from "../../context/DataContext";
import { getImageUrl } from "../../utils/urlConfig";
import { useTranslation } from "../../utils/i18n";

const News = () => {
  const navigate = useNavigate();
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [viewedNews, setViewedNews] = useState(new Set());
  const { isAuthenticated } = useAuth();
  const { getNewsList, isLoading, toggleNewsLikeAndUpdateCache } = useData();
  const observerRef = useRef(null);
  const { t } = useTranslation();

  // Функция для увеличения просмотров
  const incrementNewsViews = useCallback(async (newsId) => {
    if (viewedNews.has(newsId)) return;
    
    try {
      const response = await newsService.incrementViews(newsId);
      setViewedNews(prev => new Set([...prev, newsId]));
      
      if (response.isNewView) {
        setNews(prevNews =>
          prevNews.map(item =>
            item.id === newsId
              ? { ...item, views: response.views }
              : item
          )
        );
      }
    } catch (err) {
      console.error("Ошибка при увеличении просмотров:", err);
    }
  }, [viewedNews]);

  // Intersection Observer для отслеживания видимости новостей
  useEffect(() => {
    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
            const newsId = parseInt(entry.target.dataset.newsId);
            if (newsId && !viewedNews.has(newsId)) {
              incrementNewsViews(newsId);
            }
          }
        });
      },
      {
        threshold: 0.5,
        rootMargin: '0px'
      }
    );

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [incrementNewsViews, viewedNews]);

  // Наблюдение за элементами новостей после рендера
  useEffect(() => {
    if (!observerRef.current) return;

    const newsElements = document.querySelectorAll('[data-news-id]');
    newsElements.forEach(element => {
      observerRef.current.observe(element);
    });

    return () => {
      if (observerRef.current) {
        newsElements.forEach(element => {
          observerRef.current.unobserve(element);
        });
      }
    };
  }, [news]);

  useEffect(() => {
    const fetchNews = async () => {
      try {
        setLoading(true);
        const response = await getNewsList(10, 0, null, true);
        setNews(response || []);
        setError(null);
      } catch (err) {
        console.error("Ошибка при загрузке новостей:", err);
        setError(t('news.loadError'));
      } finally {
        setLoading(false);
      }
    };

    fetchNews();
  }, [isAuthenticated, getNewsList, t]);

  // Функция принудительного обновления новостей
  const handleRefresh = async () => {
    if (isRefreshing) return;
    
    try {
      setIsRefreshing(true);
      const response = await getNewsList(10, 0, null, true);
      setNews(response || []);
      setError(null);
    } catch (err) {
      console.error("Ошибка при обновлении новостей:", err);
      setError(t('news.refreshError'));
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleCommentsClick = (newsId) => {
    navigate(`/news-details?id=${newsId}`);
  };

  const handleLikeToggle = async (newsId, index) => {
    if (!isAuthenticated) {
      return;
    }

    try {
      const updatedNews = [...news];
      const targetNews = { ...updatedNews[index] };
      
      targetNews.liked = !targetNews.liked;
      targetNews.likes = targetNews.liked ? targetNews.likes + 1 : targetNews.likes - 1;
      updatedNews[index] = targetNews;
      setNews(updatedNews);

      await toggleNewsLikeAndUpdateCache(newsId);
    } catch (err) {
      console.error("Ошибка при обновлении лайка:", err);
      handleRefresh();
    }
  };

  if (loading && !news.length) {
    return (
      <div className="flex flex-col items-center min-h-screen bg-[#e2e2e2] overflow-hidden">
        <div className="w-full flex justify-center mb-4 pt-[70px] sticky top-0 z-10 bg-[#e2e2e2] p-4">
          <img src="/icons/logo_news.svg" alt="Logo" className="h-[3.3rem]" />
        </div>
        
        <div className="flex-grow w-full overflow-y-auto overscroll-contain h-[calc(100vh-140px)] px-4 pb-20">
          <div className="w-full max-w-md space-y-6 mx-auto">
            {[1, 2, 3].map((item) => (
              <div key={item} className="bg-white rounded-[2.3rem] w-full overflow-hidden mb-6 shadow-lg">
                <div className="animate-pulse">
                  <div className="bg-gray-200 h-52 w-full rounded-t-[2.3rem]"></div>
                  <div className="p-4">
                    <div className="h-8 bg-gray-200 rounded mb-2"></div>
                    <div className="h-4 bg-gray-200 rounded mb-2 w-3/4"></div>
                    <div className="h-4 bg-gray-200 rounded mb-4 w-1/2"></div>
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-[1.75rem]">
                        <div className="flex items-center gap-1">
                          <div className="h-6 w-6 bg-gray-200 rounded-full"></div>
                          <div className="h-4 w-4 bg-gray-200 rounded"></div>
                        </div>
                        <div className="flex items-center gap-1">
                          <div className="h-6 w-6 bg-gray-200 rounded-full"></div>
                          <div className="h-4 w-4 bg-gray-200 rounded"></div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <div className="h-6 w-6 bg-gray-200 rounded-full"></div>
                        <div className="h-4 w-8 bg-gray-200 rounded"></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#e2e2e2] p-4">
        <p className="text-lg text-red-500">{error}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center min-h-screen bg-[#e2e2e2] overflow-hidden">
      <div className="w-full flex justify-center mb-4 pt-[70px] sticky top-0 z-10 bg-[#e2e2e2] p-4">
        <img src="/icons/logo_news.svg" alt="Logo" className="h-[3.3rem]" />
      </div>

      <div className="flex-grow w-full overflow-y-auto overscroll-contain h-[calc(100vh-140px)] px-4 pb-20">
        {isLoading('newsList') && news.length > 0 && !isRefreshing && (
          <div className="w-full max-w-md mb-4 bg-blue-50 text-blue-700 px-4 py-2 rounded-lg text-center mx-auto">
            {t('news.updating')}
          </div>
        )}

        {news.length === 0 ? (
          <p className="text-lg text-center mt-8">{t('news.empty')}</p>
        ) : (
          <div className="flex flex-col items-center w-full">
            {news.map((item, index) => {
              let imageUrl = getImageUrl(item.image);

              return (
                <div 
                  key={item.id} 
                  className="bg-white rounded-[2.3rem] w-full max-w-md overflow-hidden mb-6 shadow-lg"
                  data-news-id={item.id}
                >
                  <div className="relative cursor-pointer" onClick={() => handleCommentsClick(item.id)}>
                    <img
                      src={imageUrl}
                      alt={item.title}
                      className="w-full h-52 object-cover rounded-t-[2.3rem]"
                      onError={(e) => { e.target.onerror = null; e.target.src="/static/images/news-example.jpg"; }}
                    />
                  </div>

                  <div className="p-4">
                    <div className="text-[28px] leading-[1.7rem] font-gill-condensed-black text-[#606060] mb-2 cursor-pointer" onClick={() => handleCommentsClick(item.id)}>
                      {item.title}
                    </div>
                    <p style={{ fontFamily: 'gill-light' }} className="text-black text-[17px] leading-[1.25rem] mb-4">
                      {item.content && (item.content.length > 150 ? `${item.content.substring(0, 150)}...` : item.content)}
                    </p>

                    <div className="ml-[10px] flex justify-between items-center text-gray-600 text-sm">
                      <div className="flex items-center gap-[1.75rem]">
                        <div className="flex items-center gap-1 cursor-pointer" onClick={() => handleLikeToggle(item.id, index)}>
                          <img
                            src={item.liked ? "/icons/news_liked.svg" : "/icons/news_like.svg"}
                            alt={t('news.altLike')}
                            className="h-6 w-6"
                          />
                          <span className="font-gill-semibold text-[18px]">{item.likes || 0}</span>
                        </div>
                        <div className="flex items-center gap-1 cursor-pointer" onClick={() => handleCommentsClick(item.id)}>
                          <img src="/icons/comments.svg" alt={t('news.altComments')} className="h-6 w-6" />
                          <span className="font-gill-semibold text-[18px]">{item.commentsCount || 0}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <img src="/icons/viewers.svg" alt={t('news.altViews')} className="h-6 w-6" />
                        <span className="font-gill-light text-[20px] text-[gray]">{item.views || 0}</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default News;
