/* The Institute's sounds. Small synthesised blips, made in the browser (no files).
   Nothing plays until the visitor has tapped or pressed a key once. Off switch is remembered on the device ('sp-sound').
   SPSound.play(name, x)   names: tap, step, box, err, plonk, win, medal, chime, cluck, crow, feed, water, love, hate, gift, catch, egg, thud, ding, sad,
                           paper, stamp, whoosh (x: -1 left to 1 right), slow, level, roll, pop, crash, static (the radio being tuned in; x: how many seconds),
                           squeak (a wet sponge on chrome, x: 0 up, 1 down), shutter (the selfie cam), foil (a box being folded),
                           for the small scenes in Visit Tuppen: clank (his steel bowl, x: how hard), grain, peck (x: which one in the row), gulp, slide, pour, splash, shake,
                           gargle, blub, drip, duck (a rubber one), pat, rub, coo, whiff, boing, thunder, rain (x: seconds), scribble, slowcluck, slap, slurp, crunch, munch,
                           steam, jig, page, yawn, snore, flap, baa, moose
                           bell (a church bell at New Year, x: how hard)
                           fart (a new one every time; x: a kind from FARTS, or nothing for any)
   SPSound.tune(id, {onNote, onEnd})  plays a short old Swedish tune, one call of onNote per note. Returns {stop}. Silent, but still timed, when sound is off.
   SPSound.tuneFor(date)              which tune belongs to a day: Christmas tunes at Christmas, the frogs at midsummer
   SPSound.button(parent, {sv, cls})  adds a Sound on/off button
   Three rules for new sounds: 1. A phone's speaker plays next to nothing under 450 Hz, so a deep sound needs something higher in it too (see piano and thud).
   2. Loudness: a tap is a whisper, a care button is a voice, a medal is a small bell. Nothing is louder than the rooster himself.
   3. The good moments ring in a small room (AIR), the everyday ones do not. */
