// node tests/sunflower-test.js  — the sunflower's seeds never stand in line until they are straightened, and Sinret's two bells are as far apart as they should be.
const { ok, end } = require('./_page.js'); require('../almanac.js'); require('../app/band.js'); const A = window.SPAlmanac, B = window.SPBand, { GOLD, ROWS } = A._angles;
ok(Math.abs(GOLD - 137.50776405) < 1e-6, 'the golden angle', GOLD);
const at = (n, a) => A._seeds(n, a), way = p => Math.round((p[3] * 180 / Math.PI) % 360 * 100) / 100 % 360, rows = (n, a) => new Set(at(n, a).map(way)).size;
for (const n of [1, 2, 7, 30, 365, 1000]) ok(at(n, GOLD).length === n, 'one seed for every page: ' + n, at(n, GOLD).length);
ok(at(4000, GOLD).length === 1500, 'a very old flower is not too heavy to draw');
ok(rows(365, GOLD) === 365, 'no two in line'); ok(rows(365, ROWS) === 8, 'eight rows when it is straightened', rows(365, ROWS)); ok(rows(5, ROWS) === 5, 'five seeds, five rows');
const near = (n, a) => { const p = at(n, a); let m = 9; p.forEach((q, i) => p.slice(i + 1).forEach(r => { m = Math.min(m, Math.hypot(q[0] - r[0], q[1] - r[1])); })); return m; };
ok(near(365, GOLD) > 1.2, 'everybody has room', near(365, GOLD)); ok(near(365, ROWS) < near(365, GOLD) / 3, 'and in rows they do not');
const p = at(365, GOLD); ok(p.every((q, i) => !i || Math.hypot(q[0], q[1]) < Math.hypot(p[i - 1][0], p[i - 1][1])), 'the newest is in the middle, the first one furthest out');
ok(at(12.4, GOLD).length === 13, 'a seed on its way in counts while it grows');
const [lo, hi] = B._two, up = 12 * Math.log2(hi / lo); ok(Math.abs(hi / lo - (1 + Math.sqrt(5)) / 2) < 1e-9, 'the second bell is the golden ratio higher', hi / lo); ok(up > 8.3 && up < 8.4, 'and lies between two keys', up);
ok(new Date(B._ring).toLocaleString('sv-SE', { timeZone: 'Australia/Melbourne' }) === '2027-01-01 00:00:00', 'the bells begin at midnight in Melbourne', new Date(B._ring).toISOString());
end();
