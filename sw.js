// Guarda el juego para usarlo sin internet. Con internet busca primero la versión nueva.
const V = 'poker-3fd27a5943', CORE = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url), page = r.mode === 'navigate' || u.pathname.endsWith('/index.html');
  if (page) { // la página: red primero, copia guardada si no hay conexión
    e.respondWith(fetch(u.href, { cache: 'no-store', credentials: 'same-origin' }).then(res => { if (res.ok) { const c = res.clone(); caches.open(V).then(x => x.put('index.html', c)); } return res; }).catch(() => caches.match('index.html')));
    return;
  }
  // iconos y tipografías: copia guardada primero
  e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => { if (res.ok || res.type === 'opaque') { const c = res.clone(); caches.open(V).then(x => x.put(r, c)); } return res; })));
});