(function () {
  const KEY = 'sp-sound';
  let ctx = null, master = null, meter = null, room = null, send = null, unlocked = false, broken = 0, restAt = 0, restT = 0;
  let on = true; try { on = localStorage.getItem(KEY) !== 'off'; } catch (e) {}
  function unlock() {
    unlocked = true;
    if (!ctx) {
      const A = window.AudioContext || window.webkitAudioContext; if (!A || broken > 3) return;
      try {
        ctx = new A(); master = ctx.createGain(); master.gain.value = 0.22;
        const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.knee.value = 8; comp.ratio.value = 6;
        meter = ctx.createAnalyser(); meter.fftSize = 1024;
        master.connect(comp); comp.connect(ctx.destination); comp.connect(meter);
      } catch (e) { ctx = null; broken++; return; }           // no sound card, or somebody else has it: everything else still works
    }
    if (on) wake(4);
  }
  // The sound machinery sleeps when nothing has been heard for a while, which spares the battery, and wakes at the first touch.
  // A phone call can leave it 'interrupted' (iPhone) or 'suspended'; either way it is asked to start again.
  function wake(secs) {
    restAt = Math.max(restAt, Date.now() + secs * 1e3 + 8e3);
    if (ctx.state !== 'running') try { const p = ctx.resume(); if (p && p.catch) p.catch(() => {}); } catch (e) {}
    if (!restT) restT = setTimeout(rest, 9e3);
  }
  function rest() {
    restT = 0; const left = restAt - Date.now(); if (left > 0) { restT = setTimeout(rest, Math.min(left + 50, 2e4)); return; }
    if (ctx && ctx.state === 'running' && ctx.suspend) try { const p = ctx.suspend(); if (p && p.catch) p.catch(() => {}); } catch (e) {}
  }
  ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'].forEach(ev => addEventListener(ev, unlock, { capture: true, passive: true }));      // an iPhone only counts the moment the finger is lifted
  document.addEventListener('visibilitychange', () => { if (document.hidden && ctx) { restAt = Date.now() + 1500; clearTimeout(restT); restT = setTimeout(rest, 1600); } });

  // A small room with hard walls, made of fading noise. Sounds are sent into it through 'send'.
  function openRoom() {
    if (room || !ctx.createConvolver) return room;
    const rate = ctx.sampleRate, n = Math.ceil(rate * 1.15), b = ctx.createBuffer(2, n, rate);
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c); let low = 0;
      for (let i = 0; i < n; i++) { const t = i / rate, dark = 0.55 * Math.exp(-t * 3.4) + 0.06; low += (Math.random() * 2 - 1 - low) * dark; d[i] = t < 0.011 ? 0 : low * Math.exp(-t * 5.6); }
      [[0.013, 0.5], [0.021, -0.36], [0.034, 0.27], [0.047, -0.2]].forEach(([t, v], k) => { d[Math.floor(rate * (t + c * 0.0017 * (k + 1)))] += v; });
    }
    room = ctx.createConvolver(); room.buffer = b; const back = ctx.createGain(); back.gain.value = 0.9; room.connect(back); back.connect(master); return room;
  }
  const near = (x, a) => x * (1 + (Math.random() * 2 - 1) * a);        // nearly the same every time, like anything done by hand

  function tone(f, t0, dur, type, vol, f2, out) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t0);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol || 0.5, t0 + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(out || master); if (send && !out) g.connect(send); o.start(t0); o.stop(t0 + dur + 0.02);
  }
  // A burst of noise through a moving filter: paper, stamps, whooshes.
  function hiss(t0, dur, vol, f1, f2, q, shape, pan) {
    const n = Math.ceil(ctx.sampleRate * dur), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * shape(i / n);
    const s = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = b; bp.type = 'bandpass'; bp.Q.value = q; bp.frequency.setValueAtTime(f1, t0); bp.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
    g.gain.value = vol; s.connect(bp); bp.connect(g);
    if (send) g.connect(send);
    if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); g.connect(p); p.connect(master); } else g.connect(master);
    s.start(t0);
  }
  // One piano string: rich when the hammer hits, darker as it dies away. The higher parts are what a phone can play.
  let wire = null;
  function piano(f, t0, dur, vol) {
    if (!wire) { const n = 14, re = new Float32Array(n), im = new Float32Array(n); for (let k = 1; k < n; k++) im[k] = Math.pow(k, -0.85) * (k % 7 ? 1 : 0.2); wire = ctx.createPeriodicWave(re, im); }
    const g = ctx.createGain(), lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 0.4; lp.frequency.setValueAtTime(Math.min(9000, f * 16), t0); lp.frequency.exponentialRampToValueAtTime(Math.max(500, f * 3.5), t0 + dur * 0.7);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.004); g.gain.exponentialRampToValueAtTime(vol * 0.35, t0 + dur * 0.25); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    [-3, 3].forEach(c => { const o = ctx.createOscillator(); o.setPeriodicWave(wire); o.frequency.value = f; o.detune.value = c; o.connect(lp); o.start(t0); o.stop(t0 + dur + 0.02); });
    lp.connect(g); g.connect(master); if (send) g.connect(send);
  }
  // Kuckeliku: one throaty voice that says ku, cke, li, kuuu.
  function crow(t0, out) {
    const o = ctx.createOscillator(), g = ctx.createGain(), a = ctx.createBiquadFilter(), b = ctx.createBiquadFilter(), lfo = ctx.createOscillator(), lg = ctx.createGain();
    o.type = 'sawtooth'; a.type = 'bandpass'; a.frequency.value = 1500; a.Q.value = 1.6; b.type = 'peaking'; b.frequency.value = 2700; b.Q.value = 2; b.gain.value = 9;
    g.gain.setValueAtTime(0.0001, t0);
    [[0, 0.11, 560, 690, 0.45], [0.15, 0.08, 760, 740, 0.4], [0.27, 0.1, 860, 900, 0.5], [0.41, 0.72, 960, 1130, 0.6]].forEach(([at, len, f1, f2, v]) => {
      const t = t0 + at; o.frequency.setValueAtTime(f1, t); o.frequency.linearRampToValueAtTime(f2, t + len * 0.45);
      if (len > 0.5) o.frequency.exponentialRampToValueAtTime(610, t + len);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.025); g.gain.setValueAtTime(v, t + len * 0.6); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    });
    lfo.frequency.value = 26; lg.gain.setValueAtTime(8, t0); lg.gain.linearRampToValueAtTime(34, t0 + 1.1); lfo.connect(lg); lg.connect(o.frequency);
    o.connect(a); a.connect(b); b.connect(g); g.connect(out || master); if (send && !out) g.connect(send); o.start(t0); lfo.start(t0); o.stop(t0 + 1.2); lfo.stop(t0 + 1.2);
  }
  // A chrome "ding": a bell made of a few bright partials.
  function ding(f, t0, dur, vol) { [1, 2.76, 5.4].forEach((m, i) => tone(f * m, t0, dur / (1 + i * 0.8), 'sine', (vol || 0.45) / (1 + i * 1.6))); }
  // A small rooster cluck: a filtered noise burst that drops in pitch.
  function cluck(t0, f, v) {
    v = v || 1; const len = 0.09, b = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * len), ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const s = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = b; bp.type = 'bandpass'; bp.Q.value = 6; bp.frequency.setValueAtTime(f || 1400, t0); bp.frequency.exponentialRampToValueAtTime((f || 1400) * 0.55, t0 + len);
    g.gain.setValueAtTime(0.9 * v, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + len);
    s.connect(bp); bp.connect(g); g.connect(master); if (send) g.connect(send); s.start(t0);
    tone((f || 1400) * 0.42, t0, 0.07, 'triangle', 0.25 * v, (f || 1400) * 0.28); if (v > 1) tone((f || 1400) * 0.84, t0, 0.05, 'triangle', 0.09 * v, (f || 1400) * 0.56);
  }
  // ---- Tuppen lets one go. Every one is built from scratch, so no two are the same: a flapping pulse with a wandering pitch, through a small box.
  // kinds: [chance, shortest, longest (seconds), lowest, highest pitch, pitch at the end (times the start), flutter, wetness, gaps]
  const FARTS = {
    parp: [4, 0.28, 0.6, 85, 135, 0.72, 0.1, 0.12, 0],
    ripper: [3, 0.9, 1.7, 62, 95, 0.8, 0.22, 0.2, 0],
    squeak: [3, 0.25, 0.75, 230, 400, 1.45, 0.07, 0.05, 0],
    putter: [3, 0.7, 1.3, 75, 120, 0.85, 0.16, 0.15, 1],
    wet: [2, 0.5, 1.1, 58, 90, 0.9, 0.38, 0.55, 0],
    question: [2, 0.45, 0.8, 80, 120, 2.1, 0.09, 0.1, 0],
    pip: [2, 0.09, 0.16, 150, 260, 0.8, 0.05, 0.08, 0]
  };
  function fartKind() { const k = Object.keys(FARTS); let n = Math.random() * k.reduce((a, x) => a + FARTS[x][0], 0); return k.find(x => (n -= FARTS[x][0]) < 0) || 'parp'; }
  function fartWave(rate, kind) {
    const [, d1, d2, f1, f2, end, flut, wet, gaps] = FARTS[kind] || FARTS.parp, R = (a, b) => a + Math.random() * (b - a);
    const dur = R(d1, d2), n = Math.ceil(rate * (dur + 0.06)), out = new Float32Array(n), base = R(f1, f2), last = end * R(0.88, 1.12), bump = R(-0.12, 0.2);
    // Two hollow notes give it a body that a phone's small speaker can still play.
    const res = [[R(300, 460), 3, 1], [R(780, 1250), 4, 0.6], [R(1900, 2600), 3, 0.22]].map(([f, q, g]) => { const w = 2 * Math.PI * f / rate, a = Math.sin(w) / (2 * q); return { b: a / (1 + a), a1: -2 * Math.cos(w) / (1 + a), a2: (1 - a) / (1 + a), g, x1: 0, x2: 0, y1: 0, y2: 0 }; });
    const gap = R(6, 11), gapAt = R(0, 6), sag = R(0.3, 0.6);
    let ph = 0, wob = 0, aim = 0, amp = 1, open = R(0.3, 0.45), top = 0;
    for (let i = 0; i < n; i++) {
      const t = i / rate, p = Math.min(1, t / dur);
      wob += (aim - wob) * 0.004;
      ph += base * Math.pow(last, p) * (1 + bump * Math.sin(Math.PI * p)) * (1 + wob) / rate;
      if (ph >= 1) { ph -= 1; aim = R(-flut, flut); amp = R(1 - flut * 1.6, 1); open = R(0.28, 0.48); }     // each flap is a little different
      let v = ph < open ? Math.sin(Math.PI * ph / open) * amp * (1 + wet * R(-1.6, 1.6)) : -0.12;
      if (gaps) v *= Math.sin(2 * Math.PI * gap * (1 - sag * p * 0.5) * t + gapAt) > -0.25 ? 1 : 0.03;
      const env = Math.min(1, t / 0.012) * (p < 1 ? Math.min(1, (1 - p) / 0.14) : 0) * (1 - 0.3 * p);
      v *= env; let y = v * 0.25;
      for (const r of res) { const z = r.b * (v - r.x2) - r.a1 * r.y1 - r.a2 * r.y2; r.x2 = r.x1; r.x1 = v; r.y2 = r.y1; r.y1 = z; y += z * r.g; }
      out[i] = y = Math.tanh(y * 2.4); top = Math.max(top, Math.abs(y));
    }
    if (top) for (let i = 0; i < n; i++) out[i] /= top;
    return out;
  }
  function fart(t0, kind) {
    const w = fartWave(ctx.sampleRate, FARTS[kind] ? kind : fartKind()), b = ctx.createBuffer(1, w.length, ctx.sampleRate), s = ctx.createBufferSource(), g = ctx.createGain();
    b.getChannelData(0).set(w); s.buffer = b; g.gain.value = 0.7; s.connect(g); g.connect(master); s.start(t0);
  }
  // A wet sponge on chrome: it sticks and slips more than a thousand times a second, and the pitch slides with the hand. No two are the same.
  function squeakWave(rate, down) {
    const R = (a, b) => a + Math.random() * (b - a), dur = R(0.13, 0.2), n = Math.ceil(rate * (dur + 0.02)), out = new Float32Array(n), lo = R(980, 1180), hi = lo * R(1.45, 1.8), dip = R(0.35, 0.6);
    let ph = 0, wob = 0, aim = 0, next = 0, rough = 1, wet = 0, top = 0;
    for (let i = 0; i < n; i++) {
      const t = i / rate, p = Math.min(1, t / dur), k = down ? 1 - p : p;
      if (t >= next) { next = t + R(0.004, 0.011); aim = R(-0.035, 0.035); rough = R(0.55, 1); }
      wob += (aim - wob) * 0.02; ph += (lo + (hi - lo) * Math.pow(k, 0.7)) * (1 + wob) / rate;
      const a = 2 * Math.PI * ph; wet += ((Math.random() * 2 - 1) - wet) * 0.6;
      const env = Math.min(1, t / 0.012) * (p < 1 ? Math.min(1, (1 - p) / 0.25) : 0) * (1 - 0.35 * Math.exp(-Math.pow((p - dip) / 0.08, 2)));
      out[i] = (Math.sin(a) + 0.5 * Math.sin(2 * a + 0.4) + 0.22 * Math.sin(3 * a) + 0.1 * Math.sin(4 * a)) * env * (0.7 + 0.3 * rough) + wet * 0.16 * env;
      top = Math.max(top, Math.abs(out[i]));
    }
    if (top) for (let i = 0; i < n; i++) out[i] /= top;
    return out;
  }
  function squeak(t0, down) {
    const w = squeakWave(ctx.sampleRate, down), b = ctx.createBuffer(1, w.length, ctx.sampleRate), s = ctx.createBufferSource(), g = ctx.createGain();
    b.getChannelData(0).set(w); s.buffer = b; g.gain.value = near(0.42, 0.15); s.connect(g); g.connect(master); if (send) g.connect(send); s.start(t0);
  }
  // A voice from an animal with a nose: a buzz through two hollow notes, with a wobble in it. f: [seconds, pitch] in turn.
  function voice(t0, f, vol, a, b, wob, deep, type) {
    const o = ctx.createOscillator(), g = ctx.createGain(), p = ctx.createBiquadFilter(), k = ctx.createBiquadFilter(), l = ctx.createOscillator(), lg = ctx.createGain(), end = f[f.length - 1][0];
    o.type = type || 'sawtooth'; p.type = 'bandpass'; p.frequency.value = a; p.Q.value = 1.4; k.type = 'peaking'; k.frequency.value = b; k.Q.value = 2; k.gain.value = 9;
    f.forEach(([at, hz], i) => i ? o.frequency.linearRampToValueAtTime(hz, t0 + at) : o.frequency.setValueAtTime(hz, t0));
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + Math.min(0.06, end * 0.2)); g.gain.setValueAtTime(vol, t0 + end * 0.7); g.gain.exponentialRampToValueAtTime(0.0001, t0 + end);
    l.frequency.value = wob || 5; lg.gain.value = deep || 0; l.connect(lg); lg.connect(o.frequency);
    o.connect(p); p.connect(k); k.connect(g); g.connect(master); if (send) g.connect(send); o.start(t0); l.start(t0); o.stop(t0 + end + 0.02); l.stop(t0 + end + 0.02);
  }
  const drop = (t, f, v) => tone(near(f, 0.08), t, 0.07, 'sine', v, f * 2.1);
  const N = { C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99, C6: 1046.5, E6: 1318.5, G6: 1568, A5: 880, D6: 1174.7 };
  const S = {
    tap: t => tone(near(720, 0.03), t, 0.055, 'sine', 0.55, 980),
    step: (t, x) => { const f = near(420 + 520 * Math.min(1, x || 0), 0.008); tone(f, t, 0.06, 'triangle', 0.7); tone(f * 2, t, 0.035, 'sine', 0.24); },
    box: t => ding(N.E6, t, 0.35, 0.4),
    // A church bell some way off, for the turn of the year: the hum, the third that is a little sad, and the parts a phone can play. x: how hard.
    bell: (t, x) => { const v = 0.5 + 0.5 * Math.min(1, x === undefined ? 0.6 : x); [[0.5, 0.3, 2.4], [1, 0.34, 2], [1.19, 0.2, 1.5], [1.5, 0.13, 1.2], [2, 0.24, 1.1], [2.67, 0.1, 0.7], [4.1, 0.06, 0.4]].forEach(([m, g, d]) => tone(523.25 * m, t, d * (0.6 + 0.4 * v), 'sine', g * v)); },
    ding: t => { ding(N.G5, t, 0.3, 0.35); ding(N.C6, t + 0.07, 0.4, 0.35); },
    // No: two dull knocks, going down.
    err: t => { [[233, 0], [175, 0.09]].forEach(([f, at]) => { tone(f, t + at, 0.12, 'square', 0.17, f * 0.86); tone(f * 3, t + at, 0.08, 'triangle', 0.32, f * 2.5); }); },
    // A piano that landed beside you: the floor, the wood, and the strings complaining.
    thud: t => { tone(110, t, 0.25, 'sine', 0.7, 45); hiss(t, 0.07, 0.9, 900, 380, 0.9, p => Math.pow(1 - p, 2)); [147, 208, 294].forEach(f => piano(near(f, 0.03), t + 0.006, 0.34, 0.16)); },
    // Somebody has walked into a piano: a handful of the wrong keys at once.
    plonk: t => { const b = [98, 110, 123.5, 138.6][Math.floor(Math.random() * 4)]; [0, 1, 6, 11, 18].forEach((k, i) => piano(b * Math.pow(2, k / 12), t + i * 0.011, 0.85, 0.24 - i * 0.02)); hiss(t, 0.02, 0.5, 2600, 1800, 1, p => 1 - p); },
    // A piano on the head: every register at once, a crack of wood, and strings that go on ringing.
    crash: t => { [65.4, 69.3, 98, 103.8, 155.6, 233.1, 311.1, 466.2, 659.3].forEach((f, i) => piano(f, t + i * 0.007, 1.3 - i * 0.07, 0.2 - i * 0.009)); tone(110, t, 0.22, 'sine', 0.6, 45); hiss(t, 0.09, 1.5, 1900, 500, 0.7, p => Math.pow(1 - p, 2)); [1244.5, 1760, 2349.3].forEach((f, i) => tone(near(f, 0.02), t + 0.05 + i * 0.06, 0.7, 'sine', 0.07)); },
    // Each box caught in a row is one note higher.
    catch: (t, x) => { const f = 523.25 * Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24][Math.min(10, Math.max(0, Math.round(x || 0)))] / 12); tone(f, t, 0.12, 'triangle', 0.62, f * 1.02); tone(f * 2, t + 0.012, 0.16, 'sine', 0.3); },
    crow: t => crow(t),
    squeak: (t, x) => squeak(t, x),
    fart: (t, x) => fart(t, x),
    paper: t => { hiss(t, 0.42, 0.72, 1500, 5200, 0.8, p => Math.sin(Math.PI * Math.min(1, p * 1.15)) * (Math.random() < 0.55 ? 1 : 0.25)); hiss(t + 0.4, 0.1, 0.42, 3200, 1200, 1, p => 1 - p); },
    // Wood on paper on a desk. The Institute likes this one.
    stamp: t => { tone(120, t, 0.16, 'sine', 0.8, 48); tone(330, t, 0.07, 'triangle', 0.4, 170); hiss(t, 0.05, 1.5, 1500, 500, 0.7, p => 1 - p); },
    whoosh: (t, x) => hiss(t, 0.2, 0.7, 420, 1300, 1.1, p => Math.sin(Math.PI * p), x),
    slow: t => { tone(660, t, 0.5, 'triangle', 0.28, 220); ding(N.E5, t + 0.32, 0.6, 0.28); },
    level: t => { [N.C5, N.D5, N.G5].forEach((f, i) => { tone(f, t + i * 0.07, 0.16, 'triangle', 0.3); tone(f * 2, t + i * 0.07, 0.1, 'sine', 0.08); }); },
    gift: t => { tone(180, t, 0.09, 'sine', 0.5, 90); [N.E5, N.A5, N.E6].forEach((f, i) => ding(f, t + 0.14 + i * 0.09, 0.5, 0.28)); },
    egg: t => { ding(N.C6, t, 0.3); ding(N.G6, t + 0.08, 0.5); },
    win: t => { [N.C5 / 2, N.E5 / 2, N.G5 / 2].forEach(f => tone(f, t + 0.27, 1.1, 'triangle', 0.1)); [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => ding(f, t + i * 0.09, 0.5 + i * 0.12, 0.33)); cluck(t + 0.45, 1500); cluck(t + 0.58, 1250); },
    medal: t => { [N.G5, N.C6, N.E6, N.G6].forEach((f, i) => ding(f, t + i * 0.07, 0.6 + i * 0.1, 0.3)); for (let i = 0; i < 7; i++) tone(2600 + Math.random() * 1800, t + 0.32 + i * 0.055, 0.14, 'sine', 0.08); },
    chime: t => { ding(N.A5, t, 0.5, 0.3); ding(N.D6, t + 0.12, 0.6, 0.3); },
    sad: t => { [[392, 0, 0.25, 370], [330, 0.22, 0.45, 300]].forEach(([f, at, d, to]) => { tone(f, t + at, d, 'triangle', 0.25, to); tone(f * 2, t + at, d * 0.8, 'sine', 0.13, to * 2); }); },
    cluck: t => { const f = near(1450, 0.07); cluck(t, f, 2.9); cluck(t + near(0.12, 0.12), f * 0.83, 2.4); },
    // A short drum roll on a foil box, getting louder: the moment before you choose.
    roll: t => { for (let i = 0; i < 14; i++) hiss(t + i * 0.042, 0.05, 0.18 + i * 0.022, 2400, 1500, 1.3, p => 1 - p); tone(150, t + 0.6, 0.16, 'sine', 0.5, 60); tone(420, t + 0.6, 0.07, 'triangle', 0.2, 240); },
    // A lid flying off: a quick rising pop.
    pop: t => { tone(near(320, 0.05), t, 0.09, 'triangle', 0.6, 920); hiss(t, 0.06, 0.7, 3000, 5200, 1, p => 1 - p); },
    // A camera with moving parts: the shutter opens, the shutter closes, and the film thinks about it.
    shutter: t => { hiss(t, 0.022, 1.7, 4200, 2300, 0.9, p => Math.pow(1 - p, 1.5)); tone(1850, t, 0.02, 'square', 0.13, 900); hiss(t + 0.075, 0.034, 1.35, 2900, 1500, 0.9, p => Math.pow(1 - p, 1.6)); tone(1180, t + 0.075, 0.028, 'square', 0.12, 620); hiss(t + 0.14, 0.05, 0.28, 5200, 3800, 1.4, p => 1 - p); },
    // Foil being folded round something: a handful of small cracks, never the same twice.
    foil: t => { for (let i = 0; i < 11; i++) hiss(t + i * 0.024 + Math.random() * 0.018, 0.012 + Math.random() * 0.024, 0.28 + Math.random() * 0.62, near(5200, 0.35), near(3600, 0.3), 2.2, p => Math.pow(1 - p, 2)); },
    // A beak in a bowl, twice.
    feed: t => { [0, near(0.1, 0.1)].forEach((at, i) => { const f = near(330, 0.05); tone(f, t + at, 0.07, 'triangle', 0.42, f * 0.72); tone(f * 4.1, t + at, 0.09, 'sine', 0.16 - i * 0.04); hiss(t + at, 0.02, 0.5, 2600, 1500, 1, p => 1 - p); }); },
    water: t => { tone(near(500, 0.05), t, 0.09, 'sine', 0.48, 1100); tone(near(650, 0.05), t + 0.1, 0.08, 'sine', 0.36, 1300); tone(near(880, 0.06), t + 0.19, 0.05, 'sine', 0.16, 1700); },
    love: t => { tone(N.E5, t, 0.16, 'sine', 0.3); tone(N.A5, t + 0.12, 0.28, 'sine', 0.3); },
    hate: t => { tone(240, t, 0.18, 'sawtooth', 0.24, 180); tone(720, t, 0.13, 'triangle', 0.26, 540); cluck(t + 0.1, near(900, 0.06), 2.4); },
    // ---- Small scenes. Things you can recognise with your eyes shut, and all of them quieter than he is.
    clank: (t, x) => { const v = x == null ? 1 : x; [1, 1.52, 2.31, 3.47].forEach((m, i) => tone(near(870, 0.02) * m, t, 0.34 / (1 + i * 0.5), 'sine', 0.26 * v / (1 + i * 0.6))); hiss(t, 0.02, 0.8 * v, 3200, 2000, 1, p => 1 - p); if (v > 0.6) [0.09, 0.15, 0.19].forEach((at, i) => tone(near(1320, 0.02), t + at, 0.06, 'sine', 0.13 * v / (1 + i))); },
    grain: t => { for (let i = 0; i < 22; i++) { const at = t + i * 0.021 + Math.random() * 0.012, v = Math.sin(Math.PI * (i + 1) / 23); hiss(at, 0.016, 0.75 * v, near(4200, 0.25), 2600, 2, p => 1 - p); if (i % 3 === 0) tone(near(2300, 0.2), at, 0.03, 'sine', 0.09 * v); } },
    peck: (t, x) => { const f = near(330 + 22 * (x || 0), 0.05); tone(f, t, 0.07, 'triangle', 0.75, f * 0.72); tone(f * 4.1, t, 0.09, 'sine', 0.3); hiss(t, 0.02, 1.4, 2600, 1500, 1, p => 1 - p); },
    gulp: t => { tone(360, t, 0.09, 'sine', 0.5, 170); tone(720, t, 0.07, 'triangle', 0.2, 330); tone(240, t + 0.1, 0.1, 'sine', 0.42, 620); tone(480, t + 0.1, 0.09, 'triangle', 0.16, 1180); },
    slide: t => { hiss(t, 0.24, 0.5, 1700, 2300, 2.6, p => Math.sin(Math.PI * p) * (0.6 + 0.4 * Math.sin(p * 90))); tone(610, t, 0.22, 'triangle', 0.09, 700); },
    pour: t => { hiss(t, 0.62, 0.42, 1300, 2600, 0.9, p => Math.min(1, p * 9) * (1 - p * p) * (0.7 + 0.3 * Math.sin(p * 70))); for (let i = 0; i < 9; i++) drop(t + 0.1 + i * 0.056, 520 + i * 45, 0.16); },
    splash: t => { hiss(t, 0.4, 1.1, 2600, 900, 0.6, p => Math.pow(1 - p, 1.7)); [0.1, 0.17, 0.23, 0.31, 0.4].forEach(at => drop(t + at, 700 + Math.random() * 700, 0.2)); },
    shake: t => { for (let i = 0; i < 11; i++) hiss(t + i * 0.062, 0.055, 0.62 * (1 - i / 15), i % 2 ? 1500 : 2200, i % 2 ? 2300 : 1400, 1.1, p => Math.sin(Math.PI * p)); },
    gargle: t => { const n = 12, tune = [523, 523, 587, 659, 587, 523]; for (let i = 0; i < n * 2; i++) { const f = tune[Math.floor(i / 4) % 6]; tone(near(f, 0.03), t + i * 0.052, 0.045, 'triangle', 0.3, f * 1.25); if (i % 2) hiss(t + i * 0.052, 0.03, 0.3, 1100, 1700, 2, p => Math.sin(Math.PI * p)); } },
    blub: t => { tone(230, t, 0.16, 'sine', 0.5, 760); tone(460, t, 0.13, 'triangle', 0.16, 1500); },
    drip: t => { drop(t, 1050, 0.32); tone(2300, t + 0.05, 0.12, 'sine', 0.06); },
    duck: t => { voice(t, [[0, 640], [0.05, 1080], [0.13, 900]], 0.5, 1900, 3000, 30, 12, 'square'); voice(t + 0.15, [[0, 620], [0.04, 800], [0.09, 520]], 0.3, 1700, 2800, 30, 10, 'square'); },
    pat: (t, x) => { const f = 210 + 25 * (x || 0); tone(f, t, 0.09, 'sine', 0.6, f * 0.6); tone(f * 2.6, t, 0.06, 'triangle', 0.34, f * 1.7); hiss(t, 0.06, 1.5, 1100, 600, 0.8, p => Math.pow(1 - p, 2)); },
    rub: t => hiss(t, 0.42, 0.44, 900, 1900, 0.8, p => Math.sin(Math.PI * p) * (0.75 + 0.25 * Math.random())),
    coo: t => { voice(t, [[0, 520], [0.12, 640], [0.3, 590], [0.52, 700], [0.7, 610]], 0.34, 900, 1500, 7, 14, 'triangle'); },
    whiff: t => hiss(t, 0.13, 0.55, 900, 2100, 1.2, p => Math.sin(Math.PI * p)),
    boing: t => { [0, 1, 2, 3, 4].forEach(i => { const f = 300 + i * 70; tone(f, t + i * 0.07, 0.085, 'triangle', 0.42 - i * 0.07, f * 1.7); }); },
    thunder: t => { hiss(t, 0.05, 1.4, 3800, 1500, 0.6, p => 1 - p); hiss(t + 0.03, 1.0, 1.1, 640, 260, 0.5, p => Math.pow(1 - p, 1.5) * (0.6 + 0.4 * Math.sin(p * 40 + Math.sin(p * 17) * 3))); tone(120, t + 0.02, 0.6, 'triangle', 0.45, 50); },
    rain: (t, x) => { const d = Math.max(0.4, Math.min(3, x || 1.4)); hiss(t, d, 0.17, 4200, 3600, 0.5, p => Math.min(1, p * 8) * Math.min(1, (1 - p) * 5)); for (let i = 0; i < d * 9; i++) drop(t + Math.random() * d, 1300 + Math.random() * 900, 0.05); },
    scribble: t => { for (let i = 0; i < 7; i++) hiss(t + i * 0.062, 0.05, 0.42, i % 2 ? 2600 : 3900, i % 2 ? 4100 : 2500, 2.2, p => Math.sin(Math.PI * p)); },
    slowcluck: t => { cluck(t, 820, 2.2); cluck(t + 0.42, 700, 2.2); },
    slap: t => { hiss(t, 0.045, 2.2, 1900, 700, 0.8, p => Math.pow(1 - p, 2)); tone(430, t, 0.05, 'triangle', 0.24, 260); },
    slurp: t => { hiss(t, 0.3, 0.6, 800, 3400, 3, p => Math.sin(Math.PI * Math.pow(p, 0.6)) * (0.55 + 0.45 * Math.sin(p * 120))); tone(380, t + 0.04, 0.26, 'sine', 0.2, 1250); },
    // Crispbread. The loudest thing there is in a Swedish kitchen.
    crunch: t => { for (let i = 0; i < 13; i++) hiss(t + Math.random() * 0.17, 0.018, 1.25 * (0.4 + Math.random() * 0.6), near(2700, 0.4), 1300, 1.2, p => 1 - p); tone(260, t, 0.05, 'square', 0.1, 170); },
    munch: t => { for (let i = 0; i < 6; i++) hiss(t + i * 0.022, 0.03, 0.95, near(1500, 0.3), 800, 1, p => 1 - p); tone(near(290, 0.05), t, 0.07, 'triangle', 0.26, 200); },
    steam: t => hiss(t, 0.5, 0.42, 5200, 3000, 1, p => Math.min(1, p * 8) * Math.pow(1 - p, 1.2)),
    // Eight steps of something like a polska. He would call it standing still.
    jig: t => { [N.G5, N.C6, N.E6, N.C6, N.D6, N.G5, N.C6].forEach((f, i) => { tone(f, t + i * 0.19, 0.16, 'triangle', 0.36); tone(f / 2, t + i * 0.19, 0.1, 'triangle', 0.14); if (i % 2) hiss(t + i * 0.19, 0.03, 0.4, 1800, 1100, 1, p => 1 - p); }); },
    page: t => hiss(t, 0.2, 0.55, 1800, 4600, 0.8, p => Math.sin(Math.PI * p) * (Math.random() < 0.6 ? 1 : 0.35)),
    yawn: t => { voice(t, [[0, 520], [0.18, 880], [0.4, 760], [0.72, 390]], 0.36, 1050, 1900, 6, 10); hiss(t + 0.1, 0.55, 0.16, 1500, 700, 0.8, p => Math.sin(Math.PI * p)); },
    snore: t => { for (let i = 0; i < 16; i++) tone(near(155, 0.05), t + i * 0.032, 0.03, 'sawtooth', 0.13 + 0.012 * i); hiss(t, 0.5, 0.36, 620, 1100, 2, p => Math.sin(Math.PI * p) * (0.4 + 0.6 * Math.abs(Math.sin(p * 50)))); tone(1500, t + 0.62, 0.42, 'sine', 0.1, 880); },
    flap: t => { hiss(t, 0.16, 0.6, 700, 1700, 0.8, p => Math.sin(Math.PI * p)); hiss(t + 0.17, 0.12, 0.45, 1300, 600, 0.8, p => 1 - p); },
    baa: t => { const f = near(430, 0.09); voice(t, [[0, f], [0.06, f * 1.12], [0.42, f * 0.92]], 0.3, 1200, 2100, 9, 30); },
    moose: t => voice(t, [[0, 205], [0.12, 262], [0.45, 235], [0.62, 160]], 0.46, 640, 1300, 5, 6),
    // Looking for the station: a sweep of noise, a whistle that slides past, a little crackle.
    static: (t, x) => { const d = Math.max(0.2, Math.min(1.2, x || 0.7)); hiss(t, d, 0.34, 700, 3400, 0.6, p => Math.sin(Math.PI * Math.pow(p, 0.7)) * (Math.random() < 0.86 ? 0.6 : 1.5)); tone(2300, t + d * 0.1, d * 0.42, 'sine', 0.05, 640); tone(520, t + d * 0.5, d * 0.4, 'sine', 0.045, 1500); }
  };
  // How much of each sound goes into the room. What is not here stays dry.
  const AIR = { box: 0.14, ding: 0.2, bell: 0.34, thud: 0.12, plonk: 0.3, crash: 0.34, catch: 0.1, crow: 0.3, stamp: 0.1, slow: 0.3, level: 0.24, gift: 0.26, egg: 0.32, win: 0.34, medal: 0.4, chime: 0.36, sad: 0.26, love: 0.22, pop: 0.08, squeak: 0.1, shutter: 0.08, clank: 0.18, thunder: 0.34, coo: 0.2, duck: 0.1, boing: 0.12, jig: 0.2, yawn: 0.2, baa: 0.24, moose: 0.3 };
  function air(x) { send = null; if (!x) return; try { if (openRoom()) { send = ctx.createGain(); send.gain.value = x; send.connect(room); } } catch (e) { send = null; } }
  function play(name, x) {
    if (!on || !unlocked || !ctx || !S[name] || document.hidden) return;                     // no clucking from inside a pocket
    const late = ctx.state === 'running' ? (QUICK[name] ? 0.002 : 0.01) : 0.06; wake(2);
    try { air(AIR[name]); S[name](ctx.currentTime + late, x); } catch (e) {} finally { send = null; }
  }

  // ---- Short old tunes for the end of the rooster's round. Every one is old enough to belong to everybody.
  // Checked note by note against published notation: FolkWiki and John Chambers' ABC collection (the frogs, Vem kan segla, Nu är det jul igen),
  // and the sources listed in kvotab's Swedish piano lessons (the rest). Only the tunes are used, never the words.
  // Notation: C D E from middle C; ' an octave up, a comma an octave down; # and b; R a rest; a number is beats, "." half as long again, "-" half, "=" a quarter.
  const TUNES = {
    grodorna: ['Små grodorna', 'The Little Frogs', 262, "G E. E- E G E. E- E G A G F E D2 R F D. D- D F D. D- D F G F E D C2"],
    noak: ['Gubben Noak', 'Old Man Noah', 150, 'C C C E D D D F E E D D C2'],
    blinka: ['Blinka lilla stjärna', 'Twinkle, Twinkle', 160, 'C C G G A A G2 F F E E D D C2'],
    segla: ['Vem kan segla förutan vind', 'Who Can Sail Without Wind', 330, "E2 F# G. F#- E B2 B B2 R C'2 D' E'. D'- C' B3 B2 R A2 A C'. B- A G2 G E2 R F#. F#- F# B,2 D# E3"],
    jakob: ['Broder Jakob', 'Brother John', 210, 'C D E C C D E C E F G2 E F G2 G- A- G- F- E C G- A- G- F- E C C G, C2 C G, C2'],
    raven: ['Räven raskar över isen', 'The Fox Hurries over the Ice', 160, "G- F- E- D- E- F- A G R G- F- E- D- E- F- A G R G- G- C'. G- G- G- C'. G- G- F- E F- D- D C"],
    juligen: ['Nu är det jul igen', 'Now It Is Christmas Again', 126, "F- F- F- C- A,- C- F- F- F- C- A,- C- F- E- F- G- A- Bb- C' C'2"],
    bjallerklang: ['Bjällerklang', 'Jingle Bells', 208, 'E E E2 E E E2 E G C. D- E4 F F F. F- F E E E- E- G G F D C2'],
    tomtegubbar: ['Hej tomtegubbar', 'Hey, Little Gnomes', 112, "C' G- A- G- F- E- F- G C'- C'- B- C'- D' C'- B- C' C'"],
    juleljus: ['Nu tändas tusen juleljus', 'A Thousand Christmas Candles', 176, "C A A G G F D C. C- D D G E C3 C C' C' Bb Bb A F D. D- E E G G F2"],
    lucia: ['Sankta Lucia', 'Saint Lucy', 160, "G G. C'- C'- B- B2 F F. A- A G2 E A. G- G- F#- F2 F E D A G2"],
    stilla: ['Stilla natt', 'Silent Night', 150, "G. A- G E3 G. A- G E3 D'2 D' B3 C'2 C' G3"],
    saliga: ['O du saliga', 'O Sanctissima', 184, "G2 A2 G. F- E F G2 A2 G. F- E F C' B A G C' A G F E2 D2 C2"]
  };
  const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function parseTune(str) {
    let at = 0; const out = [];
    str.trim().split(/\s+/).forEach(tok => {
      const m = /^([A-GR])([#b]?)(['\,]*)(\d?)([.\-=]?)$/.exec(tok); if (!m) throw new Error('note: ' + tok);
      const len = (m[4] ? +m[4] : 1) * ({ '.': 1.5, '-': 0.5, '=': 0.25 }[m[5]] || 1);
      if (m[1] !== 'R') out.push({ at, len, midi: 60 + SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12 * [...m[3]].reduce((n, c) => n + (c === "'" ? 1 : -1), 0) });
      at += len;
    });
    return { notes: out, beats: at };
  }
  function midsummerEve(y) { const d = new Date(y, 5, 19); while (d.getDay() !== 5) d.setDate(d.getDate() + 1); return d; }
  function tuneFor(d) {
    d = d || new Date();
    const m = d.getMonth() + 1, dd = d.getDate(), md = m * 100 + dd, ms = midsummerEve(d.getFullYear()), dn = Math.round((Date.UTC(d.getFullYear(), m - 1, dd)) / 864e5);
    if (md === 1213) return 'lucia'; if (md === 1224) return 'stilla'; if (md === 1225) return 'saliga';
    if (m === 12 || md <= 113) { const x = ['juligen', 'bjallerklang', 'tomtegubbar', 'raven', md > 1130 && md < 1224 ? 'juleljus' : 'juligen']; return x[dn % x.length]; }
    if (d >= ms && d - ms < 3 * 864e5) return 'grodorna';
    const x = ['noak', 'grodorna', 'blinka', 'segla', 'jakob', 'raven']; return x[dn % x.length];
  }
  let playing = null;
  const tell = v => { try { window.dispatchEvent(new CustomEvent('sp-tune', { detail: v })); } catch (e) {} };
  function tune(id, o) {
    o = o || {}; if (playing) playing.stop();
    const T = TUNES[id] || TUNES.noak, p = parseTune(T[3]), beat = 60 / T[2], timers = [], loud = on && unlocked && ctx;
    let bus = null, done = false;
    if (loud) try {
      wake(p.beats * beat + 3);
      bus = ctx.createGain(); bus.gain.value = 1; bus.connect(master); air(0.22); if (send) { bus.connect(send); send = null; }
      const t0 = ctx.currentTime + 0.06;
      // Played by a person: the first of a pair of notes leans a little, and no two are struck quite alike.
      p.notes.forEach(n => {
        const f = 440 * Math.pow(2, (n.midi + 12 - 69) / 12), t = t0 + n.at * beat, d = Math.min(1.1, n.len * beat * 0.95 + 0.08), v = near(n.at % 2 === 0 ? 1.04 : n.at % 1 === 0 ? 0.94 : 0.84, 0.04);
        tone(f, t, d, 'triangle', 0.36 * v, 0, bus); tone(f * 2, t, d * 0.5, 'sine', 0.1 * v, 0, bus); tone(f / 2, t, d * 0.8, 'sine', 0.12 * v, 0, bus);
      });
      if (o.crow !== false) crow(t0 + p.beats * beat + 0.12, bus);
    } catch (e) { bus = null; }
    tell(true);
    const me = {
      stop() { if (done) return; done = true; timers.forEach(clearTimeout); if (bus) { bus.gain.setTargetAtTime(0, ctx.currentTime, 0.04); const b = bus; setTimeout(() => b.disconnect(), 400); } if (playing === me) playing = null; tell(false); }
    };
    playing = me;
    const k = loud ? 1000 : 550;                               // with the sound off, the rooster simply walks a little faster
    p.notes.forEach((n, i) => timers.push(setTimeout(() => { if (!done && o.onNote) o.onNote(i, p.notes.length, n); }, 60 + n.at * beat * k)));
    timers.push(setTimeout(() => { if (!done && o.onEnd) o.onEnd(); }, 60 + p.beats * beat * k + 80));
    timers.push(setTimeout(() => me.stop(), 60 + p.beats * beat * k + (loud ? 1500 : 200)));
    return me;
  }

  // ---- Another file may bring its own sounds, so that the page does not carry them until they are wanted (the flying game does).
  // make(kit) returns {name: (t, x) => ...}; air says how much of each goes into the room; quick are the names that must answer a finger at once.
  const QUICK = {};
  function add(make, air2, quick) {
    Object.assign(S, make({ tone, hiss, piano, ding, cluck, voice, near, get ctx() { return ctx; }, get out() { return master; }, get send() { return send; } }));
    Object.assign(AIR, air2 || {}); (quick || []).forEach(n => { QUICK[n] = 1; });
  }

  const btns = [];
  function label(b) {
    const sv = b._sv;
    const s = on ? (sv ? 'Ljud på' : 'Sound on') : (sv ? 'Ljud av' : 'Sound off');
    b.innerHTML = `<svg class="sndi" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.2h3.6L12.4 5v14l-4.8-4.2H4z" fill="currentColor"/>${on ? '<path d="M15.4 8.8a4.6 4.6 0 0 1 0 6.4M18 6.2a8.2 8.2 0 0 1 0 11.6" fill="none" stroke="#22e1ff" stroke-width="2.1" stroke-linecap="round"/>' : '<path d="M16 9.4l5.2 5.2M21.200 9.4L16 14.600" fill="none" stroke="#ff5cb2" stroke-width="2.3" stroke-linecap="round"/>'}</svg><span class="sndt">${s}</span>`;
    b.setAttribute('aria-label', s);
  }
  // A small shake of the phone. It belongs to the sounds, so it stops with them.
  function buzz(x) { if (on && navigator.vibrate) try { navigator.vibrate(x); } catch (e) {} }
  // Off means quiet: the radio and the songs stop too. They carry on when the sound comes back, if this button was what stopped them.
  function set(v) { on = v; if (!v && playing) playing.stop(); if (window.SPRadio && SPRadio.sound) SPRadio.sound(v); try { localStorage.setItem(KEY, v ? 'on' : 'off'); } catch (e) {} btns.forEach(label); if (v) { unlock(); play('tap'); } }
  function button(parent, opt) {
    if (!parent) return null; opt = opt || {};
    if (!document.getElementById('snd-css')) { const st = document.createElement('style'); st.id = 'snd-css'; st.textContent = '.snd{cursor:pointer;gap:5px;white-space:nowrap}.snd .sndi{width:22px;height:22px;flex:none}.snd .sndt{font-size:13px}@media(max-width:400px){.snd .sndt{display:none}}'; document.head.appendChild(st); }
    const b = document.createElement('button'); b.type = 'button'; b.className = opt.cls || 'snd'; b.dataset.nosnd = '1'; b._sv = !!opt.sv;
    b.addEventListener('click', () => set(!on)); label(b); btns.push(b);
    if (opt.before) parent.insertBefore(b, opt.before); else parent.appendChild(b);
    return b;
  }
  // A soft tap for ordinary buttons. Games and the pet make their own sounds.
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('button, .btn, [role="button"]');
    if (!b || b.closest('[data-nosnd], .spp, .spr-b, .spr-cover, .roo, .bigroo, .sbox, .opts, .lbrow, .alm-tear')) return;
    play('tap');
  });
  // For checking: SPSound._peak(ms) listens for ms milliseconds and gives the loudest level heard (0 to 1).
  function peak(ms) { return new Promise(res => { if (!meter) return res(-1); const a = new Float32Array(meter.fftSize); let p = 0; const t = setInterval(() => { meter.getFloatTimeDomainData(a); for (const v of a) p = Math.max(p, Math.abs(v)); }, 10); setTimeout(() => { clearInterval(t); res(p); }, ms || 600); }); }
  window.SPSound = { play, buzz, add, button, tune, tuneFor, tuneName: id => (TUNES[id] || TUNES.noak).slice(0, 2), _names: Object.keys(S), _tunes: TUNES, _parse: parseTune, _farts: Object.keys(FARTS), _fart: fartWave, _squeak: squeakWave, get on() { return on; }, get state() { return ctx ? ctx.state : 'none'; }, _peak: peak };
})();
