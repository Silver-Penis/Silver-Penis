// The app without internet: an update arrives as a whole version or not at all. Run: node tests/sw-test.js
const fs = require('fs'), path = require('path'), vm = require('vm');
const src = fs.readFileSync(path.join(__dirname, '../app/sw.js'), 'utf8').replace(/const WAIT = \d+/, 'const WAIT = 40');
const V = src.match(/const V = '([^']+)'/)[1], SHELL = eval(src.match(/const SHELL = (\[[\s\S]*?\]);/)[1]);
let n = 0, bad = 0; const ok = (c, t) => { n++; if (!c) { bad++; console.log('FAIL', t); } };
const AT = 'https://x.test/Silver-Penis/app/sw.js', abs = u => new URL(u, AT).href;

function world(net) {
  const stores = new Map(), on = {}, asked = [];
  const cache = name => { if (!stores.has(name)) stores.set(name, new Map()); const m = stores.get(name), key = r => abs(r.url || r);
    return { match: async r => { const h = m.get(key(r)); return h && h.clone(); }, put: async (r, res) => { m.set(key(r), res); },
      add: async r => { const res = await fetch(r); if (!res.ok) throw 0; m.set(key(r), res); }, addAll: async function (l) { await Promise.all(l.map(x => this.add(x))); } }; };
  const caches = { open: async k => cache(k), keys: async () => [...stores.keys()], delete: async k => stores.delete(k), match: async r => { for (const k of stores.keys()) { const h = await cache(k).match(r); if (h) return h; } } };
  const fetch = async r => { const u = abs(r.url || r); asked.push(u); const a = await net(u); return a instanceof Response ? a : new Response(a, { status: 200 }); };
  class Request { constructor(u) { this.url = abs(u); } }
  const self = { location: new URL(AT), addEventListener: (t, f) => { on[t] = f; }, skipWaiting: async () => {}, clients: { claim: async () => {} } };
  vm.runInNewContext(src, { self, caches, fetch, Request, URL, Promise, setTimeout, console });
  const fire = async (t, more = {}) => { const w = []; let r; on[t]({ waitUntil: p => w.push(p), respondWith: p => { r = p; }, ...more }); const res = r && await r.catch(() => null); return { res, rest: Promise.all(w), handled: !!r }; };
  return { fire, stores, asked, get: (u, mode = 'no-cors') => fire('fetch', { request: { url: abs(u), method: 'GET', mode } }) };
}
const text = async a => a.res ? a.res.text() : null;
const page = k => `<!-- ${k} --><link href="../fonts/fonts.css?v=${k}"><script src="../pet.js?v=${k}"></script><script src="games.js?v=${k}"></script>`;

(async () => {
  let now = 1, lost = () => false, wait = () => 0;
  const net = async u => { const w = wait(u); if (w) await new Promise(k => setTimeout(k, w)); if (lost(u)) throw new Error('no line'); if (/\/app\/(index\.html)?(\?.*)?$/.test(u)) return page(now); if (/gone/.test(u)) return new Response('no', { status: 404 }); return 'file ' + u.split('/').pop() + ' of ' + now; };
  const w = world(net), saved = async u => { const h = w.stores.get(V).get(abs(u)); return h && h.clone().text(); };
  await (await w.fire('install')).rest; await (await w.fire('activate')).rest;
  ok(w.stores.get(V).size >= SHELL.length, 'everything on the list is saved');

  let a = await w.get('./', 'navigate'); ok(await text(a) === page(1), 'the page'); await a.rest;
  now = 2; lost = u => /games\.js/.test(u); a = await w.get('./', 'navigate'); ok(await text(a) === page(1), 'a file is lost: the version before is shown'); await a.rest; ok(await saved('./') === page(1), 'and it stays saved');
  lost = () => true; a = await w.get('./?go=catch', 'navigate'); ok(await text(a) === page(1), 'no internet: the saved page, shortcuts too'); await a.rest;
  a = await w.get('../pet.js?v=1'); ok(/pet\.js\?v=1/.test(await text(a)), 'no internet: the saved files');
  lost = () => false; wait = u => /games\.js\?v=2/.test(u) ? 120 : 0; a = await w.get('./', 'navigate'); ok(await text(a) === page(1), 'a slow line: the version before is shown'); await a.rest; ok(await saved('./') === page(2), 'and the new one is ready for next time');
  wait = () => 0; w.asked.length = 0; a = await w.get('./index.html', 'navigate'); ok(await text(a) === page(2), 'the new version'); await a.rest; ok(w.asked.length === 1, 'nothing is fetched twice');
  lost = () => true; a = await w.get('../pet.js?v=2'); ok(/pet\.js\?v=2/.test(await text(a)), 'the files of the new version came along'); a = await w.get('./', 'navigate'); ok(await text(a) === page(2), 'and it opens without internet'); await a.rest;
  lost = () => false; const real = page(2); now = 2;
  const w2 = world(async u => /\/app\/$/.test(u) ? new Response('error', { status: 500 }) : 'x'); w2.stores.set(V, new Map([[abs('./'), new Response(real)]])); a = await w2.get('./', 'navigate'); ok(await text(a) === real, 'an error page is never shown in place of the saved page'); await a.rest; ok(await w2.stores.get(V).get(abs('./')).clone().text() === real, 'and never saved');
  const w3 = world(async () => '<h1>Log in to the hotel wifi</h1>'); w3.stores.set(V, new Map([[abs('./'), new Response(real)]])); a = await w3.get('./', 'navigate'); ok(await text(a) === real, 'a page that is not the app is not shown'); await a.rest;
  const w4 = world(net); a = await w4.get('./', 'navigate'); ok(await text(a) === page(2), 'nothing saved yet: the page as it comes'); await a.rest;
  a = await w.get('../news.json'); await text(a); await a.rest; now = 3; a = await w.get('../news.json'); ok(/of 3/.test(await text(a)), 'the newest news'); await a.rest; lost = () => true; a = await w.get('../news.json'); ok(/of 3/.test(await text(a)), 'the saved news'); await a.rest;
  for (const u of ['../media/mind-blast.mp3', '../media/x.mp4', 'https://i.ytimg.com/vi/a/b.jpg', 'https://firestore.googleapis.com/x']) ok(!(await w.get(u)).handled, 'left alone: ' + u);
  ok(!(await w.get('../', 'navigate')).handled && !(await w.get('../sv/', 'navigate')).handled, 'the website is left alone');
  console.log(bad ? `${bad} of ${n} failed` : `all ${n} passed`); process.exit(bad ? 1 : 0);
})();
