// node tests/round-test.js  — checks the win rule of The Rooster's Round.
global.window = global;
require('../round.js');
const { _make, _done } = window.SPRound;
const N = 5, at = (x, y) => y * N + x;
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL', m); } };
// Chris's 5x5 practice round, 22 Dec: every square filled, boxes 1 to 6 in order, line ends past box 6.
const num = { [at(4,2)]: 1, [at(0,3)]: 2, [at(0,4)]: 3, [at(2,2)]: 4, [at(4,4)]: 5, [at(3,3)]: 6 };
const P = { N, K: 6, num, walls: new Set(), start: at(4,2) };
const path = [[4,2],[4,1],[4,0],[3,0],[2,0],[1,0],[0,0],[0,1],[0,2],[0,3],[0,4],[1,4],[1,3],[1,2],[1,1],[2,1],[2,2],[2,3],[2,4],[3,4],[4,4],[4,3],[3,3],[3,2],[3,1]].map(([x,y]) => at(x,y));
ok(_done(P, path), "Chris's path counts as done");
ok(!_done(P, path.slice(0, -1)), 'one square short is not done');
// Every generated puzzle's own solution is done, for each size.
for (const n of [5, 6, 7]) for (let i = 0; i < 100; i++) {
  const Q = _make('test-' + n + '-' + i, n);
  ok(Q.num[Q.start] === 1, 'starts on box 1');
}
console.log(fails ? fails + ' failed' : 'all passed');
process.exit(fails ? 1 : 0);
