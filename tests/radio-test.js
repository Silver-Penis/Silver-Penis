// Radio Tuppen: a song with a start time stays off the radio until then, then joins by itself.
const t = require('./_page.js');
const mk = () => { const kids = {}; const e = { style: { setProperty() {} }, dataset: {}, hidden: false, textContent: '', innerHTML: '', attrs: {}, paused: true,
  classList: { add() {}, remove() {}, toggle() {} }, setAttribute(k, v) { this.attrs[k] = v; }, getAttribute(k) { return k in this.attrs ? this.attrs[k] : null; }, removeAttribute(k) { delete this.attrs[k]; },
  appendChild() {}, addEventListener() {}, focus() {}, load() {}, pause() { this.paused = true; }, play() { this.paused = false; return Promise.resolve(); },
  querySelector(q) { return kids[q] || (kids[q] = mk()); }, querySelectorAll: () => [] };
  Object.defineProperty(e, 'src', { set(v) { e.attrs.src = v; }, get() { return e.attrs.src; } }); return e; };
document.createElement = mk; document.getElementById = () => null; document.body = mk(); document.head = mk(); document.documentElement = mk();
t.at('2026-12-23T12:00:00Z');
require('../radio.js');
const card = mk();
SPRadio.mount(card, { base: 'media/' });
// Counts come from the list itself, so a new song needs no change here.
const src = require('fs').readFileSync(__dirname + '/../radio.js', 'utf8');
const all = eval(src.match(/const ALL = (\[[\s\S]*?\]\]);/)[1]);
const due = when => all.filter(s => !s[3] || Date.parse(when) >= Date.parse(s[3])).length;
const WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
const says = n => `${WORDS[n] || n} songs`;
const line = () => card.querySelector('[data-l]').textContent;
const early = '2026-12-23T12:00:00Z', late = '2099-01-01T00:00:00Z';
t.ok(SPRadio._songs.length === due(early), 'only the released songs before the premiere', SPRadio._songs.map(s => s[0]));
t.ok(!SPRadio._songs.some(s => s[0] === 'mind-blast'), 'Mind Blast waits for its premiere');
t.ok(line().startsWith(says(due(early))), 'card counts the released songs', line());
// A release while the radio is on does not change the song that is playing.
SPRadio.toggle(); const now = SPRadio._now; t.at(late); SPRadio.soft(true); SPRadio.soft(false); SPRadio.toggle(); t.ok(SPRadio._now === now, 'the same song before and after a release', [now, SPRadio._now]);
SPRadio.toggle();
t.ok(SPRadio._songs.length === all.length, 'every song once all are released');
t.ok(SPRadio._songs.some(s => s[0] === 'mind-blast'), 'Mind Blast joins by itself');
t.ok(new Set(all.map(s => s[0])).size === all.length, 'no song is listed twice');
SPRadio.toggle();
t.ok(line().startsWith(says(all.length)), 'card counts every song', line());
const fs = require('fs');
SPRadio._songs.forEach(s => { t.ok(fs.existsSync(__dirname + '/../media/' + s[0] + '.mp3'), 'song file ' + s[0]); t.ok(fs.existsSync(__dirname + '/../media/' + s[0] + '.jpg'), 'cover ' + s[0]); });
t.end();
