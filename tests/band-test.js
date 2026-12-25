// node tests/band-test.js  — Rikko, Sinret, the box and Tuppen get equal room, in both languages.
const { ok, end } = require('./_page.js'); require('../app/band.js'); const B = window.SPBand, { en, sv } = B._T;
ok(en.talks.length === sv.talks.length, 'as many talks in both', [en.talks.length, sv.talks.length]);
en.talks.forEach((t, i) => ok(t.map(l => l[0]).join() === sv.talks[i].map(l => l[0]).join(), 'the same people speak in both: talk ' + (i + 1)));
const n = k => en.talks.filter(k).length, said = w => en.talks.flat().filter(l => l[0] === w).length;
ok(Math.abs(n(t => t[0][0] === 'r') - n(t => t[0][0] === 's')) <= 1, 'they take turns to begin'); ok(Math.abs(said('r') - said('s')) <= en.talks.length / 4, 'they say about as much', [said('r'), said('s')]);
ok(Math.abs(n(t => t[t.length - 1][0] === 'b') - n(t => t[t.length - 1][0] === 't')) <= 2, 'the box and Tuppen have the last word about equally often');
en.talks.forEach((t, i) => ok(t.some(l => 'bt'.includes(l[0])) && t.every(l => l[1]), 'the box or Tuppen is there: talk ' + (i + 1)));
for (const k of 'rsbt') { ok(en.files[k].length === sv.files[k].length && en.files[k].length === en.files.r.length, 'as many pages in every file: ' + k); en.files[k].forEach((p, i) => { const g = x => B._parts(x).filter(Array.isArray).map(a => a.length).join(); ok(g(p[1]) === g(sv.files[k][i][1]), 'the same words removed in both: ' + k + (i + 1), [g(p[1]), g(sv.files[k][i][1])]); }); ok(en.files[k].filter(p => /\[\[/.test(p[1])).length >= 3, 'something is missing in the file: ' + k); }
ok(Object.keys(en.notes).every(k => en.notes[k].length === 2 && sv.notes[k].length === 2), 'one line each under every song');
const four = new Set([0, 1, 2, 3].map(i => B.today(new Date(2027, 0, 5 + i)))); ok(four.size === 4, 'everybody has their day'); ok(B.dayNo(new Date(2026, 11, 26, 23)) === 0 && B.dayNo(new Date(2027, 0, 1, 1)) === 6, 'the days are counted from the first');
const g = { r: [], s: [], b: [] }; for (let i = 0; i < 16; i++) { g.r[i] = i % 6 - 1; g.s[i] = (i * 5) % 6 - 1; g.b[i] = i % 4 - 1; } ok(JSON.stringify(B._unpack(B._pack(g))) === JSON.stringify(g), 'a song survives being sent');
for (const x of [null, '', 'x', '00'.repeat(15), '<b>'.repeat(9), 'z4'.repeat(16)]) ok(B._unpack(x) === null, 'a broken song is no song', x);
end();
