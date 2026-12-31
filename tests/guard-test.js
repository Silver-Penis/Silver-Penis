// node tests/guard-test.js  — the caretaker: good records are never touched, damaged ones are mended, and nothing is thrown away.
const { at, ok, end, store, clear } = require('./_page.js'); at('2027-02-10T09:00:00'); require('../guard.js'); require('../days.js'); require('../pet.js'); require('../loyalty.js');
const G = window.SPGuard, J = JSON.stringify, day = '2027-02-10', keep = (k, v) => ok(G.check(k, J(v)) === J(v), 'left alone: ' + k, [v, G.check(k, J(v))]), gives = (k, raw, want, m) => ok(G.check(k, raw) === (want === null ? null : J(want)), m || k, G.check(k, raw));
// What the site itself writes is left exactly as it is.
keep('sp-loyal', { s: { visit: { cur: 12, best: 40, last: day }, round: { cur: 3, best: 3, last: '2027-02-09' } }, b: { welcome: '2026-12-24', v3: '2027-01-02' }, played: ['round', 'catch'], kn: 2, kv: 0, kd: { '2027-02-01': 1 } });
keep('sp-round', { '2027-02-08': 70, '2027-02-09': 3725 }); keep('sp-round-x', { '2027-02-09': { c: 1, g: 'bbprb' }, [day]: { p: [0, 1, 7, 6], t: 93811, h: 2, b: 1, g: '-p-r' } });
keep('sp-alm', { t: day, n: 31, s: '2027-02-09' }); keep('sp-finds', { got: { knapp: '2027-01-01' }, last: day, id: 'knapp', again: true }); keep('sp-lb-sent', { catch: 41, round_20270209: 70 }); keep('sp-lb-wait', {}); keep('sp-lb-crowd', { round_20270210: { at: Date.now(), n: 0 } });
keep('sp-pet-auth', { id: 'a', rt: 'b', uid: 'c', exp: Date.now() }); keep('sp-pet-rank', { at: 1, p: 90, n: 12, x: 40, sn: 0, sx: 0 }); keep('sp-lb-cache', { catch: { at: 5, uid: 'u', me: 1234, w: [{ id: 'u', n: 1234, s: 9 }], s: [], wr: 1, sr: null, wn: 1, sn: 0 } });
keep('sp-roo', ['0', '6']); keep('sp-vol-hid', ['aB3_x', 'q-9']); gives('sp-vol-hid', '[1,"a","a","<b>"]', ['a']); keep('sp-vol-in', { s: 'wait', u: 'aB3' }); keep('sp-vol-in', { s: 'hung', u: 'aB3', n: 1 }); keep('sp-vol-in', { s: 'wait', u: 'aB3', o: 1 }); gives('sp-vol-in', '{"s":"wait","u":"a","n":"yes","z":2}', { s: 'wait', u: 'a' }); gives('sp-vol-in', '{"s":"gone","u":"a"}', null); keep('sp.hello', ['2027-02-08']); gives('sp.hello', '["2027-02-08","2027-02-08",3]', ['2027-02-08']); keep('sp.roos', [4, 0]); keep('sp.qseen', [3, 50]); keep('sp.bestquiz', 8); keep('sp.bestcatch', 185); keep('sp.newsseen', '2026-12-24');
// A rooster that has been looked after for two months, with everything the site can write down about him.
clear(); const P = window.SPPet; for (let i = 0; i < 60; i++) { at(new Date(Date.UTC(2026, 11, 22, 9) + i * 864e5 * 0.93).toISOString()); const s = P._load(); if (i % 9) ['feed', 'water', 'love', 'polish'].forEach(a => { P._give(s, a); P._earn(s, a, 2); }); s.mem = (s.mem || []).concat([['2027-01-05', 'lv', 3]]).slice(-40); s.diary = P._diary(Date.now() - 9e7, Date.now(), i % 2) || s.diary; s.tuck = '2027-01-04'; s.sulk = Date.now(); s.cv = s.vd = s.hap = '2027-01-04'; s.wear = i % 2 ? 'bow' : ''; s.tq = { d: '2027-01-04', n: 2 }; P._save(s); ok(G.check('sp-pet', store['sp-pet']) === store['sp-pet'], 'a real rooster is left alone, day ' + i); }
at('2027-02-10T09:00:00');
// A real record of streaks and medals.
clear(); for (let d = 1; d <= 9; d++) { at(`2027-02-0${d}T09:00:00`); window.SPLoyal.init({ sv: false }); window.SPLoyal.mark('round', { secs: 80 }); window.SPLoyal.mark('care'); ok(G.check('sp-loyal', store['sp-loyal']) === store['sp-loyal'], 'real streaks are left alone, day ' + d); }
at('2027-02-10T09:00:00');
// Damage is mended, and what is sound is kept.
gives('sp-loyal', '{"s":null,"b":{"welcome":"2026-12-24","v3":1},"played":"x"}', { s: {}, b: { welcome: '2026-12-24', v3: day }, played: [] }, 'medals survive a damaged record');
gives('sp-loyal', '{"s":{"visit":{"cur":9,"best":9,"last":"2031-01-01"}},"b":{},"played":[]}', { s: { visit: { cur: 9, best: 9, last: '2027-02-09' } }, b: {}, played: [] }, 'a date from a wrong clock does not freeze the streak');
gives('sp-round', '{"2027-02-09":61.7,"2027-02-10":"fast","x":1}', { '2027-02-09': 62 }); gives('sp-round-x', '{"2027-02-10":{"c":1,"g":7},"2027-02-09":5}', { '2027-02-10': { c: 1 } }); gives('sp-alm', '{"t":5,"n":"x","s":"2027-02-09"}', { s: '2027-02-09' });
gives('sp-roo', 'null', null); gives('sp-roo', '{"length":2}', null); gives('sp-roo', '["3",null,"3"]', ['3']); gives('sp.qseen', '{"a":1}', null); gives('sp.bestcatch', '"41"', 41); gives('sp.bestcatch', '{"a":', null); gives('sp-pet-auth', '{"rt":"r1"}', { rt: 'r1', id: '', exp: 0 }, 'a sign-in that can be renewed is kept');
const p = JSON.parse(G.check('sp-pet', J({ t: Date.now() + 9e12, food: 'x', water: 40, born: Date.now() + 9e12, mem: [null, ['2027-01-01', 'first', null]], wk: [null, [5, 9]], diary: { i: null }, bond: 'a' })));
ok(p.food === 80 && p.water === 40 && p.t === Date.now() && p.born === Date.now() && p.mem.length === 1 && p.wk[0][1] === 5 && !p.diary && !('bond' in p), 'a damaged rooster is mended', p);
ok(G.check('something-else', 'x{') === 'x{', 'records it does not know are left alone');
// Nothing is thrown away.
clear(); store['sp-roo'] = '{"a":1}'; store['sp-loyal'] = '{"s":{},"b":{},"played":[]}'; G.tidy(); ok(!('sp-roo' in store) && JSON.parse(store['sp-set-aside']).lost['sp-roo'] === '{"a":1}' && store['sp-loyal'], 'set aside, not thrown away', store);
// One part that fails does not take the others with it.
const warn = console.warn; console.warn = () => {}; ok(G.run('a', () => { throw new Error('x'); }) === undefined && G.run('b', () => 7) === 7 && G.failed.length === 1, 'one part at a time'); console.warn = warn;
end();
