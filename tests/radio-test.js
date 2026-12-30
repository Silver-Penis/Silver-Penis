// Radio Tuppen: the running order is the same for everybody, has no holes, treats the four alike, and a new song does not disturb what has been.
const t = require('./_page.js'), fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
const mk = () => { const kids = {}; const e = { style: { setProperty() {} }, dataset: {}, hidden: false, textContent: '', innerHTML: '', attrs: {}, paused: true,
  classList: { add() {}, remove() {}, toggle() {} }, setAttribute(k, v) { this.attrs[k] = v; }, getAttribute(k) { return k in this.attrs ? this.attrs[k] : null; }, removeAttribute(k) { delete this.attrs[k]; },
  append() {}, appendChild() {}, addEventListener() {}, focus() {}, load() {}, pause() { this.paused = true; }, play() { this.paused = false; return Promise.resolve(); },
  querySelector(q) { return kids[q] || (kids[q] = mk()); }, querySelectorAll: () => [], get firstChild() { return this.querySelector('first'); }, get lastChild() { return this.querySelector('last'); } };
  Object.defineProperty(e, 'src', { set(v) { e.attrs.src = v; }, get() { return e.attrs.src; } }); return e; };
document.createElement = mk; document.getElementById = () => null; document.body = mk(); document.head = mk(); document.documentElement = mk();
global.setInterval = () => 0; const later = global.setTimeout; global.setTimeout = () => 0;
t.at('2027-01-05T12:00:00Z');
const src = fs.readFileSync(root + '/radio.js', 'utf8');
const station = more => { new Function('window', src.replace(/(const ALL = \[[\s\S]*?\])\];/, (m, a) => a + (more || '') + '];').replace('const CUE = {', "const CUE = { 'test-song': [0, 200],"))(window); return window.SPRadio; };
const R = station()._, songs = R.ALL.filter(s => R.CUE[s[0]]);

// The first round never changes. If this fails, a line that was there has been changed, and everybody's order has jumped.
const ids = (S, k, e) => S.part(S.eras[e || 0], k).map(x => x.id).join(' ');
t.ok(ids(R, 0) === 'tonal-dump g11 a32 spliffers-delight g09 l-odyssen-2 odyssen a29 j09 up-in-the-air t1 l-gorilla-2 gorilla a27 a03 mind-blast p07 l-end-credits-2 end-credits a18 j05 halogen-tempo b2 l-drunken-dream-2 drunken-dream n06 a21 your-breath h13 l-big-beats-2 big-beats a01 j03 i-dont-wanna r4 l-stayed-awake-2 stayed-awake a20 a04 two-states a08 l-please-touch-2 please-touch n13 j10 midnight-light s3 l-odyssen-2', 'the first round is as it was on the first day', ids(R, 0));

// No holes, every song once a round, one word each, and never the same song twice in a row.
const seen = {}; let holes = 0, twice = 0, odd = 0, close = 0, last = '', before = '', n = 0;
for (let k = 0, at = R.FIRST; k < 400; k++) { const p = R.part(R.eras[0], k); p.forEach(x => { if (x.start !== at) holes++; at = x.end; seen[x.id] = (seen[x.id] || 0) + 1; if (x.kind === 'song') { if (x.id === last) twice++; if (x.id === before) close++; before = last; last = x.id; n++; } }); if (new Set(p.filter(x => x.kind === 'song').map(x => x.id)).size !== R.eras[0].songs.length || 'rsbt'.split('').some(w => p.filter(x => x.kind === 'word' && x.id[0] === w).length !== 1)) odd++; }
t.ok(!holes, 'no holes between the songs', holes); t.ok(!twice, 'never the same song twice in a row', twice); t.ok(!close, 'and never with only one song between', close); t.ok(!odd, 'every round has every song once and one word about each of the four', odd);
const said = 'rsbt'.split('').map(w => Object.keys(seen).filter(k => new RegExp('^' + w + '\\d$').test(k)).map(k => seen[k])); t.ok(said.every(a => a.length === R.WORDS.r.length && Math.max(...a) - Math.min(...a) <= 1), 'all the words are heard equally often', said);
t.ok(new Set(Array.from({ length: 60 }, (_, k) => ids(R, k))).size > 55, 'the rounds are not alike');
// Whatever the time is, there is one thing on the air, and it is that thing's time.
let wrong = 0; for (let k = 0; k < 3000; k++) { const ms = R.FIRST - 864e5 + k * 7919993, x = R.find(ms); if (!(x.start <= ms && ms < x.end)) wrong++; } t.ok(!wrong, 'always exactly one thing on the air', wrong);
// Two phones that open the page at different times get the same order.
t.at('2031-06-01T00:00:00Z'); const B = station()._; let apart = 0; for (let k = 0; k < 500; k++) { const ms = R.FIRST + k * 9e7 + 12345; if (R.find(ms).id !== B.find(ms).id || R.find(ms).start !== B.find(ms).start) apart++; } t.ok(!apart, 'the same for everybody', apart); t.at('2027-01-05T12:00:00Z');

