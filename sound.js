/* The Institute's sounds. Small synthesised blips, made in the browser (no files).
   Nothing plays until the visitor has tapped or pressed a key once. Off switch is remembered on the device ('sp-sound').
   SPSound.play(name, x)   names: tap, step, box, err, win, medal, chime, cluck, feed, water, love, hate, catch, egg, thud, ding, sad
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

  function tone(f, t0, dur, type, vol, f2) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t0);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol || 0.5, t0 + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + dur + 0.02);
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
  const N = { C5: 523.25, E5: 659.25, G5: 783.99, C6: 1046.5, E6: 1318.5, G6: 1568, A5: 880, D6: 1174.7 };
  const S = {
    tap: t => tone(720, t, 0.05, 'sine', 0.25, 980),
    step: (t, x) => tone(420 + 520 * Math.min(1, x || 0), t, 0.045, 'triangle', 0.22),
    box: t => ding(N.E6, t, 0.35, 0.4),
    ding: t => { ding(N.G5, t, 0.3, 0.35); ding(N.C6, t + 0.07, 0.4, 0.35); },
    err: t => tone(150, t, 0.13, 'square', 0.12, 110),
    thud: t => { tone(110, t, 0.25, 'sine', 0.7, 45); tone(220, t, 0.08, 'square', 0.08, 90); },
    catch: t => tone(880, t, 0.08, 'sine', 0.3, 1320),
    egg: t => { ding(N.C6, t, 0.3); ding(N.G6, t + 0.08, 0.5); },
    win: t => { [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => ding(f, t + i * 0.09, 0.5, 0.35)); cluck(t + 0.45, 1500); cluck(t + 0.58, 1250); },
    medal: t => { [N.G5, N.C6, N.E6, N.G6].forEach((f, i) => ding(f, t + i * 0.07, 0.6, 0.32)); for (let i = 0; i < 6; i++) tone(2600 + Math.random() * 1800, t + 0.32 + i * 0.05, 0.12, 'sine', 0.08); },
    chime: t => { ding(N.A5, t, 0.5, 0.3); ding(N.D6, t + 0.12, 0.6, 0.3); },
    sad: t => { tone(392, t, 0.25, 'triangle', 0.25, 370); tone(330, t + 0.22, 0.4, 'triangle', 0.25, 300); },
    cluck: t => { cluck(t, 1450); cluck(t + 0.12, 1200); },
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
  const btns = [];
  function label(b) {
    const sv = b._sv;
    b.innerHTML = `<span aria-hidden="true">${on ? '🔊' : '🔇'}</span><span class="sndt">${on ? (sv ? 'Ljud på' : 'Sound on') : (sv ? 'Ljud av' : 'Sound off')}</span>`;
    b.setAttribute('aria-pressed', String(on));
    b.setAttribute('aria-label', sv ? 'Ljud' : 'Sound');
  }
  function set(v) { on = v; try { localStorage.setItem(KEY, v ? 'on' : 'off'); } catch (e) {} btns.forEach(label); if (v) { unlock(); play('tap'); } }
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
    if (!b || b.closest('[data-nosnd], .spp, .spr-b, .roo, .bigroo, .sbox, .opts, .lbrow')) return;
    play('tap');
  });
  // For checking: SPSound._peak(ms) listens for ms milliseconds and gives the loudest level heard (0 to 1).
  function peak(ms) { return new Promise(res => { if (!meter) return res(-1); const a = new Float32Array(meter.fftSize); let p = 0; const t = setInterval(() => { meter.getFloatTimeDomainData(a); for (const v of a) p = Math.max(p, Math.abs(v)); }, 10); setTimeout(() => { clearInterval(t); res(p); }, ms || 600); }); }
  window.SPSound = { play, button, get on() { return on; }, get state() { return ctx ? ctx.state : 'none'; }, _peak: peak };
})();
