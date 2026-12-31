// Tuppen, the app of the band Silver Penis: works offline. Bump V when the app files change, and keep the ?v= numbers the same as in index.html.
const V = 'sp-app-v83';
const SHELL = ['./', './index.html', './band.js?v=7', './games.js?v=9', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-180.png', './img/rooster.png', './img/rooster-l.png', './img/tuppen.png', './img/rikko.jpg', './img/sinret.jpg', './img/foil.webp', './img/rooster-xl.webp', './img/band/rikko-idle.webp', './img/band/rikko-wave.webp', './img/band/rikko-play.webp', './img/band/rikko-head.webp', './img/band/rikko-mini.webp', './img/band/sinret-idle.webp', './img/band/sinret-wave.webp', './img/band/sinret-play.webp', './img/band/sinret-head.webp', './img/band/sinret-mini.webp', './img/band/box.webp',
  '../guard.js?v=7', '../fonts/fonts.css?v=1', '../fonts/montserrat-800.woff2', '../fonts/montserrat-900.woff2', '../fonts/jost-400.woff2', '../fonts/jost-500.woff2', '../fonts/jost-700.woff2',
  '../sound.js?v=14', '../days.js?v=1', '../share.js?v=2', '../fly.js?v=3', '../flight.js?v=3', '../loyalty.js?v=13', '../pet.js?v=18', '../scores.js?v=7', '../round.js?v=7', '../almanac.js?v=4', '../radio.js?v=18', '../volunteers.js?v=13', '../testers.js?v=1', '../nyar.js?v=3', '../slop.js?v=1', '../media/mind-slop-lift.webp'];
const PAGE = new URL('./', self.location).pathname;
const WAIT = 3500;   // on a slow connection the saved copy is shown after this long

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' }))).then(() => c.add('../news.json').catch(() => {}))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('sp-app-') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

// The newest copy when the network answers in time, otherwise the saved one. An error page is never saved and never shown in place of a saved copy.
async function newest(net, key) {
  const c = await caches.open(V), saved = await c.match(key); if (!saved) return net;
  const late = new Promise(ok => setTimeout(() => ok(saved), WAIT));
  return Promise.race([net.then(res => res.ok ? res : saved, () => saved), late]);
}

// The page comes as a whole version or not at all: it is shown and saved only when every numbered file it asks for is saved too.
// If the line is cut halfway through an update, the app still opens as the version before, which is complete.
async function whole(net) {
  const res = await net; if (!res.ok) throw 0;
  const page = res.clone(), html = await res.clone().text(), c = await caches.open(V);
  const need = [...new Set([...html.matchAll(/(?:src|href)="([^"]+\?v=\d+)"/g)].map(m => new URL(m[1], self.location).href))]; if (!need.length) throw 0;
  await Promise.all(need.map(async u => { if (await c.match(u)) return; const f = await fetch(u); if (!f.ok) throw 0; await c.put(u, f); }));
  await c.put('./', page); return res;
}
async function show(net, done) {
  const c = await caches.open(V), saved = await c.match('./'); if (!saved) return net;
  return Promise.race([done.catch(() => saved), new Promise(ok => setTimeout(() => ok(saved), WAIT))]);
}

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url), own = u.origin === self.location.origin;
  if (own && u.pathname.endsWith('/news.json')) {
    const net = fetch(r), kept = net.then(res => { if (!res.ok) return; const copy = res.clone(); return caches.open(V).then(c => c.put('../news.json', copy)); });
    e.waitUntil(kept.catch(() => {})); e.respondWith(newest(net, '../news.json')); return;
  }
  if (r.mode === 'navigate') {
    if (own && (u.pathname === PAGE || u.pathname === PAGE + 'index.html')) { const net = fetch(r), done = whole(net); e.waitUntil(done.catch(() => {})); e.respondWith(show(net, done)); }
    return;
  }
  // Songs, films and anything from other sites go straight to the network. The camera's large files too: volunteers.js keeps those itself ('sp-foil'), so that a new version of the app does not fetch 10 MB again.
  if (!own || /\.(mp3|mp4|wasm|tflite)$/i.test(u.pathname)) return;
  // App files and fonts: from the saved copy at once. Numbered files and fonts never change, the others are refreshed in the background.
  e.respondWith(caches.match(r).then(hit => {
    if (hit && (u.searchParams.has('v') || /\.woff2$/.test(u.pathname))) return hit;
    const net = fetch(r).then(res => { if (res.ok || res.type === 'opaque') { const c = res.clone(); caches.open(V).then(x => x.put(r, c)); } return res; });
    if (!hit) return net;
    net.catch(() => {}); return hit;
  }));
});
