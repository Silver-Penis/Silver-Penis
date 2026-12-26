// node tests/camera-test.js  — the moving picture in Tuppens Volunteers: with a pretend camera, chip and finder it shows every picture, in order, not late, and the box is where the head is.
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'); let bad = 0, n = 0; const ok = (c, m, x) => { n++; if (!c) { bad++; console.log('FAIL', m, x === undefined ? '' : x); } };
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
(async () => {
  const N = read('volunteers.js').match(/ N = '(\?v=\d+)'/)[1]; ok(read('vision/live.mjs').includes(`from './cut.mjs${N}'`), 'live.mjs asks for the same cut.mjs as volunteers.js', N);
  const { play } = await import('file://' + path.join(root, 'vision/live.mjs'));
  // look: how long the finder needs for one picture. Gives the pictures shown: when, taken when, and where the box was.
  async function run(look, secs = 6, gone = () => false) {
    let now = 0, id = 0; const due = [], at = (t, f) => { due.push({ t, f, id: ++id }); return id; }, head = t => 360 + 130 * Math.sin(t / 3000 * 2 * Math.PI), out = [], told = []; const was = [global.performance, global.requestAnimationFrame, global.cancelAnimationFrame];
    Object.defineProperty(global, 'performance', { value: { now: () => now }, configurable: true, writable: true }); global.requestAnimationFrame = f => at((Math.floor(now / 16.67 + 1e-6) + 1) * 16.67, () => f(now)); global.cancelAnimationFrame = () => {};
    let cam = null, k = 0; const video = { readyState: 4, videoWidth: 960, videoHeight: 1280, requestVideoFrameCallback: f => { cam = f; } }; const frame = () => { at(++k * 33.33, frame); const f = cam; cam = null; if (f) f(now); }; at(0, frame);
    const shelf = Array.from({ length: 10 }, (_, i) => ({ t: -1, tex: i })), masks = { made: 0, back: 0 };
    const scr = { shelf, lost: () => false, take: (o, v, w, h, m, t) => { o.t = t; }, mask: () => (masks.made++, {}), back: () => { masks.back++; }, show: p => { const f = shelf.find(q => q.tex === p.cam); out.push({ now, t: f.t, x: p.hs.length ? p.hs[0].x : null, s: p.s }); } };
    const mind = { photo: async () => ({}), look: (p, t) => new Promise(r => at(now + look, () => r({ t, hs: gone(t) ? [] : [{ x: head(t), y: 300, w: 200, roll: 0, low: .64 }], fit: { z: 1, x: 0 }, lo: 0, hi: 255, mask: new Uint8Array(2), took: look }))) };
    const film = play({ scr, video, mirror: true, mind, boxes: () => [], draws: () => ({ room: [0, 'a'], box: [0, 1], top: [0, 'b'] }), tell: h => told.push(h.length), fail: e => { throw e; } });
    while (due.length && now < secs * 1000) { due.sort((a, b) => a.t - b.t || a.id - b.id); const j = due.shift(); now = Math.max(now, j.t); j.f(); for (let i = 0; i < 8; i++) await null; }
    film.stop(); [global.requestAnimationFrame, global.cancelAnimationFrame] = [was[1], was[2]]; Object.defineProperty(global, 'performance', { value: was[0], configurable: true, writable: true });
    const o = out.filter(q => q.now > 1500), late = o.map(q => q.now - q.t).sort((a, b) => a - b), off = o.filter(q => q.x !== null).map(q => Math.abs(q.x - head(q.t)));
    return { o, fps: o.length / (secs - 1.5), late: late[late.length >> 1], worst: late[late.length - 1], off: Math.max(...off), order: o.every((q, i) => !i || q.t > o[i - 1].t), told, masks, head };
  }
  for (const [look, fps, late, off] of [[15, 28, 50, .5], [30, 28, 65, .5], [50, 28, 90, 6], [80, 26, 150, 9], [140, 20, 260, 16]]) {
    const r = await run(look); if (process.argv[2]) console.log(look, 'ms a look:', r.fps.toFixed(1), 'pictures a second,', r.late.toFixed(0), 'ms late, at most', r.worst.toFixed(0), ', box at most', r.off.toFixed(1), 'of 720 beside the head');
    ok(r.fps >= fps, `${look} ms a look: pictures a second`, r.fps); ok(r.late <= late, `${look} ms a look: how late`, r.late); ok(r.off <= off, `${look} ms a look: the box is on the head`, r.off); ok(r.order, `${look} ms a look: in order`); ok(r.masks.made - r.masks.back <= 7, 'no masks pile up', r.masks);
  }
  // Somebody walks out: the box stays until the finder has seen a picture without them, and then it is gone.
  const r = await run(50, 6, t => t > 3000); ok(r.o.some(q => q.x === null), 'an empty room has no box'); ok(!r.o.some(q => q.x === null && q.t <= 3000), 'nobody loses the box while they are there');
  console.log(bad ? `${bad} of ${n} failed` : `all ${n} passed`); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL', e); process.exit(1); });
