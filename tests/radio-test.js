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
t.ok(SPRadio._songs.length === 5, 'five songs before the premiere', SPRadio._songs.map(s => s[0]));
t.ok(!SPRadio._songs.some(s => s[0] === 'mind-blast'), 'Mind Blast waits for its premiere');
t.ok(card.querySelector('[data-l]').textContent.startsWith('Five songs'), 'card counts five before the premiere', card.querySelector('[data-l]').textContent);
t.at('2026-12-24T08:05:00Z');
SPRadio.toggle();
t.ok(SPRadio._songs.length === 6, 'six songs from the premiere');
t.ok(SPRadio._songs[4][0] === 'mind-blast', 'Mind Blast is the fifth');
t.ok(SPRadio._songs[5][0] === 'odyssen', 'Odyssén is on air');
SPRadio.toggle();
t.ok(card.querySelector('[data-l]').textContent.startsWith('Six songs'), 'card counts six', card.querySelector('[data-l]').textContent);
const fs = require('fs');
SPRadio._songs.forEach(s => { t.ok(fs.existsSync(__dirname + '/../media/' + s[0] + '.mp3'), 'song file ' + s[0]); t.ok(fs.existsSync(__dirname + '/../media/' + s[0] + '.jpg'), 'cover ' + s[0]); });
t.end();
