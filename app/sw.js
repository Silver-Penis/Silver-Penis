// Silver Penis app: works offline. Bump V when the app files change.
const V = 'sp-app-v28';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-180.png', './img/rooster.png', './img/rooster-l.png', './img/logo.png', './img/rikko.jpg', './img/sinret.jpg', '../sound.js?v=4', '../loyalty.js?v=3', '../pet.js?v=5', '../scores.js?v=1', '../round.js?v=4'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('sp-app-') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  // News: fresh when online, last copy when offline.
  if (u.pathname.endsWith('/news.json')) {
    e.respondWith(fetch(r).then(res => { const c = res.clone(); caches.open(V).then(x => x.put(r, c)); return res; }).catch(() => caches.match(r)));
    return;
  }
  // Songs, films and anything from other sites (except fonts) go straight to the network.
  const fonts = u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com';
  if (!fonts && (u.origin !== location.origin || /\.(mp3|mp4)$/i.test(u.pathname))) return;
  // The app page itself: newest copy when online, saved copy when offline.
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then(res => { const c = res.clone(); caches.open(V).then(x => x.put('./', c)); return res; }).catch(() => caches.match('./')));
    return;
  }
  // App files and fonts: answer from the cache at once, refresh it in the background.
  e.respondWith(caches.match(r, {ignoreSearch: r.mode === 'navigate'}).then(hit => {
    const net = fetch(r).then(res => { if (res && (res.ok || res.type === 'opaque')) { const c = res.clone(); caches.open(V).then(x => x.put(r, c)); } return res; }).catch(() => hit || (r.mode === 'navigate' ? caches.match('./') : Response.error()));
    return hit || net;
  }));
});
