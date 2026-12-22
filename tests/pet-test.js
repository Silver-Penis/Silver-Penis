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
end();
