// node tests/style-test.js  — the styles a shared script brings with it touch its own cards only, never something else on the page that happens to have the same class.
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'); let bad = 0, n = 0; const ok = (c, m, x) => { n++; if (!c) { bad++; console.log('FAIL', m, x === undefined ? '' : x); } };
const FILES = ['almanac.js', 'pet.js', 'radio.js', 'round.js', 'loyalty.js', 'scores.js', 'volunteers.js', 'testers.js', 'nyar.js', 'slop.js', 'app/band.js'], OWN = /\.(sp[a-z]|sbd|alm)/;      // every class of ours begins like this
for (const f of FILES) {
  const s = fs.readFileSync(path.join(root, f), 'utf8'), i = s.search(/const (CSS|css) = `/); ok(i >= 0, 'the styles were found in ' + f); if (i < 0) continue;
  const css = s.slice(s.indexOf('`', i) + 1, s.indexOf('`;', i)).replace(/\/\*[\s\S]*?\*\//g, '').replace(/\$\{[^}]*\}/g, ''); let d = 0, sel = '', frames = -1; const out = [];
  for (const c of css) { if (c === '{') { const t = sel.trim(); if (/^@keyframes/.test(t)) frames = d; else if (frames < 0 && t && t[0] !== '@') out.push(t); d++; sel = ''; } else if (c === '}') { d--; if (d === frames) frames = -1; sel = ''; } else if (c === ';') sel = ''; else sel += c; }
  ok(out.length > 4, 'and read: ' + f, out.length); out.flatMap(t => t.split(/,(?![^(]*\))/)).forEach(t => ok(OWN.test(t), 'stays at home: ' + f, t.trim()));
}
console.log(bad ? `${bad} of ${n} failed` : `all ${n} passed`); process.exit(bad ? 1 : 0);