// A new song: nothing changes before it, nothing is cut off, and it is the first thing heard.
const join = '2099-02-10T09:00:00Z', J = Date.parse(join), N = station(`,['test-song','Test','3:20','${join}','2099-02-12T09:00:00Z']`)._, e = N.eras[N.eras.length - 2];
let moved = 0; for (let k = 0; k < 400; k++) { const ms = J - 864e5 * 9 + k * 1900000; if (ms < J && N.find(ms).start !== R.find(ms).start) moved++; } t.ok(!moved, 'a new song changes nothing before its time', moved);
t.ok(e.start >= J && e.start - J < 2100000 && N.find(e.start).id === 'test-song' && N.find(e.start - 1).end === e.start && R.find(e.start - 1).end === e.start, 'it is heard first, as soon as the song before it is over', [e.start - J, N.find(e.start).id]);
t.ok(!N.eras[N.eras.length - 1].songs.includes('test-song'), 'and it leaves when it is told to');

// The show: somebody after every song, every round equally long, nothing said twice before all of its kind has been said, and a song that is announced is the one that comes.
const show = R.eras.find(e => e.show), kinds = 'anhpgj'.split(''), heard = {}, len = x => (x.end - x.start);
t.ok(show && show.start >= Date.parse(R.SHOW) && show.songs.length > 15, 'the show has begun, with all the songs'); t.ok(R.eras.filter(e => e.start < Date.parse(R.SHOW)).every(e => !e.show), 'and changed nothing before it');
let gap = 0, bare = 0, uneven = 0, liar = 0, early = 0, wrongLen = 0; { const N = 60, flow = []; for (let k = 0; k < N; k++) flow.push(...R.part(show, k)); let at = show.start; flow.forEach((x, i) => {
  if (x.start !== at) gap++; at = x.end; const y = flow[i + 1]; if (x.kind === 'song' && y && y.kind === 'song') bare++; if (x.id[0] === 'l' && x.kind === 'talk' && y && y.id !== x.id.slice(2, -2)) liar++;
  if (x.kind === 'talk') { if (len(x) !== R.LONG[x.id[0]]) wrongLen++; if (x.id[0] !== 'l') { const h = heard[x.id[0]] = heard[x.id[0]] || []; h.push(x.id); } } });
  if (at !== show.start + N * show.all) uneven++; kinds.forEach(d => { const m = R.TALK[d]; for (let i = 0; i + m <= heard[d].length; i += m) if (new Set(heard[d].slice(i, i + m)).size !== m) early++; }); }
t.ok(!gap, 'the show has no holes', gap); t.ok(!uneven, 'every round of the show is equally long'); t.ok(!bare, 'there is something between all songs', bare); t.ok(!liar, 'the song that is announced is the song that comes', liar); t.ok(!early, 'every one of a kind is heard before any is heard again', early); t.ok(!wrongLen, 'as long as its kind');
const saidAll = JSON.parse(fs.readFileSync(root + '/media/air/words.json', 'utf8')), talks = kinds.flatMap(d => Array.from({ length: R.TALK[d] }, (_, k) => d + String(k + 1).padStart(2, '0'))).concat(R.LINKED.flatMap(f => [`l-${f}-1`, `l-${f}-2`]));
t.ok(talks.every(x => saidAll[x] && saidAll[x][0] && saidAll[x][1]), 'everything that is said is written down in both languages', talks.filter(x => !saidAll[x])); t.ok(!/silver penis/i.test(JSON.stringify(saidAll)), 'the name of the band is not said');

