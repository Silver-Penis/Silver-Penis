/* Low-Flying Rooster / Lågflygande tupp, whole: one file for the website and the app. fly.js fetches it when somebody opens the door.
   In this order: the flying itself (SPFlightCore), its sounds, the ten places, the drawing and the finger (SPFlight), the folder (SPFlightBook), and the cards around it all (SPFlightShow).
   Where to change what is in NOTES.md, "Low-Flying Rooster". The numbers in SPFlightCore are the game: change them, and old scores are no longer fair. */
/* Low-Flying Rooster: the flying itself, with no picture and no sound, so that the test pilot flies exactly what a person flies.
   Units: 560 of sky and 60 of ground. Everything moves in steps of 1/120 second. y is the middle of the circle on his body; down is up in numbers.
   ROUTE is the list of places. at: the gate where it begins. What its gates do:
     slide/per   the whole opening goes slowly up and down            swing   it stands wide open and has closed to its normal size well before he is there
     pair        two and two, like chords                              roll    every second one rolls some way towards him
     shift       every second opening moves once, after a bell         air     every second space between gates has warm air that holds him up
     float       he falls slower and flaps softer, and rises as high   quiet   no gates at all, for so many seconds
   down, up: the largest drop and climb between two gates. box, bun: the gates where a foil box and a bun wait. */
(function (root) {
  const SKY = 560, GROUND = 60, AHEAD = 240, DT = 1 / 120;
  // The numbers he tried and liked on 30 December 2026. g: fall, f: what a flap gives, term: fastest fall, gap/v/sp: the opening, the speed and the distance, from gate 0 to gate `ramp`.
  const P = { g: 1350, f: 400, term: 450, gap0: 200, gap1: 150, v0: 150, v1: 190, sp0: 250, sp1: 220, w: 64, r: 15, ramp: 50, up0: 60, up1: 130, down: 90, first: 480, mid: .12, door: 100, wing: 46 };
  const ROUTE = [
    { id: 'studio', at: 0, box: 3 }, { id: 'inst', at: 10, slide: 14, per: 3.6, down: 60, box: 15, bun: 19 }, { id: 'falun', at: 25, swing: true, box: 32, bun: 37 },
    { id: 'church', at: 45, pair: true, box: 51, bun: 59 }, { id: 'siljan', at: 70, slide: 18, per: 4, down: 60, up: 90, box: 78, bun: 88 }, { id: 'kiruna', at: 100, roll: 44, down: 75, box: 110, bun: 124 },
    { id: 'space', at: 140, float: true, down: 60, up: 90, box: 152, bun: 170 }, { id: 'hills', at: 190, air: true, down: 60, box: 204, bun: 228 }, { id: 'glenelg', at: 250, shift: 46, down: 60, up: 90, box: 264, bun: 290 },
    { id: 'jetty', at: 312, quiet: 12 }, { id: 'again', at: 312 }];
  const LAST = ROUTE.length - 1, GRACE = 144;                       // how long nothing can hit him after his box has taken a bump
  const rng = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const placeAt = n => { let i = 0; while (i + 1 < ROUTE.length && n >= ROUTE[i + 1].at) i++; return i; }, soft = q => (q = Math.max(0, Math.min(1, q)), q * q * (3 - 2 * q));
  // o: {from: the gate to begin at, card: the gate where a postcard waits}
  function flight(seed, p, o) {
    p = p || P; o = o || {}; const R = rng(seed), gates = [], from = o.from || 0, k0 = from >= ROUTE[LAST].at ? LAST - 1 : placeAt(from);
    const s = { p, y: 250, v: 0, x: 0, score: from, from, gates, doors: [], picks: [], airs: [], k: k0, k0, worn: false, grace: 0, dead: null, steps: 0, prev: 280, n: from, flaps: 0 };
    const mix = (a, b, k) => a + (b - a) * Math.min(1, k / p.ramp);
    function gate() {
      const n = s.n++, k = placeAt(n), pl = ROUTE[k], last = gates[gates.length - 1], i = n - pl.at, fresh = i === 0 && n > from, g = mix(p.gap0, p.gap1, n), odd = i % 2 === 1, twin = pl.pair && odd, u = R() * 2 - 1, d = twin ? 24 : Math.min(pl.up || 999, mix(p.up0, p.up1, n));
      const am = i ? pl.slide || 0 : 0, sh = pl.shift && odd ? pl.shift * (R() < .5 ? -1 : 1) : 0, lo = 60 + am + Math.abs(sh) + g / 2, was = s.prev, step = mix(p.sp0, p.sp1, n);
      const c = Math.max(lo, Math.min(SKY - lo, s.prev + (u > 0 ? u * Math.min(d, pl.down || p.down) : u * d))), roll = pl.roll && odd ? pl.roll : 0, quiet = n === ROUTE[LAST].at ? ROUTE[LAST - 1].quiet * p.v1 : 0;
      const q = { x0: last ? last.x0 + (twin ? 122 : step + (pl.pair && i ? 62 : 0)) + roll * .7 + (fresh ? p.door : 0) + quiet : p.first + quiet, c0: c, g, n, k, am, sh, roll, ph: R() * TAU, off: 0, done: false }; q.x = q.x0; s.prev = c + sh; gates.push(q);
      if (last && fresh) { if (quiet) { s.doors.push({ x: last.x0 + p.w + 70, k: LAST - 1 }); s.doors.push({ x: q.x0 - 150, k }); } else s.doors.push({ x: (last.x0 + p.w + q.x0) / 2, k }); } else if (!last && quiet) s.doors.push({ x: q.x0 - 150, k });
      const from0 = last ? last.x0 + p.w : q.x0 - 240, midx = (from0 + q.x0) / 2, y = Math.max(70, Math.min(SKY - 70, (was + s.prev) / 2)), what = n === pl.box ? 'box' : n === pl.bun ? 'bun' : n === o.card ? 'card' : ''; if (what) s.picks.push({ what, k, x: midx, y });
      if (pl.air && !odd && i) s.airs.push({ a: from0 + 26, b: q.x0 - 26 });
    }
    const TAU = 6.2832, slow = [p.g * .64, p.f * .8, p.term * .8];
    const PHYS = () => ROUTE[s.k].float ? slow : [p.g, p.f, p.term];
    // Where the opening of a gate is at this moment: its middle, its size, and how open it stands (1 is wide open).
    s.mid = g => g.c0 + (g.am ? g.am * Math.sin(s.steps * DT * TAU / ROUTE[g.k].per + g.ph) : 0) + (g.sh ? g.sh * soft((225 - g.x + s.x) / 105) : 0);
    s.open = g => ROUTE[g.k].swing ? soft((g.x - s.x - 95) / 125) : 0;
    s.size = g => g.g + s.open(g) * p.wing * 2;
    s.rises = () => { const [g, f] = PHYS(); return f * f / 2 / g; };
    for (let i = 0; i < 4; i++) gate();
    s.flap = () => { s.v = -PHYS()[1]; s.flaps++; };
    // A box on his head takes one bump for him. After that nothing can touch him for a little while, and never while he is still inside something.
    const hit = d => { if (s.worn) { s.worn = false; s.grace = GRACE; if (d.by === 'ground') { s.y = SKY - p.r; s.v = -p.f; } else if (s.v > 0) s.v = -p.f * .55; return 'bump'; } s.dead = d; return 'hit'; };
    // One step. Answers with what happened: 'gate', 'top', 'hit', 'bump', 'box', 'bun', 'card', 'door', or nothing.
    const owed = [], tell = e => { owed.push(e); };
    s.step = () => {
      if (s.dead) return ''; s.steps++; if (s.grace > 0) s.grace--; let [G, , term] = PHYS(); s.held = false;
      s.x += mix(p.v0, p.v1, s.score) * DT; for (const a of s.airs) if (s.x > a.a && s.x < a.b) { s.held = true; if (s.v > 0) { G *= .5; term *= .5; } }
      s.v = s.v > term ? Math.max(term, s.v - 1500 * DT) : Math.min(term, s.v + G * DT); s.y += s.v * DT;
      for (const d of s.doors) if (!d.in && s.x > d.x) { d.in = true; s.k = d.k; tell('door'); }
      if (s.y < p.r) { if (s.v < -60) tell('top'); s.y = p.r; if (s.v < 0) s.v = 0; }
      if (s.y > SKY - p.r) { if (s.grace > 0) { s.y = SKY - p.r; s.v = -p.f; } else { tell(hit({ by: 'ground' })); if (s.dead) return 'hit'; } }
      for (const g of gates) {
        if (g.done) continue; if (g.roll) g.x = g.x0 - g.roll * soft((330 - g.x0 + s.x) / 250);
        const dx = Math.max(g.x - s.x, 0, s.x - g.x - p.w);
        if (dx < p.r) {
          const l = Math.sqrt(p.r * p.r - dx * dx), c = s.mid(g), h = s.size(g) / 2, over = s.y - l < c - h, under = s.y + l > c + h;
          if (over || under) { if (s.grace > 0) { if (s.grace < 3) s.grace = 3; } else { tell(hit({ by: over ? 'over' : 'under', g, face: s.x < g.x })); if (s.dead) return 'hit'; } }
          g.off = Math.max(g.off, Math.abs(s.y - c) * (Math.abs(s.x - g.x - p.w / 2) < 6 ? 1 : 0));                    // how far from the middle he was, halfway through
        } else if (g.x + p.w < s.x) { g.done = true; g.mid = g.off < g.g * p.mid; s.score++; s.last = g; gate(); tell('gate'); }
      }
      for (const q of s.picks) if (!q.gone && Math.abs(q.x - s.x) < 27 && Math.abs(q.y - s.y) < 31 && !(q.what === 'box' && s.worn)) { q.gone = true; if (q.what === 'box') s.worn = true; tell(q.what); }
      while (gates[0].x + p.w < s.x - 280) gates.shift(); if (s.picks[0] && s.picks[0].x < s.x - 280) s.picks.shift(); if (s.airs[0] && s.airs[0].b < s.x - 280) s.airs.shift();
      return owed.length ? owed.shift() : '';
    };
    return s;
  }
  // A pilot with steady hands, for the filming mode and the tests. Answers whether to flap now.
  function pilot(s, lead) { const g = s.gates.find(g => !g.done), y = s.y + s.v * (lead || 0); return s.v > -60 && y > (g.x - s.x > 700 ? 300 + Math.sin(s.x / 260) * 90 : s.mid(g) + s.rises() / 2); }
  root.SPFlightCore = { SKY, GROUND, AHEAD, DT, P, ROUTE, LAST, placeAt, flight, rng, pilot };
})(typeof window === 'undefined' ? globalThis : window);
/* Low-Flying Rooster: its sounds, made in the browser with the tools in sound.js. Ten places, each with its own quiet room, its own instrument for the gate notes and its own crash.
   Quieter than they look on paper: the flap is heard most, so it is the softest. Nothing is louder than his crow (which is in sound.js). */
(function () {
  if (!window.SPSound || !SPSound.add) return;
  const third = { 0: 4, 2: 3, 4: 3, 5: 4, 7: 4, 9: 3, 11: 3 };
  SPSound.add(k => {
    // What drives him, worked out once and kept: thirteen soft puffs, a tenth of a second or so each, and the last three longer. A slow flutter with most of the edge taken off, and air around it. Kept low and never twice the same in a row, because it is heard a thousand times.
    // Of each: how long, the flutter at the start and at the end, how open it is, how much air.
    const PF = [[.1, 150, 96, 760, .5], [.12, 128, 108, 640, .6], [.09, 176, 120, 820, .5], [.13, 116, 88, 600, .55], [.11, 140, 158, 700, .6], [.1, 190, 140, 780, .7], [.14, 104, 92, 560, .5], [.09, 160, 104, 900, .8], [.12, 132, 84, 680, .45], [.11, 122, 136, 620, .7], [.3, 112, 70, 620, .4], [.36, 92, 104, 560, .45], [.26, 138, 78, 700, .35]], bufs = []; let lastFlap = -1, flapAt = 0;
    const flapBuf = i => {
      if (bufs[i] && bufs[i].r === k.ctx.sampleRate) return bufs[i].b;
      const [len, f0, f1, cut, air] = PF[i], r = k.ctx.sampleRate, n = Math.round(r * len), b = k.ctx.createBuffer(1, n, r), d = b.getChannelData(0), q = 1 - Math.exp(-6.2832 * cut * 3 / r), h = 1 - Math.exp(-6.2832 * 520 / r), W = 6.2832 * (430 + i * 37 % 190) / r, A = Math.sin(W) / 5, C = 2 * Math.cos(W); let ph = 0, l1 = 0, l2 = 0, l3 = 0, l4 = 0, y1 = 0, y2 = 0, w = 0, amp = 1, open = .28, pow = 0, top = 0;
      for (let j = 0; j < n; j++) {
        const p = j / n; ph += f0 * (len > .2 ? 1.05 : 1.14) * Math.pow(f1 / f0, p) * (1 + .05 * Math.sin(p * 9 + i)) / r; if (ph >= 1) { ph -= 1; amp = .72 + Math.random() * .28; open = .22 + Math.random() * .1; }
        w += ((Math.random() * 2 - 1) - w) * .22; const v = (ph < open ? Math.sin(Math.PI * ph / open) * amp : -.1) + w * air * (.35 + .65 * (1 - p));
        l1 += (v - l1) * q; l2 += (l1 - l2) * q; l3 += (l2 - l3) * h; const u = l2 - l3; l4 += (u - l4) * h; const y = (A * u + C * y1 - (1 - A) * y2) / (1 + A); y2 = y1; y1 = y;      // a hollow note in the middle, for a small speaker
        const env = Math.min(1, p * len / .008) * Math.pow(Math.min(1, (1 - p) / (len > .2 ? .45 : .75)), 1.4); d[j] = (u - l4 + y * 2.2) * env; pow += d[j] * d[j]; top = Math.max(top, Math.abs(d[j]));
      }
      const g = Math.min(.95 / top, .3 / Math.sqrt(pow / n)); for (let j = 0; j < n; j++) d[j] *= g; bufs[i] = { r, b }; return b;
    };
    // x: big, a longer one; bun, lower; box, heard from inside a foil box; far, there is not much air out there. Quick ones after each other are quieter.
    const puff = (t, x) => {
      let i = Math.floor(Math.random() * 10); if (i === lastFlap) i = (i + 1) % 10; if (x === 'big') i = 10 + Math.floor(Math.random() * 3); lastFlap = i; const quick = t - flapAt < .34; flapAt = t;
      const s = k.ctx.createBufferSource(), g = k.ctx.createGain(); s.buffer = flapBuf(i); s.playbackRate.value = k.near(x === 'bun' ? .74 : x === 'far' ? .86 : 1, .07); g.gain.value = k.near(x === 'big' ? .3 : quick ? .22 : .29, .1); let o = g;
      if (x === 'box' || x === 'far') { const f = k.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = x === 'box' ? 620 : 520; g.gain.value *= 1.05; g.connect(f); o = f; } s.connect(g); o.connect(k.out); s.start(t);
    };
    const put = (b, t, vol) => { const s = k.ctx.createBufferSource(), g = k.ctx.createGain(); s.buffer = b; g.gain.value = vol; s.connect(g); g.connect(k.out); s.start(t); };
    // A plucked string a long way across the room.
    const pluck = (f, t, v, d) => { k.tone(f, t, d, 'triangle', v); k.tone(f * 2.003, t, d * .55, 'sine', v * .45); k.tone(f * 3.01, t, d * .25, 'sine', v * .3); k.hiss(t, .012, v * 1.6, 3000, 1800, 1, p => 1 - p); };
    const bell = (t, v) => { [1, 1.51, 2.62, 3.4].forEach((m, i) => k.tone(k.near(587 * m, .006), t, .5 - i * .08, i ? 'sine' : 'triangle', v * (1 - i * .2))); k.tone(k.near(587, .01), t + .19, .3, 'triangle', v * .5); };
    let hum = null; const beds = {};
    // Two seconds of a room, made once and played round and round. The ends meet, because everything in it fits a whole number of times.
    const bed = (x, r) => {
      const n = r * 2, b = k.ctx.createBuffer(1, n, r), d = b.getChannelData(0); let a = 0, c = 0; const sin = (f, i) => Math.sin(i / r * 6.2832 * f);
      let at = 0; const go = m => { const to = Math.min(n, at + m); for (let i = at; i < to; i++) {
        const w = Math.random() * 2 - 1, e = Math.min(1, Math.min(i, n - i) / 2400);
        if (x === 'inst') { a += (w - a) * .3; c += (a - c) * .08; d[i] = (a - c) * .28 * e + .1 * sin(200, i) + .06 * sin(400, i) + .045 * sin(600, i) * (1 + .4 * sin(1, i)); }
        else if (x === 'falun') { a += (w - a) * (.05 + .035 * sin(.5, i)); c += (a - c) * .5; d[i] = c * 1.7 * (.65 + .35 * sin(.5, i)) * e; }
        else if (x === 'church') { a += (w - a) * .05; c += (a - c) * .3; d[i] = c * .9 * e + (.07 * sin(98, i) + .05 * sin(196.5, i) + .03 * sin(294, i)) * (.75 + .25 * sin(.5, i)); }
        else if (x === 'siljan') { a += (w - a) * (.07 + .05 * sin(1, i)); c += (a - c) * .4; d[i] = c * 1.5 * (.5 + .5 * Math.pow(.5 + .5 * sin(1, i), 2)) * e; }
        else if (x === 'kiruna') { a += (w - a) * .045; c += (a - c) * .25; d[i] = c * 2.4 * (.55 + .45 * sin(.5, i)) * e + .03 * sin(330, i) * (.5 + .5 * sin(.5, i)); }
        else if (x === 'space') d[i] = .1 * sin(110, i) * (.7 + .3 * sin(.5, i)) + .06 * sin(165, i) * (.6 + .4 * sin(1, i)) + .05 * sin(220.5, i) + .03 * sin(440, i) * (.5 - .5 * sin(.5, i));
        else if (x === 'hills') { a += (w - a) * .5; c += (a - c) * .2; d[i] = (a - c) * .34 * (.5 + .5 * Math.abs(sin(11, i))) * (.7 + .3 * sin(.5, i)) * e + c * .5 * e; }
        else if (x === 'glenelg' || x === 'jetty') { const s = x === 'jetty' ? .5 : 1; a += (w - a) * (.09 + .06 * sin(.5, i)); c += (a - c) * .45; d[i] = c * 1.9 * Math.pow(.5 + .5 * sin(.5, i), 1.5) * e + (s < 1 ? .035 * sin(147, i) : .03 * sin(220, i)) * (.6 + .4 * sin(1, i)); }
        else { a += (w - a) * .12; c += (a - c) * .5; d[i] = c * (.75 + .25 * sin(1.5, i)) * e + .05 * sin(200, i) + .025 * sin(600, i) * (1 + .3 * sin(3, i)); }
      }
      at = to; return at >= n; }; return { r, b, go, x };
    };
    // A room takes a moment to work out, so the next one is made a little at a time while he is still in this one.
    const room = x => { x = x === 'again' ? 'studio' : x; const r = k.ctx.sampleRate; return beds[x] && beds[x].r === r ? beds[x] : beds[x] = bed(x, r); }, ready = x => { const q = room(x); if (q.go) { q.go(1e9); q.go = null; } return q.b; };
    const slowly = x => { const q = room(x), more = () => { if (!q.go) return; if (q.go(5000)) q.go = null; else setTimeout(more, 60); }; setTimeout(more, 200); };
    return {
      flyReady: (t, x) => { if (x) slowly(x); },
      flyFlap: puff,
      // The last word, some time after he has landed. It is a small one.
      flyAfter: t => { const s = k.ctx.createBufferSource(), g = k.ctx.createGain(); s.buffer = flapBuf(2); s.playbackRate.value = k.near(1.75, .06); g.gain.value = .2; s.connect(g); g.connect(k.out); s.start(t); },
      // One gate, one note of an old tune. x: {m: the note, two: he went through the middle, so somebody sings along, tone: the instrument of the place}
      flyNote: (t, x) => {
        const f = m => 440 * Math.pow(2, (m + 12 - 69) / 12), n = [x.m]; if (x.two) n.push(x.m + (third[((x.m % 12) + 12) % 12] || 4));
        n.forEach((m, i) => { const a = f(m), v = i ? .7 : 1, at = t + i * .012;
          if (x.tone === 'inst') { k.ding(a, at, .5, .27 * v); k.tone(a * 4, at, .03, 'square', .05 * v); k.hiss(at, .012, .4 * v, 3600, 2400, 1.4, p => 1 - p); }              // a bell on a typewriter
          else if (x.tone === 'organ') { [1, 2, 3, 4].forEach((q, j) => k.tone(a * q, at, .46, 'sine', [.25, .13, .07, .05][j] * v)); k.hiss(at, .05, .16 * v, 1600, 900, 1.4, p => 1 - p); }
          else if (x.tone === 'glass') { k.tone(a * 2, at, .62, 'sine', .2 * v); k.tone(a * 5.4, at, .18, 'sine', .07 * v); k.tone(a, at, .3, 'triangle', .16 * v); }
          else if (x.tone === 'ice') { k.ding(a * 2, at, .55, .17 * v); k.tone(a, at, .32, 'triangle', .2 * v); }
          else if (x.tone === 'wide') { k.tone(a, at, .7, 'sawtooth', .05 * v, a * 1.004); k.tone(a * 1.006, at, .7, 'triangle', .2 * v); k.tone(a * 2, at + .09, .5, 'sine', .08 * v); }
          else if (x.tone === 'banjo') { pluck(a, at, .24 * v, .34); k.tone(a * 1.5, at + .05, .12, 'triangle', .05 * v); }
          else if (x.tone === 'brass') { k.voice(at, [[0, a * .97], [.05, a], [.36, a]], .34 * v, a * 1.7, 2300, 4, a * .003); k.tone(a * 2, at + .02, .16, 'triangle', .07 * v); }
          else if (x.tone === 'falun') { k.voice(at, [[0, a * .985], [.05, a], [.42, a]], .3 * v, a * 2.1, 2900, 6, a * .006); k.tone(a, at, .4, 'triangle', .13 * v); }           // a fiddle on a farm
          else { k.tone(a, at, .5, 'triangle', .34 * v); k.tone(a * 2, at, .25, 'sine', .13 * v); if (!i) k.tone(a * 4, at, .06, 'sine', .07); } });
      },
      // A chrome rooster and a cardboard box in foil: the box gives way, the rooster rings a little.
      flyHit: t => {
        k.tone(240, t, .16, 'triangle', .6, 105); k.tone(520, t, .06, 'triangle', .34, 300); k.hiss(t, .05, 1.1, 1400, 600, .8, p => Math.pow(1 - p, 2));
        for (let i = 0; i < 9; i++) k.hiss(t + .02 + i * .022 + Math.random() * .012, .014 + Math.random() * .02, .35 + Math.random() * .5, k.near(4800, .3), k.near(3300, .3), 2.2, p => Math.pow(1 - p, 2));
        [1180, 1790, 2930].forEach((f, i) => k.tone(k.near(f, .02), t + .012, .3 - i * .06, 'sine', .09));
      },
      // He comes down on a box, or on the floor. x: 1 is the floor.
      flyLand: (t, x) => { const f = x ? 190 : 260; k.tone(f, t, .12, 'sine', .55, f * .55); k.tone(f * 2.4, t, .07, 'triangle', .32, f * 1.5); k.hiss(t, .05, x ? .7 : 1.1, x ? 900 : 2600, x ? 500 : 1500, .9, p => Math.pow(1 - p, 2)); },
      // The studio's own crash ends with Rikko's guitar falling over somewhere. Five strings. The sixth is being saved.
      flyStrings: t => { [220, 293.7, 392, 493.9, 659.3].forEach((f, i) => pluck(k.near(f, .004), t + i * .075, .17 - i * .012, .9)); },
      flySign: t => { k.tone(610, t, .05, 'triangle', .3, 480); k.tone(1500, t, .03, 'sine', .14, 1200); k.hiss(t, .09, .34, 1200, 2600, 1, p => Math.sin(Math.PI * p)); },
      flyTop: t => { k.tone(1320, t, .16, 'sine', .16); k.tone(2090, t, .1, 'sine', .08); k.tone(300, t, .06, 'triangle', .3, 220); },
      flyDoor: t => { for (let i = 0; i < 13; i++) flapBuf(i); for (const x of ['studio', 'inst']) ready(x);      // everything slow is made ready here, while he is still standing on his box
        k.tone(330, t, .06, 'triangle', .36, 250); k.hiss(t + .03, .3, .22, 700, 1500, 2, p => Math.sin(Math.PI * p) * (.6 + .4 * Math.sin(p * 60))); k.cluck(t + .3, 1350, 1.7); },
      flyPluck: (t, x) => pluck(x || 392, t, .05, .7),
      // ---- the Institute: every drawer in the cabinet, and then a stamp
      flyDrawers: t => { for (let i = 0; i < 6; i++) { const at = t + i * .07 + Math.random() * .02, f = k.near(330 + i * 38, .06); k.tone(f, at, .09, 'square', .1, f * .7); k.tone(f * 3.1, at, .12, 'sine', .11); k.hiss(at, .04, .75, 2400, 1300, 1, p => 1 - p); } k.hiss(t + .3, .4, .42, 1700, 4600, .8, p => Math.sin(Math.PI * p) * (Math.random() < .55 ? 1 : .3)); },
      flyThump: (t, x) => { const v = x || .3; k.tone(150, t, .12, 'sine', v, 60); k.tone(400, t, .06, 'triangle', v * .6, 210); k.hiss(t, .04, v * 1.7, 1500, 600, .8, p => 1 - p); },
      flyTube: t => { k.hiss(t, .9, .13, 500, 2100, 1.6, p => Math.sin(Math.PI * p)); k.tone(520, t + .8, .08, 'sine', .07, 240); },
      flyType: t => { const n = 3 + Math.floor(Math.random() * 6); for (let i = 0; i < n; i++) { const at = t + i * .11 + Math.random() * .04; k.hiss(at, .016, .3, 3000, 1900, 1.6, p => 1 - p); k.tone(900, at, .015, 'square', .03); } if (n > 6) k.ding(1568, t + n * .115, .4, .05); },
      // ---- Falun: a gate, a cow somewhere, and a hen with an opinion
      flyTimber: t => { [0, .05, .12, .2, .31].forEach((at, i) => { const f = k.near(230 + i * 55, .08); k.tone(f, t + at, .1, 'triangle', .42 - i * .05, f * .7); k.tone(f * 2.7, t + at, .05, 'sine', .16); k.hiss(t + at, .03, .8 - i * .1, 1700, 900, 1, p => 1 - p); }); bell(t + .46, .2); },
      flyLatch: t => { k.tone(610, t, .16, 'sawtooth', .022, 840); k.tone(980, t + .05, .1, 'triangle', .04, 1240); k.tone(420, t + .17, .05, 'triangle', .24, 300); k.hiss(t + .17, .025, .4, 2300, 1300, 1, p => 1 - p); },
      flyCow: t => bell(t, .09),
      flyHen: t => { [0, .16, .3].forEach((at, i) => k.cluck(t + at, 1150 + i * 90, .42)); },
      // ---- the box he can wear, and the bun
      flyWear: t => { for (let i = 0; i < 6; i++) k.hiss(t + i * .028, .02, .6, k.near(5000, .3), 3600, 2.2, p => Math.pow(1 - p, 2)); k.tone(392, t + .1, .1, 'triangle', .4, 370); k.tone(784, t + .19, .22, 'sine', .2); k.tone(1174.7, t + .27, .3, 'sine', .14); },
      flyBump: t => { k.tone(300, t, .1, 'triangle', .6, 900); k.hiss(t, .06, .9, 3000, 5000, 1, p => 1 - p); [0, 1, 2, 3].forEach(i => k.tone(330 + i * 60, t + .1 + i * .075, .08, 'triangle', .3 - i * .06, (330 + i * 60) * 1.6)); },
      flyBun: t => { k.tone(784, t, .6, 'triangle', .22, 262); k.tone(1568, t, .5, 'sine', .08, 523); k.tone(262 * 2, t + .5, .5, 'sine', .14); },
      // The loudspeaker clears its throat, twice, and then speaks to somebody else.
      flySay: (t, x) => { const p = [1, .86, 1.12][(x || 0) % 3]; k.tone(659 * p, t, .34, 'sine', .12); k.tone(523 * p, t + .22, .44, 'sine', .12); let at = t + .62; for (let i = 0; i < 9; i++) { const d = .07 + Math.random() * .09, f = 205 * p * (1 + Math.sin(i * 1.7) * .14); k.voice(at, [[0, f], [d, f * k.near(1, .1)]], .12, 620 + Math.random() * 700, 1900, 4, 2); at += d + (i % 4 === 3 ? .13 : .02); } },
      // ---- the sightings, one sound each
      flyMagpie: t => { for (let i = 0; i < 9; i++) { const at = t + 1.2 + i * .075; k.hiss(at, .045, .5, 3100, 2000, 3, p => Math.sin(Math.PI * p)); k.tone(1900, at, .035, 'square', .03, 1500); } },
      flyRadiator: t => { [.25, .45, .65, 1.15, 1.65, 1.85].forEach(at => { k.tone(620, t + at, .22, 'sine', .22, 600); k.tone(1650, t + at, .14, 'sine', .09); k.hiss(t + at, .02, .5, 2600, 1700, 1, p => 1 - p); }); for (let i = 0; i < 9; i++) k.hiss(t + 2.9 + Math.random() * .2, .018, .5, k.near(2600, .4), 1300, 1.2, p => 1 - p); },
      flyFolder: t => { k.hiss(t, .3, .3, 700, 1900, 1.4, p => Math.sin(Math.PI * p)); k.tone(700, t + .3, .05, 'sine', .14, 500); [1318, 1568, 1760, 1480, 1174].forEach((f, i) => k.tone(f, t + .8 + i * .34, .5, 'sine', .055)); k.hiss(t + 3.3, .2, .3, 1700, 700, 1.4, p => p); k.tone(300, t + 3.5, .06, 'triangle', .22, 200); },
      flyLights: t => { [0, .16, .3].forEach(at => { k.tone(3100, t + .4 + at, .02, 'square', .05); k.hiss(t + .4 + at, .02, .4, 4200, 3000, 2, p => 1 - p); }); k.tone(200, t + .5, .6, 'sawtooth', .03, 60); k.hiss(t + .72, .22, .3, 900, 1500, 2, p => Math.sin(Math.PI * p)); k.tone(3100, t + 1.15, .02, 'square', .05); },
      flyGunBritt: t => { for (let i = 0; i < 12; i++) k.hiss(t + i * .29, .05, .32, 900, 500, 1, p => 1 - p); [.3, 1.45, 2.6].forEach(at => k.tone(560, t + at, .24, 'sawtooth', .02, 760)); },
      flyEgg: t => { for (let i = 0; i < 9; i++) k.tone(1400 + i % 3 * 130, t + i * .23, .2, 'sine', .07 - i * .004); [1.3, 1.48, 2.3].forEach(at => k.cluck(t + at, 1250, .7)); },
      flyLift: t => { k.tone(180, t, .8, 'sawtooth', .025, 240); k.ding(1046.5, t + .85, .7, .13); k.hiss(t + .95, .3, .14, 900, 1600, 1.4, p => Math.sin(Math.PI * p)); k.hiss(t + 2.9, .3, .14, 1600, 900, 1.4, p => Math.sin(Math.PI * p)); k.tone(230, t + 3.3, .7, 'sawtooth', .025, 330); },
      flyKevin: t => { k.tone(480, t + .4, .4, 'sawtooth', .022, 690); k.tone(990, t + .45, .34, 'sine', .04, 1350); k.hiss(t + 1.85, .32, .4, 900, 3200, 3, p => Math.sin(Math.PI * p) * (.55 + .45 * Math.sin(p * 110))); k.tone(720, t + 3.35, .3, 'sawtooth', .02, 460); k.tone(260, t + 3.7, .06, 'triangle', .2, 170); },
      flyGoran: t => { k.hiss(t + .1, 2.6, .17, 1200, 2600, .7, p => Math.sin(Math.PI * p) * (Math.random() < .85 ? .6 : 1.5)); k.tone(2100, t + .2, 1.1, 'sine', .03, 700); for (let i = 0; i < 7; i++) k.voice(t + .8 + i * .2, [[0, 240], [.12, 225 + i % 3 * 26]], .09, 1100, 1500, 30, 9, 'square'); },
      flyWindow4: t => { k.tone(1200, t + .5, .02, 'square', .06); for (let i = 0; i < 9; i++) k.hiss(t + .9 + i * .2 + Math.random() * .05, .09, .3, i % 2 ? 2600 : 3900, i % 2 ? 4100 : 2500, 2.2, p => Math.sin(Math.PI * p)); k.hiss(t + 2.9, .3, .3, 2200, 900, 1.6, p => 1 - p); },
      // ---- a church: a pipe that is not there, bellows, a rope
      flyPipes: t => { [196, 233, 277, 330].forEach((f, i) => { k.tone(f, t + i * .02, 1.05 - i * .1, 'sawtooth', .035, f * .93); k.tone(f * 2, t + i * .02, .8, 'sine', .08, f * 1.86); }); k.hiss(t + .75, .6, .3, 1500, 300, 1, p => 1 - p); },
      flyWheeze: t => { k.hiss(t, .5, .09, 500, 900, 1.4, p => Math.sin(Math.PI * p)); k.tone(147, t + .3, .5, 'sine', .07, 143); },
      flyRope: t => { [0, .45].forEach(a => k.tone(260, t + a, .2, 'sawtooth', .014, 330)); k.ding(392, t + .9, 1.4, .05); },
      flyTwins: t => { [523, 659, 784].forEach((f, i) => k.tone(f, t + 1.1 + i * .16, .3, 'triangle', .1)); [523, 659, 784].forEach((f, i) => k.tone(f, t + 1.9 + i * .16, .3, 'triangle', .045)); for (let i = 0; i < 5; i++) k.hiss(t + i * .19, .04, .24, 900, 600, 1, p => 1 - p); },
      flyRise: t => { [.5, 3.2].forEach((a, j) => { for (let i = 0; i < 3; i++) { k.tone(j ? 210 : 190, t + a + i * .05, .16, 'sawtooth', .022, j ? 160 : 290); k.hiss(t + a + i * .05, .05, .4, 1200, 700, 1, p => 1 - p); } }); k.voice(t + 1.5, [[0, 180], [.1, 210], [.24, 170]], .06, 500, 1100, 5, 2); },
      // ---- the lake
      flySplash: t => { k.hiss(t, .3, .9, 1300, 500, .8, p => Math.pow(1 - p, 1.5)); for (let i = 0; i < 9; i++) { const f = 420 + Math.random() * 900; k.tone(f, t + .1 + Math.random() * .55, .06, 'sine', .12, f * 1.7); } },
      flyPlop: t => { k.tone(420, t, .07, 'sine', .12, 900); k.tone(620, t + .13, .05, 'sine', .06, 1200); },
      flyLoon: t => k.voice(t, [[0, 620], [.25, 880], [.8, 850], [1.05, 600]], .07, 900, 2400, 5, 9, 'sine'),
      flyTent: t => { k.hiss(t + .4, .22, .3, 1600, 4200, 3, p => p); [1.2, 1.6, 2, 2.5].forEach((a, i) => k.hiss(t + a, .18, .3, i % 2 ? 4200 : 1800, i % 2 ? 1800 : 4200, 3, p => Math.sin(Math.PI * p) * (.6 + .4 * Math.sin(p * 80)))); k.voice(t + 2.9, [[0, 190], [.12, 230], [.4, 160]], .09, 480, 1000, 6, 2); },
      flyRowers: t => { for (let i = 0; i < 4; i++) { k.hiss(t + i * .98, .32, .26, 600, 1500, 1.2, p => Math.sin(Math.PI * p)); k.tone(330, t + i * .98 + .5, .09, 'sawtooth', .018, 260); } },
      // ---- Kiruna: a house that rolls, snow off a roof, a lorry going backwards
      flyRoof: t => { k.hiss(t, .5, .7, 900, 300, .8, p => Math.pow(1 - p, 1.3)); k.tone(150, t + .3, .16, 'sine', .34, 70); [0, .07, .16].forEach((a, i) => k.tone(1900 + i * 400, t + a, .12, 'sine', .05)); },
      flyRoll: t => { k.hiss(t, 1.1, .5, 260, 420, 1.2, p => Math.sin(Math.PI * p) * (.7 + .3 * Math.sin(p * 90))); k.tone(92, t, 1, 'sawtooth', .05, 118); [0, .3, .6].forEach(a => k.tone(440, t + a, .05, 'sine', .07, 430)); },
      flySnow: t => { for (let i = 0; i < 4; i++) k.hiss(t + i * .34, .09, .2, 2300, 1400, 1.4, p => Math.sin(Math.PI * p)); },
      flyReverse: t => { for (let i = 0; i < 3; i++) k.tone(988, t + i * .5, .2, 'sine', .035); },
      flyMailbox: t => { for (let i = 0; i < 14; i++) { k.hiss(t + i * .185, .04, .3, 2200, 1400, 1, p => 1 - p); if (i % 2) k.tone(1300, t + i * .185, .05, 'square', .02, 1100); } k.voice(t + 2.7, [[0, 420], [.1, 520], [.3, 400]], .07, 900, 2000, 6, 3); },
      flySun: t => { [262, 330, 392, 523].forEach((f, i) => k.tone(f, t + .3 + i * .17, 1.9 - i * .17, 'triangle', .08)); k.tone(523, t + 2.8, .8, 'triangle', .09, 262); },
      // ---- space
      flyFloat: t => { for (let i = 0; i < 5; i++) k.tone(880 - i * 90, t + i * .13, .3, 'sine', .1, 420 - i * 40); k.hiss(t, .6, .2, 700, 200, 1, p => 1 - p); },
      flyBeep: t => { k.tone(1244, t, .1, 'sine', .06); k.tone(1244, t + .9, .1, 'sine', .025); },
      flyHatch: t => { k.hiss(t, .4, .1, 3000, 800, 1.2, p => 1 - p); k.tone(196, t + .4, .12, 'triangle', .1, 150); },
      flyPostman: t => { for (let i = 0; i < 5; i++) k.hiss(t + i * .6, .35, .14, 1900, 2300, 3, p => (.5 + .5 * Math.sin(p * 120))); [1.3, 1.48].forEach(a => { k.ding(1975, t + a, .6, .12); k.ding(2350, t + a + .07, .5, .08); }); },
      flyPiano: t => { [0, .06, .13].forEach((a, i) => k.tone(196 * [1, 1.189, 1.414][i], t + .3 + a, 1.8, 'triangle', .12)); [659, 587, 523, 392].forEach((f, i) => k.tone(f, t + 1.5 + i * .45, .8, 'triangle', .08)); },
      // ---- the Adelaide Hills
      flyBranch: t => { k.hiss(t, .05, 1, 2600, 1300, 1, p => 1 - p); k.tone(700, t, .06, 'square', .06, 300); for (let i = 0; i < 12; i++) k.hiss(t + .1 + i * .05 + Math.random() * .03, .05, .3 - i * .015, 3800, 2600, 1.6, p => Math.sin(Math.PI * p)); },
      flyCicada: t => { for (let i = 0; i < 12; i++) k.hiss(t + i * .07, .035, .11, 5200, 4800, 6, p => Math.sin(Math.PI * p)); },
      flyVane: t => { k.tone(760, t, .3, 'sawtooth', .013, 980); k.tone(980, t + .35, .24, 'sawtooth', .011, 700); },
      flyWarm: t => { k.hiss(t, .7, .24, 380, 900, 1.6, p => Math.sin(Math.PI * p)); k.tone(294, t, .6, 'sine', .07, 392); },
      flyRoo: t => { for (let i = 0; i < 6; i++) { k.tone(170, t + i * .67, .1, 'sine', .22, 90); k.hiss(t + i * .67, .06, .3, 900, 500, 1, p => 1 - p); } k.hiss(t + 1.7, .05, .3, 3200, 2200, 2, p => 1 - p); k.tone(1760, t + 1.72, .03, 'square', .04); },
      flyLetters: t => { for (let i = 0; i < 20; i++) k.hiss(t + .5 + i * .085, .05, .34, k.near(2400, .3), 1500, 1.4, p => Math.sin(Math.PI * p)); k.tone(330, t + .45, .14, 'triangle', .2, 220); },
      // ---- Glenelg: the bell comes before the gap
      flyBell: t => { [0, .17].forEach(a => { k.ding(1318, t + a, .5, .3); k.tone(2637, t + a, .16, 'sine', .08); k.hiss(t + a, .01, .5, 4200, 3000, 1.5, p => 1 - p); }); },
      flySlide: t => { k.tone(210, t, .3, 'sawtooth', .04, 330); k.hiss(t, .3, .26, 900, 1700, 2, p => Math.sin(Math.PI * p)); k.tone(392, t + .3, .06, 'triangle', .24, 300); },
      flyWire: t => { for (let i = 0; i < 4; i++) k.tone(220 * (1 + i * .5), t + i * .04, 1.1, 'sawtooth', .03, 214 * (1 + i * .5)); k.ding(1318, t + .1, .7, .1); k.hiss(t + .05, .12, .5, 5200, 3000, 1.5, p => 1 - p); },
      flyGull: t => { [0, .28, .5].forEach((a, i) => k.voice(t + a, [[0, 900 - i * 60], [.06, 1250 - i * 70], [.2, 850]], .045, 1700, 2900, 7, 8)); },
      flyWave: t => k.hiss(t, 1.7, .13, 500, 1100, .8, p => Math.pow(Math.sin(Math.PI * p), 2)),
      flyCake: t => { for (let i = 0; i < 8; i++) { k.tone(300 + i % 2 * 50, t + i * .476, .1, 'sine', .14, 620); k.hiss(t + i * .476 + .34, .05, .34, 800, 400, 1, p => 1 - p); } },
      flyGullBox: t => { for (let i = 0; i < 12; i++) k.hiss(t + i * .3, .03, .24, 1500, 900, 1.4, p => 1 - p); k.voice(t + 1.6, [[0, 520], [.07, 700], [.24, 480]], .06, 700, 1300, 8, 6); },
      // ---- a jetty: a board, and then another one
      flyBoard: t => { [0, .22].forEach((a, i) => { k.tone(280 + i * 60, t + a, .08, 'triangle', .16, 200); k.hiss(t + a, .03, .34, 1500, 900, 1, p => 1 - p); }); },
      flyBeacon: t => { [.4, .8, 1.2, 1.9, 2.6, 3].forEach(a => k.tone(330, t + a, .34, 'sine', .08, 326)); },
      flyPhone: t => { [.2, 1.5].forEach(a => { for (let i = 0; i < 16; i++) k.ding(i % 2 ? 1480 : 1244, t + a + i * .05, .16, .055); }); },
      // ---- the folder: a postcard, a stamp, a page, a medal, clothes
      flyCard: t => { k.hiss(t, .12, .5, 2600, 4200, 1.4, p => Math.sin(Math.PI * p)); [587, 784, 988].forEach((f, i) => k.tone(f, t + .08 + i * .08, .3, 'triangle', .14)); },
      flyStamp: t => { k.tone(150, t, .14, 'sine', .5, 62); k.hiss(t, .05, .8, 1500, 600, .8, p => 1 - p); k.tone(392, t + .22, .3, 'triangle', .14); k.tone(523, t + .32, .4, 'triangle', .14); },
      flyPage: t => k.hiss(t, .16, .34, 1300, 3400, 1.3, p => Math.sin(Math.PI * p)),
      flyMedal: t => { [523, 659, 784, 1046].forEach((f, i) => k.ding(f, t + i * .11, .8, .13)); },
      flyDress: t => { k.hiss(t, .14, .4, 1700, 3600, 1.4, p => Math.sin(Math.PI * p)); k.tone(880, t + .14, .05, 'sine', .14); k.tone(1174, t + .2, .16, 'sine', .1); },
      // The room itself, very low. x: a tape machine that has been left on (studio), lamps and air (inst), wind over grass (falun), or false for off.
      flyRoom: (t, x) => {
        if (hum) { const h = hum; hum = null; h.g.gain.setTargetAtTime(0, t, .15); h.s.stop(t + 1); }
        if (!x) return; const b = ready(x);
        const s = k.ctx.createBufferSource(), g = k.ctx.createGain(); s.buffer = b; s.loop = true; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.09, t + 1.2); s.connect(g); g.connect(k.out); s.start(t); hum = { s, g };
      }
    };
  }, { flyPipes: .2, flySplash: .2, flyRoof: .2, flyFloat: .3, flyBranch: .2, flyWire: .3, flyRoll: .2, flyWarm: .4, flyWave: .5, flyGull: .5, flyLoon: .6, flyBell: .2, flySlide: .1, flyBoard: .3, flyCard: .2, flyStamp: .1, flyMedal: .3, flySay: .5, flyDrawers: .2, flyTimber: .2, flyCow: .5, flyHen: .3, flyThump: .4, flyType: .4, flyTube: .3, flyMagpie: .3, flyFolder: .4, flyLift: .3, flyEgg: .3, flyRadiator: .3, flyWear: .2, flyBump: .14, flyDoor: .2, flyNote: .24, flyHit: .16, flyStrings: .34, flyPluck: .5, flyTop: .2, flyLand: .06 }, ['flyFlap', 'flyHit', 'flyNote', 'flyBell']);
})();
/* Low-Flying Rooster: the rest of the way. A church, Lake Siljan, Kiruna, space, the Adelaide Hills, Glenelg and a jetty. The same rules as in flight-places.js. */
window.SPFlightMore = X => {
  const { write, chrome, box, dot, path, glow, lin, BIG, TXT, foil, clock, person, eyes, tag, L, rng, INK, SKY, img } = X, TAU = 6.2832, G = 560, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), io = (t, a, b, k) => clamp(Math.min((t - a) / (k || .4), (b - t) / (k || .4)), 0, 1);
  const flat = (x, X0, X1, ...cs) => { const g = x.createLinearGradient(X0, 0, X1, 0); cs.forEach((c, i) => g.addColorStop(i / (cs.length - 1), c)); return g; };
  const stars = (x, w, h, n, seed) => { const r = rng(seed); for (let i = 0; i < n; i++) dot(x, r() * w, r() * h, r() < .14 ? 1.5 : .8, `rgba(255,255,255,${(.2 + r() * .6).toFixed(2)})`); };
  const hills = (x, w, y, a, f, ph, col) => { x.fillStyle = col; x.beginPath(); x.moveTo(0, G); for (let i = 0; i <= w; i += 10) x.lineTo(i, y + Math.sin(i * TAU / w * f + ph) * a + Math.sin(i * TAU / w * f * 3 + ph) * a * .3); x.lineTo(w, G); x.fill(); };
  const moon = (x, X, Y, s) => { x.save(); x.translate(X, Y); x.scale(s / 13, s / 13); x.fillStyle = '#f7f1d6'; x.beginPath(); x.arc(0, 0, 13, .6139, 4.742); x.arc(6, -3, 11.5, 4.189, 1.1668, true); x.fill(); x.restore(); };
  const sun = (x, X, Y, R, bar) => { x.save(); x.beginPath(); x.arc(X, Y, R, 0, 7); x.clip(); x.fillStyle = lin(x, Y - R, Y + R, '#ffe46b', '#ff2d9c'); x.fillRect(X - R, Y - R, R * 2, R * 2); x.fillStyle = bar; for (let k = 0; k < 6; k++) x.fillRect(X - R, Y - R * .1 + k * R * .19, R * 2, 1.8 + k * 1.2); x.restore(); };
  const stool = (x, X, Y) => { x.fillStyle = '#6f4a34'; x.fillRect(X - 30, Y - 70, 60, 8); path(x, [[X - 24, Y - 62], [X - 28, Y]], 0, '#6f4a34', 6); path(x, [[X + 24, Y - 62], [X + 28, Y]], 0, '#6f4a34', 6); path(x, [[X - 25, Y - 30], [X + 25, Y - 30]], 0, '#553726', 4); };
  const plate = (x, str, X, Y, w, h, a, bg, fg) => { x.save(); x.translate(X, Y); x.rotate(a || 0); box(x, -w / 2, -h / 2, w, h, 3, bg || '#fffaf0', INK, 2); x.textAlign = 'center'; write(x, str, 0, h * .18, h * .62, BIG, fg || '#c4106c', w - 8); x.restore(); };
  const lamp = (c, X, Y, t, i) => { const f = Math.sin(t * 7 + i * 2) * .8 + Math.sin(t * 11 + i) * .5; dot(c, X, Y - 5, 9, 'rgba(255,190,90,.18)', 13); dot(c, X, Y - 4 - f * .4, 3, '#ffb347', 6.5 + f); dot(c, X, Y - 2.5, 1.5, '#fff6d8', 3); };

  /* ================================================================ a church */
  const SEAT = 604, VERGER = 322, ROPE = 1392;
  const pipes = (x, cols, band, y0, y1) => { [1, 22, 43].forEach((X0, i) => { x.fillStyle = flat(x, X0, X0 + 20, ...cols); x.fillRect(X0, y0, 20, y1 - y0); x.strokeStyle = INK; x.lineWidth = 1.6; x.strokeRect(X0, y0 - 3, 20, y1 - y0 + 6); }); if (band) { box(x, 0, 17, 64, 13, 2, band, INK, 1.6); for (let i = 0; i < 5; i++) dot(x, 8 + i * 12, 23.5, 2.4, '#ffd23f'); } };
  const SILV = ['#5a5c78', '#f4f6ff', '#aab0c8', '#4a4c66'], GOLD = ['#8a5510', '#ffe9a0', '#e0a83a', '#7a4a10'];
  const church = {
    aff: { x: 1290, y: 390, r: 130, snd: 'flyWarm', d: L('The candles burned green. The verger has made a note.', 'Ljusen brann grönt. Kyrkvaktmästaren har gjort en anteckning.') }, id: 'church', name: L('A church', 'En kyrka'), say: L('The organ has one pipe missing. That is the gap.', 'Orgeln saknar en pipa. Det är luckan.'), tw: 1500, fw: 320, uh: 48, flip: true, cap: '#080620', bits: ['note', 'note', 'vane'], tone: 'organ', amb: [['flyWheeze'], ['flyRope']], bang: [[.04, 'flyPipes']],
    talk: L(['Please turn to number 312. It has been turned.', 'The organ is ours. This has been decided by several.', 'You may sit. The benches have asked for company.'], ['Var god slå upp nummer 312. Det är uppslaget.', 'Orgeln är vår. Det har flera beslutat.', 'Ni får sitta. Bänkarna har bett om sällskap.']),
    lines: L(['That was the missing note. Thank you.', 'He came in between two chords.', 'The verger has written it down as a visit.', 'Three towns have claimed the landing.', 'The hymn had eleven verses. It has nine.', 'Sinret left room for it.'], ['Det var tonen som saknades. Tack.', 'Han kom in mellan två ackord.', 'Kyrkvaktmästaren har skrivit upp det som ett besök.', 'Tre orter gör anspråk på landningen.', 'Psalmen hade elva verser. Den har nio.', 'Sinret lämnade plats för det.']),
    units: [[SILV, 0], [GOLD, 0], [SILV, '#5a2a4a']].map(([c, b]) => x => pipes(x, c, b, 0, 48)),
    // The mouths of the pipes, next to the gap.
    wing: x => { pipes(x, SILV, 0, 0, 48); [1, 22, 43].forEach(X0 => { x.fillStyle = '#0c0322'; x.beginPath(); x.moveTo(X0 + 4, 24); x.quadraticCurveTo(X0 + 10, 8, X0 + 16, 24); x.fill(); x.fillRect(X0 + 4, 24, 12, 4); x.fillStyle = '#fff'; x.fillRect(X0 + 4, 28, 12, 2); }); }, lip: ['#ffe9a0', '#8a5510'],
    door(x) { x.fillStyle = '#120a2e'; x.fillRect(0, 0, 30, 560); for (let i = 0; i < 14; i++) box(x, i % 2 ? 1 : 5, i * 40 + 1, i % 2 ? 28 : 20, 38, 3, i % 3 ? '#4d3f7a' : '#5c4c8c', '#120a2e', 2); },
    wall(x) {
      const TW = 1500, r = rng(1734); x.fillStyle = lin(x, 0, SKY, '#0c0a2a', [.5, '#281a55'], '#4a2c62'); x.fillRect(0, 0, TW, SKY);
      for (let j = 0; j < 14; j++) for (let i = 0; i < 26; i++) if (r() < .3) { x.fillStyle = 'rgba(190,160,255,.05)'; x.fillRect(i * 60 + (j % 2) * 30, j * 34, 56, 30); }
      // Three windows. The glazier was told to use his own judgement.
      [210, 700, 1130].forEach((X0, n) => {
        const arch = d => { x.beginPath(); x.moveTo(X0 - 58 - d, 350 + d); x.lineTo(X0 - 58 - d, 170); x.quadraticCurveTo(X0 - 54 - d, 96 - d, X0, 58 - d * 1.5); x.quadraticCurveTo(X0 + 54 + d, 96 - d, X0 + 58 + d, 170); x.lineTo(X0 + 58 + d, 350 + d); x.closePath(); }; glow(x, X0, 220, 200, ['255,120,200', '90,210,255', '255,210,90'][n], .16); arch(9); x.fillStyle = INK; x.fill(); x.save(); arch(0); x.clip();
        const P = [['#7a1f8a', '#c4106c', '#ff5cb2', '#3b1180'], ['#0f5f8a', '#1f8fc0', '#22e1ff', '#203a90'], ['#a8501a', '#e08a00', '#ffd23f', '#8a2f5a']][n]; for (let j = 0; j < 11; j++) for (let i = 0; i < 5; i++) { const k = X0 - 60 + i * 26, y = 50 + j * 29, s = (i + j) % 2; path(x, [[k, y], [k + 26, y + (s ? 9 : -6)], [k + 26, y + 29 + (s ? -6 : 9)], [k, y + 29]], P[Math.floor(r() * 4)], INK, 2); }
        for (let i = 0; i < 12; i++) { x.save(); x.translate(X0, 206); x.rotate(i * TAU / 12); path(x, [[-5, -38], [5, -38], [0, -70]], '#fff3c0', INK, 1.6); x.restore(); }
        if (n === 0) foil(x, X0 - 30, 176, 60); else if (n === 1) { x.fillStyle = chrome(x, 170, 242); x.strokeStyle = INK; x.lineWidth = 2; x.beginPath(); x.ellipse(X0, 206, 25, 34, 0, 0, 7); x.fill(); x.stroke(); } else { box(x, X0 - 32, 188, 64, 38, 2, '#fffdf0', INK, 2); for (let i = 1; i < 5; i++) if (i !== 3) path(x, [[X0 - 32 + i * 12.8, 188], [X0 - 32 + i * 12.8, 226]], 0, INK, 1.6); x.fillStyle = INK; x.fillRect(X0 - 23, 188, 7, 22); x.fillRect(X0 - 10, 188, 7, 22); x.fillRect(X0 + 5, 188, 14, 38); }
        x.restore();
      });
      [456, 946, 1456].forEach(X0 => { x.fillStyle = flat(x, X0 - 22, X0 + 22, '#1c1244', '#6a5a9c', '#33245f'); x.fillRect(X0 - 20, 40, 40, 520); box(x, X0 - 30, 30, 60, 18, 3, '#5c4c8c', INK, 2); box(x, X0 - 27, 526, 54, 34, 3, '#4d3f7a', INK, 2); });
      x.fillStyle = 'rgba(8,4,28,.45)'; x.fillRect(0, 440, TW, 120); x.fillStyle = 'rgba(255,210,120,.22)'; x.fillRect(0, 438, TW, 2.5);
      // The numbers for today. There is one.
      box(x, 372, 232, 58, 96, 3, '#3a2030', '#c9a45a', 2.5); x.textAlign = 'center'; ['312', '3', '12'].forEach((s, i) => { x.fillStyle = '#fff6e0'; x.fillRect(380, 242 + i * 27, 42, 23); write(x, s, 401, 260 + i * 27, 17, BIG, '#1a0626', 38); });
      // Several towns say that the organ is theirs.
      path(x, [[842, 560], [842, 300]], 0, '#6f4a34', 8); L([['THE ORGAN IS OURS', 'HUDIKSVALL'], ['NO. OURS', 'YSTAD'], ['SEE ABOVE', 'HAHNDORF']], [['ORGELN ÄR VÅR', 'HUDIKSVALL'], ['NEJ. VÅR', 'YSTAD'], ['SE OVAN', 'HAHNDORF']]).forEach(([a, b], i) => { x.save(); x.translate(842, 324 + i * 47); x.rotate([-.03, .04, -.02][i]); box(x, -72, -20, 144, 40, 3, ['#fff6e0', '#dff4ea', '#ffe3f0'][i], INK, 2); write(x, a, 0, -3, 14, BIG, '#c4106c', 134); write(x, b, 0, 13, 11.5, BIG, '#2c1163', 134); x.restore(); });
      person(x, VERGER, 560, 158, { coat: '#1a1430', hair: '#e6e6f0', trousers: '#120c22' }); x.strokeStyle = '#ffd23f'; x.lineWidth = 2; x.beginPath(); x.arc(VERGER + 27, 505, 7, 0, 7); x.stroke();
      // The bench is full. The boxes came early.
      for (let i = 0; i < 4; i++) foil(x, 992 + i * 46, 446 - (i % 2) * 5, 38, (i - 1.5) * .03); box(x, 976, 482, 200, 78, 5, '#5a3526', INK, 2.5); box(x, 970, 474, 212, 13, 4, '#7a4a34', INK, 2); for (let i = 0; i < 4; i++) box(x, 988 + i * 47, 496, 36, 52, 2, 0, 'rgba(0,0,0,.3)', 2);
      path(x, [[1290, 560], [1290, 420]], 0, '#c9a45a', 5); path(x, [[1246, 424], [1334, 424]], 0, '#c9a45a', 5); path(x, [[1268, 560], [1312, 560]], 0, '#c9a45a', 6); for (let i = 0; i < 5; i++) { x.fillStyle = '#fff6e0'; x.fillRect(1246 + i * 20, 398 + i % 2 * 5, 8, 24 - i % 2 * 5); }
      path(x, [[90, 0], [90, 110]], 0, '#c9a45a', 3); x.strokeStyle = '#c9a45a'; x.lineWidth = 4; x.beginPath(); x.ellipse(90, 128, 48, 11, 0, 0, 7); x.stroke(); path(x, [[44, 124], [90, 104], [136, 124]], 0, '#c9a45a', 2);
      x.fillStyle = 'rgba(8,4,28,.1)'; x.fillRect(0, 0, TW, SKY);
    },
    floor(x) { x.fillStyle = '#1a1038'; x.fillRect(0, 0, 320, 62); for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) box(x, i * 54 - 10 + j * 26, 6 + j * 27, 51, 24, 2, (i + j) % 3 ? '#38295f' : '#46346f'); x.fillStyle = 'rgba(196,16,108,.55)'; x.fillRect(0, 20, 320, 22); x.fillStyle = 'rgba(255,210,63,.6)'; x.fillRect(0, 20, 320, 2); x.fillRect(0, 40, 320, 2); x.fillStyle = chrome(x, 0, 5); x.fillRect(0, 0, 320, 4); },
    top(x) { x.fillStyle = '#080620'; x.fillRect(0, 0, 240, 6); x.fillStyle = '#4d3f7a'; for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(i * 60, 6); x.quadraticCurveTo(i * 60 + 4, 22, i * 60 + 30, 24); x.quadraticCurveTo(i * 60 + 4, 14, i * 60 + 60, 6); x.fill(); } },
    art: () => ({}),
    live(c, A) {
      const t = A.t; if (A.on(40, 100)) [48, 76, 104, 132].forEach((X0, i) => { c.fillStyle = '#fff6e0'; c.fillRect(X0 - 2.5, 116 - (i % 3 ? 0 : -3), 5, 11); lamp(c, X0, 114 + (i % 3 ? 0 : 3), t, i); });
      if (A.on(1240, 110)) for (let i = 0; i < 5; i++) { const y = 396 + i % 2 * 5, g = A.aff >= 0 ? Math.min(1, A.aff * 6) * Math.min(1, Math.max(0, 3 - A.aff) * 2) : 0; lamp(c, 1250 + i * 20, y, t, i + 4); if (g > 0) { const h = (34 + Math.sin(t * 9 + i * 2) * 8) * g; path(c, [[1244 + i * 20, y - 2], [1250 + i * 20 + Math.sin(t * 11 + i) * 3, y - h], [1256 + i * 20, y - 2]], '#a9dc45'); dot(c, 1250 + i * 20, y - 5, 3, '#efffa8', 6); } }
      if (A.on(SEAT - 80, 170)) A.man('sinp', SEAT, 0, Math.sin(t * 1.9) * .03 + A.nod * .09, A.nod * 4);
      if (A.on(VERGER - 40, 80)) { const dx = A.hx - VERGER, dy = A.hy - 424, d = Math.hypot(dx, dy) || 1; eyes(c, VERGER, 560, 158, dx / d, dy / d); }
      if (A.on(ROPE - 20, 40)) { const w = Math.sin(t * 1.3) * 7; c.strokeStyle = '#d9b06a'; c.lineWidth = 4; c.beginPath(); c.moveTo(ROPE, 0); c.quadraticCurveTo(ROPE, 200, ROPE + w, 396); c.stroke(); box(c, ROPE + w - 6, 392, 12, 46, 5, '#c4106c', INK, 1.6); }
    },
    seen: [
      { id: 'twins', snd: 'flyTwins', n: L('Sinret, outside', 'Sinret, utanför'), d: L('He waved to the one inside. They have exchanged numbers.', 'Han vinkade till den som var inne. De har bytt nummer.'), at: [-14, 300, 150], draw(c, t, A) { const w = t > 1.2 && t < 3 ? Math.sin(t * 9) * .06 : 0; c.beginPath(); c.moveTo(-14, 560); c.lineTo(-14, 330); c.quadraticCurveTo(55, 270, 124, 330); c.lineTo(124, 560); c.closePath(); c.fillStyle = '#0d1a48'; c.fill(); c.save(); c.clip(); for (let i = 0; i < 12; i++) dot(c, (i * 47) % 134 - 10, 300 + (i * 31) % 120, 1.1, 'rgba(255,255,255,.7)'); A.man(t > 1.1 && t < 3.1 ? 'sinw' : 'sin', 55 + (1 - io(t, 0, 4, .8)) * (t < 2 ? 150 : -150), w * .4, w); c.restore(); c.strokeStyle = '#8b7cc0'; c.lineWidth = 7; c.stroke(); } },
      { id: 'rise', snd: 'flyRise', n: L('A bench', 'En bänk'), d: L('They stood up together, and sat down again. It was nothing.', 'De reste sig samtidigt och satte sig igen. Det var ingenting.'), at: [-14, 400, 150], draw(c, t) { for (let i = 0; i < 3; i++) { const u = io(t, .5 + i * .04, 3.3, .35), h = u * u * (3 - 2 * u) * 46; box(c, 4 + i * 44, 474 - h + 34, 26, 60, 4, ['#27405a', '#5a2a4a', '#2f5a4a'][i]); foil(c, i * 44 - 1, 474 - h, 36); } box(c, -14, 506, 146, 54, 4, '#5a3526', INK, 2.5); box(c, -19, 498, 156, 12, 4, '#7a4a34', INK, 2); } }
    ]
  };

  /* ================================================================ Lake Siljan */
  const PEG = [128, 44], KENT = 690, CHAIR = 1100, SHORE = 508;
  const reeds = (x, seed, h0, h1, band) => { const r = rng(seed); x.lineCap = 'butt'; for (let i = 0; i < 13; i++) { const X0 = 3.5 + i * 4.75, col = ['#e3bf78', '#c9964a', '#f0d79a', '#a8743a', '#d9ab5e'][i * 7 % 5]; path(x, [[X0, h1 + 2], [X0, h0 - 2]], 0, '#4a2a1e', 5.4); path(x, [[X0, h1 + 2], [X0, h0 - 2]], 0, col, 3.6); const y = 6 + r() * 38; path(x, [[X0 - 2, y], [X0 + 2, y]], 0, '#7a4e26', 1.6); } if (band) { box(x, 0, 19, 64, 10, 3, '#d9b06a', '#2a1a10', 1.6); path(x, [[10, 19], [18, 29]], 0, '#8a5a2a', 2); path(x, [[34, 19], [42, 29]], 0, '#8a5a2a', 2); } };
  const siljan = {
    aff: { x: 806, y: 420, r: 140, snd: 'flyPage', d: L('The moose has a clothes peg. He had it with him.', 'Älgen har en klädnypa. Han hade den med sig.') }, id: 'siljan', name: 'Siljan', say: L('A lake. The upper reeds are a reflection.', 'En sjö. Den övre vassen är en spegling.'), tw: 1500, fw: 360, uh: 50, flip: true, cap: '#141a4a', bits: ['reed', 'reed', 'vane'], tone: 'glass', amb: [['flyLoon'], ['flyPlop'], ['flyPlop']], bang: [[.05, 'flySplash']],
    talk: L(['Please whisper. The keyboard is resting.', 'The lake is open. The lake has always been open.', 'The moose is on page four. We are not to tell him.'], ['Var god viska. Klaviaturen vilar.', 'Sjön är öppen. Sjön har alltid varit öppen.', 'Älgen är på sidan fyra. Vi ska inte berätta.']),
    lines: L(['The keyboard did not wake up. Thank you.', 'He met his reflection. They nodded.', 'The moose looked up. Then he found the line again.', 'The reeds gave way. That is all they do.', 'The lake has been told. It took it calmly.', 'He was dry the whole time. This is being looked into.'], ['Klaviaturen vaknade inte. Tack.', 'Han mötte sin spegelbild. De nickade.', 'Älgen tittade upp. Sedan hittade han raden igen.', 'Vassen vek sig. Det är allt den gör.', 'Sjön är underrättad. Den tog det lugnt.', 'Han var torr hela tiden. Det utreds.']),
    units: [[3, 0], [8, 1], [21, 0]].map(([s, b]) => x => reeds(x, s, 0, 50, b)), lip: ['#ffe9b8', '#8a5a2a'],
    wing: x => { reeds(x, 34, 0, 50, 0); [9, 24, 41, 56].forEach((X0, i) => { box(x, X0 - 4, 4 + i % 2 * 6, 8, 24, 4, '#6b3a1e', '#1a0c08', 1.4);  }); },
    door(x) { for (let i = 0; i < 6; i++) { const X0 = 3 + i * 5; path(x, [[X0, 0], [X0 + 1, 560]], 0, i % 2 ? '#d9d6e6' : '#b9b4d0', 5); } const r = rng(4); for (let i = 0; i < 60; i++) { x.fillStyle = '#1a1630'; x.fillRect(1 + r() * 22, r() * 560, 4 + r() * 6, 2); } },
    wall(x) {
      const TW = 1500; x.fillStyle = lin(x, 0, 400, '#141a4a', [.45, '#46408a'], [.8, '#d07a9e'], '#ffd0a0'); x.fillRect(0, 0, TW, 402); stars(x, TW, 190, 60, 9); moon(x, 1010, 96, 20);
      hills(x, TW, 372, 18, 2, 1, '#7a5a9a'); hills(x, TW, 386, 11, 3, 2.5, '#544483'); x.fillStyle = '#3a3168'; for (let i = 0; i < TW; i += 11) path(x, [[i - 7, 404], [i, 384 - (i * 7 % 13)], [i + 7, 404]], '#3a3168');
      x.fillStyle = lin(x, 402, 560, '#e59aa8', [.3, '#8a6fae'], '#1d2a5e'); x.fillRect(0, 402, TW, 158); x.fillStyle = 'rgba(255,240,220,.35)'; const r = rng(12); for (let i = 0; i < 70; i++) { const y = 406 + r() * r() * 130; x.fillRect(r() * TW, y, 12 + (y - 400) * .3 * r(), 1.5); }
      // The pole that everybody dances round in June. It is not June.
      path(x, [[438, 398], [438, 268]], 0, '#2f6a4a', 5); path(x, [[404, 300], [472, 300]], 0, '#2f6a4a', 5); x.strokeStyle = '#2f6a4a'; x.lineWidth = 5; for (const X0 of [411, 465]) { x.beginPath(); x.arc(X0, 318, 11, 0, 7); x.stroke(); } foil(x, 430, 256, 16);
      // A red boathouse, a small church on the other side, and a bank to stand on.
      x.fillStyle = '#fff6e0'; x.fillRect(884, 368, 30, 26); path(x, [[880, 368], [899, 356], [918, 368]], '#3a1a2a'); x.fillRect(916, 350, 11, 44); path(x, [[914, 350], [921.5, 326], [929, 350]], '#3a1a2a');
      path(x, [[120, 452], [196, 396], [272, 452]], '#3a1a2a'); x.fillStyle = '#a8322a'; x.fillRect(132, 450, 128, 66); x.fillStyle = 'rgba(60,8,16,.28)'; for (let i = 0; i < 14; i++) x.fillRect(136 + i * 9, 450, 1.5, 66); x.fillStyle = '#fff6e0'; x.fillRect(132, 450, 6, 66); x.fillRect(254, 450, 6, 66); x.fillStyle = '#1a0c14'; x.fillRect(168, 468, 56, 48); path(x, [[178, 516], [186, 492], [208, 492], [214, 516]], '#e0a83a');
      hills(x, TW, SHORE + 8, 5, 4, 0, '#2a4a3e'); x.fillStyle = '#1d3630'; x.fillRect(0, 530, TW, 30); for (let i = 0; i < TW; i += 6) { const h = 8 + (i * 13 % 17); path(x, [[i, SHORE + 14], [i + 3, SHORE + 14 - h]], 0, i % 4 ? '#3f6a4a' : '#5a8a50', 2); }
      // Kent. He has not moved since the lake froze. It has thawed.
      x.save(); x.translate(KENT, 560); const B = '#4a2e22', B2 = '#38221a'; [[-62, 0], [-38, 1], [34, 0], [56, 1]].forEach(([X0, k]) => { path(x, [[X0, -84], [X0 + 3, 0]], 0, k ? B2 : B, 12); x.fillStyle = '#d9cbbd'; x.fillRect(X0 - 4, -34, 13, 34); }); x.fillStyle = B; x.beginPath(); x.moveTo(-78, -86); x.quadraticCurveTo(-88, -146, -30, -150); x.quadraticCurveTo(10, -154, 34, -178); x.quadraticCurveTo(66, -186, 72, -140); x.quadraticCurveTo(76, -84, 40, -74); x.quadraticCurveTo(-20, -62, -78, -86); x.fill(); x.restore();
      path(x, [[KENT + 116, 560], [KENT + 122, 452]], 0, '#8b8fa8', 4); path(x, [[KENT + 100, 560], [KENT + 122, 500], [KENT + 146, 560]], 0, '#8b8fa8', 4);
      plate(x, L('QUIET. IT IS RESTING', 'TYST. DEN VILAR'), 1000, 470, 126, 24, -.03); path(x, [[1000, 482], [1000, 536]], 0, '#6f4a34', 5);
      // The keyboard has a chair of its own.
      path(x, [[CHAIR - 62, 552], [CHAIR + 40, 478]], 0, '#8a5a3a', 6); path(x, [[CHAIR + 58, 552], [CHAIR - 30, 500]], 0, '#8a5a3a', 6);
      // A sauna. The smoke has corners.
      path(x, [[1330, 470], [1384, 436], [1438, 470]], '#2a1a2a'); x.fillStyle = '#6b4632'; x.fillRect(1338, 468, 92, 60); for (let i = 0; i < 6; i++) { x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(1338, 477 + i * 9, 92, 2); } x.fillStyle = '#ffd98a'; x.fillRect(1352, 484, 20, 18); x.fillStyle = '#3a1a1a'; x.fillRect(1392, 482, 26, 46); x.fillStyle = '#2a1a2a'; x.fillRect(1402, 430, 12, 22);
      x.fillStyle = 'rgba(14,18,60,.14)'; x.fillRect(0, 0, TW, SKY);
    },
    floor(x) { x.fillStyle = lin(x, 0, 60, '#3f78a0', '#0f2450'); x.fillRect(0, 0, 360, 62); const r = rng(31); for (let i = 0; i < 26; i++) { x.fillStyle = `rgba(255,220,230,${(.12 + r() * .25).toFixed(2)})`; x.fillRect(r() * 330, 6 + r() * 50, 14 + r() * 26, 1.8); } [[60, 30], [210, 22], [300, 42]].forEach(([X0, Y]) => { dot(x, X0, Y, 17, '#3f8a5a', 5); path(x, [[X0, Y], [X0 + 18, Y - 4], [X0 + 18, Y + 3]], '#2f6a90'); dot(x, X0 - 4, Y - 3, 4, '#fff', 3); dot(x, X0 - 4, Y - 4, 1.8, '#ffd23f'); }); x.fillStyle = 'rgba(255,255,255,.6)'; x.fillRect(0, 0, 360, 2.5); },
    top(x) { x.fillStyle = '#141a4a'; x.fillRect(0, 0, 240, 3); x.fillStyle = '#5a60a8'; [[0, 13], [44, 15], [92, 11], [130, 17], [176, 12], [214, 15], [240, 13]].forEach(([X0, r]) => { x.beginPath(); x.ellipse(X0, 0, r * 2, r, 0, 0, Math.PI); x.fill(); }); },
    art: make => ({ head: make(120, 112, x => { x.fillStyle = '#c9a878'; x.strokeStyle = '#5a3a22'; x.lineWidth = 2; for (const k of [1, -1]) { x.save(); x.translate(44, 40); x.scale(k, 1); x.beginPath(); x.moveTo(4, 0); x.quadraticCurveTo(12, -10, 14, -30); x.lineTo(20, -18); x.lineTo(26, -34); x.lineTo(30, -16); x.lineTo(40, -26); x.quadraticCurveTo(38, 2, 6, 8); x.fill(); x.stroke(); x.restore(); } x.fillStyle = '#4a2e22'; x.beginPath(); x.moveTo(26, 40); x.quadraticCurveTo(40, 26, 60, 38); x.quadraticCurveTo(92, 56, 104, 74); x.quadraticCurveTo(112, 92, 94, 96); x.quadraticCurveTo(70, 98, 50, 82); x.quadraticCurveTo(24, 70, 26, 40); x.fill(); path(x, [[30, 42], [12, 34], [22, 50]], '#4a2e22'); dot(x, 100, 80, 3, '#1a0c08'); path(x, [[58, 92], [54, 108], [64, 96]], '#38221a'); x.strokeStyle = '#ffd23f'; x.lineWidth = 2.5; x.beginPath(); x.arc(62, 56, 9, 0, 7); x.stroke(); path(x, [[53, 54], [34, 48]], 0, '#ffd23f', 2.5); dot(x, 62, 56, 7.5, '#fffdf0'); }),
      keys: make(120, 60, x => { x.save(); x.translate(8, 34); x.rotate(-.12); box(x, 0, -14, 104, 24, 4, INK); for (let i = 0; i < 12; i++) if (i !== 7) { x.fillStyle = '#efeafc'; x.fillRect(4 + i * 8, -4, 7, 12); } path(x, [[40, -18], [108, -18], [108, 14], [34, 14]], '#d0247f'); x.fillStyle = '#ffd23f'; for (let i = 0; i < 4; i++) x.fillRect(48 + i * 15, -18, 5, 32); x.restore(); }) }),
    live(c, A) {
      const t = A.t, a = A.art; if (A.on(KENT - 90, 260)) { // he reads. He turns the page. It is the same page.
        let peg = false; const q = t % 5, turn = q < .5 ? q / .5 : 1, look = Math.sin(t * 1.6) * 2.4; c.save(); const up = A.aff >= 0 ? Math.min(1, A.aff * 4) * Math.min(1, Math.max(0, 3.2 - A.aff) * 4) * 44 : 0; c.translate(KENT + 34, 352 - up + Math.sin(t * .9) * 1.5); A.put(a.head, 0, 0); dot(c, 64 + look, 58, 2.6, '#1a0626'); c.restore(); peg = A.aff >= 0; c.save(); c.translate(KENT + 122, 452); path(c, [[0, 0], [-32, -12], [-32, -46], [0, -34]], '#fffdf0', INK, 1.6); path(c, [[0, 0], [32, -12], [32, -46], [0, -34]], '#fffdf0', INK, 1.6); c.fillStyle = 'rgba(44,17,99,.5)'; for (let i = 0; i < 4; i++) { c.fillRect(-26, -38 + i * 7, 20, 1.6); c.fillRect(7, -34 + i * 7 - 6, 20, 1.6); } if (turn < 1) { const k = Math.cos(turn * Math.PI); path(c, [[0, 0], [32 * k, -12], [32 * k, -46], [0, -34]], '#e9e2c8', INK, 1.2); } c.restore(); if (peg) { const u = Math.min(1, A.aff * 5); c.save(); c.translate(KENT + PEG[0], 352 + PEG[1] - (1 - u) * 60); c.rotate(.35); box(c, -5, -26, 5, 34, 2, '#e0a83a', INK, 1.5); box(c, 1, -26, 5, 34, 2, '#ffd23f', INK, 1.5); c.fillStyle = '#8b8fa8'; c.fillRect(-6, -10, 13, 4); c.restore(); }
      }
      if (A.on(CHAIR - 80, 170)) { A.put(a.keys, CHAIR - 58, 452 + Math.sin(t * 1.4) * 2.2); c.textAlign = 'center'; for (let i = 0; i < 3; i++) { const q = (t * .3 + i / 3) % 1; c.globalAlpha = Math.sin(q * Math.PI) * .8; write(c, 'Z', CHAIR + 34 + q * 22 + Math.sin(q * 7) * 4, 452 - q * 60, 12 + q * 10, BIG, '#fff'); } c.globalAlpha = 1; }
      if (A.on(1190, 140)) A.man('sin', 1236, 0, -.05 + Math.sin(t * 1.2) * .02);
      if (A.on(1390, 60)) for (let i = 0; i < 3; i++) { const q = (t * .25 + i / 3) % 1, s = 6 + q * 13; c.globalAlpha = (1 - q) * .5; c.save(); c.translate(1408 + q * 18, 426 - q * 90); c.rotate(q); c.fillStyle = '#f0e2f0'; c.fillRect(-s / 2, -s / 2, s, s); c.restore(); c.globalAlpha = 1; }
      for (let i = 0; i < 3; i++) { const X0 = (i * 520 + t * (9 + i * 4)) % 1700 - 100; if (A.on(X0 - 130, 260)) dot(c, X0, 418 + i * 34, 125, 'rgba(255,236,240,.17)', 10); }
    },
    seen: [
      { id: 'tent', snd: 'flyTent', n: L('Gunnar, in the tent', 'Gunnar, i tältet'), d: L('He looked for the zip. It was on the outside.', 'Han letade efter dragkedjan. Den satt på utsidan.'), at: [-20, 420, 150], draw(c, t) { const on = io(t, .4, 3.5, .25), k = Math.sin(t * 7) * on * 3; path(c, [[-20, 560], [46 + k, 440], [128, 560]], on > .5 ? '#ffb95a' : '#3f6a7a', INK, 3); if (on > .5) { c.save(); c.beginPath(); c.moveTo(-14, 558); c.lineTo(46 + k, 446); c.lineTo(122, 558); c.clip(); const X0 = 50 + Math.sin(t * 2.4) * 14; dot(c, X0, 492, 13, 'rgba(60,20,40,.75)'); path(c, [[X0 - 20, 560], [X0 - 15, 510], [X0 + 15, 510], [X0 + 20, 560]], 'rgba(60,20,40,.75)'); path(c, [[X0 + 10, 516], [X0 + 30, 490 + Math.sin(t * 12) * 10]], 0, 'rgba(60,20,40,.75)', 7); c.restore(); } path(c, [[46 + k, 440], [52, 560]], 0, INK, 2.5); } },
      { id: 'rowers', snd: 'flyRowers', n: L('A boat', 'En båt'), d: L('Eight oars. Nobody was rowing. The box was steering.', 'Åtta åror. Ingen rodde. Lådan styrde.'), at: [-10, 400, 170], draw(c, t) { const X0 = 60 - t * 34, s = Math.sin(t * 3.2); c.save(); c.translate(X0, 470 + Math.sin(t * 2) * 2); for (let i = 0; i < 4; i++) path(c, [[20 + i * 22, 6], [6 + i * 22 + s * 14, 34 - Math.max(0, Math.cos(t * 3.2)) * 9]], 0, '#d9b06a', 4); foil(c, 104, -28, 30); path(c, [[-14, -8], [0, 14], [120, 14], [146, -20], [122, 0], [6, 0]], '#7a4a34', INK, 2.5); path(c, [[-6, 6], [134, 2]], 0, '#ffd23f', 2.5); c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(-26, 17, 170, 2.5); c.restore(); } }
    ]
  };

  /* ================================================================ Kiruna */
  const KBOX = 420, PAINT = [['#b8332a', '#8f2420'], ['#e0a83a', '#b9822a'], ['#3f7fa8', '#2d6086'], ['#5a9a6a', '#437a50']];
  const storey = (x, k, y0) => { box(x, 1, y0, 62, 46 - y0, 0, PAINT[k][0], INK, 2); x.fillStyle = PAINT[k][1]; for (let i = 0; i < 6; i++) x.fillRect(6 + i * 10, y0 + 2, 1.6, 42 - y0); for (const X0 of [10, 38]) { x.fillStyle = '#fff6e0'; x.fillRect(X0 - 2.5, 12, 21, 23); x.fillStyle = (k + X0) % 3 ? '#ffd98a' : '#33306a'; x.fillRect(X0, 14.5, 16, 18); x.fillStyle = '#fff6e0'; x.fillRect(X0 + 7, 14, 2, 19); } };
  const house = (x, X0, w, h, k, y) => { y = y || G; path(x, [[X0 - 8, y - h], [X0 + w / 2, y - h - w * .38], [X0 + w + 8, y - h]], '#eef4ff'); x.fillStyle = PAINT[k][0]; x.fillRect(X0, y - h, w, h); x.fillStyle = PAINT[k][1]; for (let i = 6; i < w; i += 9) x.fillRect(X0 + i, y - h, 1.5, h); for (let i = 12; i < w - 16; i += 30) { x.fillStyle = '#fff6e0'; x.fillRect(X0 + i - 2, y - h + 14, 20, 24); x.fillStyle = '#ffd98a'; x.fillRect(X0 + i, y - h + 16, 16, 20); x.fillStyle = '#fff6e0'; x.fillRect(X0 + i + 7, y - h + 16, 2, 20); } };
  const kiruna = {
    aff: { high: 190, snd: 'flyWire', d: L('The northern lights have turned greener. They deny it.', 'Norrskenet har blivit grönare. Det nekar.') }, id: 'kiruna', name: 'Kiruna', say: L('The town is being moved. It may come towards him.', 'Staden flyttas. Den kan komma emot honom.'), tw: 1500, fw: 360, uh: 46, cap: '#020617', bits: ['snow', 'snow', 'stick'], tone: 'ice', amb: [['flySnow'], ['flyReverse']], bang: [[.04, 'flyRoof']],
    talk: L(['The town is moving. You may stay where you were.', 'Home is eleven kilometres to the right. It was here.', 'Please hold on to your doors.'], ['Staden flyttar. Ni får stanna där ni var.', 'Hemma är elva kilometer åt höger. Det var här.', 'Var god håll i era dörrar.']),
    lines: L(['That house was not there yesterday. Nor was he.', 'The box is forty centimetres to the left.', 'He has been moved with the rest of the town.', 'The snow kept his shape. It has been filed.', 'The house apologised. It is new here.', 'It is night until January. He is not late.'], ['Det huset stod inte där i går. Det gjorde inte han heller.', 'Lådan står fyrtio centimeter till vänster.', 'Han har flyttats med resten av staden.', 'Snön behöll hans form. Den är arkiverad.', 'Huset bad om ursäkt. Det är nytt här.', 'Det är natt till januari. Han är inte sen.']),
    units: [0, 1, 2, 3].map(k => x => storey(x, k, 0)), lip: ['#ffffff', '#bcd0ee'],
    wing: x => { storey(x, 0, 0); x.fillStyle = '#eef4ff'; x.beginPath(); x.moveTo(0, 0); x.lineTo(64, 0); x.lineTo(64, 7); x.quadraticCurveTo(56, 15, 48, 8); x.quadraticCurveTo(38, 14, 28, 8); x.quadraticCurveTo(16, 17, 0, 7); x.fill(); },
    wing2: x => { x.save(); x.beginPath(); x.rect(0, 0, 64, 32); x.clip(); storey(x, 2, 0); x.restore(); box(x, 0, 30, 64, 7, 1, '#e0a83a', INK, 1.6); [13, 32, 51].forEach(X0 => { dot(x, X0, 38, 7.5, '#0a0818'); dot(x, X0, 38, 3, '#aab0c8'); }); },
    door(x) { x.fillStyle = '#061228'; x.fillRect(0, 0, 30, 560); for (let i = 0; i < 28; i++) path(x, [[0, i * 20], [30, i * 20 - 14], [30, i * 20 - 4], [0, i * 20 + 10]], i % 2 ? '#ffd23f' : '#1a1430'); },
    wall(x) {
      const TW = 1500; x.fillStyle = lin(x, 0, SKY, '#020617', [.55, '#0a1f42'], '#1d5a6a'); x.fillRect(0, 0, TW, SKY); stars(x, TW, 360, 150, 68);
      path(x, [[-20, 520], [150, 300], [230, 370], [360, 210], [470, 360], [560, 300], [760, 520]], '#0f2348'); path(x, [[360, 210], [316, 268], [342, 260], [362, 282], [386, 256], [412, 280]], '#dfe9f7'); path(x, [[150, 300], [118, 342], [142, 336], [160, 352], [180, 328]], '#dfe9f7');
      // The mountain with the steps in it. That is why.
      path(x, [[860, 520], [900, 420], [960, 420], [970, 380], [1030, 380], [1040, 340], [1120, 340], [1130, 380], [1190, 380], [1210, 430], [1270, 430], [1310, 520]], '#12294f'); for (const [a, b, y] of [[900, 960, 420], [970, 1030, 380], [1040, 1120, 340], [1130, 1190, 380], [1210, 1270, 430]]) { x.fillStyle = '#dfe9f7'; x.fillRect(a, y - 2, b - a, 4); for (let i = a + 8; i < b; i += 18) dot(x, i, y + 9, 1.5, '#ffd23f'); }
      hills(x, TW, 496, 8, 2, 0, '#a9bfe0'); hills(x, TW, 522, 6, 3, 1, '#dfe9f7');
      path(x, [[146, 560], [146, 372]], 0, '#8b8fa8', 7); plate(x, 'KIRUNA  →', 156, 392, 122, 30, .02, '#2f5bd8', '#fff'); path(x, [[98, 406], [214, 378]], 0, '#ff2d55', 5); plate(x, '←  KIRUNA', 142, 430, 122, 30, -.03, '#2f5bd8', '#fff'); plate(x, L('TEMPORARY', 'TILLFÄLLIGT'), 148, 462, 104, 22, .02, '#ffd23f', '#1a0626');
      // Where the box was, drawn round by somebody careful.
      stool(x, KBOX, 556); x.setLineDash([5, 5]); x.strokeStyle = '#c4106c'; x.lineWidth = 2; x.strokeRect(KBOX + 4, 432, 52, 52); x.setLineDash([]); path(x, [[KBOX + 24, 554], [KBOX + 30, 486]], 0, 'rgba(196,16,108,.5)', 2);
      // The clock tower goes too, on wheels.
      house(x, 560, 96, 86, 1, 532); x.fillStyle = '#5a3a5a'; x.fillRect(588, 262, 40, 170); path(x, [[580, 264], [608, 226], [636, 264]], '#eef4ff'); clock(x, 608, 300, 36); box(x, 546, 530, 124, 9, 2, '#e0a83a', INK, 2); [562, 590, 626, 654].forEach(X0 => { dot(x, X0, 546, 9, '#0a0818'); dot(x, X0, 546, 3.5, '#aab0c8'); });
      house(x, 1096, 84, 66, 3); path(x, [[1256, 560], [1262, 522], [1330, 522], [1322, 548]], 0, '#c9a45a', 4); path(x, [[1262, 524], [1250, 470]], 0, '#c9a45a', 4); path(x, [[1240, 470], [1262, 468]], 0, '#c9a45a', 5); x.fillStyle = '#b8332a'; x.fillRect(1286, 514, 38, 8);
      person(x, 1222, 560, 152, { coat: '#c4106c', hair: '#3a2418', hat: '#2f5bd8', trousers: '#27405a' }); box(x, 1206, 478, 44, 28, 1, '#fffdf0', INK, 1.4); path(x, [[1212, 486], [1224, 498], [1244, 484]], 0, '#ff2d55', 1.6);
      path(x, [[1430, 560], [1430, 420]], 0, '#5a3a2a', 6); box(x, 1408, 420, 44, 34, 3, '#ffd23f', INK, 2); x.fillStyle = INK; x.fillRect(1416, 430, 28, 4); x.fillStyle = '#eef4ff'; x.fillRect(1404, 414, 52, 8);
    },
    floor(x) { x.fillStyle = lin(x, 0, 60, '#eef4ff', '#7f9ccc'); x.fillRect(0, 0, 360, 62); x.fillStyle = 'rgba(70,100,160,.35)'; for (const y of [20, 38]) { x.fillRect(0, y, 360, 5); for (let i = 0; i < 30; i++) x.fillRect(i * 12, y - 2, 5, 9); } const r = rng(8); for (let i = 0; i < 30; i++) dot(x, r() * 360, 6 + r() * 50, 1.3, '#fff'); x.fillStyle = '#fff'; x.fillRect(0, 0, 360, 3.5); },
    top(x) { x.fillStyle = '#020617'; x.fillRect(0, 0, 240, 4); for (let i = 0; i < 17; i++) path(x, [[i * 14, 3], [i * 14 + 10, 3], [i * 14 + 5, 10 + (i * 7 % 12)]], 'rgba(200,225,255,.75)'); },
    art: make => ({ old: make(150, 150, x => { house(x, 14, 118, 74, 0, 128); box(x, 4, 126, 140, 8, 2, '#e0a83a', INK, 2); [22, 50, 98, 126].forEach(X0 => { dot(x, X0, 140, 8, '#0a0818'); dot(x, X0, 140, 3, '#aab0c8'); }); }) }),
    live(c, A) {
      const t = A.t, gr = A.aff >= 0 ? Math.min(1, A.aff * 3) * Math.min(1, Math.max(0, 3.2 - A.aff) * 1.5) : 0; for (let k = 0; k < 2; k++) { const y = 96 + k * 66, g = c.createLinearGradient(0, y - 30, 0, y + 120), col = gr > 0 ? '170,240,60' : k ? '150,110,255' : '90,255,180'; g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(.35, `rgba(${col},${(.34 + gr * .42).toFixed(2)})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.beginPath(); const f = i => Math.sin(i * .008 + t * (.35 + k * .15) + k * 2) * 30 + Math.sin(i * .021 - t * .3) * 10; for (let i = 0; i <= 1500; i += 30) c.lineTo(i, y + f(i)); for (let i = 1500; i >= 0; i -= 30) c.lineTo(i, y + 120); c.fill(); }
      if (A.on(KBOX - 60, 130)) foil(c, KBOX - 36, 430, 56);
      { const X0 = 1010 - (t * 7 % 420); if (A.on(X0, 150)) A.put(A.art.old, X0, 410 + Math.sin(t * 9) * .7); }                                          // a house on its way
      if (A.on(1190, 70)) eyes(c, 1222, 560, 152, Math.sin(t * .8) > 0 ? 1 : -1, .3);
      c.fillStyle = 'rgba(255,255,255,.75)'; for (let j = 0; j < 26; j++) { const X0 = (j * 173.7 + Math.sin(t * .6 + j) * 16 + 1500) % 1500; if (A.on(X0, 4)) { const r = 1.5 + j % 3 * .8; c.fillRect(X0, (j * 97 + t * (18 + j % 5 * 7)) % 540, r, r); } }
    },
    seen: [
      { id: 'mailbox', snd: 'flyMailbox', n: L('A letter box', 'En brevlåda'), d: L('It was going after its house. It had post for it.', 'Den sprang efter sitt hus. Den hade post till det.'), at: [-4, 440, 124], draw(c, t) { const X0 = -60 + t * 62, s = Math.sin(t * 17) * 11; c.save(); c.translate(X0, -Math.abs(Math.cos(t * 17)) * 7); path(c, [[14, 508], [14 + s, 556]], 0, '#1a1430', 6); path(c, [[34, 508], [34 - s, 556]], 0, '#1a1430', 6); c.save(); c.translate(24, 484); c.rotate(.1); box(c, -27, -26, 54, 50, 5, '#ffd23f', INK, 2.5); c.fillStyle = INK; c.fillRect(-18, -12, 36, 5); box(c, 4, -22, 22, 14, 1, '#fffdf0', INK, 1.4); c.restore(); c.restore(); } },
      { id: 'sun', snd: 'flySun', n: L('The sun', 'Solen'), d: L('It came up, had a look and went down again. See you in January.', 'Den gick upp, tittade och gick ner igen. Vi ses i januari.'), at: [-20, 380, 150], draw(c, t) { const u = io(t, .3, 3.7, 1); c.save(); c.beginPath(); c.rect(-90, 200, 300, 312); c.clip(); const y = 560 - u * u * (3 - 2 * u) * 98; glow(c, 55, y, 100, '255,190,90', .5 * u); sun(c, 55, y, 46, '#1d3a5a'); if (u > .8) { const e = t % 1.9 < .12 ? .15 : 1, d = Math.sin(t * 1.5) * 3; for (const k of [-13, 13]) { dot(c, 55 + k, y - 16, 7, '#fff', 8 * e); dot(c, 55 + k + d, y - 16, 3, '#1a0626', 3.5 * e); } } c.restore(); } }
    ]
  };

  /* ================================================================ space */
  const HOLE = 560;
  const module = (x, k) => { x.save(); x.beginPath(); x.rect(1, 1, 62, 54); x.clip(); foil(x, k ? -8 : 1, -4, k ? 80 : 63); x.fillStyle = 'rgba(30,40,130,.3)'; x.fillRect(0, 0, 64, 56); x.restore(); box(x, 1, 1, 62, 54, 4, 0, '#0a0828', 2.2); if (k === 1) { box(x, 9, 14, 46, 28, 2, '#1d3fae', '#0a0828', 1.6); for (let i = 1; i < 5; i++) path(x, [[9 + i * 9.2, 14], [9 + i * 9.2, 42]], 0, '#8fd8ff', 1.2); path(x, [[9, 28], [55, 28]], 0, '#8fd8ff', 1.2); } else if (k === 2) { dot(x, 32, 28, 14, '#0a0828'); dot(x, 32, 28, 10.5, '#ffd98a'); dot(x, 28, 24, 3, '#fff'); } for (const [a, b] of [[6, 6], [58, 6], [6, 50], [58, 50]]) dot(x, a, b, 1.7, '#0a0828'); };
  const space = {
    aff: { x: 1196, y: 226, r: 110, snd: 'flyTube', d: L('A satellite has changed its orbit. No reason was given.', 'En satellit har bytt bana. Inget skäl angavs.') }, id: 'space', name: L('Space', 'Rymden'), say: L('He falls slower here. Nobody has asked him to.', 'Han faller långsammare här. Ingen har bett honom.'), tw: 1500, fw: 320, uh: 56, flip: true, cap: '#03010d', bits: ['foil1', 'vane', 'foil1'], tone: 'wide', amb: [['flyBeep'], ['flyBeep'], ['flyHatch']], bang: [[.05, 'flyFloat']],
    talk: L(['The sky has been informed. It is voluntary.', 'There is no down here. The Institute has chosen one.', 'The lids are open. Please do not close them from above.'], ['Himlen är informerad. Det är frivilligt.', 'Det finns inget nedåt här. Institutet har valt ett.', 'Locken är öppna. Var god stäng dem inte ovanifrån.']),
    lines: L(['He fell in the direction that was chosen.', 'No sound was heard. It has been written down anyway.', 'The lid was open. Something may come back.', 'He is the first rooster here. There is a form.', 'The floor has been sent up. It arrived first.', 'The egg passed. It did not stop.'], ['Han föll åt det håll som var valt.', 'Inget ljud hördes. Det har antecknats ändå.', 'Locket var öppet. Något kan komma tillbaka.', 'Han är första tuppen här. Det finns en blankett.', 'Golvet har skickats upp. Det kom först.', 'Ägget passerade. Det stannade inte.']),
    units: [0, 1, 2].map(k => x => module(x, k)), lip: ['#fff3b0', '#e0a010'],
    // An open lid, and the light from inside.
    wing: x => { module(x, 0); x.fillStyle = lin(x, 0, 40, 'rgba(255,230,120,.95)', 'rgba(255,200,60,0)'); x.fillRect(5, 0, 54, 40); path(x, [[1, 4], [1, 22], [12, 30], [12, 8]], '#e9ecf8', '#0a0828', 1.8); path(x, [[63, 4], [63, 22], [52, 30], [52, 8]], '#b9bed4', '#0a0828', 1.8); },
    door(x) { x.fillStyle = '#0a0828'; x.fillRect(0, 0, 30, 560); x.fillStyle = flat(x, 3, 27, '#5a5f86', '#e9ecf8', '#7a80a8'); x.fillRect(3, 0, 24, 560); for (let i = 0; i < 14; i++) { x.fillStyle = '#0a0828'; x.fillRect(3, i * 40 + 18, 24, 3); dot(x, 9, i * 40 + 30, 2, '#0a0828'); dot(x, 21, i * 40 + 30, 2, '#0a0828'); } x.save(); x.translate(20, 280); x.rotate(-Math.PI / 2); x.textAlign = 'center'; box(x, -90, -15, 180, 21, 2, '#ffd23f'); write(x, L('PLEASE WIPE YOUR FEET', 'TORKA FÖTTERNA'), 0, 1, 13, BIG, '#0a0828', 170); x.restore(); },
    wall(x) {
      const TW = 1500; x.fillStyle = lin(x, 0, SKY, '#03010d', [.6, '#0d0433'], '#34126e'); x.fillRect(0, 0, TW, SKY); stars(x, TW, 540, 300, 1968); glow(x, 1180, 420, 330, '255,45,156', .16); glow(x, 420, 160, 260, '34,140,255', .15);
      // Home, seen from a long way off.
      x.save(); x.translate(250, 800); const eg = x.createRadialGradient(0, -100, 100, 0, 0, 340); eg.addColorStop(0, '#1b4fa8'); eg.addColorStop(.86, '#2f8fe0'); eg.addColorStop(1, '#a8f0ff'); glow(x, 0, 0, 400, '80,200,255', .5); x.fillStyle = eg; x.beginPath(); x.arc(0, 0, 330, 0, 7); x.fill(); x.clip(); x.fillStyle = '#2f9e6b'; [[-90, -270, 74, 26, -.3], [40, -230, 50, 20, .5], [170, -270, 80, 26, .6], [-200, -200, 60, 20, -.6]].forEach(p => { x.beginPath(); x.ellipse(p[0], p[1], p[2], p[3], p[4], 0, 7); x.fill(); }); x.fillStyle = 'rgba(255,255,255,.55)'; [[0, -290, 90, 7, 0], [-160, -250, 70, 7, -.5], [130, -230, 80, 7, .4]].forEach(p => { x.beginPath(); x.ellipse(p[0], p[1], p[2], p[3], p[4], 0, 7); x.fill(); }); x.restore();
      const ring = (a, b) => { x.save(); x.translate(820, 190); x.rotate(-.35); x.strokeStyle = 'rgba(214,232,255,.85)'; x.lineWidth = 8; x.beginPath(); x.ellipse(0, 0, 92, 25, 0, a, b); x.stroke(); x.restore(); }; ring(Math.PI, TAU); x.fillStyle = lin(x, 140, 240, '#ffd23f', '#ff2d9c', '#4a0f7a'); x.beginPath(); x.arc(820, 190, 50, 0, 7); x.fill(); ring(0, Math.PI);
      // The box, on a rock of its own, with its lid open.
      x.fillStyle = lin(x, 60, 430, 'rgba(255,240,170,0)', 'rgba(255,240,170,.4)'); path(x, [[HOLE - 70, 60], [HOLE + 70, 60], [HOLE + 24, 430], [HOLE - 24, 430]], x.fillStyle); path(x, [[HOLE - 92, 560], [HOLE - 74, 520], [HOLE - 30, 504], [HOLE + 40, 502], [HOLE + 82, 526], [HOLE + 98, 560]], '#3f3a78'); dot(x, HOLE - 44, 532, 13, '#2f2a62', 5); dot(x, HOLE + 40, 526, 17, '#2f2a62', 6); stool(x, HOLE, 506); foil(x, HOLE - 26, 384, 52); path(x, [[HOLE - 26, 386], [HOLE - 48, 368], [HOLE - 42, 362], [HOLE - 20, 384]], '#c9cee0', INK, 1.6); path(x, [[HOLE + 26, 386], [HOLE + 48, 368], [HOLE + 42, 362], [HOLE + 20, 384]], '#8b8fa8', INK, 1.6);
      // A door. It is locked, in case.
      box(x, 1000, 398, 82, 162, 2, INK); box(x, 1006, 404, 70, 156, 1, '#c4106c'); box(x, 1014, 414, 54, 56, 1, 0, 'rgba(0,0,0,.3)', 2); box(x, 1014, 482, 54, 66, 1, 0, 'rgba(0,0,0,.3)', 2); dot(x, 1068, 486, 3.6, '#ffd23f'); plate(x, L('BACK SOON', 'STRAX TILLBAKA'), 1041, 440, 62, 18, -.04);
      // A lamp from the office, still on.
      path(x, [[1336, 560], [1336, 430], [1300, 396]], 0, '#8b8fa8', 5); path(x, [[1310, 384], [1276, 398], [1296, 424]], '#2fc98b', INK, 2); path(x, [[1278, 402], [1296, 424], [1250, 560], [1190, 560]], 'rgba(255,240,170,.16)');
      path(x, [[1410, 560], [1416, 470]], 0, '#c9cee0', 4); path(x, [[1416, 472], [1470, 480], [1462, 508], [1414, 502]], '#ff2d9c'); x.textAlign = 'center'; write(x, '9', 1440, 498, 20, BIG, '#fff');
    },
    // The Institute sent up its own floor. It is the same floor.
    floor(x) { x.fillStyle = lin(x, 0, 60, '#4a4488', '#17123f'); x.fillRect(0, 0, 320, 62); [[40, 24, 22], [150, 42, 30], [262, 20, 18], [300, 48, 16]].forEach(([X0, Y, r]) => { dot(x, X0, Y, r, '#332d6e', r * .34); dot(x, X0, Y + 2, r * .8, '#241f56', r * .22); }); path(x, [[84, 9], [208, 9], [200, 30], [76, 30]], '#14485a', '#0a0828', 1.6); for (let i = 0; i < 4; i++) path(x, [[84 + i * 31, 9], [99 + i * 31, 9], [97 + i * 31, 19], [81 + i * 31, 19]], '#2a7583'); x.textAlign = 'center'; write(x, L('WAIT HERE', 'VÄNTA HÄR'), 140, 27, 9, BIG, '#ffd23f', 90); x.fillStyle = '#8b84d8'; x.fillRect(0, 0, 320, 3); },
    top(x) { x.fillStyle = '#03010d'; x.fillRect(0, 0, 240, 5); x.fillStyle = '#5a5f86'; x.fillRect(0, 5, 240, 2.5); for (let i = 0; i < 6; i++) { box(x, i * 40 + 12, 5, 16, 9, 2, '#2f2a62', '#8b84d8', 1.4); dot(x, i * 40 + 20, 14, 2.4, i % 2 ? '#ff5cb2' : '#7feaff'); } },
    art: make => ({ sat: make(150, 60, x => { for (const X0 of [2, 100]) { box(x, X0, 18, 48, 24, 2, '#2f5bd8', INK, 2); for (let i = 1; i < 5; i++) path(x, [[X0 + i * 9.6, 18], [X0 + i * 9.6, 42]], 0, '#a8f0ff', 1.2); } x.fillStyle = '#d7dbe8'; x.fillRect(48, 28, 54, 4); foil(x, 54, 9, 42); }) }),
    live(c, A) {
      const t = A.t; if (A.on(1080, 230)) { c.save(); const u = A.aff >= 0 ? Math.sin(Math.min(1, A.aff / 3.1) * Math.PI) : 0; c.translate(1196 + Math.sin(t * .3) * 26, 226 + Math.cos(t * .4) * 12 - u * 150); c.rotate(.4 + Math.sin(t * .25) * .2 + (A.aff >= 0 ? Math.min(1, A.aff / 3.1) * TAU : 0)); A.put(A.art.sat, -75, -30); c.restore(); }
      { const X0 = 1500 - (t * 46 % 1900), y = 118 + Math.sin(t * .8) * 24; if (A.on(X0 - 30, 60)) { c.save(); c.translate(X0, y); c.rotate(t * .9); A.put(A.egg, -22, -30); c.restore(); } }                                      // it came back once
      const q = t % 6 / .9; if (q < 1) { const n = Math.floor(t / 6), X0 = 300 + n * 377 % 1000 - q * 190, y = 70 + n * 71 % 200 + q * 70; path(c, [[X0, y], [X0 + 60, y - 22]], 0, `rgba(255,255,255,${(Math.sin(q * Math.PI) * .7).toFixed(2)})`, 2); }
      if (A.on(HOLE - 40, 80)) for (let i = 0; i < 4; i++) { const u = (t * .22 + i / 4) % 1; dot(c, HOLE + Math.sin(u * 8 + i) * (10 + u * 22), 380 - u * 260, 2.6, `rgba(255,240,170,${(Math.sin(u * Math.PI) * .9).toFixed(2)})`); }
      for (let i = 0; i < 9; i++) { const X0 = i * 167 + 40; if (A.on(X0, 6)) dot(c, X0, 60 + i * 83 % 300, 1.5 + Math.sin(t * 1.8 + i * 1.7) * .8, '#fff'); }
    },
    seen: [
      { id: 'postman', snd: 'flyPostman', n: L('The postman', 'Brevbäraren'), d: L('He cycles upside down. The letter is for somebody else.', 'Han cyklar upp och ner. Brevet är till någon annan.'), at: [-20, 260, 170], draw(c, t) { const X0 = 190 - t * 62; c.save(); c.translate(X0, 340 + Math.sin(t * 2) * 6); c.rotate(Math.PI + Math.sin(t * 1.4) * .06); for (const k of [-34, 34]) { c.save(); c.translate(k, 30); c.rotate(t * 7); c.strokeStyle = '#e9ecf8'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 20, 0, 7); c.stroke(); path(c, [[-20, 0], [20, 0]], 0, '#e9ecf8', 1.5); path(c, [[0, -20], [0, 20]], 0, '#e9ecf8', 1.5); c.restore(); } path(c, [[-34, 30], [-10, -4], [24, -4], [4, 30], [-34, 30]], 0, '#ffd23f', 4); path(c, [[34, 30], [22, -16]], 0, '#ffd23f', 4); const p = Math.sin(t * 7) * 8; path(c, [[-10, -14], [8, 8 + p], [4, 28 + p]], 0, '#1d2a5e', 8); path(c, [[-18, -18], [-8, -58], [14, -54], [2, -14]], '#2f5bd8'); path(c, [[4, -50], [28, -20]], 0, '#2f5bd8', 7); dot(c, 6, -70, 11, '#eab590'); path(c, [[-7, -74], [-4, -88], [16, -86], [24, -74]], '#1d2a5e'); box(c, -44, -34, 28, 22, 3, '#8a5a2a', INK, 1.6); c.restore(); } },
      { id: 'piano', snd: 'flyPiano', n: L('A piano', 'Ett piano'), d: L('It left the fourth floor some time ago. It is still going.', 'Det lämnade fjärde våningen för ett tag sedan. Det är fortfarande på väg.'), at: [-24, 224, 150], draw(c, t) { c.save(); c.translate(70 - t * 12, 250 + t * 28); c.rotate(-.5 + t * .28); box(c, -46, -40, 92, 78, 5, '#2a2340', '#ff2d9c', 4); box(c, -40, -32, 80, 24, 3, '#161022'); box(c, -11, -30, 22, 19, 1, '#f6f2e8'); path(c, [[-40, 0], [40, 0], [46, 15], [-46, 15]], '#fffdf6'); for (let i = 1; i < 8; i++) path(c, [[-40 + i * 10, 0], [-46 + i * 11.5, 15]], 0, '#a9a3bd', 1); c.fillStyle = '#141018'; for (const i of [1, 2, 4, 5, 6]) c.fillRect(-43 + i * 10.3, 0, 6, 9); c.restore(); } }
    ]
  };

  /* ================================================================ the Adelaide Hills */
  const VANE = [330, 282], PUMP = [580, 250], KOALA = 916, EGGS = 1300;
  const trunk = (x, seed, y0, y1) => { const r = rng(seed); x.fillStyle = flat(x, 2, 62, '#8a6a72', '#fbeedd', '#e9cdb8', '#a07a72'); x.fillRect(2, y0, 60, y1 - y0); for (let i = 0; i < 7; i++) { x.fillStyle = ['rgba(196,116,104,.42)', 'rgba(130,140,130,.38)', 'rgba(255,255,245,.65)'][i % 3]; x.beginPath(); x.ellipse(11 + r() * 42, y0 + 17 + r() * 26, 3 + r() * 5, 8 + r() * 8, r() * .4 - .2, 0, 7); x.fill(); } path(x, [[2, y0 - 4], [2, y1 + 4]], 0, '#2a1030', 2.2); path(x, [[62, y0 - 4], [62, y1 + 4]], 0, '#2a1030', 2.2); };
  const leaf = (x, X0, Y, a, l, col) => { x.save(); x.translate(X0, Y); x.rotate(a); x.fillStyle = col; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(l * .2, l * .5, 0, l); x.quadraticCurveTo(-l * .2, l * .5, 0, 0); x.fill(); x.restore(); };
  const gum = (x, X0, h, k) => { const c = '#2a0f3a'; x.lineCap = 'round'; path(x, [[X0, G], [X0 + 6, G - h * .5], [X0 - 4, G - h * .78]], 0, c, 11 * k); path(x, [[X0 + 5, G - h * .5], [X0 + 38 * k, G - h * .8]], 0, c, 6 * k); path(x, [[X0, G - h * .66], [X0 - 34 * k, G - h * .9]], 0, c, 5 * k); x.lineCap = 'butt'; for (const [a, b, r] of [[-4, .86, 34], [40, .86, 28], [-38, .94, 26], [12, 1, 30]]) for (let i = 0; i < 3; i++) dot(x, X0 + a * k + (i - 1) * r * .6 * k, G - h * b + Math.abs(i - 1) * 7, r * .66 * k, i % 2 ? '#3a1a4a' : '#4a2450', r * .44 * k); };
  const adl = {
    aff: { x: 934, y: 352, r: 110, snd: 'flyBranch', d: L('The koala is holding its nose. It is otherwise asleep.', 'Koalan håller för nosen. I övrigt sover den.') }, id: 'hills', name: 'Adelaide Hills', say: L('41 degrees. The warm air holds him up in places.', '41 grader. Den varma luften bär honom här och där.'), tw: 1500, fw: 360, uh: 60, flip: true, cap: '#2a0f4d', bits: ['leaf', 'leaf', 'vane'], warm: true, tone: 'banjo', amb: [['flyCicada'], ['flyVane'], ['flyCicada']], bang: [[.04, 'flyBranch']],
    talk: L(['It is 41 degrees. It is a dry sort of 41.', 'The weathervane is correct. The wind has been adjusted.', 'The eggs are on a table. That is all we can say.'], ['Det är 41 grader. Det är torra 41.', 'Vindflöjeln har rätt. Vinden har justerats.', 'Äggen ligger på ett bord. Mer kan vi inte säga.']),
    lines: L(['The weathervane saw it coming. It was pointing.', 'It was the tree that stood still. We have asked.', 'He was carried for a while. Nobody has claimed it.', 'It is 41 degrees on the ground too.', 'The koala woke up. It has been given a day off.', 'Post has gone to Adelaide since 1977. Now also a rooster.'], ['Vindflöjeln såg det komma. Den pekade.', 'Det var trädet som stod still. Vi har frågat.', 'Han bars en stund. Ingen har tagit på sig det.', 'Det är 41 grader på marken också.', 'Koalan vaknade. Den har fått ledigt.', 'Post har gått till Adelaide sedan 1977. Nu även en tupp.']),
    units: [11, 23, 37].map((s, i) => x => { trunk(x, s, 0, 60); if (i === 1) { dot(x, 34, 30, 9, '#3a1a2a', 12); dot(x, 34, 30, 5, '#1a0a18', 7); } }), lip: ['#fbeedd', '#c07a5a'],
    wing: x => { trunk(x, 53, 0, 60); for (let i = 0; i < 12; i++) leaf(x, 4 + i * 5.2, 5 + i % 3 * 3, (i - 6) * .1, 26 + i * 7 % 13, ['#5a8a6a', '#7aa87a', '#3f6a58'][i % 3]); },
    door(x) { x.fillStyle = '#8a4a2a'; x.fillRect(0, 0, 30, 560); for (let i = 0; i < 6; i++) { x.fillStyle = i % 2 ? '#d98a4a' : '#a85a30'; x.fillRect(i * 5, 0, 3, 560); } for (let i = 0; i < 7; i++) { x.fillStyle = 'rgba(60,20,20,.55)'; x.fillRect(0, i * 90 + 30, 30, 2.5); dot(x, 7, i * 90 + 24, 1.8, '#3a1a1a'); dot(x, 22, i * 90 + 24, 1.8, '#3a1a1a'); } },
    wall(x) {
      const TW = 1500; x.fillStyle = lin(x, 0, 470, '#2a0f4d', [.45, '#a8325e'], [.8, '#ff7a4a'], '#ffd05a'); x.fillRect(0, 0, TW, SKY); stars(x, TW, 140, 40, 41); sun(x, 760, 380, 96, '#f0703f');
      hills(x, TW, 404, 26, 2, 1.5, '#8a3a6a'); hills(x, TW, 440, 20, 3, 0, '#6a2a5a'); hills(x, TW, 474, 14, 2, 2.2, '#c9863a'); x.fillStyle = '#e0a848'; x.fillRect(0, 498, TW, 62);
      x.fillStyle = 'rgba(80,60,50,.8)'; for (let j = 0; j < 4; j++) for (let i = 0; i < 17; i++) dot(x, 1010 + i * 15 + j * 7, 466 + j * 12, 5, j % 2 ? '#4f7a4a' : '#5f8a50', 3.5);
      gum(x, 60, 330, 1.1); gum(x, KOALA, 370, 1.2); gum(x, 1440, 300, 1);
      // A tin shed with a tank. The weathervane is on it, in the plans.
      path(x, [[210, 420], [246, 380], [414, 380], [440, 420]], '#c9cee0', INK, 2); x.fillStyle = '#9aa0ba'; x.fillRect(224, 420, 206, 140); x.fillStyle = 'rgba(40,20,60,.25)'; for (let i = 0; i < 20; i++) x.fillRect(226 + i * 10.3, 420, 4, 140); x.fillStyle = '#3a1a3a'; x.fillRect(284, 456, 74, 104); x.fillStyle = 'rgba(180,90,40,.45)'; dot(x, 246, 540, 20, 'rgba(180,90,40,.4)'); dot(x, 400, 436, 16, 'rgba(180,90,40,.4)'); box(x, 440, 458, 64, 102, 4, flat(x, 440, 504, '#6a7090', '#e9ecf8', '#8a90b0'), INK, 2); path(x, [[330, 380], [330, 292]], 0, INK, 4); plate(x, L('NO WIND TODAY', 'INGEN VIND I DAG'), 321, 440, 96, 18, 0);
      // The wind pump.
      path(x, [[PUMP[0] - 30, 560], [PUMP[0] - 4, PUMP[1]], [PUMP[0] + 4, PUMP[1]], [PUMP[0] + 30, 560]], 0, '#3a1a3a', 5); for (let i = 1; i < 6; i++) { const y = PUMP[1] + i * 52, w = 4 + i * 4.3; path(x, [[PUMP[0] - w, y], [PUMP[0] + w, y], [PUMP[0] - w - 4.3, y + 52]], 0, '#3a1a3a', 2.5); }
      // The sign everybody photographs, with somebody else on it.
      path(x, [[700, 560], [700, 470]], 0, '#8b8fa8', 6); x.save(); x.translate(700, 440); x.rotate(Math.PI / 4); box(x, -30, -30, 60, 60, 5, '#ffd23f', INK, 3); x.restore(); x.drawImage(img.roo, 676, 414, 48, 48); plate(x, '41 km', 700, 492, 50, 18, 0);
      // The fence, and the table with the eggs on it.
      for (let i = 0; i < 9; i++) { box(x, 1040 + i * 56, 486, 7, 74, 1, '#7a4a3a'); } for (const y of [498, 518, 538]) path(x, [[1040, y], [1495, y]], 0, '#5a3a4a', 1.8);
      path(x, [[EGGS - 62, 560], [EGGS - 56, 490]], 0, '#5a3a2a', 6); path(x, [[EGGS + 62, 560], [EGGS + 56, 490]], 0, '#5a3a2a', 6); box(x, EGGS - 74, 480, 148, 12, 2, '#a8623a', INK, 2); for (let i = 0; i < 6; i++) { x.fillStyle = i === 4 ? chrome(x, 456, 480) : '#fff3e0'; x.strokeStyle = INK; x.lineWidth = 1.6; x.beginPath(); x.ellipse(EGGS - 50 + i * 20, 469, 8, 11, 0, 0, 7); x.fill(); x.stroke(); } plate(x, L('EGGS', 'ÄGG'), EGGS, 514, 70, 26, -.04);
      box(x, 806, 300, 26, 104, 13, '#fffdf0', INK, 2.2); dot(x, 819, 392, 9, '#ff2d55'); x.fillStyle = '#ff2d55'; x.fillRect(816, 326, 6, 66); plate(x, '41°', 819, 422, 48, 22, 0); path(x, [[819, 434], [819, 560]], 0, '#6a4a4a', 5);
    },
    floor(x) { x.fillStyle = lin(x, 0, 60, '#d9923a', '#7a3a2a'); x.fillRect(0, 0, 360, 62); path(x, [[0, 24], [90, 20], [180, 26], [270, 21], [360, 24], [360, 48], [270, 46], [180, 50], [90, 45], [0, 48]], 'rgba(255,210,140,.4)'); const r = rng(41); for (let i = 0; i < 40; i++) { const X0 = r() * 356, y = 8 + r() * 50; path(x, [[X0, y], [X0 + 2, y - 7], [X0 + 4, y]], 'rgba(255,225,150,.7)'); } for (let i = 0; i < 12; i++) dot(x, r() * 350, 12 + r() * 40, 2 + r() * 2, 'rgba(90,40,30,.5)', 1.5); x.fillStyle = '#ffd98a'; x.fillRect(0, 0, 360, 3.5); },
    top(x) { x.fillStyle = '#2a0f4d'; x.fillRect(0, 0, 240, 3); for (let i = 0; i < 30; i++) leaf(x, i * 8.1, 0, Math.sin(i * 2) * .5, 10 + i * 7 % 12, ['#4a2a5a', '#5a3a62', '#3a1f50'][i % 3]); },
    art: make => ({ fan: make(96, 96, x => { x.translate(48, 48); for (let i = 0; i < 12; i++) { x.save(); x.rotate(i * TAU / 12); path(x, [[-4, -12], [4, -12], [8, -44], [-6, -44]], '#c9cee0', '#3a1a3a', 1.2); x.restore(); } dot(x, 0, 0, 7, '#c4106c'); }), vane: make(88, 60, x => { path(x, [[4, 44], [84, 44]], 0, INK, 4); path(x, [[70, 34], [88, 44], [70, 54]], '#c4106c', INK, 1.6); path(x, [[4, 34], [18, 44], [4, 54]], '#c4106c', INK, 1.6); x.drawImage(img.roo, 20, 0, 46, 46); }) }),
    live(c, A) {
      const t = A.t, a = A.art; if (A.on(PUMP[0] - 50, 100)) { c.save(); c.translate(PUMP[0], PUMP[1]); c.rotate(t * 1.1); A.put(a.fan, -48, -48); c.restore(); }
      if (A.on(VANE[0] - 60, 120)) { const dx = A.hx - VANE[0], dy = A.hy - VANE[1], f = dx < 0 ? -1 : 1; c.save(); c.translate(VANE[0], VANE[1] + 10); c.scale(f, 1); c.rotate(Math.atan2(dy, Math.abs(dx) || 1) + Math.sin(t * 5) * .03); A.put(a.vane, -44, -44); c.restore(); }        // it points at him
      if (A.on(KOALA - 60, 120)) { const X0 = KOALA + 18, y = 352, sl = Math.sin(t * .7), blink = t % 6 > 3.8; dot(c, X0, y + 24, 23, '#8f8ba2', 27); dot(c, X0 - 17, y - 14, 11, '#b9b4c8'); dot(c, X0 + 17, y - 14 + sl * 1.2, 11, '#b9b4c8'); dot(c, X0, y - 4, 19, '#a5a0b8', 17); dot(c, X0, y, 5, '#2b2336', 8); for (const k of [-9, 9]) if (blink) dot(c, X0 + k, y - 7, 2.4, '#1a0626'); else path(c, [[X0 + k - 3, y - 7], [X0 + k + 3, y - 6]], 0, '#1a0626', 1.8); path(c, [[X0 - 20, y + 20], [X0 - 32, y + 12]], 0, '#8f8ba2', 9); if (A.aff >= 0) { for (const k of [-9, 9]) { dot(c, X0 + k, y - 7, 3.4, '#a5a0b8'); path(c, [[X0 + k - 4, y - 7], [X0 + k + 4, y - 7]], 0, '#1a0626', 2); } path(c, [[X0 + 22, y + 26], [X0 + 4, y + 3]], 0, '#8f8ba2', 9); dot(c, X0 + 2, y + 1, 8, '#b9b4c8', 9); } }
      if (A.on(1050, 120)) [[1080, 0], [1140, 1]].forEach(([X0, k]) => { const ch = Math.sin(t * 6 + k * 2) * 1.5, up = Math.sin(t * .5 + k * 2) > .5 ? -7 : 0; path(c, [[X0 - 12, 540], [X0 - 12, 558]], 0, '#2a1a2a', 4); path(c, [[X0 + 10, 540], [X0 + 10, 558]], 0, '#2a1a2a', 4); for (let i = 0; i < 6; i++) dot(c, X0 + Math.cos(i * 1.047) * 13, 530 + Math.sin(i * 1.047) * 6, 10, '#f4ecdc', 9); dot(c, X0 - 24, 526 + up + ch, 8, '#3a2a3a', 7); dot(c, X0 - 26, 524 + up, 1.4, '#fff'); });
      c.strokeStyle = 'rgba(255,240,200,.16)'; c.lineWidth = 5; for (let i = 0; i < 3; i++) { c.beginPath(); for (let X0 = 0; X0 <= 1500; X0 += 50) c.lineTo(X0, 452 + i * 16 + Math.sin(X0 * .03 + t * 3 + i) * 3); c.stroke(); }
    },
    seen: [
      { id: 'roo', snd: 'flyRoo', n: L('Somebody from the council', 'Någon från kommunen'), d: L('It hopped past with a folder. It nodded. It counted something.', 'Den hoppade förbi med en pärm. Den nickade. Den räknade något.'), at: [14, 412, 150], draw(c, t) { const X0 = 210 - t * 66, h = Math.abs(Math.sin(t * 4.7)), y = -h * 34; c.save(); c.translate(X0, y); c.scale(-1, 1); path(c, [[-12, 528], [-62, 548 + h * 8], [-66, 554 + h * 8], [-8, 544]], '#a8623a'); c.fillStyle = '#a8623a'; c.beginPath(); c.ellipse(-2, 512, 20, 34, .35, 0, 7); c.fill(); path(c, [[-6, 536], [16, 548 - h * 6], [26, 556 - h * 4]], 0, '#8a4a2a', 9); path(c, [[2, 486], [14, 480], [16, 516], [-12, 524]], '#ffb300'); path(c, [[-6, 500], [16, 496]], 0, '#e9ecf8', 4); c.beginPath(); c.ellipse(18, 466, 12, 9, .3, 0, 7); c.fillStyle = '#a8623a'; c.fill(); path(c, [[10, 462], [4, 440], [14, 458]], '#a8623a'); path(c, [[16, 458], [16, 436], [22, 458]], '#8a4a2a'); dot(c, 21, 463, 1.7, '#1a0626'); box(c, 18, 490, 20, 26, 1.5, '#2f5bd8', INK, 1.6); path(c, [[8, 498], [22, 504]], 0, '#8a4a2a', 5); c.restore(); } },
      { id: 'letters', snd: 'flyLetters', n: L('His letters', 'Hans brev'), d: L('All to Tuppen. He has not opened one.', 'Alla till Tuppen. Han har inte öppnat något.'), at: [-20, 420, 150], draw(c, t) { path(c, [[50, 560], [50, 500]], 0, '#5a3a2a', 7); const n = t > .5 ? Math.min(22, Math.floor((t - .5) * 12)) : 0, r = rng(6); box(c, 18, 462, 66, 42, 5, '#c4106c', INK, 2.5); c.textAlign = 'center'; write(c, 'TUPPEN', 51, 488, 13, BIG, '#fff', 58); for (let i = 0; i < 22; i++) { const a = r(), b = r(), q = clamp((t - .5 - i / 12) / .7, 0, 1); if (i > n || q <= 0) continue; const X0 = 20 - q * (14 + a * 38) + (i % 3 ? 0 : q * 90), y = 476 + q * q * (70 - b * 26) - Math.sin(q * Math.PI) * 30; c.save(); c.translate(X0, Math.min(552, y)); c.rotate((a - .5) * 3 * q); box(c, -10, -7, 20, 14, 1, ['#fffdf0', '#ffe3f0', '#dff4ff'][i % 3], INK, 1.2); path(c, [[-10, -7], [0, 1], [10, -7]], 0, INK, 1.2); c.restore(); } } }
    ]
  };

  /* ================================================================ Glenelg */
  const HALT = 640, WHEEL = [300, 366], TOWN = 1040;
  const pole = (x, k) => { x.fillStyle = 'rgba(8,20,50,.55)'; x.fillRect(6, 0, 52, 48); path(x, [[8, 0], [56, 48]], 0, '#1f5a5a', 7); path(x, [[56, 0], [8, 48]], 0, '#1f5a5a', 7); path(x, [[8, 0], [56, 48]], 0, '#4fb0a0', 4); path(x, [[56, 0], [8, 48]], 0, '#4fb0a0', 4); for (const X0 of [1, 52]) { x.fillStyle = flat(x, X0, X0 + 11, '#2f7a72', '#a8f0d8', '#2f7a72'); x.fillRect(X0, 0, 11, 48); path(x, [[X0, -3], [X0, 51]], 0, INK, 1.8); path(x, [[X0 + 11, -3], [X0 + 11, 51]], 0, INK, 1.8); dot(x, X0 + 5.5, 8, 1.8, INK); dot(x, X0 + 5.5, 40, 1.8, INK); } if (k) { box(x, 9, 11, 46, 26, 3, k === '9' ? '#c4106c' : '#fffaf0', INK, 2); x.textAlign = 'center'; write(x, k, 32, 29.5, 17, BIG, k === '9' ? '#fff' : '#1f5a5a', 40); } };
  const palm = (x, X0, h) => { path(x, [[X0, 560], [X0, 560 - h]], 0, '#2a1a4a', 6); for (let i = 0; i < 9; i++) { const w = 12 + i * 6.5, y = 560 - h + i * h * .085; path(x, [[X0 - w, y + 7], [X0, y - 5], [X0 + w, y + 7]], 0, '#2f2a5e', 5); } };
  const glenelg = {
    aff: { x: 300, y: 366, r: 130, snd: 'flyBell', d: L('The big wheel went round by itself. Tickets are still valid.', 'Pariserhjulet gick av sig självt. Biljetterna gäller ändå.') }, id: 'glenelg', name: 'Glenelg', say: L('When the bell rings, a gap will move. Once.', 'När klockan ringer flyttar sig en lucka. En gång.'), tw: 1500, fw: 320, uh: 48, cap: '#1a1a5a', bits: ['spring', 'vane', 'spring'], tone: 'brass', amb: [['flyGull'], ['flyWave'], ['flyWave']], bang: [[.04, 'flyWire']],
    talk: L(['The tram has come. Rikko only wanted to check.', 'The next tram is this tram.', 'The bell is for the gap. It is not for you.'], ['Spårvagnen har kommit. Rikko ville bara kontrollera.', 'Nästa vagn är den här vagnen.', 'Klockan gäller luckan. Den gäller inte er.']),
    lines: L(['The tram waited. That was kind of it.', 'Rikko let that one go too.', 'The bell had rung. It had also been rung.', 'He got off between two stops.', 'The wire is still humming. It is in A.', 'The sea has been here all day. Nobody has asked it.'], ['Vagnen väntade. Det var vänligt av den.', 'Rikko lät den också gå.', 'Klockan hade ringt. Den hade också blivit ringd.', 'Han gick av mellan två hållplatser.', 'Ledningen surrar fortfarande. Det går i A.', 'Havet har varit här hela dagen. Ingen har frågat det.']),
    units: ['', L('STOP', 'STOPP'), '', '9'].map(k => x => pole(x, k)), lip: ['#fffdf0', '#c4106c'],
    wing: x => { pole(x, ''); box(x, 4, 0, 56, 12, 4, '#fffdf0', INK, 2); box(x, 10, 12, 44, 9, 4, '#f3e2c0', INK, 2); box(x, 16, 21, 32, 8, 4, '#fffdf0', INK, 2); },
    wing2: x => { x.save(); x.translate(0, 48); x.scale(1, -1); pole(x, ''); box(x, 4, 0, 56, 12, 4, '#fffdf0', INK, 2); box(x, 10, 12, 44, 9, 4, '#f3e2c0', INK, 2); box(x, 16, 21, 32, 8, 4, '#fffdf0', INK, 2); x.restore(); },
    door(x) { x.fillStyle = '#123a4a'; x.fillRect(0, 0, 30, 560); for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? '#fffdf0' : '#ff5cb2'; x.fillRect(3, i * 35, 24, 35); } x.fillStyle = '#0c0322'; x.fillRect(0, 0, 3, 560); x.fillRect(27, 0, 3, 560); },
    wall(x) {
      const TW = 1500; x.fillStyle = lin(x, 0, 420, '#1a1a5a', [.42, '#6a3a9e'], [.75, '#ff6f91'], '#ffd08a'); x.fillRect(0, 0, TW, 422); stars(x, TW, 170, 60, 1929); sun(x, 830, 392, 84, '#f58a86');
      x.fillStyle = lin(x, 418, 500, '#ff9aa0', '#3f5aa8', '#20407e'); x.fillRect(0, 418, TW, 90); x.fillStyle = 'rgba(255,240,200,.5)'; const r = rng(3); for (let i = 0; i < 80; i++) x.fillRect((i % 2 ? 730 + r() * 200 : r() * TW), 422 + r() * 70, 10 + r() * 22, 1.7); x.fillStyle = lin(x, 494, 560, '#f3d9a0', '#c99a5a'); x.fillRect(0, 498, TW, 62);
      // The wheel stands on legs. The pines were here first.
      path(x, [[WHEEL[0] - 54, 560], [WHEEL[0], WHEEL[1]], [WHEEL[0] + 54, 560]], 0, '#2a1a4a', 7); palm(x, 130, 230); palm(x, 486, 196); palm(x, 1260, 240);
      // The stop.
      path(x, [[HALT + 74, 560], [HALT + 74, 400]], 0, '#8b8fa8', 6); plate(x, L('TRAM', 'SPÅRVAGN'), HALT + 74, 404, 78, 28, 0, '#c4106c', '#fff'); plate(x, L('NOW, OR LATER', 'NU ELLER SENARE'), HALT + 74, 432, 92, 18, 0); box(x, HALT + 100, 516, 76, 8, 2, '#7a4a34', INK, 1.8); path(x, [[HALT + 110, 524], [HALT + 110, 560]], 0, INK, 4); path(x, [[HALT + 166, 524], [HALT + 166, 560]], 0, INK, 4);
      // The town hall. Its clock is square and correct.
      x.fillStyle = '#e9cdb0'; x.fillRect(TOWN - 80, 430, 190, 130); x.fillStyle = '#d9b08f'; for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(TOWN - 70 + i * 30, 560); x.lineTo(TOWN - 70 + i * 30, 500); x.arc(TOWN - 59 + i * 30, 500, 11, Math.PI, 0); x.lineTo(TOWN - 48 + i * 30, 560); x.fill(); } x.fillStyle = '#8a4a5a'; x.fillRect(TOWN - 86, 422, 202, 10); x.fillStyle = '#e9cdb0'; x.fillRect(TOWN - 24, 236, 52, 190); path(x, [[TOWN - 30, 238], [TOWN + 2, 186], [TOWN + 34, 238]], '#8a4a5a'); clock(x, TOWN + 2, 276, 42); x.fillStyle = '#5a3a6a'; x.fillRect(TOWN - 6, 330, 16, 40);
      // A kiosk that sells ice cream, later.
      x.fillStyle = '#7feaff'; x.fillRect(1330, 470, 112, 90); x.fillStyle = '#123a4a'; x.fillRect(1344, 482, 84, 34); for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#fffdf0' : '#ff5cb2'; x.beginPath(); x.moveTo(1322 + i * 16, 452); x.lineTo(1338 + i * 16, 452); x.lineTo(1338 + i * 16, 472); x.arc(1330 + i * 16, 472, 8, 0, Math.PI); x.fill(); } plate(x, L('ICE CREAM. LATER', 'GLASS. SENARE'), 1386, 536, 98, 20, -.02);
      x.strokeStyle = 'rgba(20,16,50,.8)'; x.lineWidth = 1.8; for (const y of [150, 162]) { x.beginPath(); for (let i = 0; i <= 5; i++) { if (!i) x.moveTo(0, y); else x.quadraticCurveTo(i * 300 - 150, y + 26, i * 300, y); } x.stroke(); }
    },
    floor(x) { x.fillStyle = lin(x, 0, 60, '#b98a5a', '#5a3a4a'); x.fillRect(0, 0, 320, 62); for (let i = 0; i < 11; i++) box(x, i * 30, 12, 14, 38, 1, '#5a3a3a'); for (const y of [16, 40]) { x.fillStyle = INK; x.fillRect(0, y - 1.5, 320, 8); x.fillStyle = '#c9cee0'; x.fillRect(0, y, 320, 4); } x.fillStyle = '#ffd23f'; x.fillRect(0, 0, 320, 4); },
    top(x) { x.fillStyle = '#1a1a5a'; x.fillRect(0, 0, 240, 4); x.fillStyle = INK; x.fillRect(0, 9, 240, 1.8); [30, 150].forEach(X0 => { path(x, [[X0, 3], [X0, 10]], 0, INK, 3); box(x, X0 - 8, 8, 16, 7, 3, '#fffdf0', INK, 1.4); }); },
    art: make => ({ tram: make(330, 134, x => { path(x, [[150, 18], [166, 2], [184, 18]], 0, INK, 3); box(x, 4, 18, 322, 94, 14, '#8a1f3a', INK, 3); box(x, 8, 40, 314, 34, 4, '#fff3d0', INK, 2); for (let i = 0; i < 9; i++) box(x, 16 + i * 34, 44, 28, 26, 3, i === 4 ? '#3a1a2a' : '#ffe9a0', INK, 1.6); box(x, 150, 40, 32, 70, 2, '#5a1228', INK, 2); path(x, [[166, 42], [166, 110]], 0, INK, 2); x.fillStyle = '#ffd23f'; x.fillRect(8, 82, 138, 4); x.fillRect(186, 82, 136, 4); foil(x, 50, 46, 22); box(x, 120, 22, 92, 14, 2, INK); x.textAlign = 'center'; write(x, L('NOT IN SERVICE', 'EJ I TRAFIK'), 166, 33, 10, BIG, '#ffd23f', 84); [50, 84, 246, 280].forEach(X0 => { dot(x, X0, 116, 13, INK); dot(x, X0, 116, 5, '#aab0c8'); }); }),
      wheel: make(190, 190, x => { x.translate(95, 95); x.strokeStyle = '#fffdf0'; x.lineWidth = 4; x.beginPath(); x.arc(0, 0, 80, 0, 7); x.stroke(); x.lineWidth = 2; x.beginPath(); x.arc(0, 0, 60, 0, 7); x.stroke(); for (let i = 0; i < 5; i++) { x.save(); x.rotate(i * TAU / 10); path(x, [[-80, 0], [80, 0]], 0, '#fffdf0', 2); x.restore(); } dot(x, 0, 0, 9, '#ffd23f'); }) }),
    live(c, A) {
      const t = A.t, a = A.art; if (A.on(WHEEL[0] - 100, 200)) { const u = A.aff >= 0 ? Math.min(1, A.aff / 3.1) : 0, r = t * .16 + u * u * (3 - 2 * u) * TAU * 2; c.save(); c.translate(WHEEL[0], WHEEL[1]); c.rotate(r); A.put(a.wheel, -95, -95); c.restore(); for (let i = 0; i < 10; i++) { const q = r + i * TAU / 10, X0 = WHEEL[0] + Math.cos(q) * 80, y = WHEEL[1] + Math.sin(q) * 80; box(c, X0 - 9, y, 18, 15, 4, ['#ff5cb2', '#22e1ff', '#ffd23f'][i % 3], INK, 1.5); } }
      // The tram comes. It stops. It waits. It goes. He only wanted to check.
      const q = t % 15, X0 = q < 3 ? 1200 - (1 - Math.pow(1 - q / 3, 2)) * 700 : q < 8 ? 500 : 500 - Math.pow((q - 8) / 3.5, 2) * 760, open = clamp(Math.min(q - 3.3, 7.7 - q) * 3, 0, 1); if (X0 > -340 && q < 12 && A.on(X0, 330)) { A.put(a.tram, X0, 424 + (q < 3 || q > 8 ? Math.sin(t * 24) * .6 : 0)); if (open > 0) { c.fillStyle = '#ffe9a0'; c.fillRect(X0 + 166 - 14 * open, 466, 28 * open, 66); } }
      if (A.on(HALT - 80, 170)) A.man(q > 7.6 && q < 10.5 ? 'rikw' : 'riki', HALT + 6, 0, clamp((X0 - 420) / 900, -.05, .12) + Math.sin(t * 1.5) * .02);
      c.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 16; i++) { const k = i * 97, y = 498 + Math.sin(t * .9 + i * .5) * 3; if (A.on(k, 100)) dot(c, k + 48, y, 50, 'rgba(255,255,255,.4)', 2.5); }
      [[180, 210, 0], [900, 168, 1], [1160, 250, 2]].forEach(([k, y, i]) => { const X1 = k + Math.sin(t * .4 + i) * 60, y1 = y + Math.sin(t * .7 + i) * 14, w = Math.sin(t * 5 + i * 2) * 6; if (A.on(X1 - 20, 40)) path(c, [[X1 - 16, y1 - w], [X1 - 5, y1 - 3], [X1, y1 + 2], [X1 + 5, y1 - 3], [X1 + 16, y1 - w]], 0, '#fff', 2.8); });
    },
    seen: [
      { id: 'cake', snd: 'flyCake', n: L('A green cake', 'En grön bakelse'), d: L('With a face. It has left the shop window. The window is relieved.', 'Med ansikte. Den har lämnat skyltfönstret. Fönstret är lättat.'), at: [0, 450, 110], draw(c, t) { const q = t * 2.1 % 1, X0 = -40 + (Math.floor(t * 2.1) + clamp(q * 1.4, 0, 1)) * 20, h = Math.sin(clamp(q * 1.4, 0, 1) * Math.PI), sq = q > .72 ? .15 : 0; c.save(); c.translate(X0, 556 - h * 34); c.scale(1 + sq - h * .08, 1 - sq + h * .1); dot(c, 0, 0, 30, '#fffdf0', 6); c.fillStyle = '#6fce5a'; c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-24, -2); c.lineTo(-24, -30); c.quadraticCurveTo(-22, -46, 0, -46); c.quadraticCurveTo(22, -46, 24, -30); c.lineTo(24, -2); c.closePath(); c.fill(); c.stroke(); path(c, [[-22, -24], [22, -24], [22, -18], [-22, -18]], '#e0405a'); for (const k of [-10, 10]) { dot(c, k, -36, 5, '#fffdf0'); dot(c, k + 1.5, -36, 2.4, '#1a0626'); } c.restore(); } },
      { id: 'gull', snd: 'flyGullBox', n: L('A gull', 'En mås'), d: L('In a very small box. It walked backwards, so as not to be rude.', 'I en mycket liten låda. Den gick baklänges, för att inte vara oartig.'), at: [0, 450, 110], draw(c, t) { const X0 = 10 + t * 26, s = Math.sin(t * 10) * 7; c.save(); c.translate(X0, 556); path(c, [[-3, -18], [-3 + s, 0]], 0, '#ff9a3c', 3); path(c, [[6, -18], [6 - s, 0]], 0, '#ff9a3c', 3); dot(c, 2, -30, 23, '#fff', 14); path(c, [[8, -40], [44, -30], [12, -24]], '#aab0c8'); path(c, [[-14, -32], [-20, -52]], 0, '#fff', 12); path(c, [[-28, -52], [-46, -48], [-28, -46]], '#ff9a3c'); foil(c, -32, -72 + Math.abs(s) * .3, 24, .04); c.restore(); } }
    ]
  };

  /* ================================================================ a jetty */
  const jetty = {
    aff: { x: 560, y: 150, r: 130, snd: 'flyFolder', d: L('The moon shut its eyes. It has seen the jetty before.', 'Månen blundade. Den har sett bryggan förut.') }, id: 'jetty', name: L('A jetty', 'En brygga'), say: L('It grows a board at a time.', 'Den växer en planka i taget.'), tw: 2200, fw: 400, uh: 64, cap: '#080428', bits: ['stick', 'vane', 'stick'], quiet: true, tone: 'sea', amb: [['flyWave'], ['flyBoard'], ['flyBoard'], ['flyBoard']], bang: [[.05, 'flySplash']],
    talk: L(['We cannot say which jetty. We have not been asked.', 'The jetty was shorter this morning. Thank you.'], ['Vi kan inte säga vilken brygga. Ingen har frågat.', 'Bryggan var kortare i morse. Tack.']),
    lines: L(['He landed on the jetty. It had just arrived.', 'Which jetty? Thank you for asking.', 'There was nothing in his way. He found it.', 'The sea made room.'], ['Han landade på bryggan. Den hade just kommit.', 'Vilken brygga? Tack för frågan.', 'Det fanns ingenting i vägen. Han hittade det.', 'Havet makade på sig.']),
    units: [x => foil(x, 0, 0, 64)],
    door(x) { x.fillStyle = '#0c0322'; x.fillRect(10, 0, 10, 560); for (let i = 0; i < 12; i++) { x.strokeStyle = i % 2 ? '#d9b06a' : '#b98a4a'; x.lineWidth = 5; x.beginPath(); x.ellipse(15, 18 + i * 47, 10, 21, 0, 0, 7); x.stroke(); } },
    wall(x) {
      const TW = 2200; x.fillStyle = lin(x, 0, 400, '#080428', [.6, '#2a1268'], '#a8307e'); x.fillRect(0, 0, TW, 402); stars(x, TW, 360, 330, 312);
      // A square moon. Nobody has said anything.
      glow(x, 560, 150, 190, '255,250,220', .35); box(x, 520, 110, 80, 80, 5, '#fff6d8'); dot(x, 544, 136, 9, 'rgba(200,180,140,.4)'); dot(x, 576, 162, 13, 'rgba(200,180,140,.4)'); dot(x, 578, 128, 5, 'rgba(200,180,140,.4)');
      x.fillStyle = lin(x, 400, 560, '#7a2f86', [.3, '#2f2070'], '#0c0a38'); x.fillRect(0, 400, TW, 160); x.fillStyle = '#1a0f4a'; x.beginPath(); x.moveTo(0, 402); for (let i = 0; i <= TW; i += 20) x.lineTo(i, 394 - Math.max(0, Math.sin(i * .004 + 1)) * 16); x.lineTo(TW, 402); x.fill(); const r = rng(7); for (let i = 0; i < 60; i++) dot(x, r() * TW, 397 - r() * 5, 1.3, r() < .7 ? '#ffd98a' : '#7feaff'); for (let i = 0; i < 150; i++) { const y = 406 + r() * 150; x.fillStyle = `rgba(255,240,250,${(.08 + r() * .2).toFixed(2)})`; x.fillRect(r() * TW, y, 10 + (y - 400) * .3, 1.8); } for (let i = 0; i < 16; i++) { x.fillStyle = 'rgba(255,246,216,.4)'; x.fillRect(560 - 14 - i * 2 + (i * 37 % 20) - 10, 408 + i * 9, 36 + i * 3, 3); }
    },
    floor(x) { x.fillStyle = lin(x, 0, 60, '#2a2080', '#080428'); x.fillRect(0, 0, 400, 62); const r = rng(2); for (let i = 0; i < 26; i++) { x.fillStyle = `rgba(200,220,255,${(.1 + r() * .22).toFixed(2)})`; x.fillRect(r() * 370, 4 + r() * 52, 16 + r() * 24, 1.8); } },
    top(x) { x.fillStyle = '#080428'; x.fillRect(0, 0, 240, 3); x.fillStyle = '#2f2270'; [[0, 12], [50, 15], [104, 11], [150, 16], [200, 12], [240, 12]].forEach(([X0, r]) => { x.beginPath(); x.ellipse(X0, 0, r * 2, r, 0, 0, Math.PI); x.fill(); }); },
    art: make => ({ board: [0, 1, 2].map(i => make(30, 60, x => { box(x, .5, 0, 28, 11, 1.5, ['#a8734a', '#94633f', '#b98050'][i], '#1a0c18', 1.8); path(x, [[5, 4], [22, 5]], 0, 'rgba(40,16,20,.4)', 1.2); dot(x, 4.5, 5.5, 1.3, '#1a0c18'); dot(x, 24.5, 5.5, 1.3, '#1a0c18'); })), leg: make(16, 62, x => { box(x, 3, 8, 10, 60, 2, '#6b452e', '#1a0c18', 1.8); }) }),
    live(c, A) { const t = A.t; if (A.aff >= 0 && A.on(510, 100)) { const u = Math.min(1, A.aff * 5) * Math.min(1, Math.max(0, 3.2 - A.aff) * 5); c.fillStyle = '#e3d6a8'; c.fillRect(521, 111, 78, 34 * u); if (u > .8) for (const k of [541, 579]) path(c, [[k - 9, 138], [k - 4, 142], [k + 4, 142], [k + 9, 138]], 0, '#5a4a30', 2.6); path(c, [[552, 170], [568, 170]], 0, '#5a4a30', 2.6); } for (let i = 0; i < 14; i++) { const X0 = i * 160 + Math.sin(t * .5 + i) * 20; if (A.on(X0, 90)) { c.fillStyle = 'rgba(200,220,255,.16)'; c.fillRect(X0, 424 + i * 37 % 110, 70 + Math.sin(t * 1.3 + i * 2) * 18, 2.4); } } },
    // What stands at the edge, close to him: the boards, and everybody. d0: where the jetty begins, d1: where it ends, both in the picture.
    front(c, { d0, d1, VW, hx, t, art, man, put, nod, dt, calm }) {
      const F = SKY, W = 29, reach = Math.min(d1, hx + 190); for (let i = Math.max(0, Math.floor((-60 - d0) / W)); ; i++) { const X0 = d0 + 40 + i * W; if (X0 > VW + 10 || X0 + W > d1 - 20) break; const k = clamp((reach - X0) / 46, 0, 1); if (k <= 0) break; if (i % 4 === 0) put(art.leg, X0 + 7, F + (1 - k) * 60); const e = 1 - Math.pow(1 - k, 3); c.save(); c.translate(X0 + 14, F + 5 - (1 - e) * 90); c.rotate(calm ? 0 : (1 - e) * 2.4); c.globalAlpha = Math.min(1, k * 2); put(art.board[i % 3], -14.5, -5); c.restore(); }
      const at = (o, w, f) => { const X0 = d0 + o; if (X0 > -w && X0 < Math.min(VW + w, d1)) f(X0, clamp((hx - X0 + 210) / 60, 0, 1)); };
      at(470, 90, X0 => { path(c, [[X0 - 60, F], [X0 - 60, F - 104]], 0, '#6b452e', 7); box(c, X0 - 104, F - 130, 88, 34, 3, '#fffaf0', INK, 2.4); });                                           // the sign with the name on it
      at(760, 90, X0 => man('riki', X0, 0, clamp((hx - X0) / 1500, -.08, .08) + Math.sin(t * 1.3) * .02)); at(1080, 90, X0 => man('sin', X0, 0, .05 + Math.sin(t * 1.5) * .03));
      at(1400, 60, X0 => { stool(c, X0, F); foil(c, X0 - 28, F - 126, 56); }); at(1720, 90, X0 => { path(c, [[X0 - 14, F], [X0 - 14, F - 60]], 0, '#6b452e', 6); c.save(); c.translate(X0 - 14, F - 82); c.rotate(-.04); put(art.nine, -42, -42); c.restore(); });
    },
    seen: [
      { id: 'beacon', snd: 'flyBeacon', n: L('A light', 'Ett ljus'), d: L('Three, one, two. It is not connected to anything.', 'Tre, ett, två. Det är inte anslutet till något.'), at: [-20, 320, 130], when: 1.4, draw(c, t) { path(c, [[34, 402], [38, 352], [54, 352], [58, 402]], '#1a0f4a'); c.fillStyle = '#2f2270'; c.fillRect(36, 342, 20, 12); const p = [.4, .8, 1.2, 1.9, 2.6, 3].reduce((a, b) => Math.max(a, Math.sin(clamp((t - b) / .38, 0, 1) * Math.PI)), 0); if (p > 0) { glow(c, 46, 348, 60, '255,230,140', .7 * p); dot(c, 46, 348, 5, `rgba(255,250,220,${p.toFixed(2)})`); c.fillStyle = `rgba(255,230,140,${(.3 * p).toFixed(2)})`; for (let i = 0; i < 6; i++) c.fillRect(36 - i * 2, 408 + i * 9, 20 + i * 4, 2.5); } } },
      { id: 'phone', snd: 'flyPhone', n: L('A telephone', 'En telefon'), d: L('It rang on the jetty. It stopped when he came.', 'Den ringde på bryggan. Den slutade när han kom.'), at: [-10, 440, 120], draw(c, t) { const r = (t > .2 && t < 1) || (t > 1.5 && t < 2.3) ? Math.sin(t * 60) * 2.5 : 0; box(c, 14, 516, 76, 44, 3, '#6b452e', INK, 2.4); box(c, 8, 508, 88, 10, 2, '#94633f', INK, 2); c.save(); c.translate(52 + r, 490 - Math.abs(r)); path(c, [[-30, 18], [-20, -8], [20, -8], [30, 18]], '#c4106c', INK, 2.2); dot(c, 0, 5, 9, '#fffdf0'); dot(c, 0, 5, 3.5, '#c4106c'); c.rotate(r * .03); c.strokeStyle = INK; c.lineWidth = 13; c.lineCap = 'round'; c.beginPath(); c.moveTo(-24, -14); c.quadraticCurveTo(0, -28, 24, -14); c.stroke(); c.strokeStyle = '#ff5cb2'; c.lineWidth = 9; c.stroke(); c.lineCap = 'butt'; c.restore(); } }
    ]
  };
  return [church, siljan, kiruna, space, adl, glenelg, jetty];
};
/* Low-Flying Rooster: the places. Each one is painted once on a long strip (wall, floor, what the gates are made of) and has a few things on it that move.
   All of it is in the flight's own units, 560 high. Lore: LORE.md. The mysteries are not solved here either.
   A place: {id, name, say, tw: length of the wall, wall(x), fw: length of the floor, floor(x), top(x): what hangs along the ceiling (240 by 26), cap: the colour above it,
     units: painters of one piece of a gate (64 by uh), wing: the leaf that swings, door: the painter of the wall he passes on his way in (30 by 560),
     art(make): small pictures, live(c, A): what moves, bits: what flies about in a crash, talk: the loudspeaker, lines: the Institute afterwards, seen: two sightings} */
(function () {
  const F = 'Montserrat,sans-serif', BIG = `italic 900 %px ${F}`, TXT = '500 %px Jost,sans-serif', TAU = 6.2832, INK = '#0c0322';
  function write(x, str, cx, y, size, font, fill, max, line) { let z = size; do { x.font = font.replace('%', z); } while (max && x.measureText(str).width > max && (z -= .5) > 5); if (line) { x.lineJoin = 'round'; x.lineWidth = line; x.strokeStyle = '#0d0424'; x.strokeText(str, cx, y); } x.fillStyle = fill; x.fillText(str, cx, y); }
  const lin = (x, y0, y1, ...cs) => { const g = x.createLinearGradient(0, y0, 0, y1); cs.forEach((c, i) => g.addColorStop(Array.isArray(c) ? c[0] : i / (cs.length - 1), Array.isArray(c) ? c[1] : c)); return g; };
  const chrome = (x, y0, y1) => lin(x, y0, y1, '#f4f6ff', [.48, '#aab0c8'], [.52, '#4a4c66'], '#c9cee0');
  const box = (x, X, Y, w, h, r, fill, stroke, lw) => { x.beginPath(); x.roundRect(X, Y, w, h, r); if (fill) { x.fillStyle = fill; x.fill(); } if (stroke) { x.strokeStyle = stroke; x.lineWidth = lw || 1.6; x.stroke(); } };
  const dot = (x, X, Y, r, fill, ry) => { x.fillStyle = fill; x.beginPath(); x.ellipse(X, Y, r, ry || r, 0, 0, 7); x.fill(); };
  const path = (x, pts, fill, stroke, lw) => { x.beginPath(); pts.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](p[0], p[1])); if (fill) { x.closePath(); x.fillStyle = fill; x.fill(); } if (stroke) { x.strokeStyle = stroke; x.lineWidth = lw || 1.6; x.stroke(); } };
  const glow = (x, X, Y, r, col, a) => { const g = x.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); x.fillStyle = g; x.fillRect(X - r, Y - r, r * 2, r * 2); };
  // The Institute's clock is square, and it is 3:12. Nobody mentions it.
  function clock(x, X, Y, w) {
    x.save(); x.translate(X, Y); x.scale(w / 74, w / 74); box(x, -37, -37, 74, 74, 7, INK); box(x, -31, -31, 62, 62, 4, '#efeafc'); x.fillStyle = '#2c1163';
    for (let i = 0; i < 12; i++) { const a = i * TAU / 12, m = 26 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))); x.save(); x.translate(Math.cos(a) * m, Math.sin(a) * m); x.rotate(a); x.fillRect(-2.5, -1, 5, i % 3 ? 1.6 : 2.6); x.restore(); }
    const hand = (a, l, w2) => { x.lineCap = 'round'; path(x, [[0, 0], [Math.sin(a) * l, -Math.cos(a) * l]], 0, '#1a0626', w2); x.lineCap = 'butt'; }; hand((3 + 12 / 60) / 12 * TAU, 14, 4); hand(12 / 60 * TAU, 21, 2.8); dot(x, 0, 0, 3, '#ff2d9c'); x.restore();
  }
  // Somebody. Feet at (X, Y), h tall. o: {coat, hair, hat, trousers, skin, bag}. The eyes are put in later, because they move.
  function person(x, X, Y, h, o) {
    x.save(); x.translate(X, Y); x.scale(h / 100, h / 100); x.fillStyle = o.trousers || '#1d1533'; x.fillRect(-10, -34, 8, 32); x.fillRect(2, -34, 8, 32); x.fillStyle = '#0a0320'; x.fillRect(-13, -4, 12, 4); x.fillRect(2, -4, 12, 4);
    x.fillStyle = o.coat; x.beginPath(); x.moveTo(-12, -72); x.quadraticCurveTo(0, -80, 12, -72); x.lineTo(17, -24); x.lineTo(-17, -24); x.fill(); x.strokeStyle = 'rgba(0,0,0,.28)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(0, -74); x.lineTo(0, -24); x.stroke();
    x.lineCap = 'round'; x.strokeStyle = o.coat; x.lineWidth = 7; x.beginPath(); x.moveTo(-12, -67); x.lineTo(-17, -42); x.moveTo(12, -67); x.lineTo(17, -42); x.stroke(); x.lineCap = 'butt'; dot(x, -17, -39, 3.6, o.skin || '#eab590'); dot(x, 17, -39, 3.6, o.skin || '#eab590');
    dot(x, 0, -85, 11, o.skin || '#eab590', 12); x.fillStyle = o.hair; x.beginPath(); x.ellipse(0, -90, 12, 9, 0, Math.PI, 0); x.fill(); if (o.bun) dot(x, 0, -101, 5, o.hair); if (o.hat) { x.fillStyle = o.hat; x.fillRect(-15, -94, 30, 3.5); x.beginPath(); x.roundRect(-10, -107, 20, 14, 3); x.fill(); } if (o.bag) { box(x, 12, -38, 14, 11, 2, o.bag); }
    x.restore();
  }
  const eyes = (c, X, Y, h, dx, dy) => { const k = h / 100; c.fillStyle = '#1a0626'; for (const e of [-4, 4]) { c.beginPath(); c.arc(X + (e + dx * 2.4) * k, Y + (-86 + dy * 1.8) * k, 1.7 * k, 0, 7); c.fill(); } };
  // One speaking horn, pointing left.
  const horn = (x, X, Y) => { path(x, [[X + 56, Y - 12], [X + 56, Y + 12], [X, Y + 34], [X, Y - 34]], '#7f86a8'); dot(x, X, Y, 9, '#2b2152', 34); dot(x, X, Y, 4, '#c9cee0', 12); };

  window.SPFlightPlaces = K => {
    const eggPaint = x => { glow(x, 22, 28, 22, '255,210,63', .55); x.fillStyle = lin(x, 8, 50, '#fff', [.5, '#aab0c8'], [.54, '#4a4c66'], '#fff3c0'); x.strokeStyle = '#1a0a40'; x.lineWidth = 1.4; x.beginPath(); x.ellipse(22, 30, 12, 16, 0, 0, 7); x.fill(); x.stroke(); };
    const { img, sv } = K, L = (en, s) => sv ? s : en, rng = SPFlightCore.rng, SKY = 560;
    const foil = (x, X, Y, w, a) => { x.save(); if (a) { x.translate(X + w / 2, Y + w / 2); x.rotate(a); x.translate(-X - w / 2, -Y - w / 2); } const k = img.foil.width / 340; x.drawImage(img.foil, 3 * k, 3 * k, 334 * k, 327 * k, X, Y, w, w); x.restore(); };
    const foam = (x, X, Y, nx, ny) => { for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) for (let q = 0; q < 4; q++) { const a = (i + j) % 2, X0 = X + i * 34, Y0 = Y + j * 34; x.fillStyle = q % 2 ? 'rgba(150,110,255,.11)' : 'rgba(4,0,20,.26)'; a ? x.fillRect(X0 + 1 + q * 8, Y0 + 1, 8, 32) : x.fillRect(X0 + 1, Y0 + 1 + q * 8, 32, 8); } };
    const tag = (x, str, X, Y, a, w) => { x.save(); x.translate(X, Y); x.rotate(a); box(x, -w / 2, -8, w, 15, 0, 'rgba(255,255,255,.85)', '#c4106c'); x.textAlign = 'center'; write(x, str, 0, 3.8, 11, BIG, '#c4106c', w - 5); x.restore(); };

    /* ================================================================ the studio */
    const DOOR = 172, WIN = [336, 96, 250, 236], RIK = 690, REEL = [[985, 372], [1063, 372]], VU = [[958, 446], [1022, 446]], EGG = [1262, 452];
    function skyline(x) {                                      // Stockholm at 3:12, as Catch the boxes has always painted it
      const w = 330, h = WIN[3]; x.fillStyle = lin(x, 0, h, '#0d0424', [.6, '#3b1180'], '#d0247f'); x.fillRect(0, 0, w, h);
      const r = rng(312); for (let i = 0; i < 60; i++) dot(x, r() * w, r() * h * .7, r() < .15 ? 1.1 : .6, `rgba(255,255,255,${(.2 + r() * .6).toFixed(2)})`);
      [['109,255,176', 40], ['34,225,255', 66]].forEach(([col, y0], k) => { x.fillStyle = lin(x, y0 - 16, y0 + 60, `rgba(${col},0)`, [.3, `rgba(${col},.26)`], `rgba(${col},0)`); x.beginPath(); for (let i = 0; i <= w; i += 6) x.lineTo(i, y0 + Math.sin(i * .03 + k * 2) * 12); for (let i = w; i >= 0; i -= 6) x.lineTo(i, y0 + 60 + Math.sin(i * .03 + k * 2) * 12); x.fill(); });
      x.fillStyle = '#f7f1d6'; x.beginPath(); x.arc(262, 40, 13, .6139, 4.742); x.arc(268, 37, 11.5, 4.189, 1.1668, true); x.fill();
      const G = h, lit = [], b = (X, bw, bh) => { x.fillRect(X, G - bh, bw, bh); if (bw > 10) for (let yy = 7; yy < bh - 5; yy += 7) for (let xx = 3; xx < bw - 3; xx += 5) if (r() < .3) lit.push([X + xx, G - yy]); }, roof = (X, bw, bh, tp) => { x.beginPath(); x.moveTo(X, G - bh + .5); x.lineTo(X + bw / 2, G - tp); x.lineTo(X + bw, G - bh + .5); x.fill(); };
      x.fillStyle = 'rgba(16,6,48,.62)'; for (let X = 0; X < w; X += 22) x.fillRect(X, G - 26 - r() * 26, 23, 60);
      x.fillStyle = '#0a0320'; for (let X = 0; X < w;) { const bw = 13 + r() * 10, bh = 16 + r() * 20; b(X, bw, bh); if (r() < .7) roof(X, bw, bh, bh + 6 + r() * 8); X += bw; }
      b(62, 25, 108); b(67, 15, 120); roof(65, 19, 120, 132); b(87, 58, 38); [[-4, 135], [4, 135], [0, 141]].forEach(p => dot(x, 74.5 + p[0], G - p[1], 2, '#ffd23f'));
      x.fillStyle = '#0a0320'; b(180, 13, 58); roof(179, 15, 58, 122); b(226, 11, 52); roof(225, 13, 52, 94);
      x.fillStyle = '#ffd98a'; lit.forEach(p => x.fillRect(p[0], p[1], 1.8, 2.4));
    }
    const studio = {
      aff: { x: 207, y: 296, r: 90, snd: 'flySay', d: L('A sign in the studio has changed its mind.', 'En skylt i studion har ändrat sig.') }, id: 'studio', name: L('The studio', 'Studion'), say: '', tw: 1420, fw: 480, uh: 64, flip: true, cap: '#0a0320', bits: ['vane'], tone: 'studio', amb: [['flyPluck', 220], ['flyPluck', 293.7], ['flyPluck', 392], ['flyPluck', 493.9], ['flyPluck', 659.3]], bang: [],
      talk: L(['Silence is being recorded. Please go on.', 'The rooster may pass. He has passed.'], ['Tystnaden spelas in. Var god fortsätt.', 'Tuppen får passera. Han har passerat.']),
      lines: L(['The flight has been entered as a walk.', 'The boxes were there first. We have asked them.', 'Landing is voluntary. Thank you for landing.', 'No box was hurt. One of them is surprised.', 'The gap was where it should be. So was the box.', 'His tail does the flapping. This has been noted.', 'Sinret is still going in. Please use the other side.', 'Rikko heard it. He says it was in A.', 'The box has been thanked for its patience.', 'The time is as usual.', 'This was the first attempt. They all are.', 'One note was missing. That was Sinret.', 'The ceiling is soft. We do not know since when.', 'Nobody has asked where he is going.', 'The boxes at the top are stored upside down.', 'The guitar fell over by itself. Five strings.'],
        ['Flygningen har förts in som en promenad.', 'Lådorna var där först. Vi har frågat dem.', 'Landning är frivillig. Tack för landningen.', 'Ingen låda kom till skada. En av dem är förvånad.', 'Luckan var där den skulle. Det var lådan också.', 'Det är stjärten som flaxar. Det är noterat.', 'Sinret är fortfarande på väg in. Använd andra sidan.', 'Rikko hörde det. Han säger att det gick i A.', 'Lådan har tackats för sitt tålamod.', 'Klockan är som vanligt.', 'Det här var första försöket. Det är de alla.', 'En ton saknades. Det var Sinret.', 'Taket är mjukt. Vi vet inte sedan när.', 'Ingen har frågat vart han ska.', 'Lådorna högst upp förvaras upp och ner.', 'Gitarren föll av sig själv. Fem strängar.']),
      // One foil box, exactly as wide as the thing you can hit. Copies are marked as copies. Nobody wrote down which one is not.
      units: [0, 1, 2, 3].map(i => x => { x.save(); if (i % 2) { x.translate(64, 0); x.scale(-1, 1); } foil(x, 0, 0, 64); x.restore(); if (i > 1) tag(x, L('COPY', 'KOPIA'), 38, 40, -.14, 40); }),
      door(x) { x.fillStyle = INK; x.fillRect(0, 0, 30, 560); for (let i = 0; i < 17; i++) foil(x, -2, i * 33 - 1, 34); },
      wall(x) {
        const TW = 1420, T3 = L(['EVERYTHING', 'IS AS USUAL.', 'THIS IS NEW.'], ['ALLT ÄR', 'SOM VANLIGT.', 'DET ÄR NYTT.']); x.fillStyle = lin(x, 0, SKY, '#170836', [.55, '#2c1163'], '#3b1766'); x.fillRect(0, 0, TW, SKY);
        foam(x, 20, 60, 3, 6); foam(x, 618, 210, 2, 3); foam(x, 800, 70, 2, 3); foam(x, 1096, 60, 3, 4); foam(x, 1340, 230, 2, 5);
        x.fillStyle = 'rgba(8,2,28,.42)'; x.fillRect(0, 452, TW, 108); x.fillStyle = 'rgba(190,160,255,.24)'; x.fillRect(0, 450, TW, 2.5); x.fillStyle = 'rgba(4,0,18,.5)'; for (let X = 30; X < TW; X += 71) x.fillRect(X, 462, 1.5, 98);
        glow(x, 205, 420, 210, '255,190,110', .26); glow(x, 700, 330, 230, '255,45,156', .24); glow(x, 1030, 400, 220, '34,225,255', .17); glow(x, 1262, 440, 170, '255,210,63', .2);
        // The door. It is not narrow. His box is wide.
        x.fillStyle = INK; x.fillRect(DOOR - 9, 316, 88, 244); x.fillStyle = lin(x, 324, 560, '#ffcf8a', '#c9682f'); x.fillRect(DOOR, 325, 70, 235); x.fillStyle = 'rgba(90,30,20,.35)'; x.fillRect(DOOR, 500, 70, 60); x.fillStyle = 'rgba(255,240,200,.5)'; x.fillRect(DOOR + 24, 350, 22, 5);
        box(x, DOOR + 3, 284, 64, 24, 5, INK, '#ff2d55'); x.textAlign = 'center'; write(x, L('QUIET', 'TYST'), DOOR + 35, 301.5, 14, BIG, '#ff6b86', 56);
        x.fillStyle = INK; x.fillRect(WIN[0] - 9, WIN[1] - 9, WIN[2] + 18, WIN[3] + 18); x.fillStyle = '#54389c'; x.fillRect(WIN[0] - 16, WIN[1] + WIN[3] + 9, WIN[2] + 32, 7); x.fillStyle = '#c9682f'; x.fillRect(WIN[0] + 196, WIN[1] + WIN[3] - 14, 22, 20);
        clock(x, 669, 141, 74);
        // Rikko's amplifier goes from nothing to just right.
        box(x, 762, 470, 84, 92, 6, INK); x.fillStyle = '#3f2a78'; x.fillRect(768, 496, 72, 60); x.fillStyle = 'rgba(10,2,30,.5)'; for (let i = 0; i < 12; i++) x.fillRect(768, 498 + i * 5, 72, 2); for (let i = 0; i < 3; i++) dot(x, 776 + i * 10, 483, 3.2, '#d9d2f4'); x.textAlign = 'right'; write(x, 'LAGOM', 838, 487, 9.5, BIG, '#ffd23f', 32);
        // A poster. Nobody put it up.
        x.save(); x.translate(888, 190); x.rotate(-.025); x.fillStyle = '#f3e7c8'; x.fillRect(-40, -96, 104, 146); x.fillStyle = '#d0247f'; x.fillRect(-40, -96, 104, 84); foil(x, -14, -84, 52); x.textAlign = 'center'; T3.forEach((p, i) => write(x, p, 12, 6 + i * 15, 13, BIG, '#2c1163', 92)); x.restore();
        // The tape machine, the meters and the desk.
        box(x, 938, 322, 174, 104, 8, INK); box(x, 943, 327, 164, 94, 5, '#2b2152'); path(x, [[REEL[0][0] - 20, 396], [1010, 414], [1040, 414], [REEL[1][0] + 20, 396]], 0, '#8b6a4a', 2); x.fillStyle = '#c9cee0'; x.fillRect(1012, 406, 26, 10);
        path(x, [[902, 560], [914, 478], [1150, 478], [1162, 560]], INK); path(x, [[913, 526], [921, 484], [1143, 484], [1151, 526]], '#40307c');
        for (let i = 0; i < 15; i++) { const X = 928 + i * 14.6; x.fillStyle = '#170836'; x.fillRect(X, 490, 2, 32); x.fillStyle = i % 5 === 2 ? '#ff2d9c' : '#d9d2f4'; x.fillRect(X - 3.5, 494 + (i * 37 % 20), 9, 5); }
        VU.forEach(([X, Y]) => { x.fillStyle = INK; x.fillRect(X - 26, Y - 18, 54, 34); x.fillStyle = '#ffe9b0'; x.fillRect(X - 23, Y - 15, 48, 28); x.strokeStyle = '#7a5200'; x.lineWidth = 1; x.beginPath(); x.arc(X + 1, Y + 14, 21, Math.PI * 1.2, Math.PI * 1.68); x.stroke(); x.strokeStyle = '#ff2d55'; x.lineWidth = 2; x.beginPath(); x.arc(X + 1, Y + 14, 21, Math.PI * 1.68, Math.PI * 1.8); x.stroke(); });
        // Sinret's third keyboard, with a key missing, and the egg that was a lamp for nine months.
        path(x, [[1206, 562], [1300, 494]], 0, '#8b8fa8', 4); path(x, [[1306, 562], [1212, 494]], 0, '#8b8fa8', 4); box(x, 1186, 472, 146, 26, 4, INK); x.fillStyle = '#efeafc'; for (let i = 0; i < 16; i++) if (i !== 10) x.fillRect(1191 + i * 8.5, 482, 7.5, 13); x.fillStyle = '#170836'; for (let i = 0; i < 16; i++) if (![2, 6, 9, 10, 13].includes(i)) x.fillRect(1196.5 + i * 8.5, 482, 4.6, 7.5);
        path(x, [[1356, 60], [1356, 118]], 0, '#8b8fa8', 4); horn(x, 1312, 124); x.fillStyle = lin(x, 0, 150, 'rgba(8,2,28,.75)', 'rgba(8,2,28,0)'); x.fillRect(0, 0, TW, 150);
      },
      floor(x) {
        const FW = 480; x.fillStyle = lin(x, 0, 60, '#2a1458', '#0d0424'); x.fillRect(0, 0, FW, 62); x.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 6; i++) x.fillRect(i * 80, 4, 40, 60); for (let i = 0; i <= 6; i++) path(x, [[i * 80, 4], [i * 80 - 14, 62]], 0, 'rgba(8,2,28,.8)', 1.4);
        x.strokeStyle = '#0a0320'; x.lineWidth = 3.5; x.beginPath(); x.moveTo(0, 40); x.bezierCurveTo(90, 12, 130, 66, 240, 38); x.bezierCurveTo(330, 14, 400, 60, FW, 40); x.stroke(); x.strokeStyle = '#ff2d9c'; x.lineWidth = 1.2; x.stroke();
        // Tape on the floor: where the box stands, and where it was found.
        const mark = (X, col, dash) => { x.setLineDash(dash); path(x, [[X + 6, 14], [X + 42, 14], [X + 36, 34], [X, 34], [X + 6, 14]], 0, col, 2.2); x.setLineDash([]); }; mark(352, 'rgba(255,210,63,.75)', []); mark(296, 'rgba(255,210,63,.45)', [4, 4]); x.textAlign = 'center'; write(x, '40 cm', 346, 48, 10, BIG, 'rgba(255,210,63,.8)');
        x.fillStyle = chrome(x, 0, 5); x.fillRect(0, 0, FW, 4);
      },
      top(x) { x.fillStyle = '#0a0320'; x.fillRect(0, 0, 240, 7); x.strokeStyle = '#54389c'; x.lineWidth = 1.6; x.beginPath(); for (let i = 0; i <= 12; i++) x[i ? 'lineTo' : 'moveTo'](i * 20, i % 2 ? 1 : 7); x.stroke(); x.fillStyle = '#54389c'; x.fillRect(0, 6, 240, 1.8); [[60, '#ff2d9c'], [180, '#22e1ff']].forEach(([X, col]) => { path(x, [[X - 6, 8], [X + 6, 8], [X + 10, 19], [X - 10, 19]], '#170836'); dot(x, X, 19, 10, col, 3.2); }); },
      art: make => ({ sky: make(330, WIN[3], skyline, .8),
        bars: make(WIN[2], WIN[3], x => { x.fillStyle = INK; [82, 166].forEach(X => x.fillRect(X - 2.5, 0, 5, WIN[3])); x.fillRect(0, 92, WIN[2], 5); [[14, 40], [96, 30], [180, 44]].forEach(([X, w]) => path(x, [[X + 30, 0], [X + 30 + w, 0], [X + w - 40, WIN[3]], [X - 40, WIN[3]]], 'rgba(255,255,255,.07)')); x.beginPath(); x.roundRect(200, WIN[3] - 50, 14, 38, 7); x.roundRect(191, WIN[3] - 38, 8, 16, 4); x.roundRect(215, WIN[3] - 44, 8, 16, 4); x.fillStyle = '#2fa870'; x.strokeStyle = INK; x.lineWidth = 1.6; x.fill(); x.stroke(); }, .8),
        reel: make(46, 46, x => { x.translate(23, 23); dot(x, 0, 0, 22, '#c9cee0'); dot(x, 0, 0, 17, '#6b4a34'); x.fillStyle = '#c9cee0'; for (let i = 0; i < 3; i++) { x.save(); x.rotate(i * TAU / 3); x.fillRect(-4, -21, 8, 21); x.restore(); } dot(x, 0, 0, 7, '#c9cee0'); dot(x, 0, 0, 3, '#2b2152'); }),
        egg: make(44, 52, eggPaint) }),
      live(c, A) {
        const a = A.art, t = A.t;
        if (A.on(WIN[0], WIN[2])) { // the town moves a little behind the glass
          const sh = Math.max(0, Math.min(78, A.at(WIN[0]) * 34 + 34)), k = a.sky.width / 330; c.drawImage(a.sky, (78 - sh) * k, 0, WIN[2] * k, a.sky.height, WIN[0], WIN[1], WIN[2], WIN[3]);
          c.fillStyle = 'rgba(255,255,255,.8)'; for (let j = 0; j < 16; j++) { const r = 1.3 + j % 3 * .6; c.fillRect(WIN[0] + (j * 71.7 + Math.sin(t * .8 + j) * 8 + 300) % (WIN[2] - 2), WIN[1] + (j * 53.1 + t * (15 + j % 4 * 6)) % (WIN[3] - 2), r, r); } A.put(a.bars, WIN[0], WIN[1]);
        }
        if (A.aff >= 0 && A.on(DOOR, 100)) { const w = 78 + Math.max(0, 1 - A.aff * 4) * 14; box(c, DOOR + 35 - w / 2, 283, w, 26, 5, '#a9dc45', INK, 2); c.textAlign = 'center'; write(c, L('THANK YOU', 'TACK'), DOOR + 35, 301, 14, BIG, '#122604', w - 8); }
        if (A.on(DOOR, 100)) { const push = Math.max(0, Math.sin(t * 1.7)) * (Math.sin(t * .45) > 0 ? 1 : .3); c.save(); c.beginPath(); c.rect(DOOR, 300, 150, 260); c.clip(); A.man('sin', DOOR + 30 + push * 3, .05 + push * .02, .03 + push * .05); c.restore(); }       // Sinret is going in. He has been going in since 1967.
        if (A.on(RIK - 70, 150)) A.man('rik', RIK, Math.sin(t * 1.6) * .012, Math.sin(t * 1.6 + .6) * .03 + A.nod * .07, A.nod * 3);
        if (A.on(930, 190)) {
          REEL.forEach(([rx, ry], j) => { c.save(); c.translate(rx, ry); c.rotate(t * (j ? 2.2 : 1.7)); A.put(a.reel, -23, -23); c.restore(); });
          VU.forEach(([vx, vy], j) => { const q = -2.3 + Math.max(0, Math.min(1, A.level * (j ? .9 : 1) + Math.sin(t * (7 + j * 2)) * .05)) * 1.5; path(c, [[vx + 1, vy + 13], [vx + 1 + Math.cos(q) * 22, vy + 13 + Math.sin(q) * 22]], 0, '#1a0626', 1.5); });
        }
        if (A.on(EGG[0] - 30, 60)) { c.globalAlpha *= .82 + .18 * Math.sin(t * 2.2); A.put(a.egg, EGG[0] - 22, EGG[1] - 30); c.globalAlpha = 1; }
      },
      seen: [
        // A magpie has been following Rikko since Norwood.
        { id: 'magpie', snd: 'flyMagpie', n: L('A magpie', 'En skata'), d: L('It has followed Rikko since Norwood. It has not said why.', 'Den har följt Rikko sedan Norwood. Den har inte sagt varför.'), at: [14, 200, 110], draw(c, t, A) { const hop = t < .9 ? t / .9 : 1, X = 70 - 60 * (1 - hop), Y = 250 - Math.abs(Math.sin(hop * 9.4)) * 16, bob = t > 1.2 ? Math.sin(t * 9) * 2.5 : 0, away = Math.max(0, t - 3.3); c.save(); c.translate(X + away * 120, Y - away * 150); box(c, -30, 12, 74, 5, 2, '#54389c'); c.rotate(-away * .4); path(c, [[-8, 2], [-38, 8 + bob], [-38, 12 + bob], [-6, 9]], '#152a4a'); dot(c, 0, 0, 14, '#0c0a18', 10); dot(c, 3, 5, 9, '#f4f4fa', 5.5); dot(c, 12, -9 + bob, 7, '#0c0a18'); path(c, [[17, -11 + bob], [27, -7 + bob], [17, -5 + bob]], '#2b2b36'); dot(c, 14, -10 + bob, 1.5, '#fff'); if (away) { path(c, [[-6, -4], [4, -30 + Math.sin(t * 40) * 16], [10, -2]], '#152a4a'); } else { path(c, [[-2, 9], [-3, 13]], 0, '#0c0a18', 1.8); path(c, [[5, 9], [5, 13]], 0, '#0c0a18', 1.8); } c.restore(); } },
        // The radiator knocks three, one, two. It is not connected to anything. Then it has a biscuit.
        { id: 'radiator', snd: 'flyRadiator', n: L('The radiator', 'Elementet'), d: L('Three, one, two. Then a biscuit. It is not connected.', 'Tre, ett, två. Sedan ett kex. Det är inte anslutet.'), at: [6, 440, 124], draw(c, t) { const beat = [.25, .45, .65, 1.15, 1.65, 1.85].some(b => t > b && t < b + .1), j = beat ? 3 : 0; c.save(); c.translate(20 + j * (Math.sin(t * 90) > 0 ? 1 : -1) * .7, 452 - j); for (let i = 0; i < 7; i++) box(c, i * 13, 0, 11, 92, 5, '#d9d2f4', '#54389c', 1.4); x0(c); c.restore(); const b = Math.max(0, Math.min(1, (t - 2.2) / .7)); if (t > 2.1 && t < 3.3) { c.save(); c.translate(130 - b * 62, 540); c.beginPath(); c.arc(0, 0, 9 * (t > 2.95 ? .55 : 1), 0, 7); c.fillStyle = '#d9a55c'; c.fill(); c.restore(); } function x0(q) { box(q, 40, 38, 12, 5 + (t > 2.7 && t < 3.2 ? 5 : 0), 2, '#170836'); } } }
      ]
    };

    /* ================================================================ the Institute */
    const TUBE = 62, BOXX = 486, RULE = 852, STAMP = 1010, PEOPLE = [[640, { coat: '#b8465f', hair: '#e8d9b0', hat: '#7a2440' }, 150], [694, { coat: '#3f6fa8', hair: '#4a2b1a' }, 168], [744, { coat: '#d9a441', hair: '#a8431f', trousers: '#27405a' }, 112]];
    const inst = {
      aff: { x: 692, y: 430, r: 160, snd: 'flyCard', d: L('The queue has found a use for its numbers.', 'Kön har hittat en användning för sina nummerlappar.') }, id: 'inst', name: L('The Institute', 'Institutet'), say: L('Please take a number. It will be kept.', 'Var god ta en nummerlapp. Den sparas.'), tw: 1500, fw: 320, uh: 40, cap: '#06161f', bits: ['paper', 'paper', 'vane'], tone: 'inst', amb: [['flyType'], ['flyType'], ['flyThump', .16], ['flyTube']], bang: [[.05, 'flyDrawers'], [.8, 'flyThump', .5]],
      talk: L(['To the queue: it is going well. It has always gone well.', 'You need not stand. You need not sit.', 'Tuppen is asked to flap in his own time.', 'The form is ready. Nobody has seen it.'], ['Till kön: det går bra. Det har alltid gått bra.', 'Ni behöver inte stå. Ni behöver inte sitta.', 'Tuppen ombeds flaxa i egen takt.', 'Blanketten är klar. Ingen har sett den.']),
      lines: L(['The drawer was shut. It has been shut again.', 'He has been filed under T. Then under Ö.', 'There is no file on Tuppen. There is a feather.', 'The box has number 312. We are on 311.', 'There is a form for flying indoors. Nobody has seen it.', 'The cabinets move a little. They have been informed.', 'Please do not help. It is being helped.', 'The queue saw nothing. It has been thanked.', 'The wall was moved yesterday. It has always been there.', 'One word has been taken out of this sentence.', 'We wish him a pleasant floor.', 'The drawer for roosters is full of boxes.'],
        ['Lådan var stängd. Den har stängts igen.', 'Han har sorterats under T. Sedan under Ö.', 'Det finns ingen akt om Tuppen. Det finns en fjäder.', 'Lådan har nummer 312. Vi är på 311.', 'Det finns en blankett för flygning inomhus. Ingen har sett den.', 'Skåpen rör sig lite. De är informerade.', 'Var god hjälp inte till. Det får redan hjälp.', 'Kön såg ingenting. Den har tackats.', 'Väggen flyttades i går. Den har alltid stått där.', 'Ett ord har tagits bort ur den här meningen.', 'Vi önskar honom ett trevligt golv.', 'Lådan för tuppar är full av lådor.']),
      units: ['A–Ö', '312', '§', L('MISC.', 'ÖVRIGT'), ''].map((s, i) => x => { box(x, 1, 1, 62, 38, 3, lin(x, 0, 40, '#f2f4e6', '#b9cbbf'), '#0a1a24', 2); box(x, 5, 5, 54, 30, 2, 0, 'rgba(10,40,50,.35)', 1.2); box(x, 14, 8, 36, 12, 1.5, i === 4 ? '#ff8cc8' : '#fffdf0', '#0a1a24', 1.2); x.textAlign = 'center'; if (s) write(x, s, 32, 17.8, 10, BIG, '#123a4c', 32); else path(x, [[24, 17], [30, 11], [40, 12], [34, 17], [24, 17]], '#c9cee0', '#0a1a24', 1); box(x, 22, 25, 20, 5, 2.5, '#59707c', '#0a1a24', 1.2); }),
      door(x) { x.fillStyle = '#04111a'; x.fillRect(0, 0, 30, 560); x.fillStyle = '#7fa3a8'; x.fillRect(3, 0, 3, 560); x.fillRect(24, 0, 3, 560); x.save(); x.translate(20.5, 300); x.rotate(-Math.PI / 2); x.textAlign = 'center'; write(x, L('THE STATE INSTITUTE FOR HEAD BOXES', 'STATENS HUVUDLÅDEINSTITUT'), 0, 0, 14, BIG, '#ffd23f', 480); x.restore(); },
      wall(x) {
        const TW = 1500; x.fillStyle = lin(x, 0, SKY, '#071e2b', [.5, '#114659'], '#0d3546'); x.fillRect(0, 0, TW, SKY); x.fillStyle = 'rgba(3,18,26,.45)'; x.fillRect(0, 440, TW, 120); x.fillStyle = 'rgba(160,230,220,.3)'; x.fillRect(0, 438, TW, 2.5);
        for (let X = 60; X < TW; X += 240) glow(x, X, 90, 170, '170,255,230', .13);
        // A wall of small drawers. One of them is for the others.
        x.fillStyle = '#0a2c3b'; x.fillRect(36, 150, 232, 290); for (let i = 0; i < 8; i++) for (let j = 0; j < 12; j++) { x.fillStyle = (i * 5 + j * 3) % 11 ? '#1c5a6c' : '#2a7583'; x.fillRect(40 + i * 28.3, 154 + j * 23.7, 25.5, 21); x.fillStyle = 'rgba(200,240,230,.5)'; x.fillRect(48 + i * 28.3, 158 + j * 23.7, 10, 4); dot(x, 53 + i * 28.3, 169 + j * 23.7, 1.8, 'rgba(4,20,28,.8)'); }
        // The hatch. It closed just now, some years ago.
        box(x, 302, 206, 116, 128, 4, '#04111a'); x.fillStyle = '#4d7d85'; for (let i = 0; i < 11; i++) x.fillRect(308, 212 + i * 10.5, 104, 8.5); box(x, 326, 250, 68, 26, 2, '#fffdf0'); x.textAlign = 'center'; write(x, L('BACK SOON', 'STRAX TILLBAKA'), 360, 267, 12, BIG, '#c4106c', 60); x.fillStyle = '#7fa3a8'; x.fillRect(294, 334, 132, 8); dot(x, 322, 331, 8, '#ffd23f', 6); dot(x, 322, 325, 2, '#ffd23f');
        // Now serving. It has been a good number for a long time.
        box(x, 446, 142, 124, 66, 5, '#04111a', '#7fa3a8', 2); write(x, L('NOW SERVING', 'NU BETJÄNAS'), 508, 158, 10.5, BIG, '#cfe9e2', 112);
        PEOPLE.forEach(([X, o, h]) => person(x, X, 560, h, o)); x.fillStyle = '#fffdf0'; PEOPLE.forEach(([X, , h]) => x.fillRect(X + h * .15, 560 - h * .47, 7, 10));
        // The rules, with a neat hole where a word was.
        x.fillStyle = '#04111a'; x.fillRect(RULE - 62, 160, 128, 164); x.fillStyle = '#f3efdc'; x.fillRect(RULE - 56, 166, 116, 152); x.textAlign = 'left'; write(x, '§ 4', RULE - 46, 192, 20, BIG, '#c4106c'); L(['Everybody', 'must', 'every day.', 'Thank you.'], ['Alla ska', '', 'varje dag.', 'Tack.']).forEach((s, i) => write(x, s, RULE - 46, 216 + i * 25, 18, TXT, '#123a4c', 96)); x.fillStyle = '#0a2c3b'; x.fillRect(RULE - (sv ? 46 : 2), 226, 54, 19);
        // The desk of the stamp.
        x.fillStyle = '#04111a'; x.fillRect(STAMP - 78, 474, 176, 86); x.fillStyle = '#1c5a6c'; x.fillRect(STAMP - 73, 482, 166, 78); x.fillStyle = '#0a2c3b'; x.fillRect(STAMP - 66, 494, 70, 26); x.fillRect(STAMP + 14, 494, 70, 26); for (let i = 0; i < 9; i++) { x.fillStyle = i % 2 ? '#fffdf0' : '#d5dccb'; x.fillRect(STAMP + 38 + (i * 7 % 5), 470 - i * 4, 44, 4); }
        // Down to the jetty. The Institute has a short one in the basement.
        x.fillStyle = '#04111a'; x.fillRect(1166, 300, 96, 260); path(x, [[1174, 308], [1254, 308], [1254, 560], [1174, 560]], lin(x, 308, 560, '#05202e', '#0f6f86')); x.fillStyle = 'rgba(160,240,255,.35)'; for (let i = 0; i < 6; i++) x.fillRect(1180 + (i * 13 % 9), 500 + i * 9, 62 - (i * 17 % 20), 2); path(x, [[1198, 560], [1206, 486], [1222, 486], [1236, 560]], '#7a5a3e'); path(x, [[1174, 308], [1192, 318], [1192, 560], [1174, 560]], '#4d7d85'); box(x, 1172, 268, 84, 22, 3, '#ffd23f'); x.textAlign = 'center'; write(x, L('BASEMENT, JETTY', 'KÄLLARE, BRYGGA'), 1214, 283, 11, BIG, '#123a4c', 76);
        clock(x, 1330, 190, 70);
        x.fillStyle = '#c4106c'; path(x, [[1396, 560], [1390, 514], [1436, 514], [1430, 560]], '#c4106c'); for (const [a, l] of [[-.9, 74], [-.45, 96], [0, 108], [.4, 98], [.85, 78]]) { x.save(); x.translate(1413, 516); x.rotate(a); x.fillStyle = '#2f8f6a'; x.beginPath(); x.moveTo(-3, 0); x.quadraticCurveTo(-13, -l * .6, 0, -l); x.quadraticCurveTo(13, -l * .6, 3, 0); x.fill(); x.restore(); }
        x.strokeStyle = 'rgba(190,240,255,.34)'; x.lineWidth = 16; x.beginPath(); x.moveTo(0, TUBE); x.lineTo(TW, TUBE); x.stroke(); x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, TUBE - 5); x.lineTo(TW, TUBE - 5); x.stroke(); x.fillStyle = '#ffd23f'; for (let X = 100; X < TW; X += 200) x.fillRect(X, TUBE - 10, 7, 20);
        x.fillStyle = 'rgba(4,16,24,.16)'; x.fillRect(0, 0, TW, SKY);
      },
      floor(x) { x.fillStyle = '#0a2a38'; x.fillRect(0, 0, 320, 62); for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) path(x, [[i * 40 - j * 8, 5 + j * 26], [i * 40 + 40 - j * 8, 5 + j * 26], [i * 40 + 32 - j * 8, 31 + j * 30], [i * 40 - 8 - j * 8, 31 + j * 30]], '#14485a'); path(x, [[0, 20], [320, 20]], 0, 'rgba(255,210,63,.55)', 3); x.textAlign = 'center'; write(x, L('WAIT HERE', 'VÄNTA HÄR'), 160, 46, 12, BIG, 'rgba(255,210,63,.75)'); x.fillStyle = chrome(x, 0, 5); x.fillRect(0, 0, 320, 4); },
      top(x) { x.fillStyle = '#06161f'; x.fillRect(0, 0, 240, 8); x.fillStyle = '#2a7583'; x.fillRect(0, 7, 240, 1.8); glow(x, 120, 14, 70, '190,255,235', .3); box(x, 66, 9, 108, 8, 3, '#eafff6', '#7fa3a8', 1.2); },
      art: make => ({ box: make(66, 136, x => { foil(x, 1, 1, 64); x.save(); x.translate(40, 46); x.rotate(-.05); box(x, -14, -9, 28, 18, 1, '#fffdf0', '#0a1a24', 1.2); x.textAlign = 'center'; write(x, '312', 0, 5, 13, BIG, '#c4106c'); x.restore(); x.fillStyle = '#6f4a34'; x.fillRect(3, 65, 60, 8); path(x, [[9, 73], [5, 135]], 0, '#6f4a34', 6); path(x, [[57, 73], [61, 135]], 0, '#6f4a34', 6); path(x, [[8, 105], [58, 105]], 0, '#553726', 4); }), arm: make(40, 70, x => { x.fillStyle = '#59707c'; x.fillRect(16, 0, 8, 46); box(x, 6, 42, 28, 14, 3, '#c4106c', '#0a1a24', 1.6); box(x, 3, 56, 34, 8, 2, '#0a1a24'); }) }),
      live(c, A) {
        const a = A.art, t = A.t, k = t % 5.5 / 2.6; if (k < 1) { const X = 1500 * (1 - k); box(c, X, TUBE - 6.5, 44, 13, 6, '#ff5cb2'); box(c, X + 13, TUBE - 6.5, 18, 13, 0, '#fffdf0'); }                    // a letter on its way to somebody
        if (A.on(446, 124)) { c.textAlign = 'center'; c.font = BIG.replace('%', 40); c.fillStyle = Math.sin(t * 13) * Math.sin(t * 2.1) > .93 ? '#7a1040' : '#ff5cb2'; c.fillText('311', 508, 199); }
        if (A.on(BOXX - 90, 130)) A.put(a.box, BOXX - 33 - (A.moved || A.i % 2 ? 40 : 0), 425);                                                              // the box waits. It is never seen to move.
        if (A.on(610, 170)) PEOPLE.forEach(([X, , h], i) => { const dx = A.hx - X, dy = A.hy - (560 - h * .86), d = Math.hypot(dx, dy) || 1; eyes(c, X, 560, h, dx / d, dy / d); if (A.aff >= 0) { const u = Math.min(1, A.aff * 5) * Math.min(1, Math.max(0, 3.2 - A.aff) * 4), Y = 560 - h * .86 + 4, a = Math.sin(A.aff * 17 + i) * .55; path(c, [[X + h * .15, 560 - h * .5], [X + 15, Y + 14]], 0, '#eab590', 5 * u); c.save(); c.translate(X + 15, Y + 12); c.rotate(a); box(c, -7, -24 * u, 15, 22 * u, 1, '#fffdf0', INK, 1.4); if (u > .9) { c.textAlign = 'center'; write(c, '312', .5, -10, 7, BIG, '#c4106c'); } c.restore(); } });
        if (A.on(STAMP - 80, 180)) { const q = t % 1.8, d = q < .12 ? q / .12 : q < .3 ? 1 : Math.max(0, 1 - (q - .3) / .6); c.fillStyle = '#fffdf0'; c.fillRect(STAMP - 60 + (q > 1 ? (q - 1) * 70 : 0), 470, 44, 4); A.put(a.arm, STAMP - 58, 374 + d * 32); }
      },
      seen: [
        // The folder with his name on it. There is a feather in it. That is all there is.
        { id: 'folder', snd: 'flyFolder', n: L('A folder', 'En mapp'), d: L('It has his name on it. In it is a feather. That is all.', 'Hans namn står på den. I den ligger en fjäder. Det är allt.'), at: [-19, 266, 134], draw(c, t, A) { const o = t < .5 ? t / .5 : t > 3.2 ? Math.max(0, 1 - (t - 3.2) / .4) : 1, f = Math.max(0, t - .7); box(c, 0, 330, 96, 60, 3, '#04111a'); box(c, 4 - o * 3, 334, 88 + o * 6, 50 + o * 10, 3, '#9dbcb0', '#0a1a24', 2); box(c, 24, 342 + o * 4, 48, 16, 2, '#ff8cc8', '#0a1a24', 1.2); c.textAlign = 'center'; write(c, 'TUPPEN', 48, 354 + o * 4, 11, BIG, '#7a1040', 44); if (f > 0 && f < 2.7) { c.save(); c.translate(48 + Math.sin(f * 2.6) * 22, 326 - Math.sin(Math.min(1, f / 2.5) * Math.PI) * 64); c.rotate(Math.sin(f * 2.6 + 1) * .7); c.scale(1.5, 1.5); A.vane(c); c.restore(); } } },
        // The light goes for a moment. The box is forty centimetres to the left.
        { id: 'moved', snd: 'flyLights', rare: true, n: L('The box, slightly to the left', 'Lådan, lite till vänster'), d: L('The light went out for a moment. It has always stood there.', 'Ljuset slocknade ett ögonblick. Den har alltid stått där.'), at: [-20, 410, 150], thumb(c, A) { A.put(A.art.box, 0, 425); c.setLineDash([5, 5]); c.strokeStyle = '#ff5cb2'; c.lineWidth = 2; c.strokeRect(42, 427, 60, 62); c.setLineDash([]); }, dim: t => t > .5 && t < 1.15 ? Math.min(1, (t - .5) * 8, (1.15 - t) * 8) : 0, move: t => t > .8, near: BOXX, draw() {} }
      ]
    };

    /* ================================================================ Falun */
    const HEN = [[250, '#f4efe2'], [286, '#b5552e'], [320, '#e0c48a']], LOTS = 560, BID = 780, HOUSE = 1010, WHEEL = [1330, 196];
    const plank = (x, wood, dark) => { for (const Y of [3, 14, 25, 36]) box(x, 0, Y, 64, 7.5, 1.5, wood, '#2a1020', 1.6); path(x, [[7, 42], [57, 5]], 0, '#2a1020', 8.6); path(x, [[7, 42], [57, 5]], 0, dark, 5.6); box(x, 0, 0, 8, 46, 1.5, wood, '#2a1020', 1.6); box(x, 56, 0, 8, 46, 1.5, wood, '#2a1020', 1.6); };
    const falun = {
      aff: { x: 286, y: 446, r: 190, snd: 'flyHen', d: L('Three hens are lying down. It is entirely voluntary.', 'Tre höns har lagt sig. Det är helt frivilligt.') }, id: 'falun', name: 'Falun', say: L('A farm auction. Every gate is for sale but one.', 'Gårdsauktion. Alla grindar är till salu utom en.'), tw: 1500, fw: 360, uh: 46, cap: '#17103f', bits: ['stick', 'stick', 'vane'], tone: 'falun', amb: [['flyCow'], ['flyHen']], bang: [[.04, 'flyTimber']],
      talk: L(['Lot 7: a gate. It is open. That is included.', 'Going once. It has gone once before.', 'The tall gentleman is bidding against himself.'], ['Utrop 7: en grind. Den är öppen. Det ingår.', 'Första. Den har sålts förut.', 'Den långe herrn bjuder över sig själv.']),
      lines: L(['The gate was open. That was the gate’s mistake.', 'Rikko was bidding on that one.', 'Sold. To the rooster on the ground.', 'The gate is closed. There is a song about it.', 'The hens have seen better. They did not say when.', 'Damage to the gate: none. It has been sold as new.', 'He has bought a lamp. Nobody knows how.', 'The countryside is closed for a moment.', 'The gate swings by itself. We have thanked it.', 'Somebody nodded. That counts as a bid.', 'The scarecrow did not move. It is considering it.', 'Going twice.'],
        ['Grinden var öppen. Det var grindens misstag.', 'Rikko budade på just den.', 'Såld. Till tuppen på marken.', 'Grinden är stängd. Det finns en sång om det.', 'Hönorna har sett bättre. De sa inte när.', 'Skador på grinden: inga. Den har sålts som ny.', 'Han har köpt en lampa. Ingen vet hur.', 'Landet är stängt en stund.', 'Grinden svänger av sig själv. Vi har tackat den.', 'Någon nickade. Det räknas som ett bud.', 'Fågelskrämman rörde sig inte. Den överväger det.', 'Andra.']),
      units: [['#f0d9a4', '#d9b06a'], ['#e9c98c', '#cf9f58'], ['#f0d9a4', '#d9b06a']].map((w, i) => x => { plank(x, w[0], w[1]); if (i === 2) tag(x, L('LOT 7', 'UTROP 7'), 33, 23, -.1, 46); }), wing: x => plank(x, '#fff6e0', '#ff8cc8'), lip: ['#fff6e0', '#c9682f'],
      door(x) { for (let i = 0; i < 20; i++) { box(x, 1, i * 28, 28, 27, 9, i % 2 ? '#8e2f24' : '#a33a2b', '#2a0c12', 1.8); dot(x, 15, i * 28 + 13.5, 5, 'rgba(255,220,170,.28)'); } },
      wall(x) {
        const TW = 1500, r = rng(77), G = 560; x.fillStyle = lin(x, 0, SKY, '#17103f', [.42, '#4b2478'], [.68, '#c4496f'], [.8, '#ff9a5a'], '#ffd08a'); x.fillRect(0, 0, TW, SKY);
        for (let i = 0; i < 110; i++) dot(x, r() * TW, r() * 250, r() < .14 ? 1.5 : .8, `rgba(255,255,255,${(.2 + r() * .6).toFixed(2)})`);
        // The band's own striped sun. It is early.
        x.save(); x.beginPath(); x.arc(660, 418, 74, 0, 7); x.clip(); x.fillStyle = lin(x, 344, 492, '#ffe46b', '#ff2d9c'); x.fillRect(580, 340, 160, 160); x.fillStyle = '#f0866a'; for (let k = 0; k < 6; k++) x.fillRect(580, 404 + k * 13, 160, 1.8 + k * 1.1); x.restore();
        const hill = (y, a, f, ph, col) => { x.fillStyle = col; x.beginPath(); x.moveTo(0, G); for (let X = 0; X <= TW; X += 10) x.lineTo(X, y + Math.sin(X * TAU / TW * f + ph) * a + Math.sin(X * TAU / TW * f * 3 + ph) * a * .3); x.lineTo(TW, G); x.fill(); }; hill(432, 22, 2, 1, '#7a3576'); hill(462, 16, 3, 2, '#4f2464');
        x.fillStyle = '#2c1547'; for (let X = 4; X < TW; X += 17) { const h = 34 + r() * 42, y = 494 + r() * 8; if (X > 850 && X < 960) continue; for (let q = 0; q < 3; q++) path(x, [[X - 11 + q * 2.5, y - q * h * .27], [X, y - h * .45 - q * h * .27], [X + 11 - q * 2.5, y - q * h * .27]], '#2c1547'); x.fillStyle = '#2c1547'; x.fillRect(X - 1.5, y - 2, 3, 12); }
        x.fillStyle = lin(x, 490, 560, '#3c2a55', '#2a1d42'); x.fillRect(0, 494, TW, 66);
        // A scarecrow in a copy.
        path(x, [[112, 560], [112, 418]], 0, '#5a3a2a', 6); path(x, [[66, 452], [158, 446]], 0, '#5a3a2a', 6); path(x, [[78, 444], [148, 440], [142, 510], [84, 512]], '#5672b8'); path(x, [[104, 446], [98, 506]], 0, 'rgba(0,0,0,.25)', 2); foil(x, 90, 378, 46, .08); for (const X of [64, 156]) for (let i = -2; i < 3; i++) path(x, [[X, 449], [X + (X < 100 ? -14 : 14), 449 + i * 5]], 0, '#ffd98a', 1.6);
        // The fence the hens sit on, and the line of flags.
        for (let X = 206; X < 400; X += 46) box(x, X, 462, 9, 98, 2, '#7a5a4a'); x.fillStyle = '#8e6a54'; x.fillRect(196, 474, 200, 8); x.fillRect(196, 506, 200, 8);
        x.fillStyle = '#5a3a2a'; x.fillRect(440, 190, 8, 370); x.fillRect(904, 190, 8, 370);
        // The table with the lots: a lamp, a clock that has stopped at the usual time, a gramophone.
        x.fillStyle = '#fff6e0'; x.fillRect(LOTS - 84, 478, 176, 9); path(x, [[LOTS - 84, 487], [LOTS + 92, 487], [LOTS + 86, 524], [LOTS - 78, 524]], '#d0247f'); path(x, [[LOTS - 72, 520], [LOTS - 76, 560]], 0, '#5a3a2a', 5); path(x, [[LOTS + 80, 520], [LOTS + 84, 560]], 0, '#5a3a2a', 5);
        path(x, [[LOTS - 58, 478], [LOTS - 58, 452]], 0, '#5a3a2a', 4); path(x, [[LOTS - 78, 454], [LOTS - 70, 428], [LOTS - 46, 428], [LOTS - 38, 454]], '#ffd23f'); clock(x, LOTS, 452, 46); path(x, [[LOTS + 46, 446], [LOTS + 40, 410], [LOTS + 84, 406], [LOTS + 58, 452]], '#ffb347'); box(x, LOTS + 38, 460, 40, 18, 2, '#7a3a24'); tag(x, '7', LOTS + 4, 505, 0, 24);
        path(x, [[BID + 68, 560], [BID + 72, 486], [BID + 116, 486], [BID + 120, 560]], '#7a3a24'); x.fillStyle = '#a3563a'; x.fillRect(BID + 64, 480, 60, 9);
        // Red houses with white corners. The colour comes out of the mine.
        const house = (X, w, h, top) => { path(x, [[X - 10, G - h], [X + w / 2, G - h - top], [X + w + 10, G - h]], '#3a1a2a'); x.fillStyle = '#a8322a'; x.fillRect(X, G - h, w, h); x.fillStyle = 'rgba(60,8,16,.28)'; for (let i = 6; i < w; i += 9) x.fillRect(X + i, G - h, 1.5, h); x.fillStyle = '#fff6e0'; x.fillRect(X, G - h, 6, h); x.fillRect(X + w - 6, G - h, 6, h); }, pane = (X, Y) => { x.fillStyle = '#fff6e0'; x.fillRect(X - 3, Y - 3, 32, 36); x.fillStyle = '#ffd98a'; x.fillRect(X, Y, 26, 30); x.fillStyle = '#fff6e0'; x.fillRect(X + 11.5, Y, 3, 30); x.fillRect(X, Y + 13, 26, 3); };
        house(HOUSE, 176, 120, 62); [18, 128].forEach(X => pane(HOUSE + X, 462)); x.fillStyle = '#fff6e0'; x.fillRect(HOUSE + 66, 474, 42, 86); x.fillStyle = '#2f6f8a'; x.fillRect(HOUSE + 71, 479, 32, 81); dot(x, HOUSE + 97, 522, 2.5, '#ffd23f'); x.fillStyle = '#5a2a34'; x.fillRect(HOUSE + 120, 376, 20, 40); house(HOUSE + 196, 74, 78, 38); pane(HOUSE + 220, 498);
        // The tower over the mine.
        path(x, [[WHEEL[0] - 40, 560], [WHEEL[0] - 9, WHEEL[1]], [WHEEL[0] + 9, WHEEL[1]], [WHEEL[0] + 40, 560]], 0, '#3a1a3a', 8); for (let i = 1; i < 6; i++) { const y = WHEEL[1] + i * 56, w = 9 + i * 4.6; path(x, [[WHEEL[0] - w, y], [WHEEL[0] + w, y], [WHEEL[0] - w - 4.6, y + 56]], 0, '#3a1a3a', 3); }
        // Hay, hung up to dry and to be looked at.
        for (let i = 0; i < 4; i++) box(x, 1396, 470 + i * 22, 88, 19, 9, i % 2 ? '#d9a441' : '#e8bb5c'); x.fillStyle = '#5a3a2a'; x.fillRect(1402, 458, 5, 102); x.fillRect(1472, 458, 5, 102);
        x.fillStyle = 'rgba(20,8,48,.2)'; x.fillRect(0, 0, TW, SKY);
      },
      floor(x) { x.fillStyle = lin(x, 0, 60, '#4a6b3a', '#1d2f2a'); x.fillRect(0, 0, 360, 62); path(x, [[0, 26], [90, 21], [180, 27], [270, 22], [360, 26], [360, 48], [270, 45], [180, 50], [90, 44], [0, 48]], 'rgba(214,170,120,.42)'); const r = rng(5); for (let i = 0; i < 60; i++) { const X = r() * 360, Y = 6 + r() * 52; path(x, [[X, Y], [X + 2, Y - 6], [X + 4, Y]], 'rgba(160,210,110,.5)'); } for (let i = 0; i < 9; i++) { const X = 14 + i * 40 + r() * 10, Y = 11 + r() * 6; for (let q = 0; q < 5; q++) dot(x, X + Math.cos(q * 1.257) * 2.5, Y + Math.sin(q * 1.257) * 2.5, 1.7, '#fff'); dot(x, X, Y, 1.5, '#ffd23f'); } x.fillStyle = '#8fc25a'; x.fillRect(0, 0, 360, 3.5); for (let X = 0; X < 360; X += 7) path(x, [[X, 3], [X + 2.5, -4 + r() * 3], [X + 5, 3]], '#8fc25a'); },
      top(x) { x.fillStyle = '#17103f'; x.fillRect(0, 0, 240, 3); x.fillStyle = '#3a2a78'; [[0, 13], [34, 17], [72, 12], [108, 19], [150, 14], [190, 18], [226, 13], [240, 13]].forEach(([X, r]) => { x.beginPath(); x.ellipse(X, 0, r * 1.5, r, 0, 0, Math.PI); x.fill(); }); },
      art: make => ({ wheel: make(70, 70, x => { x.translate(35, 35); x.strokeStyle = '#3a1a3a'; x.lineWidth = 5; x.beginPath(); x.arc(0, 0, 30, 0, 7); x.stroke(); for (let i = 0; i < 4; i++) { x.save(); x.rotate(i * TAU / 8); path(x, [[-30, 0], [30, 0]], 0, '#3a1a3a', 3); x.restore(); } dot(x, 0, 0, 6, '#ff5cb2'); }),
        hen: HEN.map(([, col]) => make(44, 40, x => { dot(x, 20, 24, 15, col, 12); path(x, [[7, 26], [0, 6], [8, 9], [13, 16]], col); path(x, [[16, 22], [28, 22], [22, 30]], 0, 'rgba(60,20,20,.35)', 1.6); path(x, [[17, 35], [17, 40]], 0, '#ff9a3c', 2); path(x, [[24, 35], [24, 40]], 0, '#ff9a3c', 2); })),
        head: HEN.map(([, col]) => make(26, 24, x => { dot(x, 11, 13, 7, col); dot(x, 9, 5, 2.8, '#e0203f'); dot(x, 13, 5, 2.8, '#e0203f'); path(x, [[17, 11], [25, 14], [17, 16]], '#ffb347'); dot(x, 13, 12, 1.6, '#1a0626'); dot(x, 17, 18, 2, '#e0203f', 2.8); })) }),
      live(c, A) {
        const a = A.art, t = A.t; if (A.on(WHEEL[0] - 40, 80)) { c.save(); c.translate(WHEEL[0], WHEEL[1] - 14); c.rotate(t * .7); A.put(a.wheel, -35, -35); c.restore(); }
        if (A.on(440, 480)) { for (let i = 0; i < 15; i++) { const X = 452 + i * 30.5, d = Math.sin((i + .5) / 15 * Math.PI) * 26, w = Math.sin(t * 2.6 + i) * 3; path(c, [[X, 200 + d], [X + 20, 200 + d], [X + 10 + w, 222 + d]], ['#ff2d9c', '#22e1ff', '#ffd23f'][i % 3]); } c.textAlign = 'center'; c.font = BIG.replace('%', 26); box(c, 578, 236, 196, 40, 4, '#fff6e0', '#d0247f', 2.4); write(c, L('FARM AUCTION', 'GÅRDSAUKTION'), 676, 265, 25, BIG, '#d0247f', 182); }
        // The hens follow him with their heads. It is not admiration.
        if (A.on(230, 130)) HEN.forEach(([X], i) => { const down = A.aff - i * .18; if (down > 0) { const k = Math.min(1, down * 5) * Math.min(1, Math.max(0, 3 - A.aff) * 6); c.save(); c.translate(X, 460); c.rotate(-Math.PI * .92 * k); c.translate(0, -8 * k); A.put(a.hen[i], -20, -25); A.put(a.head[i], 1, -30); c.restore(); return; } A.put(a.hen[i], X - 20, 435); const dx = A.hx - X, dy = A.hy - 446, f = dx < 0 ? -1 : 1, q = t * .8 + i * 1.7, peck = q % 5 < .5 ? Math.sin(q % 5 * 6.283) * .9 : 0; c.save(); c.translate(X + 12, 446); c.scale(f, 1); c.rotate(Math.max(-1, Math.min(.8, Math.atan2(dy, Math.abs(dx)))) * .8 + peck); A.put(a.head[i], -11, -16); c.restore(); });
        // Rikko puts his hand up every time a gate has been passed. He has not bought one yet.
        if (A.on(BID - 70, 150)) A.man(A.nod > 0 ? 'rikw' : 'riki', BID, 0, Math.sin(t * 1.4) * .02 + (A.nod > 0 ? -.05 : 0), 0);
        if (A.on(BID + 60, 80)) { const q = A.nod > .6 ? (1 - A.nod) * 2.5 : A.nod > 0 ? 1 : 0; c.save(); c.translate(BID + 112, 478); c.rotate(-.5 + Math.min(1, q) * .5); c.fillStyle = '#e9c98c'; c.fillRect(-26, -3, 26, 4); box(c, -36, -10, 12, 18, 2, '#c9682f'); c.restore(); }
        if (A.on(HOUSE + 90, 100)) for (let i = 0; i < 4; i++) { const q = (t * .28 + i / 4) % 1, s = 7 + q * 15; c.globalAlpha = (1 - q) * .5; c.fillStyle = '#e8dcf4'; c.save(); c.translate(HOUSE + 130 + Math.sin(q * 5 + i) * 8 + q * 16, 372 - q * 110); c.rotate(q * 1.2); c.fillRect(-s / 2, -s / 2, s, s); c.restore(); c.globalAlpha = 1; }                  // the smoke is square here too
      },
      seen: [
        // Gun-Britt has Rikko's gate. She is taking it home.
        { id: 'gunbritt', snd: 'flyGunBritt', n: 'Gun-Britt', d: L('She has Rikko’s gate. She is taking it home.', 'Hon har Rikkos grind. Hon tar hem den.'), at: [8, 420, 142], draw(c, t, A) { const X = 210 - t * 62, st = Math.sin(t * 11) * 9; c.save(); c.translate(X, -Math.abs(st) * .3); path(c, [[-5, 520], [-5 + st, 560]], 0, '#1d1533', 7); path(c, [[7, 520], [7 - st, 560]], 0, '#1d1533', 7); path(c, [[-13, 456], [15, 456], [21, 524], [-19, 524]], '#5672b8'); dot(c, 0, 442, 11, '#eab590', 12); path(c, [[-13, 446], [-9, 427], [10, 427], [14, 446], [0, 432]], '#e0203f'); dot(c, -5, 443, 1.6, '#1a0626'); c.translate(-34, 448); c.rotate(-.06 + st * .004); A.put(A.wing, 0, 0); path(c, [[24, 30], [40, 24]], 0, '#eab590', 6); c.restore(); } },
        // Something chrome rolls across the yard. A hen comes after it as if nothing had happened.
        { id: 'egg', snd: 'flyEgg', n: L('Something chrome', 'Något i krom'), d: L('It rolled across the yard. A hen came after it, by chance.', 'Det rullade över gården. En höna kom efter, av en slump.'), at: [72, 440, 136], draw(c, t, A) { const X = 230 - t * 74; c.save(); c.translate(X, 545); c.rotate(-t * 5); c.scale(.72, .72); A.put(A.egg, -22, -30); c.restore(); const Y = Math.max(0, t - .9); if (t > .9) { const HX = 250 - Y * 74; c.save(); c.translate(HX, 520 - Math.abs(Math.sin(t * 12)) * 5); c.scale(-1, 1); A.put(A.art.hen[0], -20, 0); A.put(A.art.head[0], 0, -6); c.restore(); } } }
      ]
    };

    /* ================================================================ those who turn up anywhere */
    const anywhere = [
      // Birgitta, in her lift. It goes up. It has only gone up.
      { id: 'birgitta', snd: 'flyLift', n: L('Birgitta, in the lift', 'Birgitta, i hissen'), d: L('It goes up. It has only gone up.', 'Den går upp. Den har bara gått upp.'), at: [-10, 300, 124], draw(c, t) { const y = 330 - Math.max(0, .8 - t) * -260 - Math.max(0, t - 3.3) * 420, o = Math.max(0, Math.min(1, t < 2 ? (t - .9) / .35 : (3.2 - t) / .35)); c.save(); c.translate(0, y); box(c, -6, -30, 112, 238, 4, INK); box(c, 26, -25, 48, 18, 3, '#04111a', '#ffd23f', 1.4); path(c, [[44, -11], [50, -21], [56, -11]], '#ffd23f'); c.beginPath(); c.rect(0, 0, 100, 202); c.save(); c.clip(); c.fillStyle = '#ffe9b0'; c.fillRect(0, 0, 100, 202); person(c, 50, 200, 158, { coat: '#6f8f6a', hair: '#cfd0da', bun: 1, bag: '#7a2440' }); eyes(c, 50, 200, 158, t > 1.5 && t < 1.9 ? -1 : t > 1.9 && t < 2.3 ? 1 : 0, 0); c.fillStyle = '#aab0c8'; c.fillRect(-50 * o, 0, 50, 202); c.fillRect(50 + 50 * o, 0, 50, 202); path(c, [[50 - 50 * o, 0], [50 - 50 * o, 202]], 0, INK, 2); path(c, [[50 + 50 * o, 0], [50 + 50 * o, 202]], 0, INK, 2); c.restore(); c.restore(); } },
      // Kevin is in the cupboard. He is having his coffee.
      { id: 'kevin', snd: 'flyKevin', n: L('Kevin, in the cupboard', 'Kevin, i skåpet'), d: L('He was having his coffee. The door has been closed again.', 'Han drack sitt kaffe. Dörren har stängts igen.'), at: [-10, 356, 130], draw(c, t) { const o = Math.max(0, Math.min(1, t < 2 ? (t - .4) / .5 : (3.7 - t) / .35)), up = Math.max(0, Math.min(1, (t - 1.5) / .4, (2.8 - t) / .4)); box(c, 0, 356, 108, 204, 4, '#5a3526', INK, 3); c.fillStyle = '#1a0c14'; c.fillRect(8, 366, 92, 186); c.save(); c.beginPath(); c.rect(8, 366, 92 * (.05 + o * .9), 186); c.clip(); person(c, 44, 552, 160, { coat: '#ff9a3c', hair: '#3a2418' }); eyes(c, 44, 552, 160, 1, 0); c.save(); c.translate(70, 474 - up * 44); box(c, 0, 0, 15, 15, 3, '#fffdf0', INK, 1.4); c.strokeStyle = '#fffdf0'; c.lineWidth = 3; c.beginPath(); c.arc(16, 7, 4.5, -1.4, 1.4); c.stroke(); c.restore(); c.restore(); const w = 92 * (1 - o * .82); box(c, 100 - w, 366, w, 186, 2, '#7a4a34', INK, 2); dot(c, 100 - w + 8 * (1 - o * .6), 462, 3.2, '#ffd23f'); } },
      // Göran's interference. It is on another station, and wants to be on this one.
      { id: 'goran', snd: 'flyGoran', rare: true, n: L('Göran, interference', 'Göran, störning'), d: L('He is on another station. He would like to be on this one.', 'Han går på en annan station. Han vill gärna gå på den här.'), at: [8, 258, 164], tear: t => t > .1 && t < 2.8 ? Math.min(1, t * 3, (2.8 - t) * 3) : 0, draw(c, t) { if (t < .5 || t > 2.7) return; const w = Math.sin(t * 60) * 2; c.save(); c.globalAlpha = .8; c.translate(40 + w, 330); box(c, -24, -52, 150, 116, 12, INK, '#8b8fa8', 3); box(c, -14, -42, 130, 96, 14, '#3f8f6a'); c.beginPath(); c.rect(-14, -42, 130, 96); c.clip(); person(c, 48, 118, 160, { coat: '#1d4a3a', hair: '#16382c', skin: '#a9e0c0' }); c.strokeStyle = '#16382c'; c.lineWidth = 5; c.beginPath(); c.arc(48, -18, 21, Math.PI, 0); c.stroke(); dot(c, 27, -16, 6, '#16382c', 9); dot(c, 69, -16, 6, '#16382c', 9); eyes(c, 48, 118, 160, 0, .5); c.fillStyle = 'rgba(200,255,220,.35)'; for (let i = 0; i < 6; i++) c.fillRect(-14, -42 + (i * 17 + t * 70) % 96, 130, 2.5); c.restore(); } },
      // The man in window four. He has written down who goes in and out since October 1967.
      { id: 'window4', not: ['falun', 'siljan', 'space', 'hills', 'jetty'], snd: 'flyWindow4', n: L('The man in window four', 'Mannen i fönster fyra'), d: L('He writes down who goes in and out. Since October 1967.', 'Han skriver upp vilka som går in och ut. Sedan oktober 1967.'), at: [84, 176, 110], draw(c, t) { const lit = t > .5 && t < 3.4, sh = Math.max(0, Math.min(1, (t - 2.9) / .4)); box(c, -8, 190, 196, 96, 4, '#1d1533', INK, 3); for (let i = 0; i < 4; i++) { const X = 4 + i * 46, on = i === 3 && lit; box(c, X, 214, 36, 58, 2, on ? '#ffe08a' : '#2b2152', INK, 2); c.textAlign = 'center'; write(c, String(i + 1), X + 18, 208, 13, BIG, on ? '#ffd23f' : '#8b7cc0'); if (on) { c.save(); c.beginPath(); c.rect(X, 214, 36, 58); c.clip(); dot(c, X + 18, 240, 8, '#3a2418', 9); path(c, [[X + 4, 274], [X + 9, 253], [X + 28, 253], [X + 33, 274]], '#3a2418'); box(c, X + 8, 258, 15, 11, 1, '#fffdf0'); path(c, [[X + 27, 256], [X + 17 + Math.sin(t * 19) * 3, 263]], 0, '#eab590', 3); c.fillStyle = '#c9b08a'; c.fillRect(X, 214, 36, 58 * sh); c.restore(); } } } }
    ];
    // The rest of the way is in a file of its own. After the jetty it is Stockholm again, forty centimetres to the left.
    const more = window.SPFlightMore ? SPFlightMore({ write, chrome, box, dot, path, glow, lin, BIG, TXT, foil, clock, person, eyes, tag, L, rng, INK, SKY, img }) : [];
    const again = { ...studio, id: 'again', same: 0, shift: 40, name: L('Stockholm, again', 'Stockholm, igen'), say: L('Forty centimetres to the left.', 'Fyrtio centimeter till vänster.'), seen: [],
      talk: L(['Welcome back. You were never away.', 'Everything is as usual. This is new.'], ['Välkommen tillbaka. Ni var aldrig borta.', 'Allt är som vanligt. Det är nytt.']),
      lines: L(['He has been all the way round. It was not round.', 'The studio has moved. The tape on the floor was right.', 'Nobody has asked where he has been.', 'He came in the way he went out. It was another door.'], ['Han har varit hela vägen runt. Den var inte rund.', 'Studion har flyttat sig. Tejpen på golvet hade rätt.', 'Ingen har frågat var han har varit.', 'Han kom in samma väg som han gick ut. Det var en annan dörr.']) };
    return { places: [studio, inst, falun, ...more, again], anywhere, write, chrome, box, dot, path, glow, lin, BIG, TXT, foil, eggPaint };
  };
})();
/* Low-Flying Rooster / Lågflygande tupp.
   SPFlight.start(host, {sv, img: {roo, foil, rb, rh, ri, rw, sb, sh}, get(name, fallback), set(name, value), from: the gate to start at})  ->  {pause, stop, ...}
   The flying is in flight-core.js, the places in flight-places.js, the sounds in flight-sound.js. This file draws, listens for the finger and keeps the count.
   Walls, floors and boxes are painted once per screen size and then only moved. Everything is drawn in the flight's own units; one unit is S pixels. */
(function () {
  const C = SPFlightCore, { SKY, GROUND, AHEAD, DT, ROUTE } = C, TAU = 6.2832, BACK = .4, AGAIN = .55;      // AGAIN: how long after a landing a tap means another flight. The taps that were already on their way do not count
  const snd = (n, x) => { if (window.SPSound) SPSound.play(n, x); }, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = p => 1 - Math.pow(1 - p, 3);
  const soon = (n, x) => setTimeout(() => snd(n, x), 0);               // for sounds that nobody waits for: they are put together between two pictures
  const T = {
    en: { force: ['calm', 'light', 'moderate', 'fresh', 'near gale', 'storm'], sky: ['Good visibility ahead.', 'Poor visibility behind.', 'Windows may be opened.', 'A warning is being written.', 'Skagerrak has not been affected.', 'Hats are advised.', 'It is expected to pass.', 'In Swedish, fart means speed.'],
      exc: ['That was the floor.', 'It was the chair. We have spoken to it.', 'Somebody has opened a window. Thank you.', 'The sound you heard was planned.', 'It is weather. It passes.', 'In Swedish, fart means speed. That is all.', 'Nobody has said anything. That is also noted.', 'Officially it is the tail.', 'The ventilation is voluntary.', 'The box would like it known that it was not the box.'], tap: 'Tap', folder: 'In the folder', again: 'Tap to fly again', best: 'Best', newBest: 'New best', drill: 'Practice', day: 'Today’s flight', signs: ['Not yet', 'Later', '9', ''],
      alt: 'Tuppen flies from place to place. Tap to flap. This game needs eyes and quick hands.', said: (n, l) => `${n} ${n === 1 ? 'gate' : 'gates'}. ${l}`, near: (n, p) => `${n} ${n === 1 ? 'gate' : 'gates'} from: ${p}`, here: 'LAST SEEN HERE', air: 'Air report', puffs: 'puffs', zero: ['He reached the first box. It was expecting him.', 'The flight was short. It has been rounded up.'] },
    sv: { force: ['stiltje', 'svag', 'måttlig', 'frisk', 'kuling', 'storm'], sky: ['God sikt framåt.', 'Dålig sikt bakåt.', 'Fönster får öppnas.', 'En varning håller på att skrivas.', 'Skagerrak är inte berört.', 'Hatt rekommenderas.', 'Det väntas gå över.', 'Farten var god.'],
      exc: ['Det var golvet.', 'Det var stolen. Vi har talat med den.', 'Någon har öppnat ett fönster. Tack.', 'Ljudet ni hörde var planerat.', 'Det är väder. Det går över.', 'På engelska betyder fart något annat. Vi har slagit upp det.', 'Ingen har sagt något. Det är också noterat.', 'Officiellt är det stjärten.', 'Ventilationen är frivillig.', 'Lådan vill att det ska framgå att det inte var lådan.'], tap: 'Tryck', folder: 'I mappen', again: 'Tryck för att flyga igen', best: 'Rekord', newBest: 'Nytt rekord', drill: 'Övning', day: 'Dagens flygning', signs: ['Inte än', 'Senare', '9', ''],
      alt: 'Tuppen flyger från plats till plats. Tryck för att flaxa. Det här spelet kräver syn och snabba händer.', said: (n, l) => `${n} ${n === 1 ? 'grind' : 'grindar'}. ${l}`, near: (n, p) => `${n} ${n === 1 ? 'grind' : 'grindar'} från: ${p}`, here: 'SÅGS SIST HÄR', air: 'Luftrapport', puffs: 'puffar', zero: ['Han kom till första lådan. Den väntade honom.', 'Flygningen var kort. Den har avrundats uppåt.'] }
  };
  // Where his picture is cut, in shares of its side. His tail does the flapping, a feather at a time.
  const PV = [.37, .52], FEATHER = [
    [[.13, .09], [.30, .09], [.40, .30], [.415, .53], [.335, .53], [.325, .36], [.25, .20], [.13, .16]],
    [[.03, .23], [.24, .23], [.33, .36], [.375, .53], [.31, .53], [.285, .44], [.20, .33], [.03, .33]],
    [[.02, .36], [.20, .345], [.29, .45], [.34, .54], [.25, .55], [.20, .485], [.02, .49]],
    [[.04, .50], [.20, .50], [.262, .525], [.33, .56], [.36, .72], [.30, .70], [.20, .635], [.04, .64]]];
  const COMB = [[.56, 0], [.82, 0], [.82, .19], [.77, .195], [.60, .18], [.56, .17]], LEGS = [[.36, .70], [.70, .70], [.70, .97], [.36, .97]];
  const NOTBODY = [[[0, 0], [.40, 0], [.40, .498], [.352, .508], [.31, .485], [.262, .535], [.30, .60], [.335, .705], [0, .73]], [[.55, 0], [.85, 0], [.85, .175], [.77, .183], [.60, .162], [.55, .15]], [[.34, .738], [.72, .738], [.72, 1], [.34, 1]]];
  // The break follows the Swedish baking year, as in the other games.
  const BUN = {
    lussekatt(c, s) { c.strokeStyle = '#b9780a'; c.lineCap = 'round'; const S = () => { c.beginPath(); c.arc(s * .06, -s * .2, s * .19, 2.2, -5.2 + 2 * Math.PI, false); c.moveTo(s * .2, -s * .3); c.bezierCurveTo(-s * .1, -s * .62, -s * .42, -s * .1, 0, 0); c.bezierCurveTo(s * .42, s * .1, s * .1, s * .62, -s * .2, s * .3); c.stroke(); }; c.lineWidth = s * .25; S(); c.strokeStyle = '#ffc93a'; c.lineWidth = s * .17; S(); c.fillStyle = '#3a1a10'; [[.16, -.24], [-.16, .24]].forEach(p => { c.beginPath(); c.arc(p[0] * s, p[1] * s, s * .06, 0, 7); c.fill(); }); },
    bulle(c, s) { c.fillStyle = '#c47a34'; c.beginPath(); c.arc(0, 0, s * .46, 0, 7); c.fill(); c.strokeStyle = '#6b3410'; c.lineWidth = s * .075; c.lineCap = 'round'; c.beginPath(); for (let a = 0; a < 13; a += .3) { const r = s * .035 + a * s * .028; c[a ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } c.stroke(); c.fillStyle = '#fff'; for (let k = 0; k < 9; k++) c.fillRect(Math.cos(k * 2.4) * s * .3 - 1, Math.sin(k * 2.4) * s * .3 - 1, 2, 2); },
    semla(c, s) { c.fillStyle = '#c98a4a'; c.beginPath(); c.ellipse(0, s * .16, s * .46, s * .28, 0, 0, 7); c.fill(); c.fillStyle = '#fffaf0'; for (let k = -2; k <= 2; k++) { c.beginPath(); c.arc(k * s * .17, -s * .06, s * .13, 0, 7); c.fill(); } c.fillStyle = '#b8743a'; c.beginPath(); c.moveTo(-s * .3, -s * .14); c.lineTo(s * .3, -s * .14); c.lineTo(0, -s * .46); c.fill(); c.fillStyle = '#fff'; [[-.08, -.2], [.1, -.22], [0, -.32]].forEach(p => c.fillRect(p[0] * s, p[1] * s, 2.5, 2.5)); },
    vaffla(c, s) { c.fillStyle = '#d99a3e'; for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + k * Math.PI * .4; c.beginPath(); c.ellipse(Math.cos(a) * s * .24, Math.sin(a) * s * .24, s * .25, s * .2, a, 0, 7); c.fill(); } c.strokeStyle = '#8a5516'; c.lineWidth = 1.4; for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(k * s * .15, -s * .32); c.lineTo(k * s * .15, s * .32); c.moveTo(-s * .34, k * s * .14); c.lineTo(s * .34, k * s * .14); c.stroke(); } c.fillStyle = '#d3123c'; c.beginPath(); c.arc(0, 0, s * .13, 0, 7); c.fill(); },
    tarta(c, s) { c.fillStyle = '#f3d9a0'; c.fillRect(-s * .44, -s * .02, s * .88, s * .36); c.fillStyle = '#fff'; c.fillRect(-s * .44, s * .1, s * .88, s * .07); c.beginPath(); c.roundRect(-s * .47, -s * .16, s * .94, s * .18, s * .07); c.fill(); c.fillStyle = '#e0203f'; [-.27, 0, .27].forEach(x => { c.beginPath(); c.moveTo(x * s - s * .11, -s * .3); c.quadraticCurveTo(x * s, -s * .42, x * s + s * .11, -s * .3); c.quadraticCurveTo(x * s + s * .06, -s * .1, x * s, -s * .1); c.quadraticCurveTo(x * s - s * .06, -s * .1, x * s - s * .11, -s * .3); c.fill(); }); c.fillStyle = '#3b8a3b'; [-.27, 0, .27].forEach(x => c.fillRect(x * s - 3, -s * .4, 6, 3)); }
  };
  const fika = d => { const m = d.getMonth() + 1, dd = d.getDate(), E = window.SPDays && SPDays.easter(d.getFullYear()); return m === 12 ? 'lussekatt' : E && m < 4 && d < new Date(E.getFullYear(), E.getMonth(), E.getDate() - 46) ? 'semla' : m === 3 && dd >= 18 ? 'vaffla' : m >= 6 && m <= 8 ? 'tarta' : 'bulle'; };

  // What he leaves behind him: always green, in the shape that has been chosen in the folder. Each is painted in 40 by 40.
  const blob = (x, X, Y, r) => { const g = x.createRadialGradient(X - r * .15, Y - r * .2, 0, X, Y, r); [[0, '236,255,170,.95'], [.35, '196,238,98,.9'], [.62, '150,205,58,.62'], [.84, '120,178,40,.22'], [1, '111,168,32,0']].forEach(q => g.addColorStop(q[0], `rgba(${q[1]})`)); x.fillStyle = g; x.beginPath(); x.arc(X, Y, r, 0, 7); x.fill(); };
  const GAS = {
    '': x => { blob(x, 13, 23, 13); blob(x, 27, 24, 13); blob(x, 20, 15, 14); blob(x, 20, 24, 11); },
    sq: x => { x.fillStyle = '#a9dc45'; x.strokeStyle = '#5d8f1a'; x.lineWidth = 2.5; x.beginPath(); x.rect(6, 6, 28, 28); x.fill(); x.stroke(); x.fillStyle = '#efffa8'; x.fillRect(10, 10, 11, 5); },
    ring: x => { x.lineWidth = 9; x.strokeStyle = 'rgba(111,168,32,.55)'; x.beginPath(); x.arc(20, 20, 13.5, 0, 7); x.stroke(); x.lineWidth = 5; x.strokeStyle = '#c4ee62'; x.stroke(); },
    heart: x => { x.fillStyle = '#b4e44e'; x.strokeStyle = '#5d8f1a'; x.lineWidth = 2.2; x.beginPath(); x.moveTo(20, 35); x.bezierCurveTo(-6, 17, 8, 1, 20, 12); x.bezierCurveTo(32, 1, 46, 17, 20, 35); x.fill(); x.stroke(); },
    box: x => { const f = (p, c) => { x.beginPath(); p.forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](q[0], q[1])); x.closePath(); x.fillStyle = c; x.fill(); x.stroke(); }; x.strokeStyle = '#4c7a12'; x.lineWidth = 1.8; x.lineJoin = 'round'; f([[4, 12], [20, 5], [36, 12], [20, 19]], '#efffa8'); f([[4, 12], [20, 19], [20, 36], [4, 28]], '#b4e44e'); f([[36, 12], [20, 19], [20, 36], [36, 28]], '#86bd2c'); },
    storm: x => { blob(x, 12, 17, 11); blob(x, 28, 17, 11); blob(x, 20, 11, 11); x.fillStyle = '#ffe14d'; x.strokeStyle = '#7a5a00'; x.lineWidth = 1.4; x.beginPath(); [[22, 18], [13, 29], [19, 29], [16, 39], [28, 26], [21, 26], [25, 18]].forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](q[0], q[1])); x.closePath(); x.fill(); x.stroke(); },
    ice: x => { x.fillStyle = '#d9ffe6'; x.strokeStyle = '#7fc9a0'; x.lineWidth = 3; x.beginPath(); for (let i = 0; i < 6; i++) x.lineTo(20 + Math.cos(i * 1.047) * 15, 20 + Math.sin(i * 1.047) * 15); x.closePath(); x.fill(); x.stroke(); }
  };

  function start(host, E) {
    const sv = !!E.sv, t = T[sv ? 'sv' : 'en'], calm = matchMedia('(prefers-reduced-motion: reduce)').matches, img = {}, Q = E.query || {}, film = E.film || null, tell = (ev, x) => { const r = E.on && E.on(ev, x); if (typeof r === 'string' && r) say('', r, 3); };      // the folder may have something to say at once
    let rand = Math.random;
    const cv = document.createElement('canvas'); cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', t.alt); host.appendChild(cv); let c = cv.getContext('2d', { alpha: false });
    const live = document.createElement('p'); live.className = 'vh'; live.setAttribute('aria-live', 'polite'); host.appendChild(live);
    if (!c.roundRect) CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h) { this.rect(x, y, w, h); };
    let W = 0, H = 0, S = 1, D = 1, VW = 0, BX = 0, top = 0, art = null, raf = 0, last = 0, acc = 0, stopped = false, X = null, places = [], sizing = 0;
    let aff = null, puffs = 0, bigAt = 0, excAt = -99; let mode = 'wait', s, seed = Q.seed || (Date.now() % 1e9), best = E.get('best', 0), was = 0, crowed = false, flights = 0, from = E.from || 0, now = 0, day = 0, jobs = [], tick = 0, doorT = 0, news = [];      // now: the place he is in. day: the seed of today's flight, when that is the one
    let T0 = 0, taps = [], deadT = 0, hold = 0, body = null, bits = [], notes = [], pop = 0, ban = null, sign = 0, line = '', shake = 0, old = 0, slow = 0, sight = null, wait = [];
    const bags = {}, me = { tail: 0, comb: 0, combV: 0, feet: 0, sq: 0, lean: 0, blink: 0, blinkAt: 2, beak: 0, wear: 0, idle: 0, act: '', actT: 0 };      // what moves on him
    let trail = ''; const shape = () => { trail = E.trail ? E.trail() : ''; };
    let tune = [], noteI = 0, nod = 0, level = 0, extra = 4;

    /* ---------------------------------------------------------------- painting, once per screen size */
    const make = (w, h, f, q) => { q = q || 1; const o = document.createElement('canvas'), k = S * D * q; o.width = Math.max(1, Math.ceil(w * k)); o.height = Math.max(1, Math.ceil(h * k)); const x = o.getContext('2d'); x.scale(o.width / w, o.height / h); f(x); o.w = w; o.h = h; return o; };
    const poly = (x, pts, k) => { x.beginPath(); pts.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](p[0] * k, p[1] * k)); x.closePath(); };
    function build() {
      const b = 52, { write, box, chrome, path, BIG } = X, cut = (pts, inside) => make(b, b, x => { x.save(); if (inside) { poly(x, pts, b); x.clip(); } else { x.beginPath(); x.rect(0, 0, b, b); pts.forEach(q => q.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](p[0] * b, p[1] * b))); x.clip('evenodd'); } x.drawImage(img.roo, 0, 0, b, b); x.restore(); });
      const band = (bod, head, k, neck) => { const h = 560 * k, w = 280 * k, r = [make(w, h, x => x.drawImage(img[bod], 0, 0, w, h), .8), make(w, h, x => x.drawImage(img[head], 0, 0, w, h), .8)]; r.neck = neck; return r; };
      const lip = (hi, lo) => make(70, 8, x => { box(x, 0, 0, 70, 8, 2.5, '#0d0424'); box(x, 1.2, 1.2, 67.6, 5.6, 1.8, hi ? hi : chrome(x, 0, 7)); if (lo) { x.fillStyle = lo; x.fillRect(1.2, 5, 67.6, 1.8); } });
      art = { lip, fe: FEATHER.map(p => cut(p, 1)), comb: cut(COMB, 1), legs: cut(LEGS, 1), body: cut(NOTBODY, 0),
        gas: Object.fromEntries(Object.keys(GAS).map(k => [k, make(40, 40, GAS[k])])), here: make(116, 24, x => { box(x, 1.5, 1.5, 113, 21, 3, '#ffd23f', '#1a0626', 2); x.textAlign = 'center'; write(x, t.here, 58, 16.5, 12, BIG, '#1a0626', 104); }), vane: make(20, 20, x => { x.translate(10, 10); vane(x); }), paper: make(20, 20, x => { box(x, 4, 2, 13, 16, 1, '#fffdf0', '#0a1a24', 1); x.fillStyle = 'rgba(18,58,76,.5)'; for (let i = 0; i < 4; i++) x.fillRect(6, 5 + i * 3, 9 - i % 2 * 3, 1.2); }), stick: make(20, 20, x => box(x, 1, 8, 18, 5, 1, '#f0d9a4', '#2a1020', 1.2)),
        sign: t.signs.map(str => make(84, 74, x => { x.fillStyle = '#c98a4a'; box(x, 39, 38, 6, 35, 0, '#c98a4a', '#1a0626', 1.8); box(x, 3, 3, 78, 38, 4, '#fffaf0', '#1a0626', 2.4); x.textAlign = 'center'; if (str) write(x, str, 42, 22 + (str.length < 3 ? 10.5 : 7), str.length < 3 ? 30 : 21, BIG, '#1a0626', 68); })),
        hat: make(20, 20, x => X.foil(x, 1, 1, 18)), foil: make(34, 34, x => X.foil(x, 1, 1, 32)), bun: make(34, 34, x => { x.translate(17, 17); BUN[fika(new Date())](x, 30); }), halo: make(70, 70, x => X.glow(x, 35, 35, 34, '255,255,255', .42)),
        card: make(40, 34, x => { x.translate(20, 17); x.rotate(-.1); box(x, -17, -12, 34, 24, 2, '#fffdf0', '#1a0626', 1.6); x.fillStyle = '#ff8c6a'; x.fillRect(-14, -9, 17, 18); x.fillStyle = '#3f5aa8'; x.fillRect(-14, 1, 17, 8); x.fillStyle = '#7a4a34'; x.fillRect(-14, 1, 12, 2.2); x.fillStyle = '#c4106c'; x.fillRect(9, -8, 5, 6); x.fillStyle = 'rgba(26,6,38,.5)'; for (let i = 0; i < 3; i++) x.fillRect(6, 2 + i * 3, 8, 1); }),
        note: make(20, 20, x => { x.fillStyle = '#ffd23f'; x.beginPath(); x.ellipse(8, 14, 4.5, 3.2, -.4, 0, 7); x.fill(); x.fillRect(11, 3, 2, 11); path(x, [[11, 3], [17, 7], [17, 10], [12, 7]], '#ffd23f'); }), reed: make(20, 20, x => box(x, 1, 8, 18, 3.5, 1.5, '#8fb45a', '#1a2a20', 1)), leaf: make(20, 20, x => { x.fillStyle = '#7aa87a'; x.beginPath(); x.moveTo(2, 10); x.quadraticCurveTo(10, 4, 18, 10); x.quadraticCurveTo(10, 14, 2, 10); x.fill(); }), snow: make(20, 20, x => X.dot(x, 10, 10, 5, '#fff', 4)), foil1: make(20, 20, x => X.foil(x, 5, 5, 10, .4)), spring: make(20, 20, x => { x.strokeStyle = '#a8f0d8'; x.lineWidth = 2; x.beginPath(); for (let i = 0; i < 30; i++) x.lineTo(4 + i * .42, 10 + Math.sin(i * .9) * 4); x.stroke(); }),
        band: { rik: band('rb', 'rh', .43, .345), riki: band('ri', 'rh', .40, .345), rikw: band('rw', 'rh', .40, .345), sin: band('sb', 'sh', .455, .47), sinp: band('sp', 'sh', .455, .47), sinw: band('sw', 'sh', .455, .47) }, egg: make(44, 52, X.eggPaint), stand: places[0].units.slice(0, 3).map(f => make(64, 64, f)), at: [], wear: null };
      jobs = []; want(true); wear();
    }
    // The places are painted when they are needed: the one he is in and the next one. The ones behind him are let go, because a wall is a large picture.
    const idx = k => places[k].same === undefined ? k : places[k].same;
    function paint(k) {
      const p = places[k], A = art.at[k] = { k, todo: 13 }, N = 7, done = f => () => { if (art.at[k] !== A) return; f(); A.todo--; };
      // The wall is by far the largest picture, so it is painted in strips, one at a time, between two pictures of the flight.
      const strip = n => () => { const o = A.wall, x = o.getContext('2d'), w = Math.ceil(o.width / N); x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.beginPath(); x.rect(n * w, 0, w, o.height); x.clip(); x.setTransform(o.width / o.w, 0, 0, o.height / o.h, 0, 0); p.wall(x); x.restore(); };
      return [() => { A.wall = make(p.tw, SKY, () => 0, .72); }, ...Array.from({ length: N }, (_, n) => strip(n)), () => { A.floor = make(p.fw, GROUND + 2, p.floor); A.top = make(240, 26, p.top); }, () => { A.units = p.units.map(f => make(64, p.uh, f)); }, () => { A.wing = p.wing && make(64, p.uh, p.wing); A.wing2 = p.wing2 && make(64, p.uh, p.wing2); }, () => { A.door = p.door && make(30, SKY, p.door); A.lip = art.lip(...(p.lip || [])); }, () => { A.art = p.art(make); A.art.nine = art.sign[2]; }].map(f => ({ k, f: done(f) }));
    }
    function want(all) {
      const list = [...new Set([now, now + 1, s.k0].filter(k => places[k]).map(idx))]; art.at.forEach((a, k) => { if (a && !list.includes(k)) { [a.wall, a.floor, a.top, a.door].forEach(o => { if (o) o.width = 0; }); delete art.at[k]; } }); jobs = jobs.filter(j => list.includes(j.k));
      list.forEach(k => { if (!art.at[k]) jobs.push(...paint(k)); }); if (all) at(now);
    }
    // The painted things of a place. If they are not finished, they are finished now.
    function at(k) { k = idx(k); if (!art.at[k]) jobs.push(...paint(k)); if (art.at[k].todo) { const mine = jobs.filter(j => j.k === k); jobs = jobs.filter(j => j.k !== k); mine.forEach(j => j.f()); } return art.at[k]; }
    // What he has on, from the list in flight-wear.js.
    function wear() { const id = E.wear ? E.wear() : '', w = window.SPWear && id && SPWear.by(id); if (!art) return; art.wear = null; if (!w) return; const i = new Image(); i.onload = () => { const b = 52, W1 = w.at[0] / 100 * b, H1 = W1 * i.naturalHeight / i.naturalWidth; art.wear = { w, W1, H1, im: make(W1 + 2, H1 + 2, x => x.drawImage(i, 1, 1, W1, H1), 1.5) }; }; i.src = SPWear.url(w); }
    const vane = x => { x.fillStyle = X.chrome(x, -8, 8); x.strokeStyle = '#1a0a40'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(-8, 3); x.quadraticCurveTo(-2, -8, 8, -4); x.quadraticCurveTo(2, 1, -8, 3); x.fill(); x.stroke(); };
    function size() {
      const r = host.getBoundingClientRect(); if (!r.width || !r.height) return; const w0 = r.width, h0 = r.height;
      // Everybody sees 240 ahead of him, from the narrowest phone to a computer: a wide screen shows a tall picture in the middle.
      const s1 = Math.max(Math.min(h0 / (SKY + GROUND), w0 / (film ? 349 : 304)), .2), vw = film ? 349 : Math.min(w0 / s1, 420), w = Math.round(vw * s1), d = Math.min(window.devicePixelRatio || 1, 2);
      if (art && w === W && d === D && (h0 === H || film)) return;
      // Only the height has changed, as when a phone hides its address bar: nothing has to be painted again, and the flight is not disturbed.
      if (art && w === W && d === D && Math.abs(s1 - S) < 1e-6) { H = h0; top = H / S - SKY - GROUND; cv.height = Math.round(H * D); cv.style.height = H + 'px'; draw(); return; }
      S = s1; W = w; H = h0; D = d; VW = vw; BX = VW - AHEAD; if (film) H = Math.round((SKY + GROUND) * S); top = H / S - SKY - GROUND;
      cv.width = Math.round(W * D); cv.height = Math.round(H * D); cv.style.width = W + 'px'; cv.style.height = H + 'px'; build(); if (E.sized) E.sized(W);
    }

    /* ---------------------------------------------------------------- the flight */
    const deal = (name, n) => { const bag = bags[name] = bags[name] && bags[name].length ? bags[name] : []; if (!bag.length) for (let i = 0; i < n; i++) bag.splice(Math.floor(rand() * (bag.length + 1)), 0, i); return bag.pop(); };
    const TUNES = ['noak', 'grodorna', 'raven', 'segla', 'jakob', 'blinka'], GAP = 6;      // the seventh note of every tune is left out. That is Sinret's.
    const room = on => snd('flyRoom', on && places[now] ? places[now].id : false);
    const say = (title, text, secs, horn) => { ban = { title, text, t: secs, d: secs, horn }; };
    const ahead = () => soon('flyReady', places[now + 1] && places[now + 1].id);
    const later = (secs, f) => wait.push({ at: T0 + secs, f, flight: flights });
    function fresh() {
      if (film) { rand = C.rng(312); Object.keys(bags).forEach(k => delete bags[k]); }
      if (day && E.today) day = E.today();      // after midnight there is another one
      aff = null; s = C.flight(film ? 312 : day || Q.seed || seed, C.P, { from, card: !day && !film && E.card ? E.card() : -1 }); seed = (seed * 16807 + 11) % 2147483647; was = day ? E.dayBest() : best; news = []; crowed = false; bits = []; notes = []; pop = 0; ban = null; me.kind = ''; body = null; hold = 0; noteI = 0; me.lean = 0; me.feet = 0; me.act = ''; shake = 0; slow = 0; sight = null; now = s.k; doorT = T0; me.jet = 0; shape(); if (art) want(true);
      tune = window.SPSound ? SPSound._parse(SPSound._tunes[TUNES[film ? 0 : (Math.floor(Date.now() / 864e5) + flights) % TUNES.length]][3]).notes : [];
    }
    function flap() {
      s.flap(); me.tail = 1; me.sq = 1; me.combV -= 9; me.beak = Math.max(me.beak, .12);
      gas(s.x - 13, s.y + 9, me.kind === 'big' ? 6 : me.kind === 'bun' ? 4 : 3, me.kind === 'big' ? 1.5 : 1); touch(); tell('flap', me.kind);
      if (me.kind === 'big' && !ban && T0 - excAt > 25 && rand() < .6) { excAt = T0; say('', t.exc[deal('exc', t.exc.length)], 3.4, true); soon('flySay', now); }
    }
    // What drives him. Officially it is the tail. Now and then there is a larger one, never two close together; after a bun they are rounder, and under a foil box they are heard from inside it.
    const kind = () => { puffs++; if (puffs - bigAt > 9 && rand() < .09) { bigAt = puffs; return 'big'; } return slow > 0 ? 'bun' : s.worn ? 'box' : ROUTE[s.k].float ? 'far' : ''; };
    function gas(x, y, n, z) {
      const cold = places[now].id === 'kiruna', far = !!ROUTE[now].float; if (calm) n = 1;
      for (let i = 0; i < n; i++) { const d = (far ? 1.25 : .62) * (z > 1 ? 1.35 : 1) * (.85 + rand() * .3); bits.push({ k: 'gas', cold, x: x - i * 5 - rand() * 4, y: y + i * 3 + (rand() - .5) * 8, vx: calm ? 0 : 45 - rand() * 75, vy: calm ? 0 : far ? (rand() - .5) * 40 : 10 + rand() * 62, t: d, d, r: (6 + rand() * 4) * z, a: rand() * 6 }); }
    }
    // Some things in a place notice, if he is close enough. Each of them once in a flight.
    function touch() {
      const pl = places[now], q = pl.aff; if (!q || aff || s.aff === now) return; const d = s.doors.find(d => d.k === now && d.in), base = d ? d.x : -BX, wx = (((BX + (s.x - BX - base) * BACK + (pl.shift || 0)) % pl.tw) + pl.tw) % pl.tw;
      if (q.high ? s.y > q.high : q.x - wx < 10 || q.x - wx > 130 || Math.abs(q.y - s.y) > q.r) return;      // it is a little ahead of him, so that it is seen 
      s.aff = now; aff = { k: now, t: 0 }; soon(q.snd); tell('aff', { id: pl.id === 'again' ? 'studio' : pl.id, d: q.d });
    }
    // The finger is answered here, at once: the sound starts now, and the flap goes into the step that belongs to this moment.
    function press(at) {
      if (mode === 'dead') { if (T0 - deadT < AGAIN) return; old = calm ? 0 : .16; flights++; fresh(); mode = 'fly'; room(true); ahead(); tell('flight', { from, day }); }
      else if (mode === 'ready') { mode = 'fly'; flights++; me.act = ''; room(true); snd('cluck'); ahead(); tell('flight', { from, day }); }
      else if (mode === 'pause') { mode = 'fly'; last = 0; room(true); }
      me.kind = kind(); snd('flyFlap', me.kind); taps.push(at || 0);
    }
    function passed() {
      const g = s.last, i = noteI++ % Math.max(1, tune.length), n = tune[i], gap = i === GAP, pl = places[g.k], since = g.n - ROUTE[g.k].at; pop = 1; level = 1; nod = 1;
      if (gap) notes.push({ k: 'gap', x: s.x + 22, y: s.y - 30, t: 1.1, d: 1.1 }); else { if (!(E.radio && E.radio())) snd('flyNote', { m: n ? n.midi : 60, two: g.mid, tone: pl.tone }); notes.push({ k: g.mid ? 'two' : 'one', x: s.x + 22, y: s.y - 30, t: .9, d: .9 }); }
      if (g.off > g.g / 2 - 23) me.combV += 20;                                              // that was close, and only his comb admits it
      tell('gate', { mid: g.mid, worn: s.worn, score: s.score, from, day });
      if (!from && !crowed && was > 0 && s.score > was) { crowed = true; snd('crow'); me.beak = 1.1; say(t.newBest, '', 2.4); }
      if (since === 3 && !sight) look(pl.seen); else if (since === 9 && !sight && rand() < .6) look(X.anywhere.filter(a => !(a.not && a.not.includes(pl.id))));
      if (since === 6 && !ban) { say('', pl.talk[deal('talk' + g.k, pl.talk.length)], 4.2, true); soon('flySay', g.k); }
    }
    // A sighting: four seconds, one sound, no explanation. What he has not met yet comes first; the rare ones do not come when they are called.
    function look(list) {
      if (!list.length) return;
      const had = E.get('seen', {}), can = list.filter(d => Q.see ? d.id === Q.see : !d.rare || rand() < .12); if (!can.length) return;
      const now0 = can.filter(d => !had[d.id]), d = (now0.length ? now0 : can)[Math.floor(rand() * (now0.length || can.length))]; sight = { d, t: 0, on: !d.near, k: now, wx: null };
    }
    function met() { const had = { ...E.get('seen', {}) }; had[sight.d.id] = (had[sight.d.id] || 0) + 1; E.set('seen', had); if (had[sight.d.id] === 1) news.push(sight.d.n); soon(sight.d.snd); tell('sight', sight.d.id); }
    function crash() {
      mode = 'dead'; deadT = T0; hold = .07; shake = calm ? 0 : 1; const d = s.dead, g = d.g, pl = places[now]; if (g) { g.hit = T0; g.side = d.by; } snd('flyHit'); if (navigator.vibrate) try { navigator.vibrate(35); } catch (e) {}
      pl.bang.forEach(([a, n, x]) => later(a, () => soon(n, x)));
      body = { x: s.x, y: s.y, vx: g && d.face ? -70 : 0, vy: d.by === 'over' ? 60 : -190, r: me.lean, vr: d.by === 'over' ? 4 : -7, down: false }; const b = { ...body }; let to = 0; for (let i = 0; i < 400; i++) { to = fall(b); if (b.vy > 0 && b.y >= to) break; } body.low = to < 290; body.to = to; burst(7);
      const isBest = !from && s.score > was && s.score > 0; if (!from && !day && s.score > best) { best = s.score; E.set('best', best); }
      const n = s.score - s.from; sign = deal('sign', 4); line = s.score ? deal('report', 3) ? pl.lines[deal('line' + now, pl.lines.length)] : report() : t.zero[Math.floor(rand() * 2)]; body.best = isBest; const next = ROUTE.find(q => q.at > s.score), left = next ? next.at - s.score : 99;
      body.tag = from ? t.drill : isBest && was > 0 ? (day ? t.day + '. ' : '') + t.newBest : day ? `${t.day}. ${t.best} ${Math.max(was, s.score)}` : left < 5 ? t.near(left, places[C.placeAt(next.at)].name) : isBest ? t.newBest : `${t.best} ${best}`; live.textContent = t.said(n, line);
      later(.24, () => { snd('flySign'); if (isBest && !crowed) { crowed = true; me.beak = 1.1; later(.42, () => snd('crow')); } });
      if (rand() < .4) later(1.9, () => { if (!body || !body.down) return; gas(body.x - 13, body.y + 9, 2, .7); snd('flyAfter'); me.tail = .5; });
      snd('flyRoom', false); ban = null; const more = E.on && E.on('end', { score: s.score, from, day, n, k: now, low: to > SKY - 40, best: isBest, flaps: s.flaps }); if (more) news.unshift(...more); if (film) later(4.5, () => { flights++; fresh(); mode = 'fly'; room(true); });
    }
    // The Institute reads the weather after some of the flights. It is about him.
    const report = () => { const n = s.flaps, k = [10, 25, 50, 100, 200].findIndex(q => n < q); return `${t.air}: ${n} ${t.puffs}, ${t.force[k < 0 ? 5 : k]}. ${t.sky[deal('sky', t.sky.length)]}`; };
    function burst(n) { if (calm) return; const kinds = places[now].bits; for (let i = 0; i < n; i++) bits.push({ k: kinds[i % kinds.length], x: s.x + (rand() - .5) * 16, y: s.y + (rand() - .5) * 16, vx: (rand() - .5) * 190, vy: -60 - rand() * 130, t: 2.2, d: 2.2, r: rand() * 6 }); }
    function happened(ev) {
      if (ev !== 'gate' && ev !== 'hit') tell(ev, { place: ROUTE[s.k].id, from });
      if (ev === 'gate') passed(); else if (ev === 'door') { now = s.k; doorT = T0; want(); room(true); soon('level'); say(places[now].name, places[now].say, 3.6); extra = 2; ahead(); } else if (ev === 'hit') crash();
      else if (ev === 'top') { snd('flyTop'); me.combV += 14; me.sq = -.6; }
      else if (ev === 'box') { me.wear = 0; snd('flyWear'); notes.push({ k: 'spark', x: s.x, y: s.y, t: .5, d: .5 }); }
      else if (ev === 'bun') { slow = 5; snd('flyBun'); notes.push({ k: 'spark', x: s.x, y: s.y, t: .5, d: .5 }); }
      else if (ev === 'card') { snd('flyCard'); notes.push({ k: 'spark', x: s.x, y: s.y, t: .5, d: .5 }); const m = E.gotCard && E.gotCard(); if (m) news.push(m); }
      else if (ev === 'bump') { snd('flyBump'); shake = calm ? 0 : .6; me.sq = 1; me.combV += 16; bits.push({ k: 'hat', x: s.x + 6, y: s.y - 20, vx: -50, vy: -260, t: 1.8, d: 1.8, r: 0 }); burst(3); if (navigator.vibrate) try { navigator.vibrate(20); } catch (e) {} }
    }
    // How he comes down: past a gate, onto the lower half of it, or to the floor. Answers with the height he will stand at.
    function fall(b) {
      b.vy = Math.min(520, b.vy + 1200 * DT); b.y += b.vy * DT; b.x += b.vx * DT; b.vx *= .985; b.r += b.vr * DT; let land = SKY - 25;
      for (const g of s.gates) { const over = b.x + 9 > g.x && b.x - 9 < g.x + C.P.w, m = s.mid(g), h = s.size(g) / 2, tp = m + h, bt = m - h; if (over) { if (b.y - 14 < bt && b.y > bt - 10 && b.vy < 0) { b.vy = 0; b.y = bt + 14; } if (b.y < tp + 6) land = Math.min(land, tp - 24); else b.x = g.x - 10; } }
      return land;
    }
    function step() {
      T0 += DT; if (aff && (aff.t += DT) > 3.2) aff = null; if (wait.length) { const due = wait.filter(w => w.at <= T0); if (due.length) { wait = wait.filter(w => w.at > T0); due.forEach(w => { if (w.flight === flights) w.f(); }); } }
      if (hold > 0) { hold -= DT; return; }
      if (mode === 'fly') {
        slow = Math.max(0, slow - DT * 1.6); const ev = s.step(); if (ev) happened(ev); if (mode !== 'fly') return;
        const g = s.gates.find(q => !q.done); if (g && ROUTE[g.k].swing && !g.shut && s.open(g) < .03) { g.shut = true; snd('flyLatch'); }
        if ((extra -= DT) < 0) { extra = 2.6 + rand() * 3; const q = places[now].amb; soon(...q[Math.floor(rand() * q.length)]); }
        // What a gate is about to do can be heard before it does it.
        if (g && g.roll && !g.told && g.x0 - s.x < 335) { g.told = 1; soon('flyRoll'); } if (g && g.roll && !calm && g.x0 - s.x < 330 && g.x0 - g.x < g.roll - 1 && rand() < .16) bits.push({ k: 'puff', x: g.x + 60, y: SKY - 4, vx: 40 + rand() * 40, vy: -20 - rand() * 30, t: .5, d: .5, r: 3 });
        if (g && g.sh) { if (!g.told && g.x - s.x < 335) { g.told = T0; snd('flyBell'); } else if (g.told && !g.went && g.x - s.x < 222) { g.went = 1; soon('flySlide'); } }
        if (s.held !== me.held) { me.held = s.held; if (s.held) soon('flyWarm'); }
        if (places[now].quiet) { const q = T0 - doorT; if (q > 3.5 && !me.jet) { me.jet = 1; look(places[now].seen); } else if (q > 8.5 && me.jet === 1) { me.jet = 2; say('', places[now].talk[deal('talk' + now, 2)], 3.4, true); soon('flySay', now); } } else me.jet = 0;
        if (sight && sight.on) { if (!sight.t) met(); sight.t += DT; if (sight.t > 4) sight = null; }
      } else if (mode === 'dead' && body && !body.down) {
        const b = body, land = fall(b);
        if (b.vy > 0 && b.y >= land) { b.y = land; b.down = true; b.at = T0; b.r = Math.atan2(Math.sin(b.r), Math.cos(b.r)); me.sq = -1.1; me.combV += 12; snd('flyLand', land > SKY - 30 ? 1 : 0); if (now === 0) later(.16, () => soon('flyStrings')); if (!calm) for (let i = 0; i < 5; i++) bits.push({ k: 'puff', x: b.x + (i - 2) * 8, y: land + 24, vx: (i - 2) * 34, vy: -24, t: .4, d: .4, r: 3 }); }
      }
      // He himself, on small springs.
      const up = mode === 'fly' ? s.v : 0, air = mode === 'fly' || mode === 'pause' || (mode === 'dead' && !(body && body.down));
      me.tail = Math.max(0, me.tail - DT * 5.5); me.sq += (0 - me.sq) * DT * 11; me.beak = Math.max(0, me.beak - DT); me.wear = Math.min(1, me.wear + DT * 5);
      me.combV += (-me.comb * 420 - me.combV * 9 + (mode === 'fly' ? up * .05 : 0)) * DT; me.comb = clamp(me.comb + me.combV * DT, -.42, .42);
      const paddle = mode === 'fly' && up > 330 ? Math.sin(T0 * 34) * .45 : 0; me.feet += ((air ? 1 + paddle : 0) - me.feet) * DT * (air ? (paddle ? 30 : 9) : 22);
      let want = mode === 'fly' ? clamp(up / 450 * .95, -.36, 1.15) : 0;
      // While he waits he finds things to do: he pecks the box, shakes himself, stretches, or looks behind him.
      if (mode === 'ready' && !calm) { me.idle -= DT; if (me.act) { me.actT += DT; const q = me.actT; if (me.act === 'peck') { want = Math.sin(clamp(q / .24 % 1, 0, 1) * Math.PI) * 1.05; if (q > .72) me.act = ''; if (Math.floor(q / .24) !== Math.floor((q - DT) / .24) && me.act) snd('peck', Math.floor(q / .24)); } else if (me.act === 'shake') { want = Math.sin(q * 52) * .16; me.comb = Math.sin(q * 60) * .3; me.tail = Math.abs(Math.sin(q * 26)); if (q > .7) me.act = ''; } else if (me.act === 'stretch') { me.sq = Math.sin(clamp(q / 1.1, 0, 1) * Math.PI) * 1.3; if (q > 1.1) me.act = ''; } else if (q > 1.4) me.act = ''; } else if (me.idle < 0) { me.idle = 2 + rand() * 2.4; me.actT = 0; me.act = ['peck', 'shake', 'stretch', 'back'][deal('idle', 4)]; if (me.act === 'shake') snd('whiff'); } }
      me.lean += (want - me.lean) * DT * (me.act ? 40 : want < me.lean ? 22 : 9);
      if (body && body.down) body.r += ((T0 - body.at > 2.2 ? -.2 : 0) - body.r) * DT * (T0 - body.at > 2.2 ? 4 : 16);                 // after a while he looks up at his own sign
      me.blinkAt -= DT; if (me.blinkAt < 0) { me.blink = .13; me.blinkAt = 1.6 + rand() * 3; } me.blink = Math.max(0, me.blink - DT);
      pop = Math.max(0, pop - DT * 4.5); level += ((mode === 'fly' ? .22 : .04) - level) * DT * 5; nod = Math.max(0, nod - DT * 2); shake = Math.max(0, shake - DT * 5); if (ban && (ban.t -= DT) <= 0) ban = null; old = Math.max(0, old - DT);
      for (const b of bits) { b.t -= DT; if (b.k === 'puff') { b.x += b.vx * DT; b.y += b.vy * DT; } else if (b.k === 'gas') { b.vx *= .985; b.vy = b.cold && b.t < b.d * .55 ? b.vy + 700 * DT : b.vy * .97; b.x += b.vx * DT; b.y = Math.min(SKY - 3, b.y + b.vy * DT); } else if (b.k === 'hat' || b.k === 'stick') { b.vy += 760 * DT; b.x += b.vx * DT; b.y += b.vy * DT; b.r += 9 * DT; if (b.y > SKY - 6 && b.vy > 0) { b.y = SKY - 6; b.vy *= -.45; b.vx *= .6; } } else { b.vx *= .985; b.vy = Math.min(46, b.vy + 260 * DT); b.x += (b.vx + Math.sin(b.t * 5 + b.r) * 26) * DT; b.y = Math.min(SKY - 2, b.y + b.vy * DT); } }
      for (const n of notes) { n.t -= DT; if (n.k === 'spark') { n.x = s.x; n.y = s.y; } else { n.y -= 46 * DT; n.x += (mode === 'fly' ? 118 : 0) * DT; } }
      if (bits.length && bits.some(b => b.t <= 0)) bits = bits.filter(b => b.t > 0); if (notes.length && notes.some(n => n.t <= 0)) notes = notes.filter(b => b.t > 0);
    }

    /* ---------------------------------------------------------------- the picture, in units */
    const put = (a, x, y, w, h) => c.drawImage(a, x, y, w || a.w, h || a.h);
    function man(who, x, tilt, headTilt, lift) { // x: the middle of his feet
      const p = art.band[who], w = p[0].w, h = p[0].h, n = p.neck; c.save(); c.translate(x, SKY); c.rotate(tilt); put(p[0], -w / 2, -h * .986); c.translate(0, -h * (.986 - n) + (lift || 0)); c.rotate(headTilt); put(p[1], -w / 2, -h * n); c.restore();
    }
    // Which place fills which part of the picture. The wall between two places goes by at the speed of the gates.
    function parts(ox) { const out = [{ k: C.placeAt(from), x0: -1e6, base: -BX }]; out[0].k = s.k0; for (const d of s.doors) if (d.k >= 0) { out[out.length - 1].x1 = d.x; out.push({ k: d.k, x0: d.x, base: d.x }); } return out.map(p => ({ ...p, a: Math.max(0, p.x0 - ox), b: Math.min(VW, (p.x1 === undefined ? 1e6 : p.x1) - ox) })).filter(p => p.b > p.a); }
    function rooms(list, ox) {
      const tt = calm ? 0 : T0;
      for (const q of list) {
        const p = places[q.k], a = at(q.k), off = (ox - q.base) * BACK + (p.shift || 0), cut = list.length > 1; if (cut) { c.save(); c.beginPath(); c.rect(q.a, -top - 1, q.b - q.a, SKY + top + 2); c.clip(); }
        for (let i = Math.floor((off + q.a) / p.tw); i * p.tw - off < q.b; i++) {
          const L = i * p.tw - off, sx = Math.max(0, q.a - L), sw = Math.min(p.tw - sx, q.b - L - sx + 1), k = a.wall.width / p.tw; if (sw <= 0) continue;
          c.drawImage(a.wall, sx * k, 0, sw * k, a.wall.height, L + sx, 0, sw, SKY); c.save(); c.translate(L, 0);
          const af = aff && aff.k === q.k ? aff.t : -1; p.live(c, { aff: af, art: a.art, egg: art.egg, t: tt, i, put, man, nod, level, on: (x, w) => L + x + w > q.a && L + x < q.b, at: x => (L + x) / VW, hx: BX - L, hy: body ? body.y : s.y, moved: sight && sight.k === q.k && sight.d.move && sight.on && sight.d.move(sight.t) });
          if (sight && !sight.on && sight.k === q.k && sight.d.near && L + sight.d.near > VW * .4 && L + sight.d.near < VW * .8) sight.on = true;
          c.restore();
        }
        if (sight && sight.on && sight.k === q.k) { // somebody, or something
          const d = sight.d; if (sight.wx === null) sight.wx = off + VW - 112; c.save(); c.translate(sight.wx - off, 0); c.save(); d.draw(c, sight.t, { art: a.art, put, man, vane, wing: a.wing, egg: art.egg }); c.restore(); c.restore();
          const dim = d.dim ? d.dim(sight.t) : 0; if (dim > 0) { c.fillStyle = `rgba(2,10,16,${(dim * .72).toFixed(2)})`; c.fillRect(q.a, 0, q.b - q.a, SKY); }
          const tear = d.tear && !calm ? d.tear(sight.t) : 0; if (tear > 0) for (let i = 0; i < 5; i++) { const y = (i * 131 + T0 * 60) % (SKY - 40), h = 7 + i * 3; c.drawImage(cv, 0, (y + top) * S * D, cv.width, h * S * D, Math.sin(T0 * 8 + i * 2) * 9 * tear, y, VW, h); }
        }
        if (cut) c.restore();
      }
    }
    let here = -1e3;
    function stacks(ox) {
      const w = C.P.w; here = -1e3;
      for (const g of s.gates) {
        const gx = g.x - ox; if (gx > VW + 6) break; if (gx < -w - 10) continue; const p = places[g.k], A = at(g.k), uh = p.uh, a = g.hit ? T0 - g.hit : 9, jig = a < .7 && !calm ? Math.sin(a * 46) * Math.exp(-a * 7) * 5 : 0, lean = g.hit ? 1 - Math.exp(-a * 12) : 0, m = s.mid(g), hi = m - g.g / 2, lo = m + g.g / 2, open = s.open(g), n = A.units.length;
        const piece = (im, y, my, r, flip, sx) => { c.save(); c.translate(gx + w / 2 + jig * my + (sx === undefined ? 0 : w / 2 * (1 - sx)), y + uh / 2); if (r) c.rotate(r); c.scale(sx === undefined ? 1 : sx, flip ? -1 : 1); c.drawImage(im, -w / 2, -uh / 2, w, uh); c.restore(); };
        if (!p.flip) { c.fillStyle = 'rgba(6,2,24,.5)'; const e = uh * (A.wing ? 1.15 : .5); c.fillRect(gx + 6, -top, w - 12, hi + top - e); c.fillRect(gx + 6, lo + e, w - 12, SKY - lo - e); }
        const wing = i => !i && A.wing, sx = 1 - open * .86;
        for (let i = 0, u = hi - uh; u > -uh - top; u -= uh, i++) { const my = g.side === 'over' ? 1 / (1 + i) : 0; piece((wing(i) && A.wing2) || wing(i) || A.units[(g.n * 2 + 1 + i * (n - 1)) % n], u, my, (g.side === 'over' && !i ? lean * .05 : 0) + jig * my * .008, p.flip, wing(i) ? sx : undefined); }
        for (let i = 0, u = lo; u < SKY; u += uh, i++) { const my = g.side === 'under' ? 1 / (1 + i) : 0; piece(wing(i) || A.units[(g.n * 3 + i * (n - 1)) % n], u, my + (g.side === 'under' && !i ? 0 : 0), (g.side === 'under' && !i ? lean * .04 : 0) + jig * my * .008, 0, wing(i) ? sx : undefined); }
        const lw = 70 * (A.wing ? sx : 1); put(A.lip, gx - 3 + 70 - lw + (g.side === 'over' ? jig : 0), hi - 8, lw, 8); put(A.lip, gx - 3 + 70 - lw + (g.side === 'under' ? jig + lean * 4 : 0), lo, lw, 8);
        if (g.sh && g.told && !g.done) { const q = T0 - g.told, r = calm ? 0 : Math.sin(q * 22) * .5 * Math.exp(-q * 1.4); c.save(); c.translate(gx + w / 2, hi - 46); c.rotate(r); X.path(c, [[-13, 12], [-9, -4], [0, -13], [9, -4], [13, 12]], '#ffd23f', '#1a0626', 2.2); X.dot(c, 0, 14, 4, '#1a0626'); c.restore(); }
      }
      // Where his best flight ended, written on the floor. It is not in the way of anything.
      if (was > 0 && !from) { const g = s.gates.find(q => q.n === was); if (g && g.x0 - ox < VW + 140 && g.x0 - ox > -80) here = g.x0 - ox - 26; }
      // What he stands on before he leaves.
      const x = -ox - 32; if (x > -70) { const A = art.stand; for (let u = 275, i = 0; u < SKY; u += 64, i++) put(A[i % 3], x, u, 64, 64); }
    }
    function tuppen(x, y, rot, ghost) {
      const b = 52, cx = .53 * b, cy = .47 * b, f = me.tail, fall = clamp(me.lean, 0, 1), piece = (im, px, py, a, sx, sy) => { c.save(); c.translate(px * b - cx, py * b - cy); c.rotate(a); if (sx) c.scale(sx, sy); c.drawImage(im, -px * b, -py * b, b, b); c.restore(); };
      c.save(); c.translate(x, y); if (ghost) { put(art.halo, -35, -35); c.globalAlpha = .62; } if (me.act === 'back') c.scale(me.actT > .1 && me.actT < 1.25 ? -1 : 1, 1); c.rotate(rot); const q = me.sq; c.scale(1 - q * .09, 1 + q * .13);
      const idle = mode === 'ready' && !calm ? Math.sin(T0 * 2.3) * .05 : 0, w = Math.sin(Math.min(1, f) * Math.PI * .5);
      piece(art.legs, .53, .72, me.feet * 1.05, 1, 1 - Math.min(1, me.feet) * .28);
      [[-1.05, .30], [-.72, .22], [-.42, .14], [.18, .08]].forEach(([k, d], i) => piece(art.fe[i], PV[0], PV[1], w * k + fall * d + idle * (1 - i * .3)));
      const W0 = art.wear, hatOn = W0 && W0.w.hat; if (!s.worn && !hatOn) piece(art.comb, .685, .172, me.comb); piece(art.body, .5, .5, 0);
      const ex = .716 * b - cx, ey = .2305 * b - cy, er = .0225 * b;
      if (me.blink > 0) { X.dot(c, ex, ey, er * 1.12, '#c3cadb'); c.strokeStyle = '#1a0a30'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(ex - er, ey + er * .3); c.quadraticCurveTo(ex, ey + er, ex + er, ey + er * .3); c.stroke(); } else X.dot(c, ex + er * .3, ey - er * .35, er * .32, '#fff');
      if (me.beak > 0) { const o = Math.min(1, me.beak * 6) * .05 * b, bx = .795 * b - cx, by = .258 * b - cy; X.path(c, [[bx, by - .6], [bx + .1 * b, by], [bx, by + o]], '#7a1030'); X.path(c, [[bx - .5, by + o * .6], [bx + .075 * b, by + o * 1.3], [bx - .5, by + o * 1.5 + 1]], '#e0a010'); }
      if (W0 && !(s.worn && W0.w.at[2] < 12)) { const q = W0.w.at; c.save(); c.translate(q[1] / 100 * b - cx + W0.W1 / 2, q[2] / 100 * b - cy + W0.H1 / 2); c.rotate(q[3] / 57.3 + me.comb * (hatOn ? .3 : .12)); if (W0.w.id === 'scarf') c.scale(1, 1 + Math.sin(T0 * 13) * (calm ? 0 : .1)); put(W0.im, -W0.W1 / 2 - 1, -W0.H1 / 2 - 1); c.restore(); }
      // The box he can wear. It is only as big as his head, and it has a flat top.
      if (s.worn) { const k = ease(me.wear); c.translate(.69 * b - cx, .155 * b - cy - (1 - k) * 26); c.rotate(me.comb * .5 - .04); put(art.hat, -10, -10); }
      c.restore();
    }
    function glyph(n, ox) {
      const a = Math.min(1, n.t / n.d * 1.6), x = n.x - ox, y = n.y, z = 1.15; c.globalAlpha = a; c.lineJoin = 'round';
      const one = (X0, Y, col) => { c.fillStyle = c.strokeStyle = col; c.lineWidth = 2 * z; c.beginPath(); c.ellipse(X0, Y, 5 * z, 3.8 * z, -.35, 0, 7); c.fill(); c.beginPath(); c.moveTo(X0 + 4.3 * z, Y - z); c.lineTo(X0 + 4.3 * z, Y - 15 * z); c.lineTo(X0 + 9.5 * z, Y - 11 * z); c.stroke(); };
      if (n.k === 'spark') { const r = 20 + (1 - n.t / n.d) * 26; c.strokeStyle = '#ffd23f'; c.lineWidth = 2.4; c.beginPath(); for (let i = 0; i < 8; i++) { const q = i * TAU / 8; c.moveTo(x + Math.cos(q) * r, y + Math.sin(q) * r); c.lineTo(x + Math.cos(q) * (r + 7), y + Math.sin(q) * (r + 7)); } c.stroke(); }
      else if (n.k === 'gap') { c.setLineDash([2.5 * z, 2.5 * z]); c.strokeStyle = '#ffd23f'; c.lineWidth = 1.5 * z; c.beginPath(); c.ellipse(x, y, 5 * z, 3.8 * z, -.35, 0, 7); c.moveTo(x + 4.3 * z, y - 2 * z); c.lineTo(x + 4.3 * z, y - 15 * z); c.lineTo(x + 9.5 * z, y - 11 * z); c.stroke(); c.setLineDash([]); }
      else { one(x, y, '#ff5cb2'); if (n.k === 'two') one(x + 13 * z, y - 9 * z, '#22e1ff'); } c.globalAlpha = 1;
    }
    function draw() {
      const ox = s.x - BX, on = E.shown ? E.shown() : true, P = parts(ox), k = S * D; c.setTransform(k, 0, 0, k, 0, top * k); for (const q of P) { c.fillStyle = places[q.k].cap; c.fillRect(q.a, -top, q.b - q.a + 1, top + 1); }
      if (shake > 0) c.translate(Math.sin(T0 * 90) * shake * 3, Math.cos(T0 * 77) * shake * 2.5);
      rooms(P, ox); for (const d of s.doors) if (d.k > 0 && d.x - ox > -40 && d.x - ox < VW + 20) put(at(d.k).door, d.x - ox - 15, 0);
      if (s.airs.length && places[now].warm) warm(ox);
      if (slow > 0) { c.fillStyle = `rgba(255,170,70,${(.13 * Math.min(1, slow)).toFixed(3)})`; c.fillRect(-9, -top, VW + 18, SKY + top); }
      stacks(ox);
      for (const q of P) { const A = at(q.k), tile = (im, w, y) => { for (let x = -(((ox - q.base) % w + w) % w) + Math.floor(q.a / w) * w; x < q.b; x += w) { const a = Math.max(x, q.a), b = Math.min(x + w, q.b); if (b > a) c.drawImage(im, (a - x) / im.w * im.width, 0, (b - a) / im.w * im.width, im.height, a, y, b - a + .7, im.h); } }; tile(A.top, 240, 0); if (top > 0) { c.fillStyle = places[q.k].cap; c.fillRect(q.a - (q.a ? 0 : 9), -top - 9, q.b - q.a + 18, top + 9.5); } tile(A.floor, places[q.k].fw, SKY); if (places[q.k].front) places[q.k].front(c, { d0: q.base - ox, d1: q.x1 === undefined ? 1e6 : q.x1 - ox, VW, hx: s.x - ox, t: calm ? 0 : T0, art: A.art, man, put, nod, calm }); }
      if (here > -900 && mode !== 'dead') put(art.here, here, SKY + 18);
      const px = body ? body.x : s.x, py = body ? body.y : mode === 'ready' ? 250 : s.y; c.fillStyle = `rgba(4,0,16,${clamp((py - 120) / 900, .06, .42).toFixed(2)})`; c.beginPath(); c.ellipse(px - ox, SKY + 7, 12 + py / 40, 3.5, 0, 0, 7); c.fill();
      for (const q of s.picks) if (!q.gone && !(q.what === 'box' && s.worn) && q.x - ox < VW + 40) { const b = calm ? 0 : Math.sin(T0 * 3.4) * 5; c.save(); c.translate(q.x - ox, q.y + b); put(art.halo, -35, -35); c.rotate(calm ? 0 : Math.sin(T0 * 2.1) * .12); put(art[q.what === 'box' ? 'foil' : q.what], q.what === 'card' ? -20 : -17, -17); c.restore(); }
      for (const b of bits) { if (b.k === 'gas') { const q = 1 - b.t / b.d, ice = b.cold && q > .45, r = ice ? 5 : b.r * (1 + q * 1.5); c.globalAlpha = ice ? Math.min(1, b.t / b.d * 3) : .85 * Math.min(1, q * 9) * (1 - q * q); c.save(); c.translate(b.x - ox, b.y); if (ice || trail === 'sq' || trail === 'box') c.rotate(ice ? b.a : Math.sin(b.a + T0 * 2) * .3); put(art.gas[ice ? 'ice' : trail] || art.gas[''], -r, -r, r * 2, r * 2); c.restore(); c.globalAlpha = 1; } else if (b.k === 'puff') { X.dot(c, b.x - ox, b.y, b.r * (1.7 - b.t / b.d), `rgba(226,218,255,${(b.t / b.d * .55).toFixed(2)})`); } else { c.save(); c.globalAlpha = Math.min(1, b.t * 2); c.translate(b.x - ox, b.y); c.rotate(b.k === 'hat' || b.k === 'stick' ? b.r : b.r + Math.sin(b.t * 5 + b.r) * .8); put(art[b.k], -10, -10); c.restore(); } }
      for (const n of notes) glyph(n, ox);
      tuppen(px - ox, py, body ? body.r : me.lean, mode === 'fly' && s.grace > 0);
      c.textAlign = 'center'; if (mode === 'ready') { if (on) { const p = calm ? 1 : 1 + Math.sin(T0 * 5) * .04; c.save(); c.translate(VW / 2, 172); c.scale(p, p); X.write(c, t.tap, 0, 0, 34, X.BIG, '#fff', 0, 7); c.restore(); } } else score(px - ox, py);
      if (mode === 'pause' && on) X.write(c, t.tap, VW / 2, 172, 34, X.BIG, '#fff', 0, 7);
      if (slow > 0) { c.fillStyle = '#ffd23f'; c.fillRect(0, SKY, VW * slow / 5, 3.5); }
      if (ban && mode !== 'dead') said();
      if (old > 0) { c.fillStyle = `rgba(13,4,36,${(old / .16 * .85).toFixed(2)})`; c.fillRect(-9, -top - 9, VW + 18, SKY + GROUND + top + 18); }
    }
    // Warm air, going up. It can be seen, so that nobody has to guess.
    function warm(ox) { for (const a of s.airs) { const x0 = a.a - ox, w = a.b - a.a; if (x0 > VW || x0 + w < 0) continue; c.fillStyle = 'rgba(255,236,170,.13)'; c.fillRect(x0, 0, w, SKY); c.strokeStyle = 'rgba(255,248,214,.5)'; c.lineWidth = 2.2; const tt = calm ? 0 : T0; for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const X0 = x0 + w * (i + .5) / 4, y = SKY - ((tt * 105 + j * 190 + i * 67) % SKY); c.beginPath(); c.moveTo(X0, y); c.bezierCurveTo(X0 + 7, y - 12, X0 - 7, y - 24, X0, y - 36); c.stroke(); } } }
    // Announcements are made on the floor, where there is never a gap to cover.
    function said() {
      const f1 = Math.max(19, 16 / S), f2 = Math.max(14, 13.5 / S); c.globalAlpha = Math.min(1, ban.t * 3, (ban.d - ban.t) * 6); c.fillStyle = 'rgba(13,4,36,.88)'; c.fillRect(-9, SKY + 4, VW + 18, GROUND + 6);
      const pad = ban.horn ? 40 : 0, m = VW / 2 + pad / 2; c.font = X.TXT.replace('%', f2); const L = ban.text ? fold(c, ban.text, VW - 16 - pad) : [];
      if (ban.horn) { const p = 1 + (calm ? 0 : Math.abs(Math.sin(T0 * 17)) * .12); c.save(); c.translate(27, SKY + 31); c.scale(-p, p); X.path(c, [[-6, -5], [-6, 5], [8, 13], [8, -13]], '#ffd23f'); c.strokeStyle = '#ffd23f'; c.lineWidth = 2; c.beginPath(); c.arc(6, 0, 12, -.7, .7); c.stroke(); c.restore(); }
      const h = (ban.title ? f1 : 0) + L.length * f2 * 1.18; let y = SKY + 4 + (GROUND - 4 - h) / 2; if (ban.title) { y += f1 * .86; X.write(c, ban.title, m, y, f1, X.BIG, '#ffd23f', VW - 24 - pad); y += f1 * .14; } L.forEach(q => { y += f2 * 1.18; X.write(c, q, m, y - f2 * .3, f2, X.TXT, '#fff', VW - 12 - pad); }); c.globalAlpha = 1;
    }
    // A long line is folded once, after a full stop if there is one near the middle.
    const fold = (x, str, max) => { if (x.measureText(str).width <= max) return [str]; const mid = str.length / 2; let at = -1; for (let i = 1; i < str.length; i++) if (str[i] === ' ') { const v = Math.abs(i - mid) - (/[.:]/.test(str[i - 1]) ? 9 : 0), w = at < 0 ? 99 : Math.abs(at - mid) - (/[.:]/.test(str[at - 1]) ? 9 : 0); if (v < w) at = i; } return at < 0 ? [str] : [str.slice(0, at), str.slice(at + 1)]; };
    function score(px, py) {
      const m = VW / 2, a = mode === 'dead' ? T0 - deadT : 0, { write, BIG, TXT } = X;
      if (mode !== 'dead' || a < .2) { const p = 1 + (calm ? 0 : pop * .28); c.save(); c.translate(m, 68); c.scale(p, p); write(c, String(s.score), 0, 0, 46, BIG, s.last && s.last.mid && pop > 0 ? '#9df3ff' : '#fff', 0, 8); c.restore(); return; }
      const k = ease(clamp((a - .2) / .22, 0, 1)), w = Math.min(286, VW - 20), y = body.low ? body.to + 36 + (1 - k) * 30 : 60 - (1 - k) * 30, fz = Math.max(15, 14.5 / S), small = Math.max(14.5, 14 / S); c.globalAlpha = k; c.font = TXT.replace('%', fz); const L = fold(c, line, w - 18), N = news.length ? fold(c, `${t.folder}: ${news.slice(0, 2).join(', ')}${news.length > 2 ? ' +' + (news.length - 2) : ''}`, w - 18) : [], more = (L.length + N.length - 1) * fz * 1.2;
      X.box(c, m - w / 2, y, w, 134 + more, 14, 'rgba(13,4,36,.86)', body.best ? '#ffd23f' : 'rgba(255,92,178,.75)', 2); write(c, String(s.score), m, y + 53, 52, BIG, '#fff'); write(c, body.tag, m, y + 74, small, BIG, '#ffd23f', w - 20);
      L.forEach((q, i) => write(c, q, m, y + 97 + i * fz * 1.2, fz, TXT, '#f3eefe', w - 14)); N.forEach((q, i) => write(c, q, m, y + 97 + (L.length + i) * fz * 1.2, fz, TXT, '#ffd23f', w - 14)); c.globalAlpha = k * (a > AGAIN ? 1 : .3); write(c, t.again, m, y + 121 + more, small, BIG, '#7feaff', w - 20); c.globalAlpha = 1;
      // The sign. He has had it with him the whole time.
      const q = clamp((a - .24) / .2, 0, 1), r = calm ? q : q < 1 ? ease(q) * 1.12 : 1 + .12 * Math.exp(-(a - .44) * 9); if (q > 0) { c.save(); c.translate(clamp(px - 4, 46, VW - 46), py - 12); c.rotate(calm ? -.05 : -.05 + Math.sin(a * 3.2) * .05 * Math.exp(-a * .4) + (body.down ? 0 : .1)); c.scale(r, r); put(art.sign[sign], -42, -74); c.restore(); tuppen(px, py, body.r); }
    }
    function frame(at) {
      if (stopped) return; raf = requestAnimationFrame(frame); if (!art) return; const a = performance.now();
      if (!last) last = at; let d = (at - last) / 1000; last = at; if (d < 0) d = 0; if (d > 1 && mode === 'fly') { pause(); d = 0; } d = Math.min(d, .1);
      if (mode === 'pause' && !taps.length) { if (jobs.length) jobs.shift().f(); draw(); return; }
      acc += mode === 'fly' && slow > 0 ? d * .625 : d; let left = Math.floor(acc / DT + 1e-6); acc -= left * DT;        // after a bun everything takes its time
      while (left > 0) { const when = at - (left - 1) * DT * 1000 - acc * 1000; if (taps.length && taps[0] <= when) { taps.shift(); if (mode === 'fly') flap(); } if (film && mode === 'fly' && s.score < film.stop && C.pilot(s)) { me.kind = kind(); snd('flyFlap', me.kind); flap(); } step(); left--; }
      while (taps.length) { taps.shift(); if (mode === 'fly') flap(); }
      // One piece of the next place at a time, and only while there is nothing close in front of him.
      if (jobs.length && (mode !== 'fly' || !(tick++ % 5))) { const g = s.gates.find(q => !q.done); if (mode !== 'fly' || !g || g.x - s.x > 80) jobs.shift().f(); }
      draw(); if (E.meter) E.meter(performance.now() - a, d);
    }
    // A small picture of somebody he has met, for the folder.
    const shelf = {};
    function thumb(d, cv2) {
      const [x0, y0, z] = d.at, w = cv2.width, x = cv2.getContext('2d'), old = c, k = w / z, p = places[d.k], mk = (a, b, f) => { const o = document.createElement('canvas'); o.width = Math.ceil(a * k); o.height = Math.ceil(b * k); const q = o.getContext('2d'); q.scale(k, k); f(q); o.w = a; o.h = b; return o; }, A = shelf[d.k] = shelf[d.k] || { art: p.art(mk), wing: p.wing && mk(64, p.uh, p.wing) };
      x.save(); x.fillStyle = X.lin(x, 0, w, '#3b1f86', '#1a0a48'); x.fillRect(0, 0, w, w); x.scale(k, k); x.translate(-x0, -y0); const P = { art: A.art, wing: A.wing, egg: art.egg, put: (a, X0, Y, W1, H1) => x.drawImage(a, X0, Y, W1 || a.w, H1 || a.h), vane, man: (who, X0, tl, h, lift) => { c = x; try { man(who, X0, tl, h, lift); } finally { c = old; } } }; (d.thumb || ((q, a) => d.draw(q, d.when || 1.8, a)))(x, P); x.restore();
    }
    // Whoever goes home in the middle of a flight keeps what was flown.
    function leave() {
      if (film || !(mode === 'fly' || mode === 'pause') || !(s.score > s.from)) return; const isBest = !from && s.score > was; mode = 'left'; if (!from && !day && s.score > best) { best = s.score; E.set('best', best); }
      if (E.on) E.on('end', { score: s.score, from, day, n: s.score - s.from, k: now, low: true, best: isBest, left: true, flaps: s.flaps });
    }
    function pause() { if (mode !== 'fly') return false; mode = 'pause'; taps = []; snd('flyRoom', false); if (E.onPause) E.onPause(); return true; }

    const down = e => { if (e.pointerType === 'mouse' && e.button) return; if (e.cancelable) e.preventDefault(); if (E.busy && E.busy()) return; press(e.timeStamp); };
    const key = e => { if (e.repeat || E.busy && E.busy() || e.target.closest && e.target.closest('button,input,a')) return; if (e.code === 'Space' || e.key === 'ArrowUp' || e.key === 'Enter') { e.preventDefault(); press(e.timeStamp); } };
    const quiet = () => { if (document.hidden) { pause(); snd('flyRoom', false); } last = 0; }, blur = () => pause(), stopTouch = e => { if (e.cancelable) e.preventDefault(); };
    host.addEventListener('pointerdown', down); host.addEventListener('touchstart', stopTouch, { passive: false }); host.addEventListener('contextmenu', stopTouch); addEventListener('keydown', key); document.addEventListener('visibilitychange', quiet); addEventListener('blur', blur); addEventListener('pagehide', blur);
    const ro = new ResizeObserver(() => { clearTimeout(sizing); sizing = setTimeout(size, art ? 90 : 0); });
    const load = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { const o = document.createElement('canvas'); o.width = o.height = 8; ok(o); };      // a picture that never came is an empty one, and he flies all the same
      i.src = src; });
    const ready = Promise.all([...Object.keys(E.img).map(async k => { img[k] = await load(E.img[k]); }), ...['italic 900 20px Montserrat', '500 16px Jost'].map(f => document.fonts ? document.fonts.load(f, 'Åaö').catch(() => 0) : 0)]).then(() => { X = SPFlightPlaces({ img, sv }); places = X.places; fresh(); size(); mode = film ? 'fly' : 'ready'; ro.observe(host); raf = requestAnimationFrame(frame); });
    return {
      ready, pause, room, go(n, d) { leave(); flights++; from = n || 0; day = d || 0; fresh(); mode = 'ready'; taps = []; me.idle = 2; }, get day() { return day; }, wear, thumb, shape, gas: (cv2, k) => { const x = cv2.getContext('2d'); x.clearRect(0, 0, cv2.width, cv2.height); x.save(); x.scale(cv2.width / 40, cv2.height / 40); (GAS[k] || GAS[''])(x); x.restore(); },
      stop() { leave(); stopped = true; cancelAnimationFrame(raf); ro.disconnect(); snd('flyRoom', false); removeEventListener('keydown', key); document.removeEventListener('visibilitychange', quiet); removeEventListener('blur', blur); removeEventListener('pagehide', blur); host.innerHTML = ''; },
      get mode() { return mode; }, get s() { return s; }, get from() { return from; }, get places() { return places; }, get sight() { return sight; }, get all() { return [...places.flatMap((p, k) => p.seen.map(d => ({ ...d, k, place: p.name }))), ...X.anywhere.map(d => ({ ...d, k: 1, place: sv ? 'Var som helst' : 'Anywhere' }))]; }, get jobs() { return jobs.length; }, get pic() { return img; }, src: E.img.roo, get view() { return { S, W, H, VW, BX, top, D }; }, _press: press,
      _set(o) { if ('sign' in o) sign = o.sign; if ('line' in o) line = o.line; if ('slow' in o) slow = o.slow; if (o.sight) { const all = [...places.flatMap(p => p.seen), ...X.anywhere], d = all.find(q => q.id === o.sight); sight = { d, t: o.t || 0, on: !d.near, k: now, wx: null }; } if (o.act) { me.act = o.act; me.actT = 0; } if (o.say) say(...o.say); }
    };
  }
  window.SPFlight = { start, _t: T };
})();
/* Low-Flying Rooster: the folder. Who he has met, the postcards, today's flight, today's errand, the medals and what he can wear.
   Nothing here can be bought, nothing runs out, and nothing reminds anybody of anything.
   The medals are the ones in loyalty.js whose names begin with f-, and what he wears is kept in Visit Tuppen.
   SPFlightBook({sv, get, set, game: () => the game, fly(from, day), close(), all: true shows everything (for trying out)})  ->  {on, card, gotCard, draw(el, tab), errandLine(), stats(), dayNo(), dayBest(), send(button, text)} */
(function () {
  const DAYS = 864e5, pad = n => String(n).padStart(2, '0'), ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const nr = d => { const [y, m, q] = d.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, q) / DAYS); }, soft = s => esc(s).replace(/Flygglas|Solglas|nummerlapp|Brevbärare/g, q => ({ Flygglas: 'Flyg\u00ADglas', Solglas: 'Sol\u00ADglas', nummerlapp: 'nummer\u00ADlapp', 'Brevbärare': 'Brev\u00ADbärare' }[q])), snd = (n, x) => { if (window.SPSound) SPSound.play(n, x); };
  // The postcards. Always the same jetty. No sender. One word is underlined.
  const POST = [
    ['The weather is here. So is the jetty.', 'Vädret är här. Det är bryggan också.'], ['Arrived. Went home. Arrived.', 'Kom fram. Åkte hem. Kom fram.'], ['It is longer than last year. I have not said anything.', 'Den är längre än i fjol. Jag har inte sagt något.'],
    ['Nobody fishes here. They are very good at it.', 'Ingen fiskar här. De är väldigt bra på det.'], ['The sea says half past four. It sounds sure.', 'Havet säger halv fem. Det låter säkert.'], ['I counted the boards. One of them was new, and shy.', 'Jag räknade plankorna. En av dem var ny, och blyg.'],
    ['The tram came. I let it go.', 'Spårvagnen kom. Jag lät den gå.'], ['Somebody has been sitting here. It is still warm.', 'Någon har suttit här. Det är fortfarande varmt.'], ['They have put a gate at the end. It is closed.', 'De har satt en grind längst ut. Den är stängd.'],
    ['I took the wrong jetty home. It was the same one.', 'Jag tog fel brygga hem. Det var samma.'], ['Do not come and meet me. You already have.', 'Kom inte och möt mig. Det har du redan gjort.'], ['Not yet', 'Inte än']];
  // One small errand a day. day: it is counted over the whole day; otherwise it has to happen in one flight.
  const ERR = [
    { id: 'mid3', n: 3, t: ['Fly through the middle of three gates in one flight.', 'Flyg genom mitten på tre grindar i samma flygning.'] }, { id: 'box5', n: 5, t: ['Pass five gates with a foil box on.', 'Passera fem grindar med en folielåda på.'] },
    { id: 'three', n: 3, day: 1, t: ['Go out three times today.', 'Gå ut tre gånger i dag.'] }, { id: 'seven', n: 1, t: ['Stop after exactly seven gates.', 'Stanna efter precis sju grindar.'] }, { id: 'top3', n: 3, t: ['Bump into the ceiling three times in one flight. It is soft.', 'Flyg in i taket tre gånger i samma flygning. Det är mjukt.'] },
    { id: 'meet', n: 1, day: 1, t: ['Meet somebody who was not expected.', 'Möt någon som inte var väntad.'] }, { id: 'daily', n: 5, t: ['Pass five gates in today’s flight.', 'Passera fem grindar i dagens flygning.'] }, { id: 'two', n: 2, t: ['Fly through the middle of two gates in a row.', 'Flyg genom mitten på två grindar i rad.'] },
    { id: 'land', n: 1, t: ['End a flight standing on something other than the floor.', 'Avsluta en flygning stående på något annat än golvet.'] }, { id: 'nine', n: 9, t: ['Pass nine gates in one flight. Tuppen has asked for nine.', 'Passera nio grindar i samma flygning. Tuppen har bett om nio.'] }, { id: 'sum', n: 25, day: 1, t: ['Pass twenty-five gates today, all flights together.', 'Passera tjugofem grindar i dag, alla flygningar tillsammans.'] },
    { id: 'bump', n: 1, day: 1, t: ['Let a foil box take a bump for him.', 'Låt en folielåda ta en smäll åt honom.'] }];
  // The Air Department. He is driven by air, so somebody has to keep an account of it. Thirty orders, three open at a time, and a new kind of weather for every third. Nothing here is lost, nothing runs out, and none of it touches the score.
  // f: what it is read from (r: this flight, a: everything so far). at: only when a flight is over. The order they stand in is the order they are given; new ones go last.
  const some = o => Object.keys(o || {}).length;
  const ORDERS = [
    ['p50', 50, (r, a) => a.p, 'Release fifty puffs, all flights together. They are being counted.', 'Släpp femtio puffar, alla flygningar tillsammans. De räknas.'],
    ['g5', 5, r => r.g, 'Pass five gates in one flight. Leave the air as you found it.', 'Passera fem grindar i samma flygning. Lämna luften som du fann den.'],
    ['a1', 1, (r, a) => some(a.aff), 'Fly close to something until it reacts.', 'Flyg nära något tills det reagerar.'],
    ['m1', 1, r => r.mid, 'Fly through the middle of one gate. The middle is recommended.', 'Flyg genom mitten på en grind. Mitten rekommenderas.'],
    ['t1', 1, r => r.top, 'Bump into the ceiling once. Say nothing about it.', 'Flyg in i taket en gång. Säg ingenting om det.'],
    ['f8', 1, r => r.g === 8 && r.fl <= 30 ? 1 : 0, 'Pass eight gates on at most thirty puffs. Lagom is enough.', 'Passera åtta grindar på högst trettio puffar. Lagom räcker.'],
    ['p200', 200, (r, a) => a.p, 'Two hundred puffs in all. A window has been ordered.', 'Tvåhundra puffar totalt. Ett fönster är beställt.'],
    ['x5', 1, (r, a, e) => e && r.g === 5 ? 1 : 0, 'Stop after exactly five gates. Look as if you meant to.', 'Stanna efter precis fem grindar. Se ut som om det var meningen.'],
    ['m2', 2, r => r.row, 'Fly through the middle of two gates in a row.', 'Flyg genom mitten på två grindar i rad.'],
    ['b2', 2, (r, a) => a.big, 'Two of the larger kind. They cannot be planned, only released.', 'Två av den större sorten. De kan inte planeras, bara släppas.'],
    ['g12', 12, r => r.g, 'Pass twelve gates in one flight. The Institute is after ten.', 'Passera tolv grindar i samma flygning. Institutet kommer efter tio.'],
    ['w3', 3, r => r.box, 'Pass three gates with a foil box on. It is worse in there.', 'Passera tre grindar med en folielåda på. Det är värre där inne.'],
    ['a2', 2, (r, a) => some(a.aff), 'Get a reaction in two different places.', 'Få en reaktion på två olika platser.'],
    ['g100', 100, (r, a) => a.g, 'One hundred gates, all flights together.', 'Hundra grindar, alla flygningar tillsammans.'],
    ['x9', 1, (r, a, e) => e && r.g === 9 ? 1 : 0, 'Stop after exactly nine gates. There is no reason. There is a form.', 'Stanna efter precis nio grindar. Det finns inget skäl. Det finns en blankett.'],
    ['m4', 4, r => r.mid, 'Fly through the middle of four gates in one flight.', 'Flyg genom mitten på fyra grindar i samma flygning.'],
    ['p500', 500, (r, a) => a.p, 'Five hundred puffs in all. The ventilation has written to thank him.', 'Femhundra puffar totalt. Ventilationen har skrivit och tackat.'],
    ['l1', 1, (r, a, e) => e && r.land ? 1 : 0, 'End a flight on something other than the floor.', 'Avsluta en flygning på något annat än golvet.'],
    ['f15', 1, r => r.g === 15 && r.fl <= 54 ? 1 : 0, 'Pass fifteen gates on at most fifty-four puffs. Save some for later.', 'Passera femton grindar på högst femtiofyra puffar. Spara lite till senare.'],
    ['g25', 25, r => r.g, 'Pass twenty-five gates in one flight. Falun has been told to open a window.', 'Passera tjugofem grindar i samma flygning. Falun har ombetts öppna ett fönster.'],
    ['a3', 3, (r, a) => some(a.aff), 'Get a reaction in three different places.', 'Få en reaktion på tre olika platser.'],
    ['t4', 4, r => r.top, 'Four ceilings in one flight. Up there the air is used.', 'Fyra tak i samma flygning. Där uppe är luften begagnad.'],
    ['b5', 5, (r, a) => a.b, 'Let five foil boxes take a bump for him, in all.', 'Låt fem folielådor ta en smäll åt honom, totalt.'],
    ['b10', 10, (r, a) => a.big, 'Ten of the larger kind. It was the chair each time.', 'Tio av den större sorten. Det var stolen varje gång.'],
    ['g300', 300, (r, a) => a.g, 'Three hundred gates, all flights together.', 'Trehundra grindar, alla flygningar tillsammans.'],
    ['m8', 8, r => r.mid, 'Fly through the middle of eight gates in one flight.', 'Flyg genom mitten på åtta grindar i samma flygning.'],
    ['p1500', 1500, (r, a) => a.p, 'Fifteen hundred puffs in all. This is now a climate matter.', 'Femtonhundra puffar totalt. Det här är nu en klimatfråga.'],
    ['x17', 1, (r, a, e) => e && r.g === 17 ? 1 : 0, 'Stop after exactly seventeen gates. Somebody is standing there with a stamp.', 'Stanna efter precis sjutton grindar. Någon står där med en stämpel.'],
    ['a4', 4, (r, a) => some(a.aff), 'Get a reaction in four different places.', 'Få en reaktion på fyra olika platser.'],
    ['g45', 45, r => r.g, 'Reach the church in one flight. Please hold it in until then.', 'Nå kyrkan i en flygning. Håll dig gärna tills dess.']];
  const WEATHER = [['Still air', 'Stiltje'], ['Draught', 'Drag'], ['Breath of air', 'Fläkt'], ['Breeze', 'Bris'], ['Fresh breeze', 'Frisk bris'], ['Near gale', 'Kuling'], ['Half a storm', 'Halv storm'], ['Storm', 'Storm'], ['Hurricane', 'Orkan'], ['Low pressure', 'Lågtryck'], ['Climate', 'Klimat']];
  // What he leaves behind him can be chosen. rank: from which weather.
  const TRAILS = [['', 0, 'Cloud', 'Moln'], ['sq', 1, 'Square', 'Fyrkant'], ['ring', 2, 'Ring', 'Ring'], ['heart', 4, 'Heart', 'Hjärta'], ['box', 6, 'Small box', 'Liten låda'], ['storm', 8, 'Thunder', 'Åska']];
  // Ten medals. what: the record it is read from, and how much is needed. Their names and lines are in loyalty.js, with the others.
  const MEDALS = [['out', 'far', 5, '5'], ['chord', 'far', 45, '♫'], ['moved', 'far', 100, '←'], ['down', 'far', 140, '↕\uFE0E'], ['jetty', 'far', 312, '312'], ['lagom', 'row', 5, '='], ['all', 'seen', 24, '24'], ['notyet', 'cards', 12, '✉\uFE0E'], ['air', 'orders', 30, '≈'], ['wind', 'aff', 10, '10']].map(([id, what, n, sign]) => {
    const m = (window.SPLoyal ? SPLoyal._all : []).find(q => q[0] === 'f-' + id) || ['', '', id, '', id, '', '', '']; return { id, what, n, sign, t: [m[2], m[4]], d: [m[3], m[5]], how: [m[6], m[7]].map(q => q.replace(/ (in Low-Flying Rooster|i Lågflygande tupp)/, '')) }; });

  function book(E) {
    const sv = !!E.sv, i = sv ? 1 : 0, L = (a, b) => sv ? b : a, today = () => ymd(new Date()), B = () => ({ far: 0, row: 0, cards: 0, since: 1, stamps: [], daily: {}, err: {}, medals: {}, got: {}, ...E.get('book', {}) }), AIR = b => (b.air = { p: 0, g: 0, b: 0, big: 0, aff: {}, done: [], trail: '', ...(b.air || {}) }), rank = b => Math.min(10, Math.floor(AIR(b).done.length / 3));
    const save = b => E.set('book', b), stats = b => (b = b || B(), { far: b.far, row: b.row, cards: b.cards, seen: Object.keys(E.get('seen', {})).length, stamps: b.stamps.length, orders: AIR(b).done.length, aff: some(b.air.aff) }), errand = () => ERR[nr(today()) % ERR.length], WL = window.SPWear ? SPWear.list.filter(w => w.set === 'fly') : [];
    const dayNo = () => { const d = today(); return (nr(d) * 7919 + 312) % 2147483647; }; let run = { g: 0, fl: 0, mid: 0, row: 0, box: 0, top: 0 }, fresh = [];
    const open3 = b => ORDERS.filter(o => !AIR(b).done.includes(o[0])).slice(0, 3);
    // One order at a time is carried out, so that each is noticed. Answers with what the loudspeaker should say.
    function orders(b, end) {
      const a = AIR(b), o = open3(b).find(o => o[2](run, a, end) >= o[1]); if (!o) return ''; a.done.push(o[0]); run.o = 1; const n = a.done.length, up = n % 3 === 0, w = WEATHER[rank(b)][i], sh = up && TRAILS.find(q => q[1] === n / 3); setTimeout(() => snd(up ? 'flyMedal' : 'flyStamp'), 200);
      if (up) fresh.push(L(`weather: ${w}`, `väder: ${w}`)); if (sh) fresh.push(L(`a new shape: ${sh[2].toLowerCase()}`, `en ny form: ${sh[3].toLowerCase()}`)); return up ? L(`Order ${n} of 30 carried out. New weather: ${w}.`, `Order ${n} av 30 utförd. Nytt väder: ${w}.`) : L(`Order ${n} of 30 carried out. The Air Department says thank you.`, `Order ${n} av 30 utförd. Luftavdelningen tackar.`);
    }
    // Everything that happens in the air comes through here. Answers, at the end of a flight, with what is new in the folder.
    function on(ev, x) {
      if (ev === 'flap') { run.fl++; run.p = (run.p || 0) + 1; if (x === 'big') run.big = (run.big || 0) + 1; return; }      // written down at the next gate, not while he is flapping
      const b = B(), d = today(), e = errand(), a = AIR(b); let word = ''; if (run.p) { a.p += run.p; run.p = 0; } if (run.big) { a.big += run.big; run.big = 0; } if (b.err.d !== d) b.err = { d, n: 0 }; if (b.daily.d !== d) b.daily = { d, best: 0, n: 0 };
      const up = (id, to) => { if (e.id !== id || b.err.done) return; b.err.n = e.day ? b.err.n + (to || 1) : Math.max(b.err.n, to); if (b.err.n >= e.n) { b.err.n = e.n; b.err.done = 1; b.stamps.push(d); fresh.push(L('a stamp for today’s errand', 'en stämpel för dagens ärende')); setTimeout(() => snd('flyStamp'), 250); } };
      if (ev === 'flight') { run = { g: 0, fl: 0, p: run.p || 0, mid: 0, row: 0, box: 0, top: 0, day: x.day }; fresh = []; if (x.day) b.daily.n++; b.since++; up('three'); }
      else if (ev === 'gate') { a.g++; run.g = x.score - x.from; run.row = x.mid ? run.row + 1 : 0; if (x.mid) up('mid3', ++run.mid); up('two', run.row); b.row = Math.max(b.row, run.row); if (x.worn) up('box5', ++run.box); word = '?'; up('sum'); if (x.day === dayNo()) { up('daily', x.score); if (x.score > b.daily.best) b.daily.best = x.score; } if (!x.from) b.far = Math.max(b.far, x.score); up('nine', x.score - x.from); }
      else if (ev === 'top') { up('top3', ++run.top); word = '?'; } else if (ev === 'sight') up('meet'); else if (ev === 'bump') { a.b++; up('bump'); word = '?'; }
      else if (ev === 'aff') { a.aff[x.id] = a.aff[x.id] || d; orders(b); save(b); return x.d; }
      else if (ev === 'end') {
        if (x.n === 7 && !x.left) up('seven', 1); if (!x.low) up('land', 1); run.g = x.n; run.land = !x.low; orders(b, !x.left); if (run.o) fresh.push(L(`order ${a.done.length} of 30`, `order ${a.done.length} av 30`));
        const D = stats(b); for (const m of MEDALS) if (!b.medals[m.id] && D[m.what] >= m.n) { b.medals[m.id] = d; if (window.SPLoyal) SPLoyal.award('f-' + m.id); fresh.push(L('the medal ', 'medaljen ') + `“${m.t[i]}”`); setTimeout(() => snd('flyMedal'), 900); }
        for (const w of WL) if (!b.got[w.id] && w.ok(D)) { b.got[w.id] = d; const n = w.n[i]; fresh.push(n[0].toLowerCase() + n.slice(1)); }
        save(b); const out = fresh; fresh = []; return out;
      }
      if (word) word = orders(b); save(b); return word || undefined;
    }
    // Where the next postcard waits: in every third flight, a little over half as far as he has ever been.
    const card = () => { const b = B(); return b.cards < POST.length && b.since >= 3 ? Math.max(5, Math.min(90, Math.round(b.far * .55))) : -1; };
    const gotCard = () => { const b = B(); if (b.cards >= POST.length) return ''; b.cards++; b.since = 0; save(b); return L(`postcard ${b.cards} of 12`, `vykort ${b.cards} av 12`); };
    const wear = () => window.SPWear ? SPWear.now() : '', dayBest = () => { const q = B().daily; return q.d === today() ? q.best : 0; };

    /* ---------------------------------------------------------------- the pictures in it */
    function jetty(c, w, h, n) { // the same jetty, one board longer every time, in the light of another day
      const G = [['#2a1268', '#ff8c6a', '#ffd9a0'], ['#0f2a5a', '#3f8ab8', '#bfe8f0'], ['#3a1a5a', '#d0247f', '#ffb36a'], ['#20304a', '#7a90a8', '#d5dde6'], ['#0a1238', '#3b2f8a', '#a86ac0'], ['#5a2a2a', '#ff8a3a', '#ffe08a']][n % 6], g = c.createLinearGradient(0, 0, 0, h * .56); G.forEach((q, j) => g.addColorStop(j / 2, q)); c.fillStyle = g; c.fillRect(0, 0, w, h * .57);
      if (n % 3 === 0) { c.fillStyle = '#fff3c0'; c.fillRect(w * .72, h * .12, h * .13, h * .13); } else if (n % 3 === 1) { c.fillStyle = 'rgba(255,255,255,.55)'; for (const [a, b, r] of [[.2, .16, .09], [.3, .14, .12], [.41, .17, .08]]) { c.beginPath(); c.ellipse(w * a, h * b, w * r, h * .035, 0, 0, 7); c.fill(); } }
      const s = c.createLinearGradient(0, h * .56, 0, h); s.addColorStop(0, G[1]); s.addColorStop(1, G[0]); c.fillStyle = s; c.fillRect(0, h * .56, w, h * .44); c.fillStyle = 'rgba(255,255,255,.28)'; for (let k = 0; k < 26; k++) c.fillRect((k * 83 + n * 31) % w, h * (.59 + (k * 37 % 40) / 100), 8 + k % 5 * 7, 1.5);
      const N = 9 + n, P = q => { const z = q / 24; return [w * .1 + (w * .74) * (1 - Math.pow(1 - z, 1.6)), h * (.97 - .39 * (1 - Math.pow(1 - z, 1.9))), h * .15 * Math.pow(1 - z, 1.7) + 3]; };
      for (let k = N; k >= 0; k--) { const [x, y, z] = P(k), [x1, y1, z1] = P(k + .86); if (k % 3 === 0) { c.fillStyle = '#4a2c1e'; c.fillRect(x, y, Math.max(1.5, z * .13), z * 1.3); c.fillRect(x + z * 1.6, y, Math.max(1.5, z * .13), z * 1.1); } c.fillStyle = ['#b98050', '#a06c42', '#c99060'][k % 3]; c.beginPath(); c.moveTo(x - z * .5, y); c.lineTo(x + z * 1.9, y); c.lineTo(x1 + z1 * 1.9, y1); c.lineTo(x1 - z1 * .5, y1); c.fill(); c.strokeStyle = 'rgba(40,16,20,.6)'; c.lineWidth = 1; c.stroke(); }
    }
    function back(c, w, h, n) {
      c.fillStyle = '#fffaf0'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(44,17,99,.35)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(w * .62, h * .1); c.lineTo(w * .62, h * .9); for (const y of [.52, .65, .78]) { c.moveTo(w * .67, h * y); c.lineTo(w * .95, h * y); } c.stroke();
      c.fillStyle = '#c4106c'; c.fillRect(w * .82, h * .08, w * .13, h * .24); c.fillStyle = '#fffaf0'; c.fillRect(w * .835, h * .105, w * .1, h * .19); const g = E.game(), roo = g && g.pic && g.pic.roo; if (roo) c.drawImage(roo, w * .838, h * .12, w * .094, w * .094);
      c.strokeStyle = 'rgba(44,17,99,.6)'; c.lineWidth = 1.6; c.beginPath(); c.arc(w * .78, h * .25, h * .1, 0, 7); c.stroke(); c.fillStyle = 'rgba(44,17,99,.75)'; c.textAlign = 'center'; c.font = `italic 900 ${h * .055}px Montserrat,sans-serif`; c.fillText('3:12', w * .78, h * .27); c.textAlign = 'left'; c.font = `500 ${h * .058}px Jost,sans-serif`; c.fillText('Tuppen', w * .67, h * .5); c.fillText(L('The studio', 'Studion'), w * .67, h * .63);
      const last = n === POST.length - 1, z = last ? h * .17 : h * .1; c.fillStyle = '#1d2a6e'; c.font = `italic 500 ${z}px Jost,sans-serif`; const words = POST[n][i].split(' '), lines = ['']; words.forEach(q => { const j = lines.length - 1, v = (lines[j] + ' ' + q).trim(); if (c.measureText(v).width > w * .52) lines.push(q); else lines[j] = v; }); let y = h * .5 - (lines.length - 1) * z * .65; lines.forEach(q => { c.fillText(q, w * .06, y); if (last) { c.strokeStyle = '#c4106c'; c.lineWidth = 3; c.beginPath(); c.moveTo(w * .06, y + z * .28); c.quadraticCurveTo(w * .2, y + z * .16, w * .06 + c.measureText(q).width, y + z * .3); c.stroke(); } y += z * 1.3; });
    }
    const medal = (m, ok) => `<svg viewBox="0 0 60 70" width="54" height="63" aria-hidden="true"><path d="M18 34 10 66l10-5 6 8 5-28zM42 34l8 32-10-5-6 8-5-28z" fill="${ok ? '#c4106c' : '#3a2a66'}"/><circle cx="30" cy="27" r="25" fill="${ok ? '#ffd23f' : '#2b1d55'}" stroke="${ok ? '#8a5510' : '#54389c'}" stroke-width="2.5"/><circle cx="30" cy="27" r="18.5" fill="${ok ? '#fff3c0' : '#23164a'}" stroke="${ok ? '#e0a83a' : '#54389c'}" stroke-width="1.6"/><text x="30" y="${m.sign === '312' ? 32 : 34.5}" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="900" font-style="italic" font-size="${m.sign === '312' ? 15 : 21}" fill="${ok ? '#c4106c' : '#6f5ab0'}">${ok ? m.sign : '?'}</text></svg>`;

    /* ---------------------------------------------------------------- the pages */
    const when = () => new Date().toLocaleDateString(sv ? 'sv-SE' : 'en-AU', { day: 'numeric', month: 'long' }), reach = n => { const r = SPFlightCore.ROUTE; let k = 0; r.forEach((q, j) => { if (n >= q.at) k = j; }); return Math.min(k, 9); };
    const shareText = () => { const b = B(), n = b.daily.best, k = reach(n), P = E.game().places; return `${L('Low-Flying Rooster', 'Lågflygande tupp')}, ${when()}\n🐓${'▰'.repeat(k + 1)}${'▱'.repeat(9 - k)}\n${n} ${n === 1 ? L('gate', 'grind') : L('gates', 'grindar')}. ${P[k].name}. ${L(`Flight no. ${b.daily.n}.`, `Flygning nr ${b.daily.n}.`)}`; };
    const send = (el, text) => { if (window.SPShare) SPShare.send(text, SPShare.link('app/?go=fly', sv), { sv, btn: el }); };
    const errandLine = () => { const e = errand(), b = B(), q = b.err.d === today() ? b.err : { n: 0 }; return `<p class="er${q.done ? ' ok' : ''}"><b>${L('Today’s errand', 'Dagens ärende')}</b><br>${esc(e.t[i])}${q.done ? ` <span class="st">${L('DONE', 'KLART')}</span>` : e.n > 1 ? ` <span class="ct">${q.n || 0} ${L('of', 'av')} ${e.n}</span>` : ''}</p>`; };
    // A place he has reached can be practised from there. Such a flight says Practice, and does not count for the scoreboard.
    const far = () => { const n = E.all ? 999 : B().far, R = SPFlightCore.ROUTE.slice(1, 10), P = E.game().places, l = R.map((r, k) => [r.at, P[k + 1].name]).filter(r => n >= r[0]); return `<div class="sheet" style="margin:12px 0 0"><b>${L('Practice', 'Övning')}</b><p>${l.length ? L('Only flights from Stockholm count.', 'Bara flygningar från Stockholm räknas.') : L('When he has reached a place, you can begin there. He has reached the studio.', 'När han har nått en plats går det att börja där. Han har nått studion.')}</p>${l.length ? `<div class="row">${l.map(r => `<button type="button" data-f="${r[0]}">${esc(r[1])}</button>`).join('')}</div>` : ''}</div>`; };
    function draw(el, tab) {
      const b = B(), D = stats(b), G = E.game(), all = E.all, tabs = [['day', L('Today', 'I dag')], ['met', L('Met', 'Möten')], ['post', L('Post', 'Post')], ['shelf', L('Shelf', 'Hyllan')], ['air', L('Air', 'Luft')]], days = window.SPLoyal ? SPLoyal.line('fly') : ''; let h = `<h2>${L('The folder', 'Mappen')}</h2><div class="tabs" role="group" aria-label="${L('Pages', 'Sidor')}">${tabs.map(t => `<button type="button" data-t="${t[0]}" aria-pressed="${t[0] === tab}">${t[1]}</button>`).join('')}</div>`;
      if (tab === 'day') { const q = b.daily.d === today() ? b.daily : { best: 0, n: 0 }; h += `<div class="sheet"><b>${L('Today’s flight', 'Dagens flygning')}, ${when()}</b><p>${q.n ? L(`Best ${q.best}, in ${q.n} ${q.n === 1 ? 'flight' : 'flights'}. Fly it as often as you like.`, `Bäst ${q.best}, på ${q.n} ${q.n === 1 ? 'flygning' : 'flygningar'}. Flyg den så ofta du vill.`) : L('The same gates for everybody, today only.', 'Samma grindar för alla, bara i dag.')}</p><button type="button" class="go sm" data-x="fly">${L('Fly it', 'Flyg den')}</button>${q.n ? `<button type="button" class="gh" data-x="share">${L('Share the result', 'Dela resultatet')}</button>` : ''}</div>${errandLine()}${far()}<p class="ln">${L(`Stamps: ${D.stamps}.`, `Stämplar: ${D.stamps}.`)}${days ? '<br>' + esc(days) : ''}</p>`; }
      else if (tab === 'air') {
        const a = AIR(b), k = rank(b), n = a.done.length, left = open3(b), P = G.places.slice(0, 10);
        h += `<div class="sheet"><b>${L('The Air Department', 'Luftavdelningen')}</b><p class="wx">${WEATHER[k][i]}</p><p class="lad" aria-hidden="true">${WEATHER.slice(1).map((q, j) => `<i class="${j < k ? 'on' : ''}"></i>`).join('')}</p><p>${L(`Orders: ${n} of 30. Puffs released: ${a.p}.`, `Order: ${n} av 30. Släppta puffar: ${a.p}.`)}</p></div>`
          + (left.length ? `<div class="er"><b>${L('Orders in force', 'Gällande order')}</b><ul class="ord">${left.map(o => { const v = Math.min(o[1], o[2](run, a) || 0); return `<li>${esc(o[3 + i])}${o[1] > 1 ? ` <span class="ct">${v} ${L('of', 'av')} ${o[1]}</span>` : ''}</li>`; }).join('')}</ul></div>` : `<p class="er ok">${L('All thirty orders are carried out. The air has been returned.', 'Alla trettio order är utförda. Luften är återlämnad.')}</p>`)
          + `<div class="sheet" style="margin:12px 0"><b>${L('What he leaves behind', 'Det han lämnar efter sig')}</b><div class="shp">${TRAILS.map(q => { const ok = all || k >= q[1]; return `<button type="button" data-s="${q[0]}" aria-pressed="${(a.trail || '') === q[0]}"${ok ? '' : ' disabled'}><canvas width="80" height="80" aria-hidden="true"></canvas><small>${ok ? q[2 + i] : WEATHER[q[1]][i]}</small></button>`; }).join('')}</div></div>`
          + `<div class="sheet"><b>${L('Affected', 'Berörda')}: ${D.aff} ${L('of', 'av')} 10</b><p>${L('In every place there is something that notices, if he is close enough.', 'På varje plats finns något som märker det, om han är nära nog.')}</p><ul class="ord">${P.map(p => a.aff[p.id] || all ? `<li>${esc(p.aff.d)}</li>` : `<li class="no">${esc(p.name)}: ${L('no reports.', 'inga rapporter.')}</li>`).join('')}</ul></div>`;
      }
      else if (tab === 'met') { const had = E.get('seen', {}), A = G.all; h += `<p class="ln" data-x="say" aria-live="polite">${L(`${D.seen} of ${A.length}. Press a picture.`, `${D.seen} av ${A.length}. Tryck på en bild.`)}</p><div class="grid">${A.map((d, k) => { const ok = all || had[d.id]; return `<button type="button" class="tile" data-m="${k}"><canvas width="184" height="184" aria-hidden="true"></canvas><small>${soft(ok ? d.n : d.place)}</small></button>`; }).join('')}</div>`; }
      else if (tab === 'post') { const n = all ? 12 : D.cards; h += n ? `<button type="button" class="pc" data-x="turn" aria-label="${L('Turn the card', 'Vänd på kortet')}"><canvas width="600" height="400"></canvas></button><p class="ln" data-x="say" aria-live="polite"></p>` : `<p class="ln">${L('No post yet. A card waits in the air in every third flight.', 'Ingen post än. Ett kort väntar i luften i var tredje flygning.')}</p>`; h += `<div class="nums">${POST.map((p, k) => `<button type="button" data-p="${k}"${k < n ? '' : ' disabled'}>${k + 1}</button>`).join('')}</div>`; }
      else { h += `<p class="ln">${L('What he wears changes how he looks. Nothing else.', 'Det han har på sig ändrar hur han ser ut. Inget annat.')}</p><div class="grid">${[{ id: '', n: [L('Nothing', 'Ingenting'), 'Ingenting'], none: 1 }, ...WL, ...(window.SPWear ? SPWear.list.filter(w => w.set === 'care' && (all || SPWear.has(w))) : [])].map(w => { const ok = w.none || w.set === 'care' || all || b.got[w.id]; return `<button type="button" class="tile" data-w="${w.id}" aria-pressed="${wear() === w.id}"${ok ? '' : ' disabled'}><span class="ro"><img src="${G.src}" alt="">${ok && w.svg ? `<img class="o" src="${SPWear.url(w)}" alt="" style="width:${w.at[0]}%;left:${w.at[1]}%;top:${w.at[2]}%;rotate:${w.at[3]}deg">` : ''}</span><small>${soft(ok ? w.n[i] : w.how[i])}</small></button>`; }).join('')}</div><div class="medals">${MEDALS.map(m => { const ok = all || b.medals[m.id]; return `<div class="${ok ? '' : 'no'}">${medal(m, ok)}<span><b>${esc(m.t[i])}</b><br>${esc(ok ? m.d[i] : m.how[i])}</span></div>`; }).join('')}</div>`; }
      el.innerHTML = h + `<button type="button" class="gh cl" data-x="close">${L('Close the folder', 'Stäng mappen')}</button>`;
      const x = k => el.querySelector(`[data-x="${k}"]`); el.querySelectorAll('[data-t]').forEach(t => t.onclick = () => { snd('flyPage'); draw(el, t.dataset.t); }); x('close').onclick = () => { snd('flyPage'); E.close(); };
      if (tab === 'day') { el.querySelectorAll('[data-f]').forEach(q => { q.onclick = () => E.fly(+q.dataset.f, 0); }); x('fly').onclick = () => E.fly(0, dayNo()); if (x('share')) x('share').onclick = ev => send(ev.currentTarget, shareText()); }
      if (tab === 'air') el.querySelectorAll('[data-s]').forEach(t => { const ok = !t.disabled; if (ok) G.gas(t.firstChild, t.dataset.s); t.onclick = () => { const q = B(); AIR(q).trail = t.dataset.s; save(q); G.shape(); snd('flyFlap', 'big'); el.querySelectorAll('[data-s]').forEach(o => o.setAttribute('aria-pressed', o === t)); }; });
      if (tab === 'met') { const had = E.get('seen', {}), A = G.all; el.querySelectorAll('[data-m]').forEach(t => { const d = A[+t.dataset.m], ok = all || had[d.id], cv = t.firstChild, c = cv.getContext('2d'); if (ok) G.thumb(d, cv); else { c.fillStyle = '#1d0f42'; c.fillRect(0, 0, 184, 184); c.fillStyle = '#54389c'; c.textAlign = 'center'; c.font = 'italic 900 84px Montserrat,sans-serif'; c.fillText('?', 92, 122); } t.onclick = () => { snd(ok ? 'flyPage' : 'flyLand'); el.querySelectorAll('.tile').forEach(q => q.classList.toggle('on', q === t)); x('say').innerHTML = `<span><b>${esc(ok ? d.n : d.place)}</b><br>${ok ? esc(d.d) : L('Somebody is said to be here.', 'Någon ska finnas här.')}</span>`; }; }); }
      if (tab === 'post' && x('turn')) { const c = x('turn').firstChild.getContext('2d'); let n = (all ? 12 : D.cards) - 1, side = 1; const show = () => { (side ? back : jetty)(c, 600, 400, n); x('say').textContent = side ? '' : L(`Card ${n + 1}. A jetty.`, `Kort ${n + 1}. En brygga.`); x('turn').setAttribute('aria-label', side ? POST[n][i] : L('A jetty', 'En brygga')); el.querySelectorAll('[data-p]').forEach(q => q.setAttribute('aria-pressed', +q.dataset.p === n)); }; x('turn').onclick = () => { side = 1 - side; snd('flyPage'); show(); }; el.querySelectorAll('[data-p]').forEach(q => q.onclick = () => { n = +q.dataset.p; snd('flyPage'); show(); }); show(); }
      if (tab === 'shelf') el.querySelectorAll('[data-w]').forEach(t => t.onclick = () => { if (!SPWear.put(t.dataset.w)) return; if (t.dataset.w && window.SPLoyal) SPLoyal.award('dress'); snd('flyDress'); el.querySelectorAll('[data-w]').forEach(o => o.setAttribute('aria-pressed', o === t)); G.wear(); });
    }
    return { on, card, gotCard, draw, errandLine, stats, dayNo, dayBest, send, shareText, _post: POST, _err: ERR, _medals: MEDALS, _orders: ORDERS, _weather: WEATHER, _trails: TRAILS, trail: () => AIR(B()).trail };
  }
  window.SPFlightBook = book;
})();
/* The game as it is opened: the cards, the pause, the folder, and what it tells the rest of the Institute (the streak, the medals, the scoreboard, the visitor counter).
   SPFlightShow(host, {sv, home, close, film})  ->  {stop}. Opened by SPFly.open in fly.js, on the website and in the app alike.
   What is saved: 'sp-fly' = {best, seen, book}. The names are new, so nothing from Catch the boxes is ever read or written here. */
(function () {
  const CSS = `
.spfly .fl-stage{position:absolute;inset:0;display:flex;justify-content:center;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;cursor:pointer;background:radial-gradient(90% 70% at 50% 60%,#2c1163,#0a0320)}
.spfly canvas{display:block;flex:none}.spfly.film .fl-stage{align-items:center}
.spfly .vh{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.spfly button{font:italic 800 16px Montserrat,sans-serif;color:#f3eefe;cursor:pointer;margin:0;text-shadow:none;text-align:center}
.spfly button:focus-visible{outline:3px solid #22e1ff;outline-offset:3px}
.spfly .fl-pz{position:absolute;top:calc(env(safe-area-inset-top,0px) + 8px);left:max(8px,calc(50% - var(--flw,100vw)/2 + 8px));width:46px;height:46px;padding:0;border-radius:50%;border:1.5px solid rgba(190,160,255,.4);background:rgba(13,4,36,.62);display:grid;place-items:center;z-index:3}
.spfly .fl-pz[hidden],.spfly .fl-cover[hidden]{display:none}
.spfly .fl-cover{position:absolute;inset:0;z-index:5;overflow:auto;overscroll-behavior:contain;display:flex;padding:calc(env(safe-area-inset-top,0px) + 16px) 16px calc(env(safe-area-inset-bottom,0px) + 16px);background:rgba(10,3,32,.5)}
.spfly .fl-card{margin:auto;width:100%;max-width:350px;box-sizing:border-box;text-align:center;background:rgba(18,6,48,.93);border:1px solid rgba(190,160,255,.35);border-radius:20px;padding:22px 18px 20px}
.spfly h1{font:italic 900 clamp(31px,9.6vw,40px)/1 Montserrat,sans-serif;letter-spacing:0;text-transform:none;margin:0 0 12px;background:linear-gradient(180deg,#fff 8%,#c3c9dd 44%,#565a78 52%,#aeb5cf 60%,#fff 96%);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 2px 0 #c4106c);padding:2px 0 4px;text-shadow:none}
.spfly h2{font:italic 900 28px/1.1 Montserrat,sans-serif;letter-spacing:0;text-transform:none;margin:0 0 4px;color:#ffd23f;text-shadow:none}
.spfly p{margin:0 0 14px;max-width:none}
.spfly .go{min-height:52px;padding:10px 30px;border-radius:99px;border:2px solid #ff2d9c;background:linear-gradient(180deg,#dc1482,#c40f6c);color:#fff;box-shadow:0 4px 0 #8a0f52;font-size:18px}
.spfly .go:active{transform:translateY(3px);box-shadow:0 1px 0 #8a0f52}
.spfly .row{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:12px 0 0}
.spfly .row button{flex:1 1 28%;min-height:44px;padding:4px 6px;font-size:14px;border-radius:12px;border:1.5px solid rgba(190,160,255,.4);background:#1d0d44}.spfly .row.two button{flex:1 1 0}
.spfly .foot{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:18px 0 0}
.spfly .foot button{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:44px;padding:4px 14px;border-radius:99px;border:1.5px solid rgba(190,160,255,.4);background:transparent;font-size:14px}
.spfly .snd .sndt{display:inline!important}
.spfly .er{margin:12px 0 0;padding:10px 12px;border-radius:12px;border:1.5px dashed rgba(255,210,63,.55);font-size:16px;line-height:1.35;text-align:left}.spfly .er b{color:#ffd23f}.spfly .er .ct{color:#9df3ff;white-space:nowrap}.spfly .er .st{display:inline-block;border:2px solid #ff5cb2;color:#ff5cb2;border-radius:6px;padding:0 7px;font:italic 900 13px/1.6 Montserrat,sans-serif;rotate:-5deg}
.spfly .tabs{display:flex;gap:4px;margin:8px 0 12px}.spfly .tabs button{flex:1 1 auto;min-width:0;min-height:44px;padding:2px 1px;border-radius:12px;border:1.5px solid rgba(190,160,255,.4);background:#1d0d44;font-size:14px}.spfly .tabs button[aria-pressed=true]{background:#c40f6c;border-color:#ff5cb2}
.spfly .fl-card.wide{max-width:430px;padding:18px 14px 16px}.spfly .sheet{background:rgba(255,255,255,.07);border-radius:14px;padding:12px 12px 14px;margin:0 0 12px}.spfly .sheet p{margin:4px 0 10px}.spfly .sheet .row{margin:0}.spfly .go.sm{min-height:46px;padding:6px 26px;font-size:17px}
.spfly .gh{min-height:44px;padding:4px 16px;border-radius:99px;border:1.5px solid rgba(190,160,255,.5);background:transparent;font-size:15px;margin:0 0 0 8px}.spfly .gh.cl{margin:16px 0 0}.spfly .ln{margin:10px 0;font-size:16px;line-height:1.35;min-height:2.7em;display:grid;align-content:center}
.spfly textarea{width:100%;box-sizing:border-box;margin:10px 0 0;border-radius:10px;border:1px solid #54389c;background:#12062f;color:#fff;font:500 16px Jost,sans-serif;padding:8px}
.spfly .wx{font:italic 900 26px/1.1 Montserrat,sans-serif;color:#c4ee62;margin:6px 0!important}.spfly .lad{display:flex;gap:4px;margin:0 0 8px!important}.spfly .lad i{flex:1;height:9px;border-radius:3px;background:#2b1d55;border:1px solid #54389c}.spfly .lad .on{background:#a9dc45;border-color:#efffa8}
.spfly .ord{list-style:none;margin:6px 0 0;padding:0;display:grid;gap:8px;text-align:left;font-size:16px;line-height:1.3}.spfly .ord li{padding:0 0 0 15px;position:relative}.spfly .ord li::before{content:'';position:absolute;left:0;top:.42em;width:7px;height:7px;background:#a9dc45}.spfly .ord .no{opacity:.75}.spfly .ord .no::before{background:#54389c}
.spfly .shp{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:8px 0 0}.spfly .shp button{min-height:84px;padding:6px 2px;border-radius:12px;border:1.5px solid rgba(190,160,255,.4);background:#1d0d44;display:grid;justify-items:center;gap:2px}.spfly .shp button[aria-pressed=true]{border-color:#c4ee62;background:#2b3a14}.spfly .shp button:disabled{opacity:.6}.spfly .shp canvas{width:44px;height:44px}.spfly .shp small{font-size:14px;line-height:1.15}
.spfly .grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.spfly .tile{display:flex;flex-direction:column;align-items:center;gap:4px;padding:5px 3px 6px;border-radius:12px;border:1.5px solid rgba(190,160,255,.3);background:#1a0a40;min-width:0;min-height:0}.spfly .tile canvas{width:100%;border-radius:9px}.spfly .tile small{font:500 14px/1.2 Jost,sans-serif;overflow-wrap:anywhere}.spfly .tile.on,.spfly .tile[aria-pressed=true]{border-color:#22e1ff;background:#123a5c}.spfly .tile:disabled{opacity:.62}
.spfly .ro{position:relative;width:78%;margin:12px 0 2px}.spfly .ro img{display:block;width:100%}.spfly .ro .o{position:absolute}.spfly .tile:disabled .ro img{filter:brightness(.35)}
.spfly .pc{width:100%;padding:0;border:0;background:none}.spfly .pc canvas{width:100%;border-radius:8px;box-shadow:0 6px 18px rgba(0,0,0,.5)}.spfly .nums{display:grid;grid-template-columns:repeat(6,1fr);gap:6px}.spfly .nums button{min-height:44px;padding:0;border-radius:10px;border:1.5px solid rgba(190,160,255,.4);background:#1d0d44}.spfly .nums button:disabled{opacity:.35}.spfly .nums button[aria-pressed=true]{border-color:#22e1ff;background:#123a5c}
.spfly .medals{display:grid;gap:8px;margin:14px 0 0;text-align:left}.spfly .medals div{display:flex;gap:12px;align-items:center;background:rgba(255,255,255,.06);border-radius:12px;padding:8px 10px;font-size:16px;line-height:1.3}.spfly .medals svg{flex:none}.spfly .medals b{color:#ffd23f}.spfly .medals .no{color:#b9a9e0}.spfly .medals .no b{color:#cbbdf0}`;
  const KEY = 'sp-fly', PICS = { roo: 'rooster-xl', foil: 'foil', rb: 'band/rikko-play', rh: 'band/rikko-head', ri: 'band/rikko-idle', rw: 'band/rikko-wave', sb: 'band/sinret-idle', sp: 'band/sinret-play', sw: 'band/sinret-wave', sh: 'band/sinret-head' };

  window.SPFlightShow = function (host, o) {
    const sv = !!o.sv, L = (a, b) => sv ? b : a, film = o.film || null, snd = n => { if (window.SPSound) SPSound.play(n); }, Y = window.SPLoyal;
    if (!document.getElementById('spfly-css')) { const s = document.createElement('style'); s.id = 'spfly-css'; s.textContent = CSS; document.head.appendChild(s); }
    let mem = {}; try { mem = JSON.parse(localStorage.getItem(KEY) || 'null') || {}; } catch (e) {}
    const get = (k, d) => k in mem ? mem[k] : d, set = (k, v) => { mem[k] = v; try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) {} };
    host.classList.toggle('film', !!film);
    host.innerHTML = `<div class="fl-stage"></div><button class="fl-pz" type="button" aria-label="${L('Pause and folder', 'Paus och mapp')}" hidden><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><rect x="3" y="2" width="4" height="14" rx="1.2" fill="#fff"/><rect x="11" y="2" width="4" height="14" rx="1.2" fill="#fff"/></svg></button><div class="fl-cover" hidden><div class="fl-card"></div></div>`;
    const [stage, pz, cover] = host.children, box = cover.firstChild; let shown = 'start', behind = 'start', shut = null, over = false;
    // How many flights there are, and how far they get. Nothing about who.
    const count = (p, t) => { if (window.SPCount) SPCount('/fly/' + p, 'Low-Flying Rooster: ' + t); };
    const book = SPFlightBook({ sv, get, set, game: () => game, fly, close: () => card(behind) });
    function on(ev, x) {
      const out = book.on(ev, x);
      if (ev === 'flight') count('flight', 'a flight'); else if (ev === 'door' && !x.from) count('place/' + x.place, 'reached ' + x.place);
      else if (ev === 'end') { if (Y && x.n > 0) Y.mark('fly', { score: x.score }); if (x.best && !x.from && !x.day && window.SPScores) SPScores.submit('fly', x.score); }
      return out;
    }
    const img = {}; for (const k in PICS) img[k] = o.home + 'app/img/' + PICS[k] + '.webp';
    const game = SPFlight.start(stage, { sv, img, get, set, film, from: film ? film.from || 0 : 0, on: film ? null : on, card: film ? null : book.card, gotCard: book.gotCard, wear: () => window.SPWear ? SPWear.now() : '', dayBest: book.dayBest, today: book.dayNo, trail: book.trail, radio: () => !!(window.SPRadio && SPRadio.on), meter: window.SPFlyMeter,
      busy: () => !!shown || !!film, shown: () => !shown, sized: w => host.style.setProperty('--flw', w + 'px'), onPause: () => { if (!film) card('pause'); } });
    const down = () => game.mode === 'dead';
    function fly(n, d) { game.go(n, d); card(''); snd('flyDoor'); game.room(true); }
    function folder(tab) { if (shown !== 'folder') behind = shown; shown = 'folder'; cover.hidden = false; pz.hidden = true; box.classList.add('wide'); book.draw(box, tab || 'day'); cover.scrollTop = 0; if (!shut && window.SPBack) shut = SPBack.open(() => { shut = null; if (shown === 'folder') card(behind); }); }
    function card(kind) {
      if (over) return; if (shut) { const f = shut; shut = null; f(); } shown = kind; cover.hidden = !kind; pz.hidden = !!kind || !!film; box.classList.remove('wide'); if (!kind) { stage.querySelector('canvas').focus({ preventScroll: true }); return; } cover.scrollTop = 0; const day = game.day, best = get('best', 0);
      box.innerHTML = (kind === 'start' ? `<h1>${L('Low-Flying Rooster', 'Lågflygande tupp')}</h1><p>${L('It is 3:12 in the morning. Tuppen is going out. Nobody has asked where.', 'Klockan är 3.12 på natten. Tuppen går ut. Ingen har frågat vart.')}</p><p>${L('One tap is one puff. Officially it is the tail. A foil box on his head takes one bump.', 'Ett tryck är en puff. Officiellt är det stjärten. En folielåda på huvudet tål en smäll.')}</p><button class="go" data-b="go" type="button">${L('Open the door', 'Öppna dörren')}</button>`
        : down() ? `<h2>${L('On the ground', 'På marken')}</h2><p>${L('He is resting. The air is not.', 'Han vilar. Det gör inte luften.')}</p><button class="go" data-b="go" type="button">${L('Fly again', 'Flyg igen')}</button>`
        : `<h2>${L('Paused', 'Pausat')}</h2><p>${L('He is waiting.', 'Han väntar.')}</p><button class="go" data-b="go" type="button">${L('Carry on', 'Fortsätt')}</button>`)
        + `<div class="row two"><button type="button" data-b="folder">${L('The folder', 'Mappen')}</button><button type="button" data-b="day">${day ? L('Ordinary flight', 'Vanlig flygning') : L('Today’s flight', 'Dagens flygning')}</button></div>${book.errandLine()}<div class="foot"><button type="button" data-b="leave">${L('Leave', 'Gå hem')}</button>${best ? `<button type="button" data-b="share">${L('Share', 'Dela')}</button>` : ''}</div>`;
      const b = k => box.querySelector(`[data-b="${k}"]`); if (window.SPSound) SPSound.button(box.querySelector('.foot'), { sv, cls: 'snd' });
      const again = kind === 'pause' && down(); b('go').onclick = () => { if (again) { fly(game.from, game.day); return; } card(''); if (kind === 'start') { snd('flyDoor'); game.room(true); } }; b('folder').onclick = () => { snd('flyPage'); folder(); }; b('day').onclick = () => fly(0, day ? 0 : book.dayNo()); b('leave').onclick = () => o.close();
      if (best) b('share').onclick = e => book.send(e.currentTarget, L(`Tuppen went out at 3:12 and passed ${best} ${best === 1 ? 'gate' : 'gates'}. Nobody has asked where he was going.`, `Tuppen gick ut klockan 3.12 och passerade ${best} ${best === 1 ? 'grind' : 'grindar'}. Ingen har frågat vart han skulle.`));
      b('go').focus({ preventScroll: true });
    }
    for (const n of ['pointerdown', 'touchstart']) [pz, cover].forEach(e => e.addEventListener(n, x => x.stopPropagation(), { passive: true }));
    pz.onclick = () => { if (!game.pause()) card('pause'); };
    const esc = e => { if (e.key !== 'Escape') return; e.preventDefault(); if (shown === 'folder') card(behind); else if (!shown && !film && game.mode === 'fly') game.pause(); else o.close(); }; addEventListener('keydown', esc);
    game.ready.then(() => { if (over) return; if (film) { shown = ''; stage.addEventListener('click', () => o.close(), { once: true }); game.room(true); } else card('start'); });
    return { stop() { over = true; removeEventListener('keydown', esc); if (shut) { const f = shut; shut = null; f(); } game.stop(); }, game, book, folder, card };
  };
})();
