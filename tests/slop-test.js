// node tests/slop-test.js : the premiere card counts down, says that the film is out by itself, and goes away.
const fs = require('fs'), path = require('path'), src = fs.readFileSync(path.join(__dirname, '../slop.js'), 'utf8'); let n = 0, bad = 0; const ok = (c, m, x) => { n++; if (!c) { bad++; console.log('FAIL', m, x === undefined ? '' : x); } };
const RealDate = Date; let T = 0, ticks = []; class D extends RealDate { constructor(...a) { if (a.length) super(...a); else super(T); } static now() { return T; } }
const mk = () => { const kids = {}; return { hidden: false, textContent: '', innerHTML: '', className: '', cls: new Set(), classList: { toggle(c, on) { this.o.cls[on ? 'add' : 'delete'](c); } }, addEventListener() {}, appendChild() {}, querySelector(q) { return kids[q] || (kids[q] = mk()); }, querySelectorAll() { return kids.all || (kids.all = [mk(), mk(), mk()]); } }; };
const el = () => { const e = mk(); e.classList.o = e; return e; };
const window = {}, document = { hidden: false, head: mk(), getElementById: () => null, createElement: mk, addEventListener() {} };
new Function('window', 'document', 'Date', 'setInterval', 'clearInterval', src)(window, document, D, f => ticks.push(f), () => {}); const S = window.SPSlop;
ok(new RealDate(S.AT).toLocaleString('sv-SE', { timeZone: 'Australia/Melbourne' }) === '2027-01-01 00:00:00', 'midnight in Melbourne'); ok(new RealDate(S.AT).toLocaleString('sv-SE', { timeZone: 'Europe/Stockholm' }) === '2026-12-31 14:00:00', 'two in the afternoon in Stockholm');
for (const sv of [false, true]) {
  ticks = []; T = S.AT - 3661000; const e = el(), l = el(); S.mount(e, { sv }); S.mount(l, { sv, line: true }); const num = () => e.querySelectorAll('.cd b').map(x => x.textContent).join(':'), all = () => ticks.forEach(f => f());
  ok(num() === '01:01:01', 'counts', num()); ok(!e.cls.has('out') && /YouTube/.test(e.querySelector('a').textContent), 'a reminder before'); ok(/14/.test(l.querySelector('a').textContent), 'the line before');
  T = S.AT - 1; all(); ok(num() === '00:00:01' && !e.cls.has('out'), 'not a second early'); T = S.AT; all(); ok(e.cls.has('out') && e.querySelector('a').textContent === (sv ? 'Se filmen nu' : 'Watch it now'), 'out by itself', e.querySelector('a').textContent); ok(!/14/.test(l.querySelector('a').textContent), 'the line after');
  T = S.END; all(); ok(e.hidden && l.hidden, 'gone by itself'); const late = el(); S.mount(late, { sv }); ok(late.hidden && !late.innerHTML, 'and stays away');
}
console.log(bad ? `${bad} of ${n} failed` : `all ${n} passed`); process.exit(bad ? 1 : 0);
