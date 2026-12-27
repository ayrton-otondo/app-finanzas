// Service worker: lets the installed web app open without internet.
// scripts/pwa.mjs fills in VERSION and FILES for each build.
const VERSION = '__VERSION__';
const FILES = __FILES__;
const CACHE = `gastos-${VERSION}`;
const ROOT = new URL('./', self.location).href;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(FILES.map((file) => new Request(new URL(file, ROOT), { cache: 'no-cache' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith('gastos-') && key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

/** Newest page when there is a connection, the saved one when it fails or takes over 3 seconds. */
async function page() {
  const saved = await caches.match(ROOT);
  const latest = fetch(ROOT, { cache: 'no-cache' });
  if (!saved) return latest;
  const timeout = new Promise((resolve) => setTimeout(resolve, 3000, saved));
  return Promise.race([latest.then((response) => (response.ok ? response : saved)).catch(() => saved), timeout]);
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(ROOT)) return;
  if (request.mode === 'navigate') event.respondWith(page());
  else event.respondWith(caches.match(request).then((saved) => saved ?? fetch(request)));
});
