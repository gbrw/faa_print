const PREFIX = 'alfajr-print-' + self.registration.scope + '-';
const CACHE = PREFIX + 'original-background-v2';
const FILES = ["index.html", "pwa.js", "manifest.webmanifest", "icon.ico", "icon.png", "icon-192.png", "icon-512.png"].map(path => new URL(path, self.registration.scope).href);
const BACKGROUND = new URL('alfajr.PNG', self.registration.scope).href;
const HOME = new URL('index.html', self.registration.scope).href;
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES.map(url => new Request(url, {cache:'reload'}))).then(async () => { try { await cache.add(new Request(BACKGROUND, {cache:'reload'})); } catch (_) {} })).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith(PREFIX) && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (request.mode === 'navigate' && url.href.startsWith(self.registration.scope)) {
    event.respondWith(fetch(request).catch(async () => (await caches.open(CACHE)).match(HOME))); return;
  }
  if (url.href === BACKGROUND) {
    event.respondWith(caches.open(CACHE).then(async cache => {
      try { const response = await fetch(request, {cache:'no-cache'}); if (response.ok) { await cache.put(request, response.clone()); return response; } return (await cache.match(request)) || response; }
      catch (error) { const hit = await cache.match(request); if (hit) return hit; throw error; }
    })); return;
  }
  if (FILES.includes(url.href)) {
    event.respondWith(caches.open(CACHE).then(async cache => (await cache.match(request)) || fetch(request))); return;
  }
  // Optional Google Fonts: keep successful downloads available offline; fallback fonts remain usable.
  if (['https://fonts.googleapis.com','https://fonts.gstatic.com'].includes(url.origin)) {
    event.respondWith(caches.open(CACHE).then(async cache => {
      const hit = await cache.match(request); if (hit) return hit;
      const response = await fetch(request); if (response.ok || response.type === 'opaque') await cache.put(request, response.clone()); return response;
    }));
  }
});
