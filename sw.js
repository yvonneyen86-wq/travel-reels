// Minimal offline cache so the app opens from the home screen without network.
const CACHE = 'travel-reels-v4';
const ASSETS = ['./', './index.html', './mediabunny-lite.js', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png', './qr.svg'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request, (e.request.mode === 'navigate' || /index\.html|sw\.js|manifest/.test(e.request.url)) ? { cache: 'no-store' } : undefined).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match(e.request).then((r) => r || caches.match('./index.html')))
  );
});
