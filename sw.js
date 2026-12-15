// Bump CACHE_NAME on every release so old caches are cleared on activate.
const CACHE_NAME = 'isha-sannidhi-v1.0.4';
const ASSETS = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './manifest.json',
  './images/sadhguru_portrait.webp',
  './images/ic_launcher.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((k) => {
          if (k !== CACHE_NAME) return caches.delete(k);
        })
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  // Let audio stream directly via Range requests; never cache version.json
  if (req.method !== 'GET' || req.url.includes('/audio/') || req.url.includes('version.json')) {
    return;
  }
  // Network-first: devices pick up every new commit to main as soon as they are
  // online, and fall back to the cached copy when offline.
  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok && new URL(req.url).origin === self.location.origin) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }).then((res) => res || caches.match('./index.html')))
  );
});
