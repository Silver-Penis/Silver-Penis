// node tests/fly-test.js  — Low-Flying Rooster: the flying itself, what is saved, what became of Catch the boxes, and both languages.
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8');
const { at, get, ok, end, store, clear } = require('./_page.js'); at('2027-02-10T09:00:00'); require('../guard.js'); require('../days.js'); require('../fly.js'); require('../loyalty.js'); require('../pet.js'); require('../flight.js');
const C = window.SPFlightCore, G = window.SPGuard, W = window.SPWear, Y = window.SPLoyal, R = C.ROUTE;

// ---- The flying. A steady hand flaps when he would otherwise sink below the middle of the gap.
function hand(seed, o) {
  const s = C.flight(seed, C.P, o || {}), rise = C.P.f * C.P.f / (2 * C.P.g), ev = {}; let cool = 0, n = 0;
  while (!s.dead && s.score < 326 && n++ < 4e5) { const g = s.gates.find(g => !g.done), y = (g && g.x - s.x < 700 ? s.mid(g) : 300) + rise / 2; cool -= C.DT; if (cool <= 0 && s.y + s.v * .03 >= y) { s.flap(); cool = .05; } [].concat(s.step() || []).forEach(e => { ev[e] = (ev[e] || 0) + 1; }); }
  return { s, ev };
}
let through = 0; for (let i = 0; i < 12; i++) { const r = hand(1000 + i * 77); if (r.s.score >= 326) through++; if (!i) ok(r.ev.door === 10 && r.ev.box >= 1 && r.ev.bun >= 5, 'every place has a door, with a box and something to eat on the way', r.ev); } ok(through >= 11, 'a steady hand gets through all ten places and on', through);
const gates = seed => { const s = C.flight(seed, C.P, {}); for (let i = 0; i < 60; i++) s.step(); return JSON.stringify(s.gates.map(g => [g.x, s.mid(g)])); };
ok(gates(42) === gates(42) && gates(42) !== gates(43), 'the same number gives the same flight, another number another', gates(42).slice(0, 200));
{ const s = C.flight(7, C.P, {}); let n = 0; while (!s.dead && n++ < 9999) s.step(); ok(s.dead && s.score === 0, 'without a tap he comes down', s.score); }
R.slice(1, 10).forEach((r, k) => { const s = C.flight(5, C.P, { from: r.at }); ok(s.k === k + 1 && s.score === r.at, 'a flight can begin at ' + r.id, [s.k, s.score]); });
ok(R.map(r => r.at).join() === '0,10,25,45,70,100,140,190,250,312,312', 'the places stand where they stood: old scores stay fair', R.map(r => r.at));
ok(JSON.stringify(C.P) === '{"g":1350,"f":400,"term":450,"gap0":200,"gap1":150,"v0":150,"v1":190,"sp0":250,"sp1":220,"w":64,"r":15,"ramp":50,"up0":60,"up1":130,"down":90,"first":480,"mid":0.12,"door":100,"wing":46}', 'and the numbers of the flying are the ones he was tried with', JSON.stringify(C.P));

// ---- The folder: a day of flying, with a made-up game around it.
clear(); Y.init({ sv: false }); window.SPPet._save(window.SPPet._load()); let mem = {}; const bk = (sv) => window.SPFlightBook({ sv, get: (k, d) => k in mem ? mem[k] : d, set: (k, v) => { mem[k] = v; store['sp-fly'] = JSON.stringify(mem); }, game: () => ({ places: Array.from({ length: 11 }, (_, i) => ({ name: 'P' + i })) }) });
const fly = (b, n, o) => { o = o || {}; b.on('flight', { from: 0, day: 0, ...o }); for (let i = 1; i <= n; i++) b.on('gate', { mid: false, worn: false, score: (o.from || 0) + i, from: 0, day: 0, ...o }); return b.on('end', { score: (o.from || 0) + n, n, low: true, k: 0, from: 0, day: 0, ...o }); };
let b = bk(false), out = fly(b, 6); ok(get('sp-fly').book.far === 6 && get('sp-loyal').b['f-out'], 'six gates: the first flying medal, on the shelf with the others', get('sp-loyal').b); ok(out.some(x => /Out/.test(x)), 'and it says so afterwards', out);
out = fly(b, 12); ok(get('sp-fly').book.got.scarf && W.has(W.by('scarf')) && !W.has(W.by('goggles')), 'the Institute: a scarf, and nothing yet for Falun', get('sp-fly').book.got);
fly(b, 40, { from: 100 }); ok(get('sp-fly').book.far === 12, 'practice does not move how far he has been', get('sp-fly').book.far);
fly(b, 9, { day: b.dayNo() }); ok(b.dayBest() === 9, 'the best of today\'s flight is kept by itself', b.dayBest()); at('2027-02-11T09:00:00'); ok(b.dayBest() === 0, 'and tomorrow there is a new one');
{ const d = b.dayNo(); ok(d === bk(true).dayNo() && d > 0, 'the same flight for everybody that day', d); at('2027-02-12T09:00:00'); ok(b.dayNo() !== d, 'and another the day after'); }

