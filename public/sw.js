// IMPORTANT: قم بزيادة رقم الإصدار يدوياً مع كل نشرة أو تعديل مهم (مثلاً: v3، v4، v5...)
// لإجبار المتصفح على جلب نسخة الـ Service Worker الجديدة ومسح الكاش القديم تلقائياً.
const CACHE_NAME = 'shipgate-pwa-cache-v2';
const OFFLINE_URL = '/';

// Assets to precache on installation for offline fallback
const ASSETS_TO_CACHE = [
  '/',
  '/index.html',
  '/manifest.json',
  '/icon.svg',
  '/sitemap.xml'
];

// File patterns for Cache-first (static media/icons/fonts that rarely change)
const CACHE_FIRST_EXTENSIONS = /\.(?:png|jpe?g|gif|webp|ico|svg|woff2?|ttf|eot)$/i;

// File patterns for Network-first (HTML, JS, CSS)
const NETWORK_FIRST_EXTENSIONS = /\.(?:html|js|mjs|css)$/i;

// Install Event - Precache core shell and activate immediately
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('[Service Worker] Pre-caching offline assets:', CACHE_NAME);
        return cache.addAll(ASSETS_TO_CACHE);
      })
      .then(() => self.skipWaiting())
  );
});

// Activate Event - Clean up all old caches and claim clients immediately
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((cacheNames) =>
        Promise.all(
          cacheNames
            .filter((cacheName) => cacheName !== CACHE_NAME)
            .map((cacheName) => {
              console.log('[Service Worker] Clearing old cache:', cacheName);
              return caches.delete(cacheName);
            })
        )
      )
      .then(() => self.clients.claim())
  );
});

/**
 * Network-first strategy:
 * Always fetches the freshest copy from the network when online, updates the cache,
 * and falls back to the cached copy only when offline.
 */
async function networkFirst(request, { isNavigation = false } = {}) {
  try {
    const isSameOrigin = request.url.startsWith(self.location.origin);
    const networkResponse =
      request.mode !== 'navigate' && isSameOrigin
        ? await fetch(request, { cache: 'no-cache' })
        : await fetch(request);

    if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
      const cache = await caches.open(CACHE_NAME);
      cache.put(request, networkResponse.clone());
    }

    return networkResponse;
  } catch (error) {
    const cachedResponse = await caches.match(request);
    if (cachedResponse) {
      return cachedResponse;
    }

    if (isNavigation) {
      const offlineRoot = await caches.match(OFFLINE_URL);
      if (offlineRoot) return offlineRoot;

      const offlineHtml = await caches.match('/index.html');
      if (offlineHtml) return offlineHtml;
    }

    throw error;
  }
}

/**
 * Cache-first strategy:
 * Serves static images, icons, and fonts directly from cache for fast performance,
 * fetching and caching from the network if not yet cached.
 */
async function cacheFirst(request) {
  const cachedResponse = await caches.match(request);
  if (cachedResponse) {
    return cachedResponse;
  }

  const networkResponse = await fetch(request);
  if (
    networkResponse &&
    networkResponse.status === 200 &&
    (networkResponse.type === 'basic' || networkResponse.type === 'cors')
  ) {
    const cache = await caches.open(CACHE_NAME);
    cache.put(request, networkResponse.clone());
  }

  return networkResponse;
}

// Fetch Event
self.addEventListener('fetch', (event) => {
  // Only handle GET requests
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);

  // Ignore non-HTTP(S) schemes (e.g., chrome-extension://)
  if (!url.protocol.startsWith('http')) return;

  // Ignore API requests, Firestore, and Google APIs (handled directly via network/SDK)
  if (
    url.pathname.startsWith('/api') ||
    url.hostname.includes('firestore') ||
    url.hostname.includes('googleapis')
  ) {
    return;
  }

  // 1. Navigation / HTML requests -> Network-first
  if (
    event.request.mode === 'navigate' ||
    url.pathname === '/' ||
    url.pathname.endsWith('.html') ||
    (event.request.headers.get('accept') || '').includes('text/html')
  ) {
    event.respondWith(networkFirst(event.request, { isNavigation: true }));
    return;
  }

  // 2. Main JS and CSS files -> Network-first
  if (
    NETWORK_FIRST_EXTENSIONS.test(url.pathname) ||
    event.request.destination === 'script' ||
    event.request.destination === 'style'
  ) {
    event.respondWith(networkFirst(event.request));
    return;
  }

  // 3. Static images, icons, and fonts -> Cache-first
  if (
    CACHE_FIRST_EXTENSIONS.test(url.pathname) ||
    event.request.destination === 'image' ||
    event.request.destination === 'font'
  ) {
    event.respondWith(cacheFirst(event.request));
    return;
  }

  // 4. All other GET requests -> Network-first
  event.respondWith(networkFirst(event.request));
});
