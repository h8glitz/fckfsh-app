const config = require('../../../config/config');

/**
 * Формирует полный URL на основе базового URL API и переданного пути
 * @param {string} path - Относительный путь (например, '/api/users')
 * @returns {string} - Полный URL (например, 'https://asdajfjasdasldal.ru/api/users')
 */
const getApiUrl = (path) => {
  const baseUrl = config.api.baseUrl;
  // Убеждаемся, что путь начинается со слеша
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${baseUrl}${normalizedPath}`;
};

/**
 * Формирует полный URL для изображений и других медиа-файлов
 * @param {string} imagePath - Путь к изображению
 * @returns {string} - Полный URL изображения
 */
const getImageUrl = (imagePath) => {
  if (!imagePath) return null;
  
  const baseUrl = config.api.baseUrl;
  
  if (imagePath.startsWith('http')) {
    // Если это уже полный URL, оставляем как есть
    return imagePath;
  } else if (imagePath.startsWith('/uploads/')) {
    // Если путь уже содержит /uploads/, просто добавляем хост
    return `${baseUrl}${imagePath}`;
  } else if (imagePath.startsWith('/news/')) {
    // Если путь начинается с /news/, добавляем /uploads перед ним
    return `${baseUrl}/uploads${imagePath}`;
  } else {
    // Для других форматов путей просто добавляем хост
    return `${baseUrl}${imagePath}`;
  }
};

/**
 * Получает базовый URL домена
 * @returns {string} - Базовый URL (например, 'https://asdajfjasdasldal.ru')
 */
const getBaseUrl = () => {
  return config.api.baseUrl;
};

module.exports = {
  getApiUrl,
  getImageUrl,
  getBaseUrl,
};
