/* Tuppens Volunteers: where the heads are, and what is cut away. Moved out of volunteers.js so that it can work beside the page (look.js) and never hold up the moving picture.
   make(canvas) gives the tools. canvas(w, h) makes a drawing surface: the page's own kind, or the kind that works beside it.
     look(E, photo, t, mirror)   one small picture from the camera, t is when it was taken: the heads, how the cut-out stands, and the mask (what is person, and what is paper edge)
     shoot(E, photo)     the picture that is kept: {bad: why} or {hs, fit, layer, edge, dark}
     wipe()              nothing of anybody is left
   wake(...) opens the two finders. The ways a face is kept out are listed at the top of volunteers.js. */
export const W = 720, H = 900, FINE = 1.5, MW = 256, MH = 320;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// files: {wasm, face, person}, as blobs. A canvas of our own each: left to themselves they guess from the browser's name what it can do, and guess wrong now and then.
export async function wake(at, V, files, canvas) {
  const m = await import(at + 'vision.mjs' + V), bin = URL.createObjectURL(files.wasm), fs = { wasmLoaderPath: at + 'vision_wasm_internal.js' + V, wasmBinaryPath: bin }, buf = async b => new Uint8Array(await b.arrayBuffer());
  try {
    const face = await m.FaceDetector.createFromOptions(fs, { canvas: canvas(1, 1), baseOptions: { modelAssetBuffer: await buf(files.face), delegate: 'CPU' }, runningMode: 'IMAGE', minDetectionConfidence: .35 });
    const body = await m.ImageSegmenter.createFromOptions(fs, { canvas: canvas(1, 1), baseOptions: { modelAssetBuffer: await buf(files.person), delegate: 'CPU' }, runningMode: 'IMAGE', outputConfidenceMasks: true, outputCategoryMask: false });
    return { face, body };
  } finally { URL.revokeObjectURL(bin); }
}