// ---- The Air Department.
{ clear(); mem = {}; const b = bk(false), sv = bk(true), air = () => mem.book.air, puff = n => { for (let i = 0; i < n; i++) b.on('flap', i % 25 ? '' : 'big'); };
  ok(b._orders.length === 30 && new Set(b._orders.map(o => o[0])).size === 30 && b._orders.every(o => o[1] > 0 && o[3] && o[4] && o[3] !== o[4]) && b._weather.length === 11 && b._weather.every(w => w[0] && w[1]) && b._trails.every(t => t[2] && t[3]), 'thirty orders, eleven kinds of weather, both languages');
  b.on('flight', { from: 0, day: 0 }); puff(49); b.on('gate', { mid: false, score: 1, from: 0 }); ok(air().p === 49 && !air().done.length, 'puffs are written down at a gate', air()); puff(1); const w = b.on('gate', { mid: false, score: 2, from: 0 }); ok(/1 of 30/.test(w) && air().done.join() === 'p50', 'the fiftieth carries out the first order', w);
  ok(b.on('aff', { id: 'studio', d: 'line' }) === 'line' && air().aff.studio && air().done.join() === 'p50,a1', 'something noticed him', air()); b.on('gate', { mid: true, score: 3, from: 0 }); ok(air().done.length === 3, 'three carried out: new weather'); const out = b.on('end', { score: 3, n: 3, low: true, from: 0, day: 0 }); ok(out.some(x => /weather: Draught/.test(x)) && out.some(x => /shape: square/.test(x)), 'and he is told so, with a new shape', out);
  air().done = b._orders.slice(0, 7).map(o => o[0]); const n = air().done.length; b.on('flight', { from: 0, day: 0 }); for (let i = 1; i < 6; i++) b.on('gate', { mid: false, score: i, from: 0 }); b.on('end', { score: 5, n: 5, low: true, from: 0, day: 0, left: true }); ok(!air().done.includes('x5'), 'going home is not the same as stopping'); b.on('flight', { from: 0, day: 0 }); for (let i = 1; i < 6; i++) b.on('gate', { mid: false, score: i, from: 0 }); b.on('end', { score: 5, n: 5, low: true, from: 0, day: 0 }); ok(air().done.includes('x5'), 'stopping at five is', air().done);
  for (const p of R.slice(0, 10)) b.on('aff', { id: p.id, d: '' }); air().done = b._orders.map(o => o[0]); b.on('flight', { from: 0, day: 0 }); b.on('end', { score: 0, n: 0, low: true, from: 0, day: 0 }); ok(mem.book.medals.air && mem.book.medals.wind && get('sp-loyal').b['f-air'] && get('sp-loyal').b['f-wind'], 'all thirty, and all ten: two medals', mem.book.medals);
  const s = JSON.stringify(mem); ok(G.check('sp-fly', s) === s, 'the guard leaves it as it is'); const r = JSON.parse(G.check('sp-fly', JSON.stringify({ book: { air: { p: 'x', done: ['p50', 'p50', 4], aff: { studio: true }, trail: 7 } } }))).book.air; ok(r.p === 0 && r.done.join() === 'p50' && r.aff.studio && r.trail === '', 'and mends what is damaged', r); clear(); mem = {}; Y.init({ sv: false }); fly(bk(false), 12); window.SPPet._save(window.SPPet._load()); }

