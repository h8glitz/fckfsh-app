// Название и версия кеша
const CACHE_NAME = 'fckfsh-cache-v2'; // ← Обновлена версия для сброса кэша

// Ресурсы, которые должны быть закешированы при установке
const PRECACHE_URLS = [
  '/',
  '/index.html'
];

// Установка сервис-воркера
self.addEventListener('install', event => {
  console.log('Service Worker installing...');
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Service Worker: Caching basic files');
        return cache.addAll(PRECACHE_URLS);
      })
      .then(() => self.skipWaiting())
      .catch(error => {
        console.error('Service Worker: Ошибка при кешировании файлов:', error);
        // Даже если кеширование не удалось, продолжим установку
        return self.skipWaiting();
      })
  );
});

// Активация сервис-воркера
self.addEventListener('activate', event => {
  console.log('Service Worker activating...');
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            console.log('Service Worker: Clearing old cache', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Обработка запросов
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  
  // ❌ НЕ кэшируем API запросы - пропускаем их напрямую
  if (url.pathname.startsWith('/api/')) {
    console.log('⚡ [SW] Bypassing API request:', url.pathname);
    return; // Браузер обработает сам
  }
  
  // Пропускаем запросы, которые нельзя кешировать (POST, PUT и т.д.)
  if (event.request.method !== 'GET') {
    return;
  }
  
  // Стратегия Network First с последующим возвратом кеша при ошибке
  // Применяется ТОЛЬКО для статических ресурсов (HTML, CSS, JS, изображения)
  event.respondWith(
    fetch(event.request)
      .then(response => {
        // Кэшируем только статические ресурсы, НЕ API
        if (response.status === 200 && event.request.method === 'GET') {
          const responseToCache = response.clone();
          caches.open(CACHE_NAME)
            .then(cache => {
              cache.put(event.request, responseToCache);
            });
        }
        return response;
      })
      .catch(() => {
        // При ошибке сети, пытаемся вернуть из кеша
        return caches.match(event.request)
          .then(cachedResponse => {
            if (cachedResponse) {
              return cachedResponse;
            }
            
            // Если файл не найден в кеше, возвращаем резервный ответ для HTML
            if (event.request.headers.get('accept').includes('text/html')) {
              return caches.match('/index.html');
            }
            
            // Для других типов файлов возвращаем пустой ответ
            return new Response('Ресурс недоступен в офлайн режиме', {
              status: 503,
              statusText: 'Service Unavailable',
              headers: new Headers({
                'Content-Type': 'text/plain'
              })
            });
          });
      })
  );
}); 