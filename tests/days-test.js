// node tests/days-test.js  — the calendar: name days, red days, flag days and the days that matter.
const { ok, end } = require('./_page.js'); require('../days.js');
const D = window.SPDays, day = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); }, info = s => D.info(day(s)), ids = s => info(s).days.map(x => x.id);
// Every name day has names, every name finds its own day, and nobody is turned away.
let names = 0; for (let m = 1; m <= 12; m++) for (let d = 1; d <= new Date(2028, m, 0).getDate(); d++) { const i = info(`2028-${m}-${d}`); names += i.names.length; i.names.forEach(n => { const r = D.nameDay(n); ok(r.how === 'exact' && r.m === m && r.d === d, n, r); }); }
ok(names === 627, 'the list has 627 names', names);
[['Karl', 1, 28], ['Karin', 8, 2], ['Eva', 12, 24], ['Adam', 12, 23], ['Lucia', 12, 13], ['Valborg', 5, 1]].forEach(([n, m, d]) => { const r = D.nameDay(n); ok(r.m === m && r.d === d, n, r); });
['Mohammed', 'Zlatan', 'Xiao', 'Björk', 'Ng', "D'Arcy", 'Tuppen', 'O'].forEach(n => { const r = D.nameDay(n); ok(r && r.m >= 1 && r.m <= 12 && r.d >= 1 && r.d <= 31, 'everybody gets a day: ' + n, r); ok(JSON.stringify(r) === JSON.stringify(D.nameDay(n)), 'and it is the same one next time: ' + n); });
// Easter and midsummer for some years.
[[2026, '2026-04-05'], [2027, '2027-03-28'], [2028, '2028-04-16'], [2030, '2030-04-21']].forEach(([y, k]) => ok(D.ymd(D.easter(y)) === k, 'Easter ' + y, D.ymd(D.easter(y))));
[[2026, '2026-06-19'], [2027, '2027-06-25'], [2028, '2028-06-23']].forEach(([y, k]) => ok(D.ymd(D.midsummer(y)) === k, 'Midsummer Eve ' + y, D.ymd(D.midsummer(y))));
// Weeks the Swedish way: Monday first, week 1 has the year's first Thursday.
[['2026-12-22', 52], ['2026-12-31', 53], ['2027-01-03', 53], ['2027-01-04', 1], ['2027-12-31', 52], ['2028-01-01', 52]].forEach(([k, w]) => ok(info(k).week === w, 'week of ' + k, info(k).week));
// Red days in 2027.
const red = ['01-01', '01-06', '03-26', '03-28', '03-29', '05-01', '05-06', '05-16', '06-06', '06-26', '11-06', '12-25', '12-26'].map(x => '2027-' + x);
for (let i = 0; i < 365; i++) { const d = new Date(2027, 0, 1 + i, 12), k = D.ymd(d); ok(info(k).red === (red.includes(k) || d.getDay() === 0), 'red day ' + k, info(k).red); }
ok(ids('2027-02-09').includes('semla'), 'Fat Tuesday 2027', ids('2027-02-09'));
end();