// The files: there, as long as the table says, and with everything the table needs.
const secs = f => { const b = fs.readFileSync(f); let i = b.toString('latin1', 0, 3) === 'ID3' ? 10 + ((b[6] << 21) | (b[7] << 14) | (b[8] << 7) | b[9]) : 0, n = 0, rate = 44100; const K = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320]; while (i + 4 < b.length) { if (b[i] !== 255 || (b[i + 1] & 0xfe) !== 0xfa) { i++; continue; } const k = K[b[i + 2] >> 4], r = [44100, 48000, 32000][(b[i + 2] >> 2) & 3]; if (!k || !r) { i++; continue; } rate = r; n++; i += Math.floor(144000 * k / r) + ((b[i + 2] >> 1) & 1); } return n * 1152 / rate; };
t.ok(new Set(R.ALL.map(s => s[0])).size === R.ALL.length, 'no song is listed twice'); t.ok(songs.length === R.ALL.length, 'every song says where it begins and ends', R.ALL.filter(s => !R.CUE[s[0]]).map(s => s[0]));
R.ALL.forEach((s, k) => {
  const f = `${root}/media/${s[0]}.mp3`; t.ok(fs.existsSync(f) && fs.existsSync(`${root}/media/${s[0]}.jpg`), 'song and cover ' + s[0]); t.ok(s[0] in R.LUFS, 'how loud ' + s[0]);
  const [a, b] = R.CUE[s[0]] || [0, 0], all = secs(f); t.ok(a >= 0 && b > a + 30 && b <= all && b > all - 12, 'begins and ends inside the file ' + s[0], [a, b, all]);
  if (k > 15) t.ok(Date.parse(s[3]) > R.FIRST, 'a song that came later says when: ' + s[0]);
});
Object.entries(R.WORDS).forEach(([w, l]) => { t.ok(l.length === R.WORDS.r.length, 'equally many words about each'); l.forEach(x => { t.ok(x[0][0] === w && x[1] && x[2], 'both languages ' + x[0]); const d = secs(`${root}/media/air/${x[0]}.mp3`); t.ok(d >= R.WORD && d < R.WORD + 1.5, 'twelve seconds ' + x[0], d); }); });
{ const off = talks.filter(x => { const f = `${root}/media/air/${x}.mp3`; if (!fs.existsSync(f)) return true; const d = secs(f), l = R.LONG[x[0]] / 1000; return d < l || d > l + 1.5; }); t.ok(!off.length, 'every voice is there and as long as the table says', off); }
// The podcast: nothing changes before it, a part after three songs or five, in the order of the story, whatever number of songs there is, and every round equally long.
{ const C = Date.parse(R.CAST), e = R.eras.find(x => x.cast); t.ok(e && e.start >= C && e.start - C < 2100000 && R.eras.every(x => x.cast === (x.start >= C)), 'the podcast begins when it is told to', e && e.start - C);
  let gap = 0, at = e.start, part = 0, songsSince = [], order = 0, wrongGap = 0, slow = 0, liar = 0, bare = 0, len = 0, fives = 0, left = 0, sad = 0; const heardN = [], all = []; for (let k = 0; k < 60; k++) { const p = R.part(e, k); if (p[p.length - 1].end !== e.start + (k + 1) * e.all) len++; all.push(...p); }
  const L = { a: R.LONG.a, n: R.LONG.n, h: R.LONG.h, p: R.LONG.p, g: R.LONG.g, j: R.LONG.j, l: R.LONG.l, o: R.LEAVE, m: R.NOTE };
  all.forEach((x, i) => { const y = all[i + 1]; if (x.start !== at) gap++; at = x.end; if (x.kind === 'song') { songsSince.push(x); if (y && y.kind === 'song') bare++; }
    if (x.kind === 'pod') { if (x.id !== 'e' + (part++ % R.PODS.length + 1)) order++; const n = songsSince.length; if (n !== 3 && n !== 5) wrongGap++; if (n === 5) { fives++; if (songsSince.some(z => z.end - z.start > 6e5)) slow++; } songsSince = []; if (x.end - x.start !== R.POD) len++; }
    if (x.kind === 'talk') { if (x.end - x.start !== L[x.id[0]]) len++; if (x.id[0] === 'l' && y && x.id.slice(2, -2) !== y.id) liar++; if (x.id[0] === 'o' && !/^o-any/.test(x.id) && all[i - 1].id !== x.id.slice(2, -2)) left++; if (x.id[0] === 'm') heardN.push(x.id); } });
  t.ok(!gap, 'the podcast has no holes', gap); t.ok(!order, 'the parts come in order', order); t.ok(!wrongGap && fives, 'after three songs, sometimes five', [wrongGap, fives]); t.ok(!slow, 'but not five with a very long one among them', slow); t.ok(!len, 'all rounds and all pieces have the right length', len); t.ok(!liar && !left && !bare, 'every segue belongs to its song', [liar, left, bare]);
  for (let i = 0; i + R.NOTES <= heardN.length; i += R.NOTES) if (new Set(heardN.slice(i, i + R.NOTES)).size !== R.NOTES) sad++; t.ok(heardN.length > 40 && !sad, 'every notice is heard before any is heard again', sad);
  for (let n = 16; n < 120; n++) { const s = R.stops(n); if (s.reduce((a, b) => a + b, 0) !== n || s.some(x => x !== 3 && x !== 5) || !s.includes(5) || !s.includes(3) || s.length < n / 5) t.ok(false, 'threes and fives for ' + n, s); } t.ok(true, 'any number of songs will do');
  const every = [...R.LEFT.flatMap(f => [`o-${f}-1`, `o-${f}-2`, ...[1, 2, 3].slice(0, R.links(f)).map(k => `l-${f}-${k}`)]), ...Array.from({ length: R.ANY }, (_, k) => `o-any-${k + 1}`), ...Array.from({ length: R.NOTES }, (_, k) => 'm' + String(k + 1).padStart(2, '0'))];
  t.ok(all.filter(x => x.kind === 'talk').every(x => every.includes(x.id) || talks.includes(x.id)), 'nothing is asked for that does not exist'); t.ok(every.every(x => saidAll[x] && saidAll[x][0] && saidAll[x][1]), 'the segues and notices are written down in both languages', every.filter(x => !saidAll[x]));
  const off = every.filter(x => { const f = `${root}/media/air/${x}.mp3`; if (!fs.existsSync(f)) return true; const d = secs(f), l = L[x[0]] / 1000; return d < l || d > l + 1.5; }); t.ok(!off.length, 'their sound is there and long enough', off); t.ok(fs.existsSync(root + '/media/mystery.jpg'), 'the podcast has a picture');
  R.PODS.forEach((x, k) => { const f = `${root}/media/air/e${k + 1}`, d = secs(f + '.mp3'), w = JSON.parse(fs.readFileSync(f + '.json', 'utf8')); t.ok(x[0] && x[1] && d >= R.POD / 1000 && d < R.POD / 1000 + 1.5, 'part ' + (k + 1) + ' is a quarter of an hour', d); t.ok(w.c.length > 5 && w.l.length > 100 && [w.c, w.l].every(l => l.every((y, i) => y[1] && y[2] && y[0] >= 0 && y[0] < 900 && (!i || y[0] >= l[i - 1][0]))), 'and can be read in both languages, in time'); }); }
