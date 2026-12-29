// node tests/nyar-test.js  — the New Year look comes on and goes off by itself, and Christmas steps aside for it.
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8'); const { at, ok, end } = require('./_page.js');
require('../nyar.js'); const N = window.SPNyar, site = read('index.html'), app = read('app/index.html');
const day = (y, m, d, h) => new Date(y, m - 1, d, h || 12);
// Eight days, and no others.
for (let i = 0; i < 366; i++) { const d = new Date(2026, 0, 7 + i, 12), md = (d.getMonth() + 1) * 100 + d.getDate(), want = md >= 1230 || md <= 106; ok(!!N.on(d) === want, 'on or off', d.toDateString()); }
ok(!N.on(new Date(2026, 11, 29, 23, 59, 59)) && N.on(new Date(2026, 11, 30, 0, 0, 0)), 'comes on when 30 December begins'); ok(N.on(new Date(2027, 0, 6, 23, 59, 59)) && !N.on(new Date(2027, 0, 7, 0, 0, 0)), 'goes off when 7 January begins');
ok(N.on(day(2026, 12, 31)).Y === 2027 && N.on(day(2027, 1, 1)).Y === 2027 && N.on(day(2027, 12, 30)).Y === 2028, 'the right year, every year');
ok(N.on(new Date(2026, 11, 31, 23, 59, 59)).old && !N.on(new Date(2027, 0, 1, 0, 0, 0)).old, 'the year changes at midnight');
// Tuppen: nine until New Year's Day is over, then one less a day.
ok([[2026, 12, 30], [2026, 12, 31], [2027, 1, 1], [2027, 1, 2], [2027, 1, 3], [2027, 1, 4], [2027, 1, 5], [2027, 1, 6]].map(d => N.on(day(...d)).sign).join() === '9,9,9,8,7,6,5,4', 'his sign');
// The two midnights: Adelaide 13:30 UTC, Sweden 23:00 UTC.
const g = s => N._gap(2027, Date.parse(s)); ok(g('2026-12-31T13:29:59Z') === 'before' && g('2026-12-31T13:30:00Z') === 'both' && g('2026-12-31T22:59:59Z') === 'both' && g('2026-12-31T23:00:00Z') === 'after', 'the two midnights');
const hour = (tz, s) => new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', day: 'numeric' }).format(new Date(s)); ok(/\b1\D+(00|24):00/.test(hour('Australia/Adelaide', '2026-12-31T13:30:00Z')) && /\b1\D+(00|24):00/.test(hour('Europe/Stockholm', '2026-12-31T23:00:00Z')), 'and the world agrees', [hour('Australia/Adelaide', '2026-12-31T13:30:00Z'), hour('Europe/Stockholm', '2026-12-31T23:00:00Z')]);
// The line in the head, which sets the colours, says the same as nyar.js on every day, and is the same in both pages.
const line = s => { const m = s.match(/\/\* New Year, 30 December[\s\S]*?\n(\(function\(d\)[^\n]*)\n/); return m && m[1]; }; ok(line(site) && line(site) === line(app), 'the same line in both pages');
for (let i = -3; i < 12; i++) { const d = new Date(2026, 11, 30 + i, 12), got = []; new Function('document', 'Date', line(site))({ documentElement: { classList: { add: c => got.push(c) } } }, function () { return d; }); const n = N.on(d); ok(got.join() === (n ? n.old ? 'ny' : 'ny,ny-new' : ''), 'the head agrees', [d.toDateString(), got]); }
// Christmas and New Year are never on at the same time, and each page asks nyar.js.
const rule = s => new Function('window', 'SPNyar', 'Date', 'document', s.match(/const now=new Date\(\)[^\n]*xmas=[^\n]*\n/)[0] + 'return xmas;');
for (let i = 0; i < 40; i++) { const d = new Date(2026, 11, 1 + i, 12), D = function () { return d; }; [site, app].forEach(s => ok(rule(s)({ SPNyar: N }, N, D) === (d.getMonth() === 11 && d.getDate() < 30), 'Christmas until the 29th', d.toDateString())); ok(rule(site)({}, undefined, D) === (d.getMonth() === 11 || d.getDate() < 7), 'without nyar.js, Christmas as before', d.toDateString()); }
// Every day has its notice, and every tradition a place in both pages (the bells are on the website only).
for (const l of ['en', 'sv']) [1230, 1231, 101, 102, 103, 104, 105, 106].forEach(d => ok(N._T[l].day[d], 'a notice for the day', [l, d]));
const places = s => [...s.matchAll(/data-ny="(\w+)"/g)].map(m => m[1]).sort().join(); ok(places(app) === 'sofa,tin,vows,walk' && places(site) === 'bells,sofa,tin,vows,walk', 'the places', [places(app), places(site)]);
ok(site.includes('<div id="ny"></div>') && app.includes('<div id="ny"></div>'), 'the jetty is in both');
// A page that was left open is opened again when somebody comes back and the eight days have begun or ended, but not in the middle of something.
{ const src = read('nyar.js'), tryIt = (then, back, o = {}) => { let n = 0, d = then; const f = {}, main = { closest: q => /main/.test(q) ? {} : null }, D = class extends Date { constructor(...a) { if (a.length) super(...a); else super(d.getTime()); } static now() { return d.getTime(); } };
    const doc = { hidden: false, fullscreenElement: null, body: {}, documentElement: {}, activeElement: null, elementFromPoint: () => o.over ? { closest: () => null } : main, addEventListener: (k, g) => { f[k] = g; }, getElementById: () => ({}), querySelectorAll: () => [], querySelector: () => null };
    const w = { SPRadio: { on: !!o.radio } }; new Function('window', 'document', 'location', 'navigator', 'addEventListener', 'Date', 'SPRadio', 'innerWidth', 'innerHeight', 'matchMedia', 'setInterval', src)(w, doc, { reload() { n++; } }, { onLine: !o.off }, () => {}, D, w.SPRadio, 400, 800, () => ({ matches: true }), () => 0);
    try { w.SPNyar.mount({ busy: () => !!o.busy }); } catch (e) {} doc.hidden = !!o.hidden; d = back; f.visibilitychange && f.visibilitychange(); return n; };
  const xmas = day(2026, 12, 29), eve = day(2026, 12, 31), six = day(2027, 1, 6), after = day(2027, 1, 8);
  ok(tryIt(xmas, eve) === 1, 'opened again when the eight days have begun'); ok(tryIt(six, after) === 1, 'and when they are over'); ok(!tryIt(xmas, xmas) && !tryIt(eve, six) && !tryIt(after, day(2027, 3, 1)), 'and never otherwise');
  for (const k of ['over', 'radio', 'off', 'busy', 'hidden']) ok(!tryIt(xmas, eve, { [k]: 1 }), 'not in the middle of something', k); }
end();
