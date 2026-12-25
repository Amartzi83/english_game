// עבודה גם בלי אינטרנט. כשמעדכנים קבצים – מעלים את מספר הגרסה
const CACHE = 'mathgame-v17';
const FILES = ['./', 'index.html', 'css/style.css', 'js/util.js', 'js/app.js', 'js/topics/pi.js', 'js/topics/fractions.js', 'js/topics/decimals.js', 'js/topics/vertical.js', 'js/topics/word.js', 'js/topics/bignum.js', 'js/topics/fracprep.js', 'js/topics/roman.js', 'roman-sheet.html', 'js/scratchpad.js', 'js/calc.js', 'js/gate.js', 'icons/icon.svg', 'icons/icon-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
// קודם רשת (כדי לקבל נושאים חדשים), ואם אין – מהמטמון
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // no-cache: always asks the server for the newest version (the browser's own cache could show an old one for 10 minutes)
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => {
    if (r.ok && new URL(e.request.url).origin === location.origin) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); }
    return r;
  }).catch(() => caches.match(e.request)));
});
