// Lets the installed app open offline, and picks up new versions of the game when online.
const CACHE = 'english-game-v10';
const CORE = ['./', './index.html', './conversations/pizza.js', './conversations/lunapark.js', './conversations/pool.js', './conversations/candy.js', './conversations/supermarket.js', './conversations/doctor.js', './conversations/school.js', './conversations/lost.js', './conversations/restaurant.js', './conversations/airport.js', './conversations/zoo.js', './conversations/birthday.js', './conversations/clothes.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  // The game page: newest version when online, the saved copy when offline.
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req, { cache: 'no-cache' })
        .then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put('./index.html', copy)); return res; })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }
  // The game's own files (like conversations): newest when online, saved copy when offline.
  if (new URL(req.url).origin === location.origin) {
    e.respondWith(fetch(req, { cache: 'no-cache' }).then(res => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return res; }).catch(() => caches.match(req)));
    return;
  }
  // Fonts: saved copy first.
  e.respondWith(
    caches.match(req).then(hit => hit || fetch(req).then(res => {
      if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }))
  );
});
