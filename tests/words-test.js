// node tests/words-test.js  — everything the visitor reads exists in Swedish and English.
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8'); const { ok, end } = require('./_page.js');
// The text tables in the modules have the same entries in both languages.
const table = src => { let i = src.search(/const T = \{/); if (i < 0) return null; i = src.indexOf('{', i); let n = 0, q = null, j = i; for (; j < src.length; j++) { const c = src[j]; if (q) { if (c === '\\') j++; else if (c === q) q = null; continue; } if (c === '"' || c === "'" || c === '`') q = c; else if (c === '{') n++; else if (c === '}' && !--n) break; } return src.slice(i, j + 1); };
const same = (a, b, at) => { ok(Object.keys(a).sort().join() === Object.keys(b).sort().join(), 'same entries: ' + at, Object.keys(a).filter(k => !(k in b)).concat(Object.keys(b).filter(k => !(k in a)))); for (const k in a) if (a[k] && typeof a[k] === 'object' && !Array.isArray(a[k]) && b[k]) same(a[k], b[k], at + '.' + k); else if (Array.isArray(a[k])) ok(Array.isArray(b[k]) && b[k].length > 0, 'a list in both: ' + at + '.' + k); };
for (const f of ['almanac.js', 'pet.js', 'radio.js', 'round.js', 'scores.js', 'volunteers.js', 'testers.js']) { const t = table(read(f)); if (!t) { ok(false, 'no text table in ' + f); continue; } let v; try { v = new Function('pick', 'esc', 'cap', 'fmt', 'return ' + t)(a => a[0], String, String, String); } catch (e) { ok(false, f + ': ' + e.message); continue; } same(v.en, v.sv, f); }
// The two quizzes line up question by question.
const app = read('app/index.html'), cut = (a, b) => { const i = app.indexOf(a) + a.length; return new Function('return ' + app.slice(i, app.indexOf(b, i)))(); };
const en = cut('const pool=', ';\nconst poolSV='), sv = cut('const poolSV=', ';\nif(SV)'); ok(en.length === sv.length, 'as many questions in both', [en.length, sv.length]); en.forEach((q, i) => ok(q[2].length === 3 && sv[i][2].length === 3 && new Set([q[1], ...q[2]]).size === 4 && new Set([sv[i][1], ...sv[i][2]]).size === 4, 'four different answers', [q[0], sv[i][0]]));
// News, and the version numbers: page, app and offline copy must ask for the same files.
JSON.parse(read('news.json')).forEach(n => ok(n.title && n.text && n.title_sv && n.text_sv, 'news in both languages', n.title));
const v = (s, f) => (s.match(new RegExp(f.replace('.', '\\.') + '\\?v=(\\d+)')) || [])[1], site = read('index.html'), sw = read('app/sw.js');
for (const f of ['almanac.js', 'days.js', 'loyalty.js', 'pet.js', 'radio.js', 'round.js', 'scores.js', 'share.js', 'sound.js', 'volunteers.js', 'testers.js', 'guard.js', 'band.js', 'fonts/fonts.css']) ok(v(site, f) && v(site, f) === v(app, f) && v(site, f) === v(sw, f), 'same version everywhere: ' + f, [v(site, f), v(app, f), v(sw, f)]);
const g = f => (read('app/index.html').match(/games\.js\?v=(\d+)/) || [])[1]; ok(g() && g() === v(sw, 'games.js'), 'same version everywhere: games.js', [g(), v(sw, 'games.js')]);
// The lines that fetch a lost file again stand in both pages, word for word, before the first of our own files.
const again = s => { const i = s.indexOf('/* If one of our own files is lost'), j = s.indexOf('</script>', i); return i > 0 && i < s.search(/<script src="[^"]*guard\.js/) ? s.slice(i, j) : ''; }; ok(again(site) && again(site) === again(app), 'the same lost-file lines in both pages');
// Everything the offline copy promises to keep must exist, or the whole copy fails.
(sw.match(/const SHELL = \[([\s\S]*?)\];/)[1].match(/'[^']+'/g) || []).map(x => x.slice(1, -1).split('?')[0]).filter(x => x !== './').forEach(x => ok(fs.existsSync(path.join(root, 'app', x)), 'the offline copy finds ' + x));
end();
