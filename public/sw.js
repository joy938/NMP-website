const CACHE_NAME = 'nmp-offline-v10';
const OFFLINE_URL = '/offline-game.html';

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.add(OFFLINE_URL))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.mode !== 'navigate') return;

  const reqUrl = new URL(event.request.url);
  if (reqUrl.pathname === OFFLINE_URL) {
    event.respondWith(
      caches.match(OFFLINE_URL, { ignoreSearch: true }).then((cached) => {
        const networkFetch = fetch(event.request)
          .then((res) => {
            if (res && res.ok) {
              const copy = res.clone();
              caches.open(CACHE_NAME).then((c) => c.put(OFFLINE_URL, copy));
            }
            return res;
          })
          .catch(() => null);
        return cached || networkFetch;
      })
    );
    return;
  }

  event.respondWith(
    fetch(event.request).catch(() =>
      caches.match(OFFLINE_URL, { ignoreSearch: true })
    )
  );
});