/* The Institute's sounds. Small synthesised blips, made in the browser (no files).
   Nothing plays until the visitor has tapped or pressed a key once. Off switch is remembered on the device ('sp-sound').
   SPSound.play(name, x)   names: tap, step, box, err, plonk, win, medal, chime, cluck, crow, feed, water, love, hate, gift, catch, egg, thud, ding, sad,
                           paper, stamp, whoosh (x: -1 left to 1 right), slow, level, roll, pop,
                           fart (a new one every time; x: a kind from FARTS, or nothing for any)
   SPSound.tune(id, {onNote, onEnd})  plays a short old Swedish tune, one call of onNote per note. Returns {stop}. Silent, but still timed, when sound is off.
   SPSound.tuneFor(date)              which tune belongs to a day: Christmas tunes at Christmas, the frogs at midsummer
   SPSound.button(parent, {sv, cls})  adds a Sound on/off button */
(function () {
  const KEY = 'sp-sound';
  let ctx = null, master = null, meter = null, unlocked = false;
  let on = true; try { on = localStorage.getItem(KEY) !== 'off'; } catch (e) {}
  function unlock() {
    unlocked = true;
    if (!ctx) {
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
      ctx = new A(); master = ctx.createGain(); master.gain.value = 0.22;
      const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.knee.value = 8; comp.ratio.value = 6;
      meter = ctx.createAnalyser(); meter.fftSize = 1024;
      master.connect(comp); comp.connect(ctx.destination); comp.connect(meter);
    }
    if (ctx.state === 'suspended') ctx.resume();
  }
  ['pointerdown', 'keydown', 'touchstart'].forEach(ev => addEventListener(ev, unlock, { capture: true, passive: true }));

  function tone(f, t0, dur, type, vol, f2, out) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t0);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol || 0.5, t0 + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(out || master); o.start(t0); o.stop(t0 + dur + 0.02);
  }
  // A burst of noise through a moving filter: paper, stamps, whooshes.
  function hiss(t0, dur, vol, f1, f2, q, shape, pan) {
    const n = Math.ceil(ctx.sampleRate * dur), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * shape(i / n);
    const s = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = b; bp.type = 'bandpass'; bp.Q.value = q; bp.frequency.setValueAtTime(f1, t0); bp.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
    g.gain.value = vol; s.connect(bp); bp.connect(g);
    if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); g.connect(p); p.connect(master); } else g.connect(master);
    s.start(t0);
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
    o.connect(a); a.connect(b); b.connect(g); g.connect(out || master); o.start(t0); lfo.start(t0); o.stop(t0 + 1.2); lfo.stop(t0 + 1.2);
  }
  // A chrome "ding": a bell made of a few bright partials.
  function ding(f, t0, dur, vol) { [1, 2.76, 5.4].forEach((m, i) => tone(f * m, t0, dur / (1 + i * 0.8), 'sine', (vol || 0.45) / (1 + i * 1.6))); }
  // A small rooster cluck: a filtered noise burst that drops in pitch.
  function cluck(t0, f) {
    const len = 0.09, b = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * len), ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const s = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = b; bp.type = 'bandpass'; bp.Q.value = 6; bp.frequency.setValueAtTime(f || 1400, t0); bp.frequency.exponentialRampToValueAtTime((f || 1400) * 0.55, t0 + len);
    g.gain.setValueAtTime(0.9, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + len);
    s.connect(bp); bp.connect(g); g.connect(master); s.start(t0);
    tone((f || 1400) * 0.42, t0, 0.07, 'triangle', 0.25, (f || 1400) * 0.28);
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
  const N = { C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99, C6: 1046.5, E6: 1318.5, G6: 1568, A5: 880, D6: 1174.7 };
  const S = {
    tap: t => tone(720, t, 0.05, 'sine', 0.25, 980),
    step: (t, x) => tone(420 + 520 * Math.min(1, x || 0), t, 0.045, 'triangle', 0.22),
    box: t => ding(N.E6, t, 0.35, 0.4),
    ding: t => { ding(N.G5, t, 0.3, 0.35); ding(N.C6, t + 0.07, 0.4, 0.35); },
    err: t => tone(150, t, 0.13, 'square', 0.12, 110),
    thud: t => { tone(110, t, 0.25, 'sine', 0.7, 45); tone(220, t, 0.08, 'square', 0.08, 90); },
    // Somebody has walked into a piano: a handful of the wrong keys at once.
    plonk: t => { const b = [82.4, 92.5, 103.8, 116.5][Math.floor(Math.random() * 4)]; [0, 1, 6, 11].forEach((k, i) => { const f = b * Math.pow(2, k / 12); tone(f, t + i * 0.012, 0.75, 'triangle', 0.32); tone(f * 2, t + i * 0.012, 0.35, 'sine', 0.12); }); },
    crash: t => { [65.4, 69.3, 98, 103.8, 155.6].forEach((f, i) => { tone(f, t + i * 0.01, 1.1, 'triangle', 0.32); tone(f * 3, t + i * 0.01, 0.3, 'square', 0.03); }); tone(110, t, 0.22, 'sine', 0.6, 45); },
    // Each box caught in a row is one note higher.
    catch: (t, x) => { const f = 523.25 * Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24][Math.min(10, Math.max(0, Math.round(x || 0)))] / 12); tone(f, t, 0.1, 'triangle', 0.32, f * 1.02); tone(f * 2, t + 0.015, 0.12, 'sine', 0.14); },
    crow: t => crow(t),
    fart: (t, x) => fart(t, x),
    paper: t => { hiss(t, 0.42, 1.5, 1500, 5200, 0.8, p => Math.sin(Math.PI * Math.min(1, p * 1.15)) * (Math.random() < 0.55 ? 1 : 0.25)); hiss(t + 0.4, 0.1, 0.8, 3200, 1200, 1, p => 1 - p); },
    stamp: t => { tone(120, t, 0.16, 'sine', 0.8, 48); hiss(t, 0.05, 1.4, 900, 300, 0.7, p => 1 - p); },
    whoosh: (t, x) => hiss(t, 0.2, 0.7, 420, 1300, 1.1, p => Math.sin(Math.PI * p), x),
    slow: t => { tone(660, t, 0.5, 'triangle', 0.28, 220); ding(N.E5, t + 0.32, 0.6, 0.28); },
    level: t => { [N.C5, N.D5, N.G5].forEach((f, i) => tone(f, t + i * 0.07, 0.16, 'triangle', 0.26)); },
    gift: t => { tone(180, t, 0.09, 'sine', 0.5, 90); [N.E5, N.A5, N.E6].forEach((f, i) => ding(f, t + 0.14 + i * 0.09, 0.5, 0.28)); },
    egg: t => { ding(N.C6, t, 0.3); ding(N.G6, t + 0.08, 0.5); },
    win: t => { [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => ding(f, t + i * 0.09, 0.5, 0.35)); cluck(t + 0.45, 1500); cluck(t + 0.58, 1250); },
    medal: t => { [N.G5, N.C6, N.E6, N.G6].forEach((f, i) => ding(f, t + i * 0.07, 0.6, 0.32)); for (let i = 0; i < 6; i++) tone(2600 + Math.random() * 1800, t + 0.32 + i * 0.05, 0.12, 'sine', 0.08); },
    chime: t => { ding(N.A5, t, 0.5, 0.3); ding(N.D6, t + 0.12, 0.6, 0.3); },
    sad: t => { tone(392, t, 0.25, 'triangle', 0.25, 370); tone(330, t + 0.22, 0.4, 'triangle', 0.25, 300); },
    cluck: t => { cluck(t, 1450); cluck(t + 0.12, 1200); },
    // A short drum roll on a foil box, getting louder: the moment before you choose.
    roll: t => { for (let i = 0; i < 14; i++) hiss(t + i * 0.042, 0.05, 0.18 + i * 0.022, 2400, 1500, 1.3, p => 1 - p); tone(150, t + 0.6, 0.16, 'sine', 0.5, 60); },
    // A lid flying off: a quick rising pop.
    pop: t => { tone(320, t, 0.09, 'triangle', 0.35, 920); hiss(t, 0.06, 0.4, 3000, 5200, 1, p => 1 - p); },
    feed: t => { tone(300, t, 0.07, 'triangle', 0.3, 220); tone(330, t + 0.09, 0.07, 'triangle', 0.3, 240); },
    water: t => { tone(500, t, 0.09, 'sine', 0.3, 1100); tone(650, t + 0.1, 0.08, 'sine', 0.22, 1300); },
    love: t => { tone(N.E5, t, 0.16, 'sine', 0.3); tone(N.A5, t + 0.12, 0.28, 'sine', 0.3); },
    hate: t => { tone(240, t, 0.14, 'sawtooth', 0.12, 180); cluck(t + 0.1, 900); }
  };
  function play(name, x) {
    if (!on || !unlocked || !ctx || !S[name]) return;
    if (ctx.state === 'suspended') ctx.resume();
    try { S[name](ctx.currentTime + 0.01, x); } catch (e) {}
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
    if (loud) {
      if (ctx.state === 'suspended') ctx.resume();
      bus = ctx.createGain(); bus.gain.value = 1; bus.connect(master);
      const t0 = ctx.currentTime + 0.06;
      p.notes.forEach(n => {
        const f = 440 * Math.pow(2, (n.midi + 12 - 69) / 12), t = t0 + n.at * beat, d = Math.min(1.1, n.len * beat * 0.95 + 0.08);
        tone(f, t, d, 'triangle', 0.36, 0, bus); tone(f * 2, t, d * 0.5, 'sine', 0.1, 0, bus); tone(f / 2, t, d * 0.8, 'sine', 0.12, 0, bus);
      });
      if (o.crow !== false) crow(t0 + p.beats * beat + 0.12, bus);
    }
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

  const btns = [];
  function label(b) {
    const sv = b._sv;
    const s = on ? (sv ? 'Ljud på' : 'Sound on') : (sv ? 'Ljud av' : 'Sound off');
    b.innerHTML = `<span aria-hidden="true">${on ? '🔊' : '🔇'}</span><span class="sndt">${s}</span>`;
    b.setAttribute('aria-label', s);
  }
  function set(v) { on = v; if (!v && playing) playing.stop(); try { localStorage.setItem(KEY, v ? 'on' : 'off'); } catch (e) {} btns.forEach(label); if (v) { unlock(); play('tap'); } }
  function button(parent, opt) {
    if (!parent) return null; opt = opt || {};
    if (!document.getElementById('snd-css')) { const st = document.createElement('style'); st.id = 'snd-css'; st.textContent = '.snd{cursor:pointer;gap:4px;white-space:nowrap}.snd .sndt{font-size:13px}@media(max-width:400px){.snd .sndt{display:none}}'; document.head.appendChild(st); }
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
  window.SPSound = { play, button, tune, tuneFor, tuneName: id => (TUNES[id] || TUNES.noak).slice(0, 2), _tunes: TUNES, _parse: parseTune, _farts: Object.keys(FARTS), _fart: fartWave, get on() { return on; }, get state() { return ctx ? ctx.state : 'none'; }, _peak: peak };
})();
