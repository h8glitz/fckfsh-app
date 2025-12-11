/**
 * Middleware для предотвращения дублирования запросов
 * Блокирует идентичные запросы в течение короткого времени
 */

const crypto = require('crypto');
const logger = require('../../../config/winston');

// Храним информацию о запросах: { timestamp, promise?, statusCode?, body? }
const processingRequests = new Map();

// Очистка старых записей каждые 10 секунд
setInterval(() => {
  const now = Date.now();
  for (const [hash, data] of processingRequests.entries()) {
    const timestamp = data.timestamp || data;
    const age = now - timestamp;
    if (age > 10000) {
      processingRequests.delete(hash);
    }
  }
}, 10000);

/**
 * Создает уникальный ключ для запроса на основе:
 * - Idempotency-Key из заголовков (если есть)
 * - ИЛИ хеш из userId + URL + body
 */
function generateRequestHash(req) {
  // ПРИОРИТЕТ 1: Idempotency-Key из заголовков
  const idempotencyKey = req.headers['idempotency-key'];
  if (idempotencyKey) {
    return `idem_${idempotencyKey}`;
  }

  // ПРИОРИТЕТ 2: requestId из body (для обратной совместимости)
  if (req.body && req.body.requestId) {
    return `rid_${req.body.requestId}`;
  }

  // ПРИОРИТЕТ 3: Генерируем хеш
  const userId = req.user?.id || 'anonymous';
  const url = req.originalUrl || req.url;
  const method = req.method;

  let bodyStr = '';
  if (method === 'POST' || method === 'PUT') {
    const bodyForHash = { ...req.body };
    delete bodyForHash.requestId;
    bodyStr = JSON.stringify(bodyForHash);
  }

  const data = `${userId}_${method}_${url}_${bodyStr}`;
  return crypto.createHash('md5').update(data).digest('hex');
}

/**
 * Middleware для дедупликации запросов
 * Если запрос завершился - возвращает кешированный результат
 * Если запрос в процессе - ЖДЕТ его завершения и возвращает тот же результат
 */
module.exports = function deduplicateMiddleware(req, res, next) {
  const hash = generateRequestHash(req);
  const now = Date.now();

  const existing = processingRequests.get(hash);

  if (existing) {
    // Если запрос уже завершился - возвращаем кешированный результат
    if (existing.statusCode && existing.body) {
      const age = now - existing.timestamp;
      logger.info(
        `[deduplicateMiddleware] ✅ Returning cached result (${age}ms, status: ${existing.statusCode})`
      );
      return res.status(existing.statusCode).json(existing.body);
    }

    // Если запрос в процессе - ЖДЕМ его завершения
    if (existing.promise) {
      const age = now - existing.timestamp;
      logger.info(
        `[deduplicateMiddleware] ⏳ Duplicate detected (${age}ms), waiting for result...`
      );

      existing.promise
        .then((result) => {
          logger.info(
            `[deduplicateMiddleware] ✅ Returning result from first request (status: ${result.statusCode})`
          );
          res.status(result.statusCode).json(result.body);
        })
        .catch((err) => {
          logger.error('[deduplicateMiddleware] ❌ Error waiting for first request:', err);
          res.status(500).json({ message: 'Internal server error' });
        });

      return; // Не вызываем next(), ждем Promise
    }
  }

  // Создаем Promise для хранения результата
  let resolvePromise;
  let rejectPromise;
  const promise = new Promise((resolve, reject) => {
    resolvePromise = resolve;
    rejectPromise = reject;
  });

  // Регистрируем новый запрос
  processingRequests.set(hash, {
    timestamp: now,
    promise: promise,
    resolve: resolvePromise,
    reject: rejectPromise,
  });

  // После завершения сохраняем результат и резолвим Promise
  const originalSend = res.send;
  res.send = function (data) {
    try {
      const body = typeof data === 'string' ? JSON.parse(data) : data;
      const result = {
        timestamp: Date.now(),
        statusCode: res.statusCode,
        body: body,
      };

      // Резолвим Promise для ожидающих запросов (ПЕРЕД обновлением кеша)
      if (resolvePromise) {
        resolvePromise(result);
      }

      // Обновляем кеш
      processingRequests.set(hash, result);

      logger.info(`[deduplicateMiddleware] ✅ Result cached (status: ${res.statusCode})`);
    } catch (e) {
      logger.error('[deduplicateMiddleware] ❌ Error caching result:', e);
      processingRequests.delete(hash);
      if (rejectPromise) {
        rejectPromise(e);
      }
    }
    return originalSend.call(this, data);
  };

  next();
};
