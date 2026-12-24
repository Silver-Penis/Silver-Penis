// node tests/pet-test.js  — looking after Tuppen: one meal and one bowl of water a day is enough.
const { at, get, ok, end, store, clear } = require('./_page.js'); require('../days.js'); require('../pet.js');
const P = window.SPPet, day = (d, h) => at(`2027-01-${String(d).padStart(2, '0')}T${h || '09'}:00:00`), care = (...a) => { const s = P._load(); a.forEach(x => P._give(s, x)); P._save(s); return s; };
let finds = 0; for (let d = 1; d <= 10; d++) { day(d); const s = care('feed', 'water'); ok(s.food >= 50 && s.water >= 50, 'day ' + d + ': enough for a gift', s); if (P._find()) finds++; ok(!P._find(), 'only one gift a day'); if (d > 1) ok(P._grade(s).g === 'A', 'day ' + d + ': grade A', P._grade(s)); }
ok(finds === 10, 'ten days, ten gifts', finds);
day(24); let s = P._load(); ok(s.food === 0 && s.water === 0 && P._grade(s).g === 'E', 'two weeks away', P._grade(s)); P._save(s);
care('feed', 'water', 'love', 'love', 'love', 'love'); for (let d = 25; d <= 31; d++) { day(d); s = care('feed', 'water'); } ok(P._grade(s).p === 100, 'a good week and it is forgotten', P._grade(s));
// A visitor from before the seven-day record.
clear(); day(5); store['sp-pet'] = JSON.stringify({ food: 60, water: 60, mood: 60, t: Date.now() - 36e5, born: Date.now() - 864e6, good: 100, total: 240 }); s = P._load(); ok(P._grade(s).p > 38 && P._grade(s).p < 46, 'an older rooster keeps his grade', P._grade(s));
// Every gift is written in both languages.
ok(P._finds.length > 40 && new Set(P._finds.map(f => f[0])).size === P._finds.length, 'all gifts are different'); P._finds.forEach(f => ok(f[1] && f[2] && f[3] && f[4] && f[5], 'both languages', f));
// Tapping him: he lets one go every two to four taps, and never on a counted tap.
clear(); let since = 0, farts = 0; const gapsSeen = new Set();
for (let i = 1; i <= 600; i++) { const x = P._tap(i % 2 === 0); since++; if (x.fart) { farts++; ok(i % 10 && i % 25, 'not on a counted tap', i); ok(x.line, 'he has a line'); ok(since >= 2 && since <= 5, 'two to four taps apart, one more if he holds it in', since); gapsSeen.add(since); since = 0; } }
ok(farts > 140 && farts < 260 && gapsSeen.size >= 3, 'now and again, not in a pattern', [farts, [...gapsSeen]]);
// The deeper care programme. Shine wears off by itself and never touches the grade; polish brings it back.
clear(); day(1); s = P._load(); ok(s.shine === 75 && s.bond === 0 && P._pers[s.pers], 'a new rooster: some shine, no bond, a temperament', s); P._save(s);
day(2); s = P._load(); ok(s.shine > 20 && s.shine < 30, 'a day away and he starts to rust', s.shine); const before = P._grade(s), sh = s.shine; P._give(s, 'polish'); ok(s.shine === sh + 15, 'polish adds shine', s.shine); ok(JSON.stringify(P._grade(s)) === JSON.stringify(before), 'shine does not change the grade');
// Once he gleams the job is done: the bar goes all the way to 100 like the others, whatever it stood at.
[75, 79.4, 80, 81.6, 83, 84.9, 95, 98, 99.4].forEach(x => { s.shine = x; P._give(s, 'polish'); if (s.shine < 95) P._give(s, 'polish'); ok(s.shine === 100, 'polish goes all the way to 100', [x, s.shine]); });
s.shine = 60; P._give(s, 'polish'); ok(s.shine === 75, 'but no sooner', s.shine);
// The same care with and without the new things gives the same grade.
clear(); day(1); let a = care('feed', 'water'); for (let d = 2; d <= 8; d++) { day(d); a = care('feed', 'water'); } const g1 = P._grade(a);
clear(); day(1); a = care('feed', 'water', 'treat', 'polish', 'play', 'read'); for (let d = 2; d <= 8; d++) { day(d); a = care('feed', 'water', 'treat', 'polish', 'play', 'read', 'tuck'); } ok(P._grade(a).g === g1.g && g1.g === 'A', 'the new things do not move the grade', [g1, P._grade(a)]);
// Bond: once per kind of thing a day, at most ten points a day, never down.
clear(); day(1); s = P._load(); P._earn(s, 'feed', 2); P._earn(s, 'feed', 2); ok(s.bond === 2, 'once a day per kind', s.bond); ['water', 'love', 'crave', 'play', 'read', 'polish', 'tuck', 'visit'].forEach(w => P._earn(s, w, 3)); ok(s.bond === 10, 'ten a day at most', s.bond);
day(2); P._earn(s, 'feed', 2); ok(s.bond === 12, 'a new day, new points', s.bond); ok(P._level(0) === 0 && P._level(6) === 1 && P._level(240) === 9 && P._level(9999) === 9, 'levels');
let lvls = 0; clear(); s = P._load(); for (let d = 1; d <= 40; d++) { day(Math.min(31, d)); s.bd = null; ['feed', 'water', 'crave', 'love', 'visit'].forEach(w => { if (P._earn(s, w, 3)) lvls++; }); } ok(P._level(s.bond) === 9 && lvls === 9, 'a month or so of daily care reaches the top', [s.bond, lvls]);
// An older keeper starts with some standing from the care they already gave.
clear(); day(5); store['sp-pet'] = JSON.stringify({ food: 60, water: 60, mood: 60, t: Date.now() - 36e5, born: Date.now() - 864e6, good: 240, total: 300 }); s = P._load(); ok(s.bond === 30 && s.shine === 75, 'an older keeper has standing', s.bond);
// The craving stays the same all day, is never the treat he will not eat, and is often his favourite.
clear(); let favs = 0; for (let d = 1; d <= 31; d++) { day(d, '08'); s = P._load(); const c = P._craving(s); day(d, '21'); ok(P._craving(s) === c, 'same all day'); ok(c !== P._pers[s.pers].no, 'never the one he will not eat'); if (c === P._pers[s.pers].fav) favs++; } ok(favs >= 6 && favs <= 25, 'often his favourite', favs);
Object.keys(P._pers).forEach(k => { const p = P._pers[k]; ok(P._treats.includes(p.fav) && P._treats.includes(p.no) && p.fav !== p.no && ['polish', 'play', 'read'].includes(p.act), 'a sensible temperament', k); });
// The logbook: nothing for a short absence, two or three lines for a long one.
day(10, '18'); ok(P._diary(Date.now() - 2 * 36e5, Date.now()) === null, 'no log for two hours'); const lg = P._diary(Date.now() - 5 * 864e5, Date.now(), true); ok(lg.i.length === 3 && lg.more === 4 && lg.i.every(x => /^\d\d:\d\d$/.test(x[0]) && window.SPPet && x[2] >= 0), 'a long absence', lg);
end();
