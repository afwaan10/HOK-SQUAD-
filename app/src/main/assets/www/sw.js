const CACHE = 'hoksquad-v1';
const FILES = ['./', 'index.html', 'style.css', 'bracket.js', 'app.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))));
// Jaringan dulu agar versi baru langsung terpakai, cache saat offline
self.addEventListener('fetch', e => e.respondWith(
  fetch(e.request).then(r => {
    const copy = r.clone();
    if (r.ok && e.request.method === 'GET') caches.open(CACHE).then(c => c.put(e.request, copy));
    return r;
  }).catch(() => caches.match(e.request))
));
