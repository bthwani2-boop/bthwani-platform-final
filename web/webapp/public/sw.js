// Service Worker for PWA
// This is a basic service worker - can be enhanced later

const CACHE_NAME = 'bthwani-webapp-v1';
const urlsToCache = [
  '/',
  '/ar',
  '/en',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(urlsToCache))
  );
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // Return cached version or fetch from network
        return response || fetch(event.request);
      })
  );
});

