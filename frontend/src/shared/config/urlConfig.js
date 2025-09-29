// URL конфигурация
const isDev = import.meta.env.DEV;

// Получаем домен только из переменных окружения
const domain = import.meta.env.DOMAIN || 
               import.meta.env.VITE_API_BASE_URL?.replace(/^https?:\/\//, '');

// Базовый URL домена - всегда с https://
// Если домен не задан, используем пустой путь (относительный URL)
export const BASE_URL = domain ? `https://${domain}` : '';

// Базовый URL API
export const API_BASE_URL = isDev ? 
  '/api' : // В режиме разработки используем относительный путь для прокси
  `${BASE_URL}${import.meta.env.VITE_API_ENDPOINT || '/api'}`;

// Функция для формирования полного URL изображения
export const getImageUrl = (imagePath) => {
  if (!imagePath) return "/static/images/news-example.jpg";
  
  if (imagePath.startsWith('http')) {
    // Если это уже полный URL, оставляем как есть
    return imagePath;
  } else if (imagePath.startsWith('/uploads/')) {
    // Если путь уже содержит /uploads/, просто добавляем хост
    return `${BASE_URL}${imagePath}`;
  } else if (imagePath.startsWith('/news/')) {
    // Если путь начинается с /news/, добавляем /uploads перед ним
    return `${BASE_URL}/uploads${imagePath}`;
  } else {
    // Для других форматов путей просто добавляем хост
    return `${BASE_URL}${imagePath}`;
  }
};

export default {
  API_BASE_URL,
  BASE_URL,
  getImageUrl
}; 