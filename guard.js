/* The Institute's caretaker. Loaded before everything else, on the website and in the app, so that nothing small can bring down anything big.
   1. Storage. If a browser refuses to keep anything (blocked, or full), a copy in memory takes over, and the visit still works.
   2. Records. Everything the site keeps on a device is checked when the page opens. Damaged parts are repaired, and what cannot be repaired is
      set aside ('sp-set-aside'), never thrown away. A record in good order is not touched: tests/guard-test.js makes sure of it.
   3. SPGuard.run(name, fn, el)   runs one part of the page. If it fails, the rest carries on, and el says politely that it is closed.
   4. Pictures that never arrive are replaced by the rooster.
   5. SPBack.open(close)          the phone's Back button closes what lies on top (a game, the camera, a medal) instead of leaving the page.
   6. SPCount(path, title)        the visitor counter (GoatCounter, anonymous, no cookies). Without a path it counts the page itself.
   New kinds of records: add them to RULES, and to the test. */
(function () {
  const now = () => Date.now(), DAY = 864e5, OPENED = Date.UTC(2026, 11, 20);     // nobody had a rooster before the Institute opened
  const pad = n => String(n).padStart(2, '0'), ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, on = n => ymd(new Date(now() + n * DAY));

  // ---- 1. Storage
  let real = null, refused = false;
  try { real = window.localStorage; real.setItem('sp-probe', '1'); real.removeItem('sp-probe'); } catch (e) { refused = true; }
  if (refused || !real) {
    const mem = new Map(), old = k => { try { return real ? real.getItem(k) : null; } catch (e) { return null; } };
    const box = {
      getItem: k => mem.has(String(k)) ? mem.get(String(k)) : old(k), setItem(k, v) { mem.set(String(k), String(v)); }, removeItem(k) { mem.set(String(k), null); },
      clear() { mem.clear(); }, key: i => [...mem.keys()][i] || null, get length() { return mem.size; }
    };
    try { Object.defineProperty(window, 'localStorage', { configurable: true, get: () => box }); } catch (e) {}
  }

  // ---- 2. Records. Each rule gets the parsed value and gives back a sound one, or undefined when there is nothing left to save.
  const obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : null;
  const num = (v, lo, hi, d) => { if (typeof v === 'string' && v.trim()) v = +v; return typeof v === 'number' && isFinite(v) ? Math.max(lo, Math.min(hi, v)) : d; };
  const int = (v, lo, hi, d) => { const n = num(v, lo, hi, NaN); return isNaN(n) ? d : Math.round(n); };
  const isDay = v => typeof v === 'string' && /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(v);
  const each = (o, f) => { const r = {}; if (obj(o)) for (const k of Object.keys(o)) { const v = f(o[k], k); if (v !== undefined) r[k] = v; } return r; };
  const set = (o, k, v) => { if (v === undefined) delete o[k]; else o[k] = v; };
  const days = f => v => obj(v) ? each(v, (x, k) => isDay(k) ? f(x) : undefined) : undefined;
  const best = hi => v => int(v, 0, hi, undefined);
  const uniq = f => v => Array.isArray(v) ? [...new Set(v.filter(f))] : undefined;

  function loyal(v) {
    if (!obj(v)) return undefined;
    // A date in the future comes from a phone whose clock was wrong for a while. Without this the streak would stand still until that day arrived.
    v.s = each(v.s, x => { if (!obj(x) || !isDay(x.last)) return undefined; x.cur = int(x.cur, 0, 1e5, 1); x.best = Math.max(x.cur, int(x.best, 0, 1e5, 0)); if (x.last > on(1.5)) x.last = on(-1); return x; });
    v.b = each(v.b, x => isDay(x) ? x : x ? on(0) : undefined);                       // a medal is never taken back, only its date is mended
    v.played = Array.isArray(v.played) ? v.played.filter(x => typeof x === 'string') : [];
    if ('kn' in v) set(v, 'kn', int(v.kn, 0, 2, undefined)); if ('kv' in v) set(v, 'kv', int(v.kv, 0, 7, undefined));
    if ('kd' in v) v.kd = each(v.kd, (x, k) => isDay(k) && x ? 1 : undefined);
    return v;
  }
  function half(v) {                                                                   // a round that is walked, or half walked
    if (!obj(v)) return undefined;
    if ('g' in v) set(v, 'g', typeof v.g === 'string' && /^[bpr-]*$/.test(v.g) ? v.g : undefined);
    if ('p' in v && !(Array.isArray(v.p) && v.p.length && v.p.every(c => Number.isInteger(c) && c >= 0 && c < 400) && new Set(v.p).size === v.p.length)) ['p', 't', 'h', 'b'].forEach(k => delete v[k]);
    if ('p' in v) { v.t = int(v.t, 0, 9e8, 0); v.h = int(v.h, 0, 1e3, 0); v.b = int(v.b, 0, 1e5, 0); }
    return v;
  }
  function pet(v) {
    if (!obj(v)) return undefined;
    const n = now(), before = x => x < OPENED && n > OPENED; v.t = num(v.t, 0, 9e15, n); if (v.t > n + DAY || before(v.t)) v.t = n;   // the clock was wrong when he was last seen
    v.food = num(v.food, 0, 100, 80); v.water = num(v.water, 0, 100, 80); v.mood = num(v.mood, 0, 100, 60);
    v.born = num(v.born, 0, 9e15, Math.min(v.t, n)); if (v.born > n || before(v.born)) v.born = Math.min(v.t, n);
    if ('shine' in v) set(v, 'shine', num(v.shine, 0, 100, undefined)); if ('bond' in v) set(v, 'bond', num(v.bond, 0, 1e5, undefined));
    if ('total' in v) set(v, 'total', num(v.total, 0, 1e7, undefined)); if ('good' in v) set(v, 'good', num(v.good, 0, num(v.total, 0, 1e7, 0) + 1e-6, undefined));
    if ('wk' in v) set(v, 'wk', Array.isArray(v.wk) ? v.wk.filter(x => Array.isArray(x) && num(x[0], 0, 1e4, -1) > 0 && num(x[1], 0, 1e4, -1) >= 0).map(x => [+x[0], +x[1] > +x[0] + 1e-6 ? +x[0] : +x[1]]) : undefined);
    if ('mem' in v) v.mem = Array.isArray(v.mem) ? v.mem.filter(x => Array.isArray(x) && isDay(x[0]) && typeof x[1] === 'string') : [];
    if ('diary' in v) { const d = obj(v.diary), i = d && Array.isArray(d.i) ? d.i.filter(x => Array.isArray(x) && typeof x[0] === 'string' && typeof x[1] === 'string' && Number.isInteger(x[2])) : []; if (i.length) { d.i = i; d.more = int(d.more, 0, 1e5, 0); } else delete v.diary; }
    ['ac', 'kn'].forEach(k => { if (k in v) v[k] = obj(v[k]) || {}; });
    if ('ac' in v) v.ac = each(v.ac, x => int(x, 0, 1e6, undefined));
    if (v.bd && !(obj(v.bd) && isDay(v.bd.d) && Array.isArray(v.bd.w) && typeof v.bd.n === 'number')) delete v.bd;
    if (v.tq && !(obj(v.tq) && isDay(v.tq.d) && typeof v.tq.n === 'number')) delete v.tq;
    ['cv', 'vd', 'tuck', 'hap'].forEach(k => { if (v[k] && !isDay(v[k])) delete v[k]; });
    if ('sulk' in v) set(v, 'sulk', num(v.sulk, 0, n, undefined)); if ('wear' in v && typeof v.wear !== 'string') delete v.wear;
    return v;
  }
  function fly(v) {                                                                    // Low-Flying Rooster
    if (!obj(v)) return undefined; const day = x => isDay(x) ? x : x ? on(0) : undefined;
    if ('best' in v) set(v, 'best', int(v.best, 0, 1e6, undefined)); if ('seen' in v) v.seen = each(v.seen, x => int(x, 1, 1e6, x ? 1 : undefined));
    if ('book' in v) { const b = obj(v.book); if (!b) delete v.book; else {
      for (const [k, hi] of [['far', 1e6], ['row', 1e6], ['cards', 12], ['since', 1e6]]) if (k in b) set(b, k, int(b[k], 0, hi, undefined));
      if ('stamps' in b) b.stamps = Array.isArray(b.stamps) ? b.stamps.filter(isDay) : []; ['medals', 'got'].forEach(k => { if (k in b) b[k] = each(b[k], day); });
      if ('air' in b) { const a = obj(b.air); if (!a) delete b.air; else { ['p', 'g', 'b', 'big'].forEach(k => { if (k in a) set(a, k, int(a[k], 0, 1e9, 0)); }); if ('aff' in a) a.aff = each(a.aff, day); if ('done' in a) a.done = Array.isArray(a.done) ? [...new Set(a.done.filter(x => typeof x === 'string'))] : []; if ('trail' in a && typeof a.trail !== 'string') a.trail = ''; } }
      ['daily', 'err'].forEach(k => { if (!(k in b)) return; const x = obj(b[k]); if (!x || !isDay(x.d) || x.d > on(1.5)) { b[k] = {}; return; } ['n', 'best', 'done'].forEach(q => { if (q in x) set(x, q, int(x[q], 0, 1e6, undefined)); }); });
    } }
    return v;
  }
  const board = v => obj(v) && typeof v.at === 'number' && Array.isArray(v.w) && Array.isArray(v.s) && [...v.w, ...v.s].every(x => obj(x) && typeof x.id === 'string' && isFinite(x.s)) ? v : undefined;
  const RULES = {
    'sp-loyal': loyal,
    'sp-round': days(x => { const n = int(x, 0, 36e4, 0); return n > 0 ? n : undefined; }),
    'sp-round-x': days(half),
    'sp-alm': v => { if (!obj(v)) return undefined; if ('t' in v && !isDay(v.t)) delete v.t; if ('s' in v && !isDay(v.s)) delete v.s; if ('n' in v) set(v, 'n', int(v.n, 0, 1e6, undefined)); return v; },
    'sp-pet': pet,
    'sp-fly': fly,
    'sp-finds': v => { if (!obj(v)) return undefined; v.got = each(v.got, x => isDay(x) ? x : x ? on(0) : undefined); if (v.last && !isDay(v.last)) v.last = ''; if (v.id && typeof v.id !== 'string') v.id = ''; return v; },
    'sp-pet-rank': v => obj(v) && ['at', 'n', 'x'].every(k => isFinite(v[k]) && typeof v[k] === 'number') && ['sn', 'sx'].every(k => v[k] == null || typeof v[k] === 'number') ? v : undefined,
    'sp-pet-auth': v => { if (!obj(v)) return undefined; if (typeof v.id !== 'string' || typeof v.uid !== 'string' || !isFinite(v.exp)) { if (typeof v.rt !== 'string') return undefined; v.id = ''; v.exp = 0; } return v; },
    'sp-lb-sent': v => obj(v) ? each(v, x => int(x, 0, 1e7, undefined)) : undefined,
    'sp-lb-wait': v => obj(v) ? each(v, x => { const n = int(x, -1, 1e7, -1); return n > 0 ? n : undefined; }) : undefined,
    'sp-lb-cache': v => obj(v) ? each(v, board) : undefined,
    'sp-lb-crowd': v => obj(v) ? each(v, x => obj(x) && isFinite(x.at) && Number.isInteger(x.n) ? x : undefined) : undefined,
    'sp-roo': uniq(x => typeof x === 'string' && /^\d{1,2}$/.test(x)),
    'sp.roos': uniq(x => Number.isInteger(x) && x >= 0 && x < 100),
    'sp.qseen': uniq(x => Number.isInteger(x) && x >= 0 && x < 1e4),
    'sp-vol-hid': uniq(x => typeof x === 'string' && /^[\w-]{1,128}$/.test(x)),
    'sp-vol-in': v => obj(v) && (v.s === 'wait' || v.s === 'hung') && typeof v.u === 'string' ? Object.assign({ s: v.s, u: v.u }, v.n === 1 ? { n: 1 } : {}, v.o === 1 ? { o: 1 } : {}) : undefined, 'sp.hello': v => { const a = uniq(isDay)(v); return a && a.slice(0, 3); },
    'sp.bestcatch': best(1e6), 'sp.bestshell': best(1e6), 'sp.bestquiz': best(8), 'sp.pecks': best(1e9),
    'sp.newsseen': v => isDay(v) ? v : undefined
  };
  // Check one record. raw is what is stored; the answer is what should be stored, or null when it should go.
  function check(key, raw) {
    const rule = RULES[key]; if (!rule || raw == null) return raw;
    let v; try { v = JSON.parse(raw); } catch (e) { return null; }
    let was; try { was = JSON.stringify(v); const r = rule(v); if (r === undefined) return null; const is = JSON.stringify(r); return is === was ? raw : is; } catch (e) { return null; }
  }
  function tidy() {
    const lost = {};
    Object.keys(RULES).forEach(k => {
      try { const raw = localStorage.getItem(k); if (raw == null) return; const good = check(k, raw); if (good === raw) return; lost[k] = String(raw).slice(0, 4000); if (good == null) localStorage.removeItem(k); else localStorage.setItem(k, good); } catch (e) {}
    });
    if (Object.keys(lost).length) try { localStorage.setItem('sp-set-aside', JSON.stringify({ at: new Date().toISOString(), lost })); console.warn('The caretaker mended:', Object.keys(lost).join(', ')); } catch (e) {}
    return lost;
  }
  tidy();

  // ---- 3. One part at a time
  const swedish = () => document.documentElement.lang === 'sv';
  const failed = [];
  function closed(el) {
    if (!el || !el.appendChild) return; const sv = swedish(), d = document.createElement('div'), b = document.createElement('button');
    d.style.cssText = 'padding:18px;border:2px dashed #ffd23f88;border-radius:18px;background:#170838;color:#f3eefe;text-align:center;font:16px/1.45 Jost,system-ui,sans-serif';
    d.textContent = sv ? 'Den här avdelningen är stängd för städning. Resten av Institutet är öppet som vanligt.' : 'This department is closed for cleaning. The rest of the Institute is open as usual.';
    b.type = 'button'; b.textContent = sv ? 'Knacka på igen' : 'Knock again'; b.style.cssText = 'display:block;margin:12px auto 0;min-height:44px;padding:9px 22px;border-radius:999px;border:2px solid #22e1ff;background:#22104a;color:#f3eefe;font:italic 800 15px Montserrat,sans-serif;cursor:pointer';
    b.addEventListener('click', () => location.reload()); d.appendChild(b); el.textContent = ''; el.appendChild(d);
  }
  function run(name, fn, el) {
    try { return fn(); } catch (e) { failed.push([name, String(e && e.message || e)]); try { console.warn('Closed for cleaning:', name, e); closed(el); } catch (x) {} }
  }

  // ---- 4. Pictures
  const me = document.currentScript && document.currentScript.src, home = me ? me.slice(0, me.lastIndexOf('/') + 1) : './';
  addEventListener('error', e => {
    const i = e.target; if (!i || i.tagName !== 'IMG') return;
    if (i.dataset.spare) { i.style.visibility = 'hidden'; return; }                  // not even the rooster could come
    i.dataset.spare = '1'; if (/rooster/.test(i.src)) { i.src = home + (/app\/img/.test(i.src) ? 'media' : 'app/img') + '/rooster.png'; return; }
    i.style.objectFit = 'contain'; i.style.background = 'radial-gradient(circle,#4a1766,#170838)'; i.src = home + 'app/img/rooster.png';
  }, true);

  // ---- 5. The phone's Back button. Whatever opens on top of the page (a game, the camera, a medal, another tab) is closed by it, the latest first.
  //      const done = SPBack.open(close)   close() is called when somebody goes back. Call done() when it was closed in any other way.
  const over = []; let steps = 0, own = [];
  const back = { open(close) {
    const me = { close }; over.push(me); try { history.pushState({ sp: 1 }, ''); } catch (e) { me.flat = true; }
    return () => {
      const i = over.indexOf(me); if (i < 0) return; over.splice(i, 1); if (me.flat) return;
      if (!steps++) Promise.resolve().then(() => { const n = steps; steps = 0; own.push(now()); history.go(-n); });       // its step in the history goes too. Two closed at once are one longer step
    };
  }, get depth() { return over.length; } };
  addEventListener('popstate', () => { own = own.filter(t => now() - t < 1500); if (own.length) { own.shift(); return; } const me = over.pop(); if (me) me.close(); });
  window.SPBack = back;

  // ---- 6. The visitor counter. It sends the same few words as GoatCounter's own script does (the page, where the visitor came from, how wide the screen is), but we send them ourselves:
  //      no program from anybody else runs on these pages, because this is also where the camera is. The pages say so to the browser too (Content-Security-Policy, at the top of both).
  function count(path, title) {
    try {
      if (window !== window.parent || document.visibilityState === 'prerender' || /^(localhost$|127\.|10\.|192\.168\.|$)/.test(location.hostname) || localStorage.getItem('skipgc') === 't') return;
      const q = { p: path || location.pathname + location.search, r: document.referrer, t: title || document.title, s: screen.width, b: navigator.webdriver ? 153 : 0, q: location.search, rnd: Math.random().toString(36).slice(2, 7) };
      const url = 'https://silverpenis.goatcounter.com/count?' + Object.keys(q).filter(k => q[k]).map(k => k + '=' + encodeURIComponent(q[k])).join('&');
      if (!navigator.sendBeacon || !navigator.sendBeacon(url)) new Image().src = url;
    } catch (e) {}
  }
  // To leave yourself out of the numbers: open the page once with #toggle-goatcounter at the end of its address. The same again brings you back in.
  try { if (location.hash === '#toggle-goatcounter') { const off = localStorage.getItem('skipgc') === 't'; if (off) localStorage.removeItem('skipgc'); else localStorage.setItem('skipgc', 't'); alert(off ? 'Your visits are counted again.' : 'Your visits are no longer counted on this device.'); } } catch (e) {}
  window.SPCount = count;

  window.SPGuard = { run, check, tidy, failed, get memory() { return refused || !real; } };
})();
