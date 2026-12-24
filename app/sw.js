// Silver Penis app: works offline. Bump V when the app files change, and keep the ?v= numbers the same as in index.html.
const V = 'sp-app-v41';
const SHELL = ['./', './index.html', './games.js?v=4', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-180.png', './img/rooster.png', './img/rooster-l.png', './img/logo.png', './img/rikko.jpg', './img/sinret.jpg',
  '../sound.js?v=7', '../days.js?v=1', '../share.js?v=1', '../loyalty.js?v=6', '../pet.js?v=11', '../scores.js?v=3', '../round.js?v=5', '../almanac.js?v=1', '../radio.js?v=3'];
const PAGE = new URL('./', self.location).pathname;
const WAIT = 3500;   // on a slow connection the saved copy is shown after this long

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' }))).then(() => c.add('../news.json').catch(() => {}))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('sp-app-') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

// The newest copy when the network answers in time, otherwise the saved one. An error page is never saved and never shown in place of a saved copy.
async function newest(r, key) {
  const c = await caches.open(V), net = fetch(r).then(res => { if (res.ok) c.put(key, res.clone()); return res; });
  net.catch(() => {});
  const saved = await c.match(key); if (!saved) return net;
  const late = new Promise(ok => setTimeout(() => ok(saved), WAIT));
  return Promise.race([net.then(res => res.ok ? res : saved, () => saved), late]);
}

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url), own = u.origin === self.location.origin;
  if (own && u.pathname.endsWith('/news.json')) { e.respondWith(newest(r, '../news.json')); return; }
  if (r.mode === 'navigate') {
    if (own && (u.pathname === PAGE || u.pathname === PAGE + 'index.html')) e.respondWith(newest(r, './'));
    return;
  }
  // Songs, films and anything from other sites (except fonts) go straight to the network.
  const fonts = u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com';
  if (!fonts && (!own || /\.(mp3|mp4)$/i.test(u.pathname))) return;
  // App files and fonts: from the saved copy at once. Numbered files never change, the others are refreshed in the background.
  e.respondWith(caches.match(r).then(hit => {
    if (hit && (fonts || u.searchParams.has('v'))) return hit;
    const net = fetch(r).then(res => { if (res.ok || res.type === 'opaque') { const c = res.clone(); caches.open(V).then(x => x.put(r, c)); } return res; });
    if (!hit) return net;
    net.catch(() => {}); return hit;
  }));
});
