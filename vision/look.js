/* Runs beside the page (a worker), so that finding heads never holds up the moving picture. All the thinking is in cut.mjs. Asked by eyes() in volunteers.js.
   In: {go: 'wake' | 'look' | 'shoot' | 'wipe', id, ...}. Out: {id, r} or {id, bad}. */
'use strict';
const canvas = (w, h) => new OffscreenCanvas(w, h);
let C = null, E = null;
const jobs = {
  async wake(m) {
    const t = canvas(1, 1), g = t.getContext('webgl2') || t.getContext('webgl'); if (!g) throw new Error('no webgl here'); const l = g.getExtension('WEBGL_lose_context'); if (l) l.loseContext();
    const cut = await import(m.at + 'cut.mjs' + m.N); C = cut.make(canvas); E = await cut.wake(m.at, m.V, m.files, canvas); return [true];
  },
  look(m) { const t0 = performance.now(); let r; try { r = C.look(E, m.photo, m.t, m.mirror); } finally { m.photo.close(); } r.took = performance.now() - t0; return [r, r.mask ? [r.mask.buffer] : []]; },
  shoot(m) { let r; try { r = C.shoot(E, m.photo); } finally { m.photo.close(); } if (!r.bad) ['layer', 'edge', 'dark'].forEach(k => { r[k] = r[k].transferToImageBitmap(); }); return [r, r.bad ? [] : [r.layer, r.edge, r.dark]]; },
  wipe() { C.wipe(); return [true]; }
};
self.onmessage = async e => { const m = e.data; try { const [r, give] = await jobs[m.go](m); self.postMessage({ id: m.id, r }, give || []); } catch (x) { self.postMessage({ id: m.id, bad: String(x && x.message || x) }); } };