// ---- What he wears is one thing, in Visit Tuppen and in the air.
ok(W.put('scarf') && W.now() === 'scarf' && get('sp-pet').wear === 'scarf', 'he puts on the scarf', get('sp-pet').wear); ok(!W.put('crown') && W.now() === 'scarf', 'a crown he has not earned stays where it is');
{ const p = get('sp-pet'), was = JSON.stringify({ ...p, wear: '' }); W.put(''); ok(JSON.stringify({ ...get('sp-pet'), wear: '' }) === was && W.now() === '', 'only that one word of his record is changed'); const q = get('sp-pet'); q.bond = 9999; q.wear = 'crown'; store['sp-pet'] = JSON.stringify(q); ok(W.now() === 'crown', 'what he had on before is still on'); }
ok(window.SPPet._wear.map(x => x.join()).join(' ') === 'box,1 bow,2 beret,4 shades,6 crown,8', 'the five from Visit Tuppen are earned as before', window.SPPet._wear);
W.list.forEach(w => ok(w.n[0] && w.n[1] && /^<svg/.test(w.svg) && w.at.length === 4 && (w.set === 'care' ? w.level > 0 : w.how[0] && w.how[1] && w.ok), 'an outfit is whole: ' + w.id)); ok(W.list.filter(w => w.set === 'fly').length === 6 && W.shop === '' && !W.list.some(w => w.set === 'pack'), 'six free ones, and no shop');

// ---- Catch the boxes is retired. Nobody loses anything.
const shelf = () => { const el = { classList: { add() {} }, contains: () => false, querySelectorAll: () => [], querySelector: () => ({ addEventListener() {} }), set innerHTML(v) { this.h = v; } }; Y.shelf(el); return el.h; };
clear(); store['sp-loyal'] = JSON.stringify({ s: { catch: { cur: 4, best: 9, last: '2027-02-11' } }, b: { catch50: '2026-12-24', space: '2026-12-28' }, played: ['round', 'catch', 'shell'], kn: 1 }); const before = store['sp-loyal']; G.tidy(); ok(store['sp-loyal'] === before, 'an old record is left as it is');
let h = shelf(); ok(/Retired/.test(h) && /data-m="catch50"/.test(h) && /data-m="space"/.test(h) && !/data-m="catch150"/.test(h), 'old medals show as retired, to those who have them'); ok(/Catch the boxes \(retired\)/.test(h) && /best<\/|best 9/.test(h), 'so does the old streak');
Y.mark('quiz', { score: 3 }); ok(get('sp-loyal').b.allround, 'the all-rounder takes the old game'); ok(get('sp-loyal').b.catch50 === '2026-12-24' && get('sp-loyal').s.catch.best === 9, 'and nothing old is touched');
clear(); Y.init({ sv: false }); ['round', 'shell', 'quiz'].forEach(k => Y.mark(k, { secs: 200, run: 1, score: 1 })); ok(!get('sp-loyal').b.allround, 'three games are not all of them'); h = shelf(); ok(!/Retired|catch50|Catch the boxes/.test(h), 'whoever never played it is not told about it'); Y.mark('fly', { score: 1 }); ok(get('sp-loyal').b.allround && get('sp-loyal').s.fly.cur === 1, 'the all-rounder takes the new game');
store['sp.bestcatch'] = '41'; store['sp-lb-sent'] = JSON.stringify({ catch: 41 }); G.tidy(); ok(store['sp.bestcatch'] === '41' && get('sp-lb-sent').catch === 41, 'the old best and the old scoreboard stay');
const mine = Y._all.filter(m => /^f-/.test(m[0])); ok(mine.length === 10 && window.SPFlightBook && b._medals.every(m => mine.some(q => q[0] === 'f-' + m.id) && m.t[0] && m.t[1] && m.how[1]), 'ten flying medals, the same in both places', mine.map(m => m[0]));

// ---- The saved record is repaired, never thrown away.
const good = JSON.stringify({ best: 31, seen: { birgitta: 2 }, book: { far: 31, row: 3, cards: 2, since: 1, stamps: ['2027-02-10'], daily: { d: '2027-02-10', best: 9, n: 2 }, err: { d: '2027-02-10', n: 9, done: 1 }, medals: { out: '2027-02-10' }, got: { scarf: '2027-02-10' } } });
ok(G.check('sp-fly', good) === good, 'a record in good order is not touched', G.check('sp-fly', good));
const bad = JSON.parse(G.check('sp-fly', JSON.stringify({ best: '31', seen: [1], book: { far: 'x', cards: 99, stamps: 'no', daily: 4, err: { d: 'yesterday' }, medals: { out: true }, got: null } }))); ok(bad.best === 31 && bad.book.cards === 12 && bad.book.medals.out && Array.isArray(bad.book.stamps) && !('far' in bad.book), 'a damaged one is mended', bad);
ok(G.check('sp-fly', '[1,2]') === null && G.check('sp-fly', '{') === null, 'and what is no record at all goes');