// The premiere: only the sound and the words are others, in places that come once, and exactly as long. The order stays as it is, before, during and after.
{ const all = []; for (let ms = R.EVE - 864e5; ms < R.TILL + 864e5;) { const x = R.find(ms), y = R.real(ms); all.push([x, y]); ms = x.end; }
  t.ok(all.every(([x, y]) => x.start === y.start && x.end === y.end && x.kind === y.kind && x.from === y.from), 'the premiere moves nothing'); const sw = all.filter(([x, y]) => x.id !== y.id);
  t.ok(sw.length === Object.keys(R.PREMIERE).length && sw.every(([x, y]) => R.PREMIERE[y.id] === x.id && x.start >= R.EVE && x.end <= R.TILL), 'each place comes once, on the day before', sw.map(([x]) => x.id));
  t.ok(sw.every(([x]) => { const f = `${root}/media/air/${x.id}.mp3`, d = secs(f), l = (x.end - x.start) / 1000; return d >= l && d < l + 1.5 && saidAll[x.id] && saidAll[x.id][0] && saidAll[x.id][1]; }), 'as long as the place, and written down in both languages'); }
// Only the play button starts a song: the browser's slider must not take a touch, since every scroll past it is one, and the line must not lead to pick().
t.ok(/\.sps input\{[^}]*pointer-events:none/.test(src), 'the slider under a song takes no touch'); t.ok((src.match(/[^.\w]pick\((?!f\) \{)/g) || []).length === 2, 'a song is started by its play button and by the tape recorder, and by nothing else');
// The switch, without a browser.
const card = mk(); SPRadio.mount(card, { base: 'media/' }); t.ok(!SPRadio.on, 'silent until somebody asks'); SPRadio.toggle(); t.ok(SPRadio.on, 'on'); SPRadio.toggle(); t.ok(!SPRadio.on, 'off');
// The link to TuneIn: one address, in one place, or none at all.
const tu = (src.match(/const TUNEIN = '([^']*)'/) || [])[1]; t.ok(tu === '' || /^https:\/\/tunein\.com\/radio\/s\d+$/.test(tu), 'the address at TuneIn, or none', tu); t.ok(/tunein\.com/.test(card.innerHTML) === !!tu, 'the link is on the card when there is an address');
t.end();
