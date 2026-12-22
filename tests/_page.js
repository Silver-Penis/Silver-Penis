// A pretend browser for the tests: a clock that can be moved, storage, and just enough page for the modules to load.
global.window = global;
const Real = Date; let now = Real.now();
global.Date = class extends Real { constructor(...a) { if (a.length) super(...a); else super(now); } static now() { return now; } };
const store = {};
Object.defineProperty(global, 'localStorage', { value: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } }, configurable: true });
const el = () => ({ style: {}, dataset: {}, classList: { add() {}, remove() {}, toggle() {} }, setAttribute() {}, appendChild() {}, addEventListener() {}, querySelector: () => null, querySelectorAll: () => [] });
global.document = Object.assign(el(), { hidden: false, head: el(), body: el(), documentElement: el(), getElementById: () => el(), createElement: el });
global.addEventListener = () => {}; global.dispatchEvent = () => true; global.CustomEvent = class {}; global.matchMedia = () => ({ matches: false, addEventListener() {} });
let fails = 0, n = 0;
exports.at = s => { now = new Real(s).getTime(); };
exports.store = store; exports.clear = () => Object.keys(store).forEach(k => delete store[k]);
exports.get = k => JSON.parse(store[k] || 'null');
exports.ok = (c, m, x) => { n++; if (!c) { fails++; console.log('FAIL', m, x === undefined ? '' : JSON.stringify(x)); } };
exports.end = () => { console.log(fails ? `${fails} of ${n} failed` : `all ${n} passed`); process.exit(fails ? 1 : 0); };
