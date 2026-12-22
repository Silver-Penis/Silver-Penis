// node tests/scores-test.js  — the scoreboards: what is sent, what the lists leave out. A pretend database, nothing is sent anywhere.
const { get, ok, end, store, clear } = require('./_page.js');
global.setTimeout = () => 0; global.clearTimeout = () => {};
let sent = [], asked = [], up = true;
global.fetch = async (url, o) => {
  const b = JSON.parse((o || {}).body || '{}'), yes = j => ({ ok: true, json: async () => j }), no = { ok: false, json: async () => ({}) };
  if (/signUp/.test(url)) return yes({ idToken: 't', refreshToken: 'r', localId: 'me', expiresIn: '3600' });
  if (!up) return no;
  if (o.method === 'PATCH') { const s = +b.fields.s.integerValue, c = url.split('/documents/')[1].split('/')[0]; if (/^lb_round/.test(c) && (s < 5 || s > 36000)) return no; sent.push([c, s]); return yes({}); }   // as the real rules do
  const q = b.structuredQuery || b.structuredAggregationQuery.structuredQuery, f = q.where ? (q.where.compositeFilter ? q.where.compositeFilter.filters : [q.where]).map(x => x.fieldFilter.op + ' ' + x.fieldFilter.value.integerValue) : [];
  asked.push([b.structuredQuery ? 'list' : 'count', q.from[0].collectionId, ...f]); return yes(b.structuredQuery ? [] : [{ result: { aggregateFields: { n: { integerValue: '0' } } } }]);
};
require('../scores.js'); const S = window.SPScores, wait = () => get('sp-lb-wait') || {}, R = 'round_20270201';
(async () => {
  await S.submit(R, 3); ok(sent.pop()[1] === 5 && !wait()[R], 'a Round in three seconds is saved as five', wait());
  await S.submit('round_20270202', 90000); ok(sent.pop()[1] === 36000, 'a Round left open for a day is saved as ten hours');
  await S.submit('round_20270203', 48); ok(sent.pop()[1] === 48, 'any other Round as it was');
  store['sp-lb-wait'] = JSON.stringify({ round_20270204: 3 }); await S.submit('round_20270204', 3); ok(sent.length && sent.pop()[1] === 5 && !wait().round_20270204, 'one that an older version left waiting gets through too', wait());
  up = false; await S.submit('catch', 40); ok(wait().catch === 40, 'without a connection a score is kept', wait()); up = true; await S.submit('catch', 31); ok(sent.pop()[1] === 40 && wait().catch == null, 'and the best one is sent later', wait());
  const n = sent.length; await S.submit('catch', 12); ok(sent.length === n, 'a lower score is not sent');
  asked = []; await S.place('catch', {}); const L = asked.filter(a => a[0] === 'list'), C = asked.filter(a => a[0] === 'count');
  ok(L.length === 2 && L.every(a => a.includes('LESS_THAN_OR_EQUAL 5000')), 'the lists leave out what nobody can reach', L); ok(C.length && C.every(a => a.includes('LESS_THAN_OR_EQUAL 5000')) && C.some(a => a.includes('GREATER_THAN 40')), 'and so do the places', C);
  asked = []; await S.place(R, {}); ok(asked.length && asked.every(a => !a.join().includes('OR_EQUAL')) && asked.some(a => a.includes('LESS_THAN 5')), 'a Round has no ceiling, and quicker is better', asked);
  clear(); end();
})();
