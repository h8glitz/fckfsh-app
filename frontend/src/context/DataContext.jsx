import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { authService, brandService, newsService } from '../services/api';
import { useAuth } from './AuthContext';

const DataContext = createContext();

export const DataProvider = ({ children }) => {
  const { user, isAuthenticated, updateUser } = useAuth();
  
  // Кэш данных
  const [cache, setCache] = useState({
    friends: { data: null, timestamp: null, loading: false },
    referralStats: { data: null, timestamp: null, loading: false },
    allBrands: { data: null, timestamp: null, loading: false },
    userBrands: { data: null, timestamp: null, loading: false },
    brandDetails: { data: {}, timestamp: {}, loading: {} }, // Объект для хранения данных по ID бренда
    // Добавляем типы данных для новостей
    newsList: { data: null, timestamp: null, loading: false },
    newsDetails: { data: {}, timestamp: {}, loading: {} }, // Объект для хранения данных по ID новости
    newsComments: { data: {}, timestamp: {}, loading: {} }, // Объект для хранения комментариев по ID новости
    userBalance: { data: null, timestamp: null, loading: false }, // Данные о балансе пользователя
    referralLink: { data: null, timestamp: null, loading: false }, // Ссылка для приглашения
    // Добавляем другие типы данных по необходимости
  });
  
  // Настройки кэширования (время жизни кэша в миллисекундах)
  const CACHE_TTL = {
    friends: 5 * 60 * 1000, // 5 минут
    referralStats: 10 * 60 * 1000, // 10 минут
    allBrands: 15 * 60 * 1000, // 15 минут
    userBrands: 3 * 60 * 1000, // 3 минуты
    brandDetails: 5 * 60 * 1000, // 5 минут
    newsList: 3 * 60 * 1000, // 3 минуты
    newsDetails: 10 * 60 * 1000, // 10 минут
    newsComments: 1 * 60 * 1000, // 1 минута (комментарии обновляются чаще)
    userBalance: 30 * 1000, // 30 секунд (баланс обновляется очень часто)
    referralLink: 24 * 60 * 60 * 1000, // 24 часа
  };
  
  // Интервалы для фоновых обновлений
  const intervals = useRef({});
  
  // Проверка актуальности кэша
  const isCacheValid = useCallback((cacheKey, itemId = null) => {
    if (itemId) {
      // Для данных с идентификатором (например, детали бренда)
      const cacheEntry = cache[cacheKey];
      if (!cacheEntry || !cacheEntry.data || !cacheEntry.data[itemId] || !cacheEntry.timestamp[itemId]) return false;
      
      const now = Date.now();
      const ttl = CACHE_TTL[cacheKey] || 5 * 60 * 1000;
      return (now - cacheEntry.timestamp[itemId]) < ttl;
    } else {
      // Для обычных данных
      const cacheEntry = cache[cacheKey];
      if (!cacheEntry.data || !cacheEntry.timestamp) return false;
      
      const now = Date.now();
      const ttl = CACHE_TTL[cacheKey] || 5 * 60 * 1000;
      return (now - cacheEntry.timestamp) < ttl;
    }
  }, [cache]);
  
  // Функция для получения и обновления баланса пользователя
  const getUserBalance = useCallback(async (forceRefresh = false) => {
    // Если кэш актуален и не требуется принудительное обновление
    if (!forceRefresh && isCacheValid('userBalance')) {
      return cache.userBalance.data;
    }
    
    // Если уже идет загрузка, ждем её завершения
    if (cache.userBalance.loading) {
      return new Promise((resolve) => {
        const checkLoading = () => {
          if (!cache.userBalance.loading) {
            resolve(cache.userBalance.data);
          } else {
            setTimeout(checkLoading, 100);
          }
        };
        checkLoading();
      });
    }
    
    try {
      // Устанавливаем флаг загрузки
      setCache(prev => ({
        ...prev,
        userBalance: { ...prev.userBalance, loading: true }
      }));
      
      // Получаем профиль пользователя для обновления баланса
      const userData = await authService.getProfile();
      
      // Обновляем данные в AuthContext
      updateUser(userData);
      
      // Сохраняем баланс в кэш
      setCache(prev => ({
        ...prev,
        userBalance: {
          data: {
            coins: userData.coins,
            donate_coins: userData.donate_coins
          },
          timestamp: Date.now(),
          loading: false
        }
      }));
      
      return {
        coins: userData.coins,
        donate_coins: userData.donate_coins
      };
    } catch (error) {
      console.error('Ошибка загрузки баланса пользователя:', error);
      
      // Сбрасываем флаг загрузки
      setCache(prev => ({
        ...prev,
        userBalance: { ...prev.userBalance, loading: false }
      }));
      
      // Возвращаем кэшированные данные если есть, иначе null
      return cache.userBalance.data || null;
    }
  }, [cache, isCacheValid, updateUser]);

  // Универсальная функция для получения данных с кэшированием
  const fetchWithCache = useCallback(async (cacheKey, fetchFunction, forceRefresh = false, itemId = null) => {
    // Для данных с идентификатором (детали бренда)
    if (itemId) {
      // Если кэш актуален и не требуется принудительное обновление
      if (!forceRefresh && isCacheValid(cacheKey, itemId)) {
        return cache[cacheKey].data[itemId];
      }
      
      // Если уже идет загрузка, ждем её завершения
      if (cache[cacheKey].loading && cache[cacheKey].loading[itemId]) {
        return new Promise((resolve) => {
          const checkLoading = () => {
            if (!cache[cacheKey].loading[itemId]) {
              resolve(cache[cacheKey].data[itemId]);
            } else {
              setTimeout(checkLoading, 100);
            }
          };
          checkLoading();
        });
      }
      
      try {
        // Устанавливаем флаг загрузки
        setCache(prev => ({
          ...prev,
          [cacheKey]: { 
            ...prev[cacheKey], 
            loading: { ...prev[cacheKey].loading, [itemId]: true } 
          }
        }));
        
        const data = await fetchFunction(itemId);
        
        // Сохраняем данные в кэш
        setCache(prev => ({
          ...prev,
          [cacheKey]: {
            data: { ...prev[cacheKey].data, [itemId]: data },
            timestamp: { ...prev[cacheKey].timestamp, [itemId]: Date.now() },
            loading: { ...prev[cacheKey].loading, [itemId]: false }
          }
        }));
        
        return data;
      } catch (error) {
        console.error(`Ошибка загрузки ${cacheKey} для ID ${itemId}:`, error);
        
        // Сбрасываем флаг загрузки
        setCache(prev => ({
          ...prev,
          [cacheKey]: { 
            ...prev[cacheKey],
            loading: { ...prev[cacheKey].loading, [itemId]: false }
          }
        }));
        
        // Возвращаем кэшированные данные если есть, иначе выбрасываем ошибку
        if (cache[cacheKey].data && cache[cacheKey].data[itemId]) {
          console.warn(`Используем устаревшие данные для ${cacheKey} ID ${itemId}`);
          return cache[cacheKey].data[itemId];
        }
        
        throw error;
      }
    } else {
      // Стандартная логика для данных без идентификатора
      // Если кэш актуален и не требуется принудительное обновление
      if (!forceRefresh && isCacheValid(cacheKey)) {
        return cache[cacheKey].data;
      }
      
      // Если уже идет загрузка, ждем её завершения
      if (cache[cacheKey].loading) {
        return new Promise((resolve) => {
          const checkLoading = () => {
            if (!cache[cacheKey].loading) {
              resolve(cache[cacheKey].data);
            } else {
              setTimeout(checkLoading, 100);
            }
          };
          checkLoading();
        });
      }
      
      try {
        // Устанавливаем флаг загрузки
        setCache(prev => ({
          ...prev,
          [cacheKey]: { ...prev[cacheKey], loading: true }
        }));
        
        const data = await fetchFunction();
        
        // Сохраняем данные в кэш
        setCache(prev => ({
          ...prev,
          [cacheKey]: {
            data,
            timestamp: Date.now(),
            loading: false
          }
        }));
        
        return data;
      } catch (error) {
        console.error(`Ошибка загрузки ${cacheKey}:`, error);
        
        // Сбрасываем флаг загрузки
        setCache(prev => ({
          ...prev,
          [cacheKey]: { ...prev[cacheKey], loading: false }
        }));
        
        // Возвращаем кэшированные данные если есть, иначе выбрасываем ошибку
        if (cache[cacheKey].data) {
          console.warn(`Используем устаревшие данные для ${cacheKey}`);
          return cache[cacheKey].data;
        }
        
        throw error;
      }
    }
  }, [cache, isCacheValid]);
  
  // Функции для получения конкретных типов данных
  const getFriends = useCallback((forceRefresh = false) => {
    return fetchWithCache('friends', authService.getFriends, forceRefresh);
  }, [fetchWithCache]);
  
  const getReferralStats = useCallback((forceRefresh = false) => {
    return fetchWithCache('referralStats', authService.getReferralStats, forceRefresh);
  }, [fetchWithCache]);

  const getReferralLink = useCallback((forceRefresh = false) => {
    const fetchLink = async () => {
      const response = await authService.generateFriendReferralLink();
      return response.referralLink;
    };
    return fetchWithCache('referralLink', fetchLink, forceRefresh);
  }, [fetchWithCache]);

  // Функции для работы с брендами
  const getAllBrands = useCallback((forceRefresh = false) => {
    return fetchWithCache('allBrands', brandService.getAllBrands, forceRefresh);
  }, [fetchWithCache]);
  
  const getUserBrands = useCallback((forceRefresh = false) => {
    return fetchWithCache('userBrands', brandService.getUserBrands, forceRefresh);
  }, [fetchWithCache]);
  
  const getBrandDetails = useCallback((brandId, forceRefresh = false) => {
    if (!brandId) {
      console.error('getBrandDetails: не указан ID бренда');
      return Promise.reject('Не указан ID бренда');
    }
    
    // Создаем функцию-обертку для передачи в fetchWithCache
    const fetchBrandDetails = async (id) => {
      const [brandData, brandStats] = await Promise.all([
        brandService.getBrandById(id),
        brandService.getBrandStats(id).catch(err => {
          console.warn('Ошибка загрузки статистики бренда:', err);
          return {}; // Возвращаем пустой объект в случае ошибки
        })
      ]);
      
      // Объединяем данные бренда и статистику
      return {
        ...brandData,
        stats: brandStats
      };
    };
    
    return fetchWithCache('brandDetails', fetchBrandDetails, forceRefresh, brandId);
  }, [fetchWithCache]);

  // Функции для работы с новостями
  const getNewsList = useCallback((limit = 10, offset = 0, brandId = null, forceRefresh = false) => {
    // Создаем функцию-обертку для передачи в fetchWithCache
    const fetchNewsList = async () => {
      const response = await newsService.getAllNews(limit, offset, brandId);
      return response.news || response; // Обрабатываем разные форматы ответа API
    };

    return fetchWithCache('newsList', fetchNewsList, forceRefresh);
  }, [fetchWithCache]);

  const getNewsDetails = useCallback((newsId, forceRefresh = false) => {
    if (!newsId) {
      console.error('getNewsDetails: не указан ID новости');
      return Promise.reject('Не указан ID новости');
    }
    
    // Создаем функцию-обертку для передачи в fetchWithCache
    const fetchNewsDetails = async (id) => {
      try {
        const newsData = await newsService.getNewsById(id);
        
        // Если авторизован, проверяем лайк пользователя
        let liked = false;
        if (isAuthenticated) {
          try {
            const likeData = await newsService.checkUserLike(id);
            liked = likeData.liked;
          } catch (err) {
            console.warn('Ошибка проверки лайка:', err);
          }
        }
        
        // Увеличиваем счетчик просмотров, но не ждем его завершения
        newsService.incrementViews(id).catch(err => {
          console.warn('Ошибка увеличения счетчика просмотров:', err);
        });
        
        return {
          ...newsData,
          liked
        };
      } catch (error) {
        console.error('Ошибка загрузки новости:', error);
        throw error;
      }
    };
    
    return fetchWithCache('newsDetails', fetchNewsDetails, forceRefresh, newsId);
  }, [fetchWithCache, isAuthenticated]);
  
  const getNewsComments = useCallback((newsId, forceRefresh = false) => {
    if (!newsId) {
      console.error('getNewsComments: не указан ID новости');
      return Promise.reject('Не указан ID новости');
    }
    
    // Создаем функцию-обертку для передачи в fetchWithCache
    const fetchNewsComments = async (id) => {
      try {
        const response = await newsService.getComments(id);
        return response.comments || response; // Обрабатываем разные форматы ответа API
      } catch (error) {
        console.error('Ошибка загрузки комментариев:', error);
        throw error;
      }
    };
    
    return fetchWithCache('newsComments', fetchNewsComments, forceRefresh, newsId);
  }, [fetchWithCache]);

  // Функция для обновления кэша комментариев при добавлении нового комментария
  const addCommentAndUpdateCache = useCallback(async (newsId, content, parentId = null) => {
    try {
      const addedComment = await newsService.addComment(newsId, content, parentId);
      
      // Обновляем кэш комментариев
      setCache(prev => {
        const currentComments = prev.newsComments?.data?.[newsId] || [];
        return {
          ...prev,
          newsComments: {
            ...prev.newsComments,
            data: {
              ...prev.newsComments.data,
              [newsId]: [addedComment, ...currentComments]
            }
          }
        };
      });
      
      // Обновляем счетчик комментариев в деталях новости
      setCache(prev => {
        const newsData = prev.newsDetails?.data?.[newsId];
        if (newsData) {
          return {
            ...prev,
            newsDetails: {
              ...prev.newsDetails,
              data: {
                ...prev.newsDetails.data,
                [newsId]: {
                  ...newsData,
                  commentsCount: (newsData.commentsCount || 0) + 1
                }
              }
            }
          };
        }
        return prev;
      });
      
      return addedComment;
    } catch (error) {
      console.error('Ошибка при добавлении комментария:', error);
      throw error;
    }
  }, []);

  // Функция для обновления кэша при установке/снятии лайка
  const toggleNewsLikeAndUpdateCache = useCallback(async (newsId) => {
    try {
      const response = await newsService.toggleLikeNews(newsId);
      
      // Обновляем информацию о лайке в кэше
      setCache(prev => {
        const newsData = prev.newsDetails?.data?.[newsId];
        if (newsData) {
          return {
            ...prev,
            newsDetails: {
              ...prev.newsDetails,
              data: {
                ...prev.newsDetails.data,
                [newsId]: {
                  ...newsData,
                  liked: response.liked,
                  likes: response.likes
                }
              }
            }
          };
        }
        return prev;
      });
      
      // Также обновляем в общем списке новостей
      setCache(prev => {
        if (prev.newsList?.data) {
          const updatedNewsList = prev.newsList.data.map(newsItem => {
            if (newsItem.id === newsId) {
              return {
                ...newsItem,
                liked: response.liked,
                likes: response.likes
              };
            }
            return newsItem;
          });
          
          return {
            ...prev,
            newsList: {
              ...prev.newsList,
              data: updatedNewsList
            }
          };
        }
        return prev;
      });
      
      return response;
    } catch (error) {
      console.error('Ошибка при обновлении лайка:', error);
      throw error;
    }
  }, []);
  
  // Функция для инвалидации кэша
  const invalidateCache = useCallback((cacheKey, itemId = null) => {
    if (itemId && cache[cacheKey] && typeof cache[cacheKey].data === 'object') {
      // Инвалидация для конкретного ID
      setCache(prev => {
        const newData = { ...prev[cacheKey].data };
        const newTimestamp = { ...prev[cacheKey].timestamp };
        const newLoading = { ...prev[cacheKey].loading };
        
        delete newData[itemId];
        delete newTimestamp[itemId];
        delete newLoading[itemId];
        
        return {
          ...prev,
          [cacheKey]: { 
            data: newData, 
            timestamp: newTimestamp, 
            loading: newLoading
          }
        };
      });
    } else {
      // Инвалидация для всего кэша
      setCache(prev => ({
        ...prev,
        [cacheKey]: { data: null, timestamp: null, loading: false }
      }));
    }
  }, [cache]);
  
  // Функция для обновления данных в кэше (оптимистичные обновления)
  const updateCacheData = useCallback((cacheKey, updateFunction, itemId = null) => {
    if (itemId) {
      setCache(prev => {
        const currentData = prev[cacheKey]?.data?.[itemId];
        if (!currentData) return prev;
        
        const updatedData = updateFunction(currentData);
        return {
          ...prev,
          [cacheKey]: {
            ...prev[cacheKey],
            data: {
              ...prev[cacheKey].data,
              [itemId]: updatedData
            }
          }
        };
      });
    } else {
      setCache(prev => {
        const currentData = prev[cacheKey]?.data;
        if (!currentData) return prev;
        
        const updatedData = updateFunction(currentData);
        return {
          ...prev,
          [cacheKey]: {
            ...prev[cacheKey],
            data: updatedData
          }
        };
      });
    }
  }, []);
  
  // Предзагрузка данных при авторизации
  useEffect(() => {
    if (isAuthenticated && user) {
      console.log('Предзагрузка данных пользователя...');
      
      // Предзагружаем баланс пользователя
      getUserBalance().catch(err => 
        console.warn('Ошибка предзагрузки баланса пользователя:', err)
      );
      
      // Предзагружаем друзей
      getFriends().catch(err => 
        console.warn('Ошибка предзагрузки друзей:', err)
      );
      
      // Предзагружаем статистику рефералов
      getReferralStats().catch(err => 
        console.warn('Ошибка предзагрузки статистики рефералов:', err)
      );
      
      // Предзагружаем бренды пользователя
      getUserBrands().catch(err => 
        console.warn('Ошибка предзагрузки брендов пользователя:', err)
      );

      // Предзагружаем новости
      getNewsList().catch(err => 
        console.warn('Ошибка предзагрузки новостей:', err)
      );
    }
  }, [isAuthenticated, user, getUserBalance, getFriends, getReferralStats, getUserBrands, getNewsList]);
  
  // Настройка фоновых обновлений
  useEffect(() => {
    if (!isAuthenticated) return;
    
    // Фоновое обновление баланса каждые 30 секунд
    intervals.current.userBalance = setInterval(() => {
      getUserBalance(true).catch(err => 
        console.warn('Ошибка фонового обновления баланса пользователя:', err)
      );
    }, 30 * 1000);
    
    // Фоновое обновление друзей каждые 2 минуты
    intervals.current.friends = setInterval(() => {
      getFriends(true).catch(err => 
        console.warn('Ошибка фонового обновления друзей:', err)
      );
    }, 2 * 60 * 1000);
    
    // Фоновое обновление статистики рефералов каждые 5 минут
    intervals.current.referralStats = setInterval(() => {
      getReferralStats(true).catch(err => 
        console.warn('Ошибка фонового обновления статистики рефералов:', err)
      );
    }, 5 * 60 * 1000);
    
    // Фоновое обновление брендов пользователя каждые 3 минуты
    intervals.current.userBrands = setInterval(() => {
      getUserBrands(true).catch(err => 
        console.warn('Ошибка фонового обновления брендов пользователя:', err)
      );
    }, 3 * 60 * 1000);

    // Фоновое обновление списка новостей каждые 5 минут
    intervals.current.newsList = setInterval(() => {
      getNewsList(10, 0, null, true).catch(err => 
        console.warn('Ошибка фонового обновления новостей:', err)
      );
    }, 5 * 60 * 1000);
    
    return () => {
      Object.values(intervals.current).forEach(clearInterval);
      intervals.current = {};
    };
  }, [isAuthenticated, getUserBalance, getFriends, getReferralStats, getUserBrands, getNewsList]);
  
  // Очистка кэша при выходе из системы
  useEffect(() => {
    if (!isAuthenticated) {
      setCache({
        friends: { data: null, timestamp: null, loading: false },
        referralStats: { data: null, timestamp: null, loading: false },
        allBrands: { data: null, timestamp: null, loading: false },
        userBrands: { data: null, timestamp: null, loading: false },
        brandDetails: { data: {}, timestamp: {}, loading: {} },
        newsList: { data: null, timestamp: null, loading: false },
        newsDetails: { data: {}, timestamp: {}, loading: {} },
        newsComments: { data: {}, timestamp: {}, loading: {} },
        userBalance: { data: null, timestamp: null, loading: false },
        referralLink: { data: null, timestamp: null, loading: false },
      });
    }
  }, [isAuthenticated]);
  
  const value = {
    // Функции получения данных
    getFriends,
    getReferralStats,
    getReferralLink,
    getAllBrands,
    getUserBrands,
    getBrandDetails,
    getNewsList,
    getNewsDetails,
    getNewsComments,
    getUserBalance,
    
    // Функции для работы с новостями
    addCommentAndUpdateCache,
    toggleNewsLikeAndUpdateCache,
    
    // Утилиты кэша
    invalidateCache,
    updateCacheData,
    isCacheValid,
    
    // Состояние загрузки
    isLoading: (cacheKey, itemId = null) => {
      if (itemId) {
        return cache[cacheKey]?.loading?.[itemId] || false;
      }
      return cache[cacheKey]?.loading || false;
    },
    
    // Получение кэшированных данных без запроса
    getCachedData: (cacheKey, itemId = null) => {
      if (itemId) {
        return cache[cacheKey]?.data?.[itemId] || null;
      }
      return cache[cacheKey]?.data || null;
    },
  };
  
  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData должен использоваться внутри DataProvider');
  }
  return context;
};