export function make(canvas) {
  // Heads in a canvas that shows the whole picture, or w by h of it: the middle of the face, its width, how much it leans, and low: how far below the middle nothing of the head is left, counted in faces.
  const LOW = .64;   // the chin is at .5
  function heads(E, c, least, cw = W, ch = H) {
    const kx = cw / c.width, ky = ch / c.height;
    return E.face.detect(c).detections.filter(d => d.categories[0].score >= least).map(d => {
      const b = d.boundingBox, k = d.keypoints, w = Math.max(b.width * kx, b.height * ky), X = (b.originX + b.width / 2) * kx, Y = (b.originY + b.height / 2) * ky, h = { x: X, y: Y, w, roll: 0, low: LOW, s: d.categories[0].score };
      if (k.length < 6) return h;
      const lean = Math.atan2((k[1].y - k[0].y) * ch, (k[1].x - k[0].x) * cw); if (Math.abs(lean) < 1.2) h.roll = clamp(lean, -.75, .75);
      // seen along the head itself: how far down the mouth is (an open one pushes the chin down), and where the ears are (a turned head has its back to one side)
      const u = Math.cos(h.roll), v = Math.sin(h.roll), on = (q, a, z) => ((q.x * cw - X) * a + (q.y * ch - Y) * z) / w;
      const eye = (on(k[0], -v, u) + on(k[1], -v, u)) / 2, mouth = on(k[3], -v, u), side = clamp((on(k[4], u, v) + on(k[5], u, v)) / 2 * .8, -.3, .3) * w;
      h.low = clamp(mouth + (mouth - eye) * .95, LOW, .9); h.x += side * u; h.y += side * v;
      return h;
    });
  }
  // ---- The scissors. The person finder gives a small, soft picture of everybody (mSmall in, one number for each dot out).
  const mSmall = canvas(MW, MH), small = () => mSmall.getContext('2d', { willReadFrequently: true }), N = MW * MH, K = MW / W, grey = new Float32Array(N), soft = new Float32Array(N), rim = new Float32Array(N), spare = new Float32Array(N), zone = new Uint8Array(N), heap = new Int32Array(N), sum = new Int32Array((MW + 1) * (MH + 1));
  const SOLID = .45, NONE = 0, BODY = 1, HEAD = 2, BESIDE = 3, OUT = 4;
  // One workbench for each size: what the camera saw, the cut-out person, the paper edge round the person, and its shadow.
  const benches = {};
  const bench = q => benches[q] || (benches[q] = { q, w: W * q, h: H * q, src: canvas(W * q, H * q), layer: canvas(W * q, H * q), edge: canvas(W * q, H * q), dark: canvas(W * q, H * q), a: new Uint8ClampedArray(W * q * H * q), at: null, part: null });
  const wipe = () => { Object.values(benches).forEach(b => { [b.src, b.layer, b.edge, b.dark].forEach(c => c.getContext('2d').clearRect(0, 0, c.width, c.height)); b.a.fill(0); }); small().clearRect(0, 0, MW, MH); [grey, soft, rim, spare].forEach(f => f.fill(0)); now = blank(); };

  // Which dots belong in the picture. Everything is counted from the heads that were found:
  //   the head itself is never shown; a body widens from the neck, the way people do; raised arms may stay, but nothing out there that is as thick as a head;
  //   and whatever does not hang together with a neck (friends half in the picture, a chair, a poster) is left on the floor.
  // trim: [left, right], which of the photo's own sides will show in the finished picture and have to be cut with scissors.
  // was: how much of the new picture counts against the one before (1: only the new one).
  function bodies(E, hs, was, trim) {
    const r = E.body.segment(mSmall), m = r.confidenceMasks[0], a = m.getAsFloat32Array(), mw = m.width, mh = m.height;
    for (let y = 0, i = 0; y < MH; y++) { const row = (y * mh / MH | 0) * mw; for (let x = 0; x < MW; x++, i++) { const v = a[row + (x * mw / MW | 0)]; grey[i] = was < 1 ? grey[i] + (v - grey[i]) * was : v; } }
    if (r.close) r.close();
    const me = hs.map(h => { const u = Math.cos(h.roll), v = Math.sin(h.roll), w = h.w * K, x = h.x * K, y = h.y * K, low = h.low * w; return { x, y, w, u, v, low, nx: x - v * low, ny: y + u * low, up: !h.extra && Math.abs(h.roll) > .55, extra: h.extra }; });
    let far = 0;
    for (let y = 0, i = 0; y < MH; y++) for (let x = 0; x < MW; x++, i++) {
      if (grey[i] <= .2) { zone[i] = OUT; continue; }
      let head = false, beside = false, body = false;
      for (const h of me) {
        const dx = x - h.x, dy = y - h.y, along = Math.abs(dx * h.u + dy * h.v), down = dy * h.u - dx * h.v;
        if (h.extra) { if (along < h.w * .92 && down < h.low && down > h.w * -1.1) head = true; continue; }
        if (down < h.low) { if (along < h.w * .98 && down > h.w * -2) head = true; else if (along < h.w * 1.62) beside = true; }
        if (h.up && dy < h.w * .5 && Math.abs(dx) < h.w * .98) head = true;
        const bx = Math.abs(x - h.nx), by = y - h.ny; if (by > h.w * -.1 && bx < Math.min(h.w * 2.7, h.w * .74 + 1.4 * Math.max(0, by))) body = true;
      }
      zone[i] = head ? HEAD : body ? BODY : beside ? BESIDE : NONE; if (zone[i] === NONE && grey[i] > SOLID) far++;
    }
    if (far > 30) {                                         // raised arms, or somebody else? Thick is what a square of this size fits into, and the edge of the picture counts as more of the same
      const w = Math.min(...me.filter(h => !h.extra).map(h => h.w)), r1 = Math.max(3, Math.round(w * .42)), r2 = Math.round(r1 * 1.35);
      const add = f => { for (let y = 0; y < MH; y++) { let n = 0; for (let x = 0; x < MW; x++) { n += f(y * MW + x); sum[(y + 1) * (MW + 1) + x + 1] = sum[y * (MW + 1) + x + 1] + n; } } };
      const area = (x, y, q) => { const x0 = Math.max(0, x - q), y0 = Math.max(0, y - q) * (MW + 1), x1 = Math.min(MW, x + q + 1), y1 = Math.min(MH, y + q + 1) * (MW + 1); return sum[y1 + x1] - sum[y0 + x1] - sum[y1 + x0] + sum[y0 + x0]; };
      add(i => grey[i] > SOLID ? 0 : 1); for (let y = 0, i = 0; y < MH; y++) for (let x = 0; x < MW; x++, i++) spare[i] = grey[i] > SOLID && !area(x, y, r1) ? 1 : 0;
      add(i => spare[i]); for (let y = 0, i = 0; y < MH; y++) for (let x = 0; x < MW; x++, i++) if (zone[i] === NONE && area(x, y, r2)) zone[i] = BESIDE;
    }
    soft.fill(0); let n = 0;
    me.forEach(h => { if (h.extra) return; for (let y = Math.max(0, h.ny | 0); y < Math.min(MH, h.ny + h.w * 1.2); y++) for (let x = Math.max(0, (h.nx - h.w * .6) | 0); x < Math.min(MW, h.nx + h.w * .6); x++) { const i = y * MW + x; if (zone[i] === BODY && grey[i] > SOLID) { zone[i] = OUT; soft[i] = grey[i]; heap[n++] = i; } } });
    for (let k = 0; k < n; k++) {
      const i = heap[k], x = i % MW;
      for (const j of [x ? i - 1 : -1, x < MW - 1 ? i + 1 : -1, i - MW, i + MW]) { if (j < 0 || j >= N || soft[j] || zone[j] === HEAD || zone[j] === BESIDE) continue; soft[j] = grey[j]; if (grey[j] > SOLID && zone[j] !== OUT) { zone[j] = OUT; heap[n++] = j; } }
    }
    // When the cut-out is made smaller its sides show, so they are cut by hand too, not quite straight.
    if (trim) for (let y = 0; y < MH; y++) { const l = 4 + 1.8 * Math.sin(y * .047) + 1.2 * Math.sin(y * .13 + 1), q = 4 + 1.8 * Math.sin(y * .041 + 2) + 1.2 * Math.sin(y * .11); if (trim[0]) for (let x = 0; x < l; x++) soft[y * MW + x] = 0; if (trim[1]) for (let x = MW - 1; x > MW - 1 - q; x--) soft[y * MW + x] = 0; }
    smooth(soft, 1); smooth(soft, 1); rim.set(soft); smooth(rim, 2); smooth(rim, 2);
  }
  // The mean of every dot and its neighbours, first sideways and then up and down.
  const acc = new Float64Array(MW);
  function smooth(f, r) {
    const n = 2 * r + 1, end = MW - 1 - r;
    for (let y = 0; y < MH; y++) { const o = y * MW; let s = 0; for (let k = -r; k <= r; k++) s += f[o + clamp(k, 0, MW - 1)]; for (let x = 0; x < MW; x++) { spare[o + x] = s / n; s += x < end ? x < r ? f[o + x + r + 1] - f[o] : f[o + x + r + 1] - f[o + x - r] : f[o + MW - 1] - f[o + x - r]; } }
    acc.fill(0); for (let k = -r; k <= r; k++) { const o = Math.max(k, 0) * MW; for (let x = 0; x < MW; x++) acc[x] += spare[o + x]; }
    for (let y = 0; y < MH; y++) { const o = y * MW, down = Math.min(MH - 1, y + r + 1) * MW, up = Math.max(0, y - r) * MW; for (let x = 0; x < MW; x++) { const s = acc[x]; f[o + x] = s / n; acc[x] = s + (spare[down + x] - spare[up + x]); } }
  }
  // The small soft picture, stretched to the size of a workbench, with a clean edge between lo and hi.
  function stretch(f, b, lo, hi) {
    const { w, h, a } = b, kx = MW / w, ky = MH / h, inv = 1 / (hi - lo), line = new Float32Array(MW + 1); if (!b.at) { b.at = new Int32Array(w); b.part = new Float32Array(w); for (let x = 0; x < w; x++) { const q = clamp((x + .5) * kx - .5, 0, MW - 1); b.at[x] = q | 0; b.part[x] = q - (q | 0); } }
    const { at, part } = b;
    for (let y = 0, i = 0; y < h; y++) {
      const q = clamp((y + .5) * ky - .5, 0, MH - 1), y0 = q | 0, p0 = y0 * MW, p1 = Math.min(MH - 1, y0 + 1) * MW, fy = q - y0; let any = false;
      for (let x = 0; x < MW; x++) { const v = f[p0 + x] + (f[p1 + x] - f[p0 + x]) * fy; line[x] = v; if (v > lo) any = true; } line[MW] = line[MW - 1];
      if (!any) { a.fill(0, i, i + w); i += w; continue; }
      for (let x = 0; x < w; x++, i++) { const k = at[x], v = (line[k] + (line[k + 1] - line[k]) * part[x] - lo) * inv; a[i] = v <= 0 ? 0 : v >= 1 ? 255 : v * v * (3 - 2 * v) * 255; }
    }
    return a;
  }
  // How dark and how light the person is, so that a dim kitchen gives as good a picture as a sunny window.
  const tone = { lo: 0, hi: 255 };
  function light(was) {
    const d = small().getImageData(0, 0, MW, MH).data, bin = new Int32Array(256); let n = 0;
    for (let i = 0; i < N; i++) if (soft[i] > .6) { bin[(d[i * 4] * 77 + d[i * 4 + 1] * 151 + d[i * 4 + 2] * 28) >> 8]++; n++; }
    if (n < 200) return; let lo = 0, hi = 255, k = 0; while (lo < 255 && (k += bin[lo]) < n * .02) lo++; k = 0; while (hi > 0 && (k += bin[hi]) < n * .02) hi--;
    lo = Math.min(lo, 70); hi = Math.max(hi, lo + 64, 96); const f = was ? .12 : 1; tone.lo += (lo - tone.lo) * f; tone.hi += (hi - tone.hi) * f;
  }
  // The person on a workbench: black and white like Volunteer 14, cut out with scissors, and with nothing at all where the head was.
  function person(E, b, hs, trim) {
    const { w, h, q } = b; small().drawImage(b.src, 0, 0, MW, MH); bodies(E, hs, 1, trim); light(false);
    const l = b.layer.getContext('2d'), im = b.src.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h), d = im.data, a = stretch(soft, b, .38, .62), map = new Uint8Array(256), range = 1 / (tone.hi - tone.lo);
    for (let i = 0; i < 256; i++) { const v = clamp((i - tone.lo) * range, 0, 1); map[i] = 14 + 236 * Math.pow(v, .84); }
    // The picture that is kept is printed, with the small dots of a newspaper.
    { const c = Math.PI * 2 / (4.6 * q); const cs = new Float32Array(w + h), sn = new Float32Array(w + h); for (let k = 0; k < w + h; k++) { cs[k] = Math.cos(k * c * .7071); sn[k] = Math.cos((k - h) * c * .7071); }
    for (let y = 0, i = 0, o = 0; y < h; y++) for (let x = 0; x < w; x++, i++, o += 4) { if (!a[i]) { d[o + 3] = 0; continue; } const v = map[(d[o] * 77 + d[o + 1] * 151 + d[o + 2] * 28) >> 8], s = 128 + 62 * (cs[x + y] + sn[x - y + h]), z = clamp(128 + (v - s) * 2.4, 0, 255); d[o] = d[o + 1] = d[o + 2] = v * .76 + z * .24; d[o + 3] = a[i]; } }
    l.clearRect(0, 0, w, h); l.putImageData(im, 0, 0); empty(l, hs, q);
    const e = b.edge.getContext('2d'), k = b.dark.getContext('2d'), z = stretch(rim, b, .07, .2); for (let i = 0, o = 0; i < z.length; i++, o += 4) { d[o] = 255; d[o + 1] = 250; d[o + 2] = 240; d[o + 3] = z[i]; }
    e.putImageData(im, 0, 0); empty(e, hs, q); k.globalCompositeOperation = 'source-over'; k.clearRect(0, 0, w, h); k.drawImage(b.edge, 0, 0); k.globalCompositeOperation = 'source-in'; k.fillStyle = '#2a1420'; k.fillRect(0, 0, w, h);
  }
  // Once more, with a ruler: from below the chin and over the top of the head, as it leans. For a face found afterwards, only the place where its box goes.
  function empty(g, hs, q) {
    hs.forEach(h => { const r = h.w * (h.extra ? .92 : .96), low = h.w * h.low, top = h.w * (h.extra ? 1.1 : 1.95); g.save(); g.scale(q, q); g.translate(h.x, h.y); g.rotate(h.roll); g.clearRect(-r, -top, r * 2, top + low); g.restore(); });
  }

  // Sitting too close is no trouble: the cut-out is made smaller, standing on the bottom edge, until the whole box and some of the room can be seen.
  function fit(hs) {
    const own = hs.filter(h => !h.extra); if (!own.length) return { z: 1, x: 0 };
    const big = Math.max(...own.map(h => h.w)), l = Math.min(...own.map(h => h.x - h.w * 1.15)), r = Math.max(...own.map(h => h.x + h.w * 1.15)), top = Math.min(...own.map(h => h.y - h.w * 1.3));
    let z = clamp(Math.min(W * .315 / big, (W - 24) / (r - l), (H - 14) / (H - top)), .56, 1); if (z > .965) z = 1; const free = W * (1 - z), x = clamp(W / 2 - z * (l + r) / 2, 0, free);
    return { z, x: x < GAP && free > GAP ? 0 : free - x < GAP ? free : x };                       // never just a sliver of the room beside the cut-out: some of it, or none
  }
  const GAP = 26, sides = f => f.z > .99 ? null : [f.x > GAP / 2, W * (1 - f.z) - f.x > GAP / 2];
  const place = (hs, f) => hs.map(h => Object.assign({}, h, { x: f.x + h.x * f.z, y: H - (H - h.y) * f.z, w: h.w * f.z }));

  // Is there still a face anywhere: somebody at the back, or on a T-shirt? Looks at what is left of the photo on plain grey, whole and in nine parts from close up,
  // and at both sides once more with a mirror held against the edge, because half a face does not look like a face until it has its other half.
  function facesLeft(E, b) {
    const q = b.q, full = canvas(b.w, b.h), f = full.getContext('2d'), t = canvas(360, 450), g = t.getContext('2d'), found = []; 
    f.drawImage(b.src, 0, 0); f.globalCompositeOperation = 'destination-in'; f.drawImage(b.layer, 0, 0); f.globalCompositeOperation = 'destination-over'; f.fillStyle = '#9a9a9a'; f.fillRect(0, 0, b.w, b.h);      // in its own colours: the printed one has dots, and dots can look like anything
    const add = (h, x, y) => { const n = Object.assign(h, { x, y, extra: true }); if (!found.some(k => Math.hypot(k.x - n.x, k.y - n.y) < Math.max(k.w, n.w) * .7)) found.push(n); };
    const look = (sx, sy, sw, sh) => { g.drawImage(full, sx * q, sy * q, sw * q, sh * q, 0, 0, 360, 450); heads(E, t, .64, sw, sh).forEach(h => add(h, sx + h.x, sy + h.y)); };
    look(0, 0, W, H); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) look(c * W / 4, r * H / 4, W / 2, H / 2);
    for (let side = 0; side < 2; side++) for (let r = 0; r < 3; r++) {
      const sy = r * H / 4, strip = (x, turned) => { g.save(); g.translate(x, 0); if (turned) g.scale(-1, 1); g.drawImage(full, side ? W * .75 * q : 0, sy * q, W / 4 * q, H / 2 * q, 0, 0, 180, 450); g.restore(); };
      strip(side ? 0 : 180, false); strip(side ? 360 : 180, true);
      heads(E, t, .64, W / 2, H / 2).forEach(h => { const d = Math.abs(h.x - W / 4); add(h, side ? W - d : d, sy + h.y); });
    }
    return found;
  }
  // The person without a face anywhere. Faces that turn up afterwards get a box of their own. Gives back all the heads, or null when it cannot be trusted.
  function safe(E, b, hs, trim) {
    for (let n = 0; n < 3; n++) { person(E, b, hs, trim); const more = facesLeft(E, b); if (!more.length) return hs; hs = hs.concat(more); }
    return null;
  }

  // One still picture. Everything about it is found anew, in full size, and nothing from the moving picture is used.
  function shoot(E, photo) {
    const b = bench(FINE), g = b.src.getContext('2d', { willReadFrequently: true });
    try {
      g.drawImage(photo, 0, 0, b.w, b.h); let hs = heads(E, b.src, .35); if (!hs.some(q => q.s >= .5)) return { bad: 'noHead' };
      const f = fit(hs); hs = safe(E, b, hs, sides(f)); if (!hs) return { bad: 'leak' };
      return { hs: place(hs, f), fit: f, layer: b.layer, edge: b.edge, dark: b.dark };
    } catch (e) { return { bad: 'noHead' }; } finally { g.clearRect(0, 0, b.w, b.h); now.warm = false; }
  }

  // ---- The moving picture. How much things are calmed depends on the time between two looks, not on how many there are, so that a slow phone and a fast one behave alike.
  const blank = () => ({ seen: [], t: 0, met: 0, fit: { z: 1, x: 0 }, fresh: true, warm: false, n: 0 }), HOLD = 350;      // a head that is not found keeps its box this long
  let now = blank(); const tiny = canvas(MW / 2, MH / 2);
  function look(E, photo, t, mirror) {
    const S = now, dt = clamp(t - S.t, 1, 400), part = f => 1 - Math.pow(1 - f, dt / 33); S.t = t; const g = small(); g.save(); if (mirror) { g.translate(MW, 0); g.scale(-1, 1); } g.drawImage(photo, 0, 0, MW, MH); g.restore();
    tiny.getContext('2d', { willReadFrequently: true }).drawImage(mSmall, 0, 0, tiny.width, tiny.height); const found = heads(E, tiny, .5);      // the head finder makes its picture smaller than this anyway
    // Steady for somebody who holds still, at once for somebody who moves.
    if (found.length) { found.forEach(n => { const p = S.seen.find(q => Math.hypot(q.x - n.x, q.y - n.y) < n.w * .6); if (!p) return; const go = part(clamp(.3 + Math.hypot(p.x - n.x, p.y - n.y) / n.w * 9, 0, .92)); n.x = p.x + (n.x - p.x) * go; n.y = p.y + (n.y - p.y) * go; [['w', n.w], ['roll', .5], ['low', .5]].forEach(([k, of]) => { n[k] = p[k] + (n[k] - p[k]) * part(clamp(.2 + Math.abs(n[k] - p[k]) / of * 5, 0, .85)); }); }); S.seen = found; S.met = t; } else if (t - S.met > HOLD) S.seen = [];
    if (!S.seen.length) { S.fresh = true; S.warm = false; return { t, hs: [], fit: S.fit, lo: tone.lo, hi: tone.hi, mask: null }; }
    // The size of the cut-out follows calmly, so that somebody who leans forward does not make the whole room jump.
    const f = fit(S.seen), c = S.fresh ? 1 : 1 - Math.exp(-dt / 600); S.fresh = false; S.fit = { z: S.fit.z + (f.z - S.fit.z) * c, x: S.fit.x + (f.x - S.fit.x) * c };
    bodies(E, S.seen, S.warm ? Math.max(.55, part(.55)) : 1, sides(S.fit)); if (!S.warm || S.n++ % 4 === 0) light(S.warm); S.warm = true;
    // Two numbers for each dot. Only the part of each that decides anything is kept, so that eight bits are plenty (live.mjs reads them the same way).
    const mask = new Uint8Array(N * 2); for (let i = 0, o = 0; i < N; i++) { const a = (soft[i] - .2) * 425, z = rim[i] * 638; mask[o++] = a < 0 ? 0 : a > 255 ? 255 : a; mask[o++] = z > 255 ? 255 : z; }
    return { t, hs: S.seen.map(({ x, y, w, roll, low }) => ({ x, y, w, roll, low })), fit: S.fit, lo: tone.lo, hi: tone.hi, mask };
  }

  return { look, shoot, wipe, heads, person, facesLeft, safe, fit, place, sides, bench };
}
