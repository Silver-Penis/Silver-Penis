// node tests/streak-test.js  — days in a row, klämdagar and medals.
const { at, get, ok, end, store, clear } = require('./_page.js'); require('../days.js'); require('../loyalty.js');
const walk = (k, secs) => { const r = get('sp-round') || {}; r[k] = secs; store['sp-round'] = JSON.stringify(r); L.mark('round', { secs }); };
const L = window.SPLoyal, day = (d, h) => at(`2027-02-${String(d).padStart(2, '0')}T${h || '09'}:00:00`), visit = () => L.init({ sv: false }), S = () => get('sp-loyal');
for (let d = 1; d <= 7; d++) { day(d); visit(); walk('2027-02-0' + d, 90); if (d === 6) ok(!S().b.fika, 'six stamps are not a full card'); }
ok(S().s.visit.cur === 7 && S().s.round.cur === 7, 'seven days in a row', S().s); ok(S().kn === 2, 'seven visits earn a klämdag', S().kn); ok(S().b.v7 && S().b.r7, 'and two medals');
ok(S().b.fika, 'Monday to Sunday fills the fika card');
day(9); visit(); ok(S().s.visit.cur === 8 && S().kn === 1 && S().b.klam, 'one missed day is forgiven', S().s.visit); L.mark('round', { secs: 90 }); ok(S().s.round.cur === 8, 'also for the round', S().s.round);
day(9, '18'); visit(); ok(S().s.visit.cur === 8, 'two visits on one day count once');
day(12); visit(); ok(S().s.visit.cur === 1, 'two missed days with one klämdag left: starts again', S().s.visit); ok(S().s.visit.best === 8 && S().kn === 1, 'the best is remembered and the klämdag is kept', [S().s.visit, S().kn]);
clear(); day(1); visit(); day(2); visit(); day(4); visit(); ok(S().s.visit.cur === 1 && S().kn === 1, 'no klämdag is spent on a short streak', S());
clear(); at('2027-02-10T23:58:00'); visit(); at('2027-02-11T00:02:00'); L.mark('round', { secs: 200, date: '2027-02-10' }); ok(S().s.round.last === '2027-02-10', 'a round begun before midnight belongs to that day', S().s.round);
at('2027-02-11T09:00:00'); visit(); L.mark('round', { secs: 90 }); ok(S().s.round.cur === 2, 'and the next one goes on from there', S().s.round);
// Somebody who played before the records began.
clear(); store['sp-round'] = JSON.stringify({ '2027-02-08': 70, '2027-02-09': 55, '2027-02-10': 41 }); day(10); visit(); ok(S().s.round.cur === 3 && S().b.r3 && S().b.rfast, 'old rounds still count', S().s.round);
// The card that invites people back tells them that there is a round, and never asks them to keep anything going.
for (const sv of [false, true]) { L.init({ sv }); day(11); ok(L.roundToday().streak === 3 && !L.roundToday().done && !/keep|streak|row|svit|rad\b|\d/i.test(L.roundLine()), 'nobody is asked to keep a streak going', L.roundLine()); } L.init({ sv: false });
// A visitor from before klämdagar keeps everything.
clear(); store['sp-loyal'] = JSON.stringify({ s: { visit: { cur: 12, best: 12, last: '2027-02-09' } }, b: { welcome: '2027-01-29', v3: '2027-01-31', v7: '2027-02-04' }, played: ['round'] }); day(10); visit(); ok(S().s.visit.cur === 13 && S().b.v7 === '2027-02-04' && S().kn === 1, 'an older record goes on', S());
end();
