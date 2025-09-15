/**
 * Утилита для стандартизации успешных ответов API
 * @param {Object} res - объект ответа Express
 * @param {*} data - данные для отправки
 * @param {string} message - сообщение (опционально)
 * @param {number} statusCode - код статуса (по умолчанию 200)
 */
const success = (res, data = null, message = 'Успешно', statusCode = 200) => {
  const response = {
    success: true,
    message,
    data
  };

  // Если data является объектом с пагинацией, добавляем мета-информацию
  if (data && typeof data === 'object' && data.totalCount !== undefined) {
    response.meta = {
      totalCount: data.totalCount,
      limit: data.limit,
      offset: data.offset,
      totalPages: data.totalPages,
      currentPage: data.currentPage
    };
    
    // Переносим основные данные в data
    response.data = data.items || data.rows || data.news || data.data;
  }

  return res.status(statusCode).json(response);
};

/**
 * Утилита для отправки данных с пагинацией
 * @param {Object} res - объект ответа Express
 * @param {Array} items - массив элементов
 * @param {number} totalCount - общее количество элементов
 * @param {number} limit - лимит на страницу
 * @param {number} offset - смещение
 * @param {string} message - сообщение
 */
const successWithPagination = (res, items, totalCount, limit, offset, message = 'Данные получены успешно') => {
  const totalPages = Math.ceil(totalCount / limit);
  const currentPage = Math.floor(offset / limit) + 1;

  return res.status(200).json({
    success: true,
    message,
    data: items,
    meta: {
      totalCount,
      totalPages,
      currentPage,
      limit: parseInt(limit),
      offset: parseInt(offset)
    }
  });
};

/**
 * Утилита для отправки простого успешного ответа без данных
 * @param {Object} res - объект ответа Express
 * @param {string} message - сообщение
 * @param {number} statusCode - код статуса
 */
const successMessage = (res, message = 'Операция выполнена успешно', statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    message
  });
};

module.exports = {
  success,
  successWithPagination,
  successMessage
};