// ---- Words: both languages, and never the band's whole name, in the game or in its files.
const T = window.SPFlight._t; ok(Object.keys(T.en).sort().join() === Object.keys(T.sv).sort().join() && T.en.signs.length === T.sv.signs.length && T.en.zero.length === T.sv.zero.length && ['force', 'sky', 'exc'].every(k => T.en[k].length === T.sv[k].length), 'the same words in both');
b._post.concat(b._err.map(e => e.t)).forEach(x => ok(x.length === 2 && x[0] && x[1] && (x[0] !== x[1]), 'a card or an errand in both', x));
{ const cx = new Proxy({}, { get: (t, k) => k in t ? t[k] : () => ({ addColorStop() {}, width: 9 }), set: (t, k, v) => (t[k] = v, true) }), cv = () => ({ getContext: () => cx, width: 0, height: 0, style: {} }); document.createElement = cv; const pl = sv => window.SPFlightPlaces({ img: {}, sv }), E = pl(false), S = pl(true);
  ok(E.places.length === 11 && E.places.map(p => p.id).join() === R.map(r => r.id).join(), 'a picture for every place', E.places.map(p => p.id));
  const words = X => X.places.map(p => [p.name, p.say, ...(p.lines || []), ...p.seen.flatMap(d => [d.n, d.d])]).concat([X.anywhere.flatMap(d => [d.n, d.d])]), e = words(E), s = words(S); e.forEach((x, i) => { ok(x.length === s[i].length && x.every((w, j) => !w === !s[i][j]) && x.filter(w => !w).length < 2, 'as many words in both, place ' + i, [x.length, s[i].length]); ok(x.filter((w, j) => w === s[i][j]).length < 5, 'and they are translated, place ' + i, x.filter((w, j) => w === s[i][j])); });
  ok(E.places.slice(0, 10).every((p, i) => p.aff && p.aff.d && S.places[i].aff.d && p.aff.d !== S.places[i].aff.d && (p.aff.high || p.aff.x < p.tw && p.aff.r > 0)), 'in every place something notices him');
  ok(E.places.slice(0, 10).flatMap(p => p.seen).length + E.anywhere.length === 24, 'twenty-four to meet'); }
for (const f of ['fly.js', 'flight.js']) ok(!/silver[\s-]*penis|flappy/i.test(read(f)), 'the name of the band is not in ' + f);

// ---- The files: fetched late, kept offline, and the old game is away everywhere.
const v = window.SPFly._file, site = read('index.html'), app = read('app/index.html'), sw = read('app/sw.js'); ok(sw.includes(`'../${v}'`), 'the offline copy keeps the same version of the game as fly.js asks for', v); ok(!/(src|href)="[^"]*flight\.js/.test(site + app), 'neither page fetches the game when it opens');
const z = require('zlib').gzipSync(read('flight.js') + read('fly.js'), { level: 6 }).length; ok(z < 100 * 1024, 'at most 100 KB of code on the way to the phone', z);
ok(window.SPFly.old === false, 'the old game is switched off'); const tags = s => s.match(/<[^>]*(data-go="catch"|data-lb="catch")[^>]*>/g) || []; ok(app.match(/data-was/g).length >= 3 && [...app.matchAll(/<(button|div)[^>]*data-was[^>]*>/g)].every(m => /hidden/.test(m[0])), 'whatever belongs to the old game is hidden from the start', tags(app));
ok(/catch:\(\)=>\{tab\('play'\);toFly\(\);\}/.test(app) && /fly:\(\)=>\{tab\('play'\);toFly\(\);\}/.test(app), 'old links open the new game'); ok(!/Catch the boxes|Fånga lådorna|go=catch/.test(read('app/manifest.webmanifest')), 'the shortcuts and the pictures of the app are about the new one');
end();
