// Futura IA - Progressive Web App Service Worker (Network-First for HTML/Navigations)
const CACHE_NAME = 'futura-pwa-v18';

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll([
        '/',
        '/index.html',
        '/favicon-192x192.png',
        '/favicon-512x512.png',
        '/manifest.json',
        '/site.webmanifest'
      ]).catch((err) => console.warn('[SW Precache non-critical]', err));
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  // Let network handle API, external assets, and image generation calls directly
  if (
    event.request.url.includes('/api/') || 
    event.request.method !== 'GET' ||
    event.request.url.includes('ideogram.ai') ||
    event.request.url.includes('firebasestorage') ||
    event.request.url.includes('googleapis') ||
    event.request.url.includes('googletagmanager') ||
    event.request.url.includes('google-analytics')
  ) {
    return;
  }

  // 1. Navigation / HTML Requests: ALWAYS Network-First bypassing HTTP disk cache
  if (event.request.mode === 'navigate' || event.request.destination === 'document') {
    event.respondWith(
      fetch(event.request, { cache: 'no-store' })
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const responseClone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, responseClone));
          }
          return networkResponse;
        })
        .catch(() => caches.match('/index.html') || caches.match('/'))
    );
    return;
  }

  // 2. Static Assets (JS, CSS, Images): Network-First with cache fallback
  event.respondWith(
    fetch(event.request)
      .then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200 && event.request.url.startsWith(self.location.origin)) {
          const responseClone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, responseClone));
        }
        return networkResponse;
      })
      .catch(() => caches.match(event.request))
  );
});
