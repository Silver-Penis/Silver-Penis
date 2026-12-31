/* The app's two arcade games: Catch the boxes, and Which box?
   Opened by the app page, which passes in E: {SV, L(en,sv), pick, esc, store, open(title) -> body element, hud(html), stop(fn), focus(el), hold(on), share(text, button)}.
   Best scores: 'sp.bestcatch' and 'sp.bestshell'. The scoring of both games is the same as it has always been. */
(function () {
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const play = (n, x) => { if (window.SPSound) SPSound.play(n, x); };
  let rimg = new Image(); rimg.src = 'img/rooster.png';
  // A picture that failed to load counts as complete but cannot be drawn (drawing it stops the game), so check it has a size.
  const rok = () => rimg.complete && rimg.naturalWidth > 0;
  const rretry = () => { if (rimg.complete && !rimg.naturalWidth) { const n = new Image(); n.src = 'img/rooster.png?r=' + Date.now(); n.onload = () => { rimg = n; }; } };
  // The foil box is a picture too: the one from the portrait department, with calmer creases. Until it has come, a flat one is drawn.
  const foil = new Image(); foil.src = 'img/foil.webp'; const fok = () => foil.complete && foil.naturalWidth > 0;
  // Rikko, Sinret, the box or Tuppen: whoever goes. They are all exactly as good at it. Somebody new stands first every day.
  const CREW = { r: { src: 'rikko-mini', h: 1.24, n: 'Rikko', face: [.2, .01, .6, .36] }, s: { src: 'sinret-mini', h: 1.02, n: 'Sinret', face: [.1, .02, .8, .42] }, b: { src: 'box', h: .8, n: '', face: [.05, .05, .9, .9] }, t: { n: 'Tuppen' } };
  let went = '';
  const crewImg = k => { const m = CREW[k]; if (m.src && !m.im) { m.im = new Image(); m.im.src = 'img/band/' + m.src + '.webp'; } return m.im; };
  const ready = im => im && im.complete && im.naturalWidth > 0;
  // If the picture never arrives, a plain rooster is drawn instead, so there is always something to steer.
  function roo(c, s) {
    c.fillStyle = '#e9eaf2'; c.beginPath(); c.ellipse(0, -s * .42, s * .3, s * .26, 0, 0, 7); c.fill();
    c.beginPath(); c.arc(-s * .2, -s * .72, s * .14, 0, 7); c.fill();
    c.fillStyle = '#ff2d9c'; c.beginPath(); c.arc(-s * .22, -s * .88, s * .07, 0, 7); c.arc(-s * .14, -s * .86, s * .06, 0, 7); c.fill();
    c.fillStyle = '#ffd23f'; c.beginPath(); c.moveTo(-s * .34, -s * .74); c.lineTo(-s * .46, -s * .7); c.lineTo(-s * .34, -s * .66); c.fill();
    c.fillStyle = '#1a1630'; c.beginPath(); c.arc(-s * .24, -s * .75, s * .025, 0, 7); c.fill();
    c.strokeStyle = '#ffd23f'; c.lineWidth = Math.max(1.5, s * .03); c.beginPath(); c.moveTo(-s * .06, -s * .18); c.lineTo(-s * .08, 0); c.moveTo(s * .08, -s * .18); c.lineTo(s * .1, 0); c.stroke();
    c.fillStyle = '#9a9cb3'; c.beginPath(); c.moveTo(s * .22, -s * .5); c.quadraticCurveTo(s * .5, -s * .85, s * .44, -s * .36); c.fill();
  }

  /* ---------------------------------------------------------------- GAME 1: Catch the boxes
     A tour of Sweden from below. Every city is a little faster than the last one. */
  const STOPS = [
    { at: 0, id: 'sthlm', n: 'Stockholm', sky: ['#0d0424', '#2f0c66', '#d0247f'], en: 'The pianos come from the fourth floor. Nobody knows why.', sv: 'Pianona kommer från fjärde våningen. Ingen vet varför.' },
    { at: 15, id: 'upps', n: 'Uppsala', sky: ['#120a33', '#43206f', '#e0694f'], en: 'The cathedral has two spires. Mind them both.', sv: 'Domkyrkan har två spiror. Akta båda.' },
    { at: 35, id: 'gbg', n: 'Göteborg', sky: ['#0a1230', '#1c3767', '#5b82ae'], en: 'It is raining. It is a friendly sort of rain.', sv: 'Det regnar. Det är ett trevligt regn.' },
    { at: 60, id: 'malmo', n: 'Malmö', sky: ['#0b1038', '#3a1f7a', '#f0a03c'], en: 'The tower is meant to be twisted. The pianos are not.', sv: 'Huset ska vara vridet. Det ska inte pianona.' },
    { at: 90, id: 'umea', n: 'Umeå', sky: ['#06182c', '#0f3b49', '#6fbfae'], en: 'The city of birches. Somebody says yes by breathing in.', sv: 'Björkarnas stad. Någon säger ja på inandning.' },
    { at: 125, id: 'kiruna', n: 'Kiruna', sky: ['#020617', '#0a1a38', '#164a58'], en: 'They moved the whole town. Nobody told the pianos.', sv: 'Hela staden har flyttats. Ingen sa till pianona.' },
    { at: 170, id: 'adl', n: 'Adelaide', sky: ['#2a0f4d', '#c03a5e', '#ffc93f'], en: 'The Institute cannot discuss why.', sv: 'Institutet kan inte kommentera varför.' },
    // For those who cannot stop. n: [the name on the sign, in English and in Swedish]; i: the same name inside a sentence.
    { at: 220, id: 'sea', n: ['The bottom of the sea', 'Havets botten'], i: ['the bottom of the sea', 'havets botten'], sky: ['#0b86a8', '#07466d', '#041a38'], en: 'The pianos float for a moment. Then they remember.', sv: 'Pianona flyter en stund. Sedan minns de.' },
    { at: 280, id: 'space', n: ['Space', 'Rymden'], i: ['space', 'rymden'], sky: ['#03010d', '#0d0433', '#34126e'], en: 'There is no down here. The pianos have chosen one.', sv: 'Det finns inget nedåt här. Pianona har valt ett.' },
    { at: 350, id: 'borl', n: 'Borlänge', sky: ['#141040', '#5a2f7a', '#ff9a4a'], en: 'Everybody who goes far enough ends up in Borlänge.', sv: 'Den som åker tillräckligt långt hamnar i Borlänge.' },
    { at: 430, id: 'sthlm', n: ['Stockholm, again', 'Stockholm, igen'], sky: ['#3a1a7a', '#ff5f9a', '#ffd9a0'], en: 'You are home. The pianos have moved up one floor.', sv: 'Du är hemma. Pianona har flyttat upp en våning.' }
  ];
  const stopFor = s => { let i = 0; while (i + 1 < STOPS.length && s >= STOPS[i + 1].at) i++; return i; };
  // The break that slows everything down follows the Swedish baking year.
  function fikaNow(d) {
    d = d || new Date(); const m = d.getMonth() + 1, dd = d.getDate(), E = window.SPDays && SPDays.easter(d.getFullYear());
    if (m === 12) return ['lussekatt', 'A saffron bun', 'En lussekatt'];
    if (E && m < 4 && d < new Date(E.getFullYear(), E.getMonth(), E.getDate() - 46)) return ['semla', 'A semla', 'En semla'];
    if (m === 3 && dd >= 18 && dd <= 31) return ['vaffla', 'A waffle', 'En våffla'];
    if (m >= 6 && m <= 8) return ['tarta', 'Strawberry cake', 'Jordgubbstårta'];
    return ['bulle', 'A cinnamon bun', 'En kanelbulle'];
  }

  function scenery(c, W, H, G, stop) {
    const X = x => x * W / 390, u = Math.min(W / 390, 1.6), rnd = (n => () => (n = (n * 16807) % 2147483647) / 2147483647)(stop.id.length * 7919 + stop.at + 11);
    const g = c.createLinearGradient(0, 0, 0, G); g.addColorStop(0, stop.sky[0]); g.addColorStop(.58, stop.sky[1]); g.addColorStop(1, stop.sky[2]);
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    const deep = stop.id === 'sea', far = stop.id === 'space';
    if (stop.id !== 'gbg' && !deep) for (let i = 0; i < (far ? 150 : 70); i++) { c.fillStyle = `rgba(255,255,255,${(.15 + rnd() * .55).toFixed(2)})`; const r = rnd() < .12 ? 1.5 : .8; c.beginPath(); c.arc(rnd() * W, rnd() * G * (far ? .96 : .72), r, 0, 7); c.fill(); }
    if (stop.id === 'sthlm' || stop.id === 'adl') { // the band's own striped sun
      const R = stop.id === 'adl' ? 78 * u : 56 * u, sx = X(stop.id === 'adl' ? 120 : 292), sy = G - 34 * u, sg = c.createLinearGradient(0, sy - R, 0, sy + R); sg.addColorStop(0, '#ffe46b'); sg.addColorStop(1, '#ff2d9c');
      c.save(); c.beginPath(); c.arc(sx, sy, R, 0, 7); c.clip(); c.globalAlpha = .85; c.fillStyle = sg; c.fillRect(sx - R, sy - R, R * 2, R * 2); c.globalAlpha = 1; c.fillStyle = stop.sky[2]; for (let k = 0; k < 6; k++) c.fillRect(sx - R, sy - R * .1 + k * R * .19, R * 2, 1.5 + k * 1.1); c.restore();
    } else if (stop.id !== 'gbg' && !deep && !far) { c.fillStyle = '#f7f1d6'; c.beginPath(); const my = Math.max(64, G - 235 * u); c.arc(X(316), my, 17 * u, .6139, 4.742); c.arc(X(316) + 8 * u, my - 4 * u, 15 * u, 4.189, 1.1668, true); c.fill(); }
    const dark = '#0a0320', back = 'rgba(16,6,48,.62)'; let lit = [];
    const b = (x, w, h, h0) => { c.fillRect(X(x), G - h * u, X(w), (h - (h0 || 0)) * u + (h0 ? 0 : 2)); if (w >= 11 && !h0) for (let yy = 9; yy < h - 6; yy += 9) for (let xx = 3.5; xx < w - 3; xx += 6) if (rnd() < .34) lit.push([X(x + xx), G - yy * u]); };
    const roof = (x, w, h, top) => { c.beginPath(); c.moveTo(X(x), G - h * u + .5); c.lineTo(X(x + w / 2), G - top * u); c.lineTo(X(x + w), G - h * u + .5); c.fill(); };
    const dome = (x, r, h) => { c.beginPath(); c.arc(X(x), G - h * u, r * u, Math.PI, 0); c.fill(); };
    const poly = pts => { c.beginPath(); pts.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](X(p[0]), G - p[1] * u)); c.closePath(); c.fill(); };
    const line = (pts, w) => { c.lineWidth = w; c.beginPath(); pts.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](X(p[0]), G - p[1] * u)); c.stroke(); };
    const row = (from, to, lo, hi) => { for (let x = from; x < to;) { const w = 13 + rnd() * 10, h = lo + rnd() * (hi - lo); b(x, w, h); if (rnd() < .7) roof(x, w, h, h + 7 + rnd() * 9); x += w; } };
    c.fillStyle = back; if (!deep && !far) for (let x = -10; x < 400; x += 24) c.fillRect(X(x), G - (16 + rnd() * 26) * u, X(25), 60 * u);
    c.fillStyle = dark; c.strokeStyle = dark;
    if (stop.id === 'sthlm') {
      row(150, 270, 26, 44); row(0, 52, 20, 34); row(338, 395, 22, 36);
      b(62, 27, 118); b(68, 15, 130); roof(66, 19, 130, 142); b(89, 60, 40);
      c.fillStyle = '#ffd23f'; [[-5, 146], [5, 146], [0, 152]].forEach(p => { c.beginPath(); c.arc(X(75.5) + p[0] * u, G - p[1] * u, 2.3 * u, 0, 7); c.fill(); }); c.fillStyle = dark;
      b(186, 13, 64); roof(185, 15, 64, 134); b(232, 11, 58); roof(231, 13, 58, 104);
      dome(306, 30, 0); b(276, 60, 8);
    } else if (stop.id === 'upps') {
      row(0, 130, 18, 34); row(250, 300, 18, 32);
      b(150, 20, 92); roof(149, 22, 92, 152); b(196, 20, 92); roof(195, 22, 92, 152); b(168, 30, 72); roof(168, 30, 72, 92); b(214, 34, 52);
      poly([[262, 0], [300, 30], [372, 30], [398, 0]]); b(304, 62, 66); [304, 366].forEach(x => { b(x - 8, 16, 72); dome(x, 9, 72); });
    } else if (stop.id === 'gbg') {
      row(150, 236, 20, 40); row(0, 44, 16, 28);
      b(52, 6, 112); b(74, 5, 112); b(126, 6, 112); line([[55, 20], [76, 100]], 1.6 * u); c.fillRect(X(40), G - 124 * u, X(112), 13 * u); b(100, 9, 100, 92);
      b(196, 32, 98); c.fillStyle = '#7a1f3d'; c.fillRect(X(196), G - 98 * u, X(32), 14 * u); c.fillStyle = dark;
      c.fillRect(X(232), G - 34 * u, X(170), 4 * u); b(268, 5, 108); b(352, 5, 108); c.lineWidth = 1.6 * u;
      c.beginPath(); c.moveTo(X(228), G - 36 * u); c.quadraticCurveTo(X(255), G - 60 * u, X(270), G - 108 * u); c.quadraticCurveTo(X(312), G - 2 * u, X(354), G - 108 * u); c.quadraticCurveTo(X(368), G - 60 * u, X(400), G - 36 * u); c.stroke();
      for (let x = 278; x < 350; x += 8) { const k = (x - 312) / 42; line([[x, 34], [x, 40 + 64 * k * k]], 1 * u); }
    } else if (stop.id === 'malmo') {
      row(0, 100, 18, 36); row(150, 215, 18, 34);
      for (let k = 0; k < 9; k++) { const s = Math.sin(k / 8 * 1.6) * 7, s2 = Math.sin((k + .85) / 8 * 1.6) * 7; poly([[112 + s, k * 19], [138 + s * .4, k * 19], [138 + s2 * .4, k * 19 + 16.5], [112 + s2, k * 19 + 16.5]]); for (let q = 0; q < 3; q++) if (rnd() < .7) lit.push([X(118 + s + q * 6), G - (k * 19 + 8) * u]); }
      c.fillRect(X(196), G - 36 * u, X(200), 4 * u); [282, 336].forEach(x => { b(x, 4, 122); b(x + 8, 4, 122); for (let q = 1; q < 6; q++) { line([[x + 2, 122 - q * 13], [x - q * 11, 36]], .9 * u); line([[x + 10, 122 - q * 13], [x + 12 + q * 11, 36]], .9 * u); } }); for (let x = 210; x < 400; x += 24) b(x, 3, 36);
    } else if (stop.id === 'umea') {
      row(110, 190, 18, 32); b(214, 16, 58); roof(212, 20, 58, 122); b(230, 40, 36); roof(230, 40, 36, 54);
      [[18, 128, 24], [52, 150, 30], [88, 118, 22], [292, 140, 28], [330, 160, 32], [370, 126, 25]].forEach(t => {
        c.fillStyle = 'rgba(20,60,62,.92)'; [[0, 0, 1], [-.5, -.32, .72], [.52, -.28, .74], [0, -.62, .8]].forEach(o => { c.beginPath(); c.ellipse(X(t[0]) + o[0] * t[2] * u, G - (t[1] - 12) * u - o[1] * t[2] * u * -1, t[2] * o[2] * u, t[2] * o[2] * 1.15 * u, 0, 0, 7); c.fill(); });
        c.fillStyle = '#d9d6e6'; c.fillRect(X(t[0]) - 2.6 * u, G - (t[1] - 6) * u, 5.2 * u, t[1] * u); c.fillStyle = '#1a1630'; for (let y = 10; y < t[1] - 10; y += 11 + rnd() * 9) c.fillRect(X(t[0]) - 2.6 * u + (rnd() < .5 ? 0 : 2.4 * u), G - y * u, 2.8 * u, 1.8 * u);
      });
    } else if (stop.id === 'kiruna') {
      c.fillStyle = '#0c1c3c'; poly([[-10, 0], [40, 96], [70, 66], [128, 150], [176, 74], [214, 108], [268, 0]]); c.fillStyle = '#dfe9f7'; poly([[128, 150], [113, 128], [123, 131], [131, 122], [139, 131], [143, 128]]); poly([[40, 96], [31, 80], [40, 83], [48, 87]]);
      c.fillStyle = dark; row(196, 256, 14, 26); poly([[52, 0], [88, 66], [124, 0]]); b(84, 8, 74); roof(82, 12, 74, 84);
      b(284, 4, 96); b(296, 4, 96); for (let k = 0; k < 6; k++) line([[285, k * 16], [299, k * 16 + 16]], 1.2 * u); b(282, 20, 112, 94); roof(281, 22, 112, 124); c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(X(292), G - 103 * u, 4.4 * u, 0, 7); c.fill();
      c.fillStyle = dark; poly([[318, 0], [342, 40], [400, 48], [400, 0]]); b(352, 13, 78); b(352, 32, 58);
    } else if (deep) {
      // Light from above, a whale, the pianos that came before, a shower, and somebody's duck.
      for (let k = 0; k < 5; k++) { const x = 20 + k * 82 + rnd() * 30, sh = c.createLinearGradient(0, 0, 0, G * .8); sh.addColorStop(0, 'rgba(190,245,255,.2)'); sh.addColorStop(1, 'rgba(190,245,255,0)'); c.fillStyle = sh; c.beginPath(); c.moveTo(X(x), 0); c.lineTo(X(x + 26 + rnd() * 20), 0); c.lineTo(X(x + 70 + rnd() * 40), G * .8); c.lineTo(X(x + 6), G * .8); c.fill(); }
      const wy = Math.max(120, G - 250 * u), wx = X(262); c.fillStyle = '#0a2f55'; c.beginPath(); c.moveTo(wx - 74 * u, wy + 4 * u); c.bezierCurveTo(wx - 70 * u, wy - 38 * u, wx + 20 * u, wy - 40 * u, wx + 62 * u, wy - 6 * u); c.quadraticCurveTo(wx + 84 * u, wy - 8 * u, wx + 96 * u, wy - 30 * u); c.quadraticCurveTo(wx + 104 * u, wy - 14 * u, wx + 122 * u, wy - 18 * u); c.quadraticCurveTo(wx + 108 * u, wy + 6 * u, wx + 70 * u, wy + 10 * u); c.bezierCurveTo(wx + 20 * u, wy + 36 * u, wx - 66 * u, wy + 34 * u, wx - 74 * u, wy + 4 * u); c.fill();
      c.fillStyle = '#1b4d7a'; c.beginPath(); c.moveTo(wx - 73 * u, wy + 8 * u); c.quadraticCurveTo(wx - 20 * u, wy + 18 * u, wx + 30 * u, wy + 18 * u); c.quadraticCurveTo(wx - 40 * u, wy + 40 * u, wx - 73 * u, wy + 8 * u); c.fill(); c.fillStyle = '#e9f7ff'; c.beginPath(); c.arc(wx - 50 * u, wy - 3 * u, 2.6 * u, 0, 7); c.fill();
      c.fillStyle = '#06223f'; poly([[-10, 0], [30, 30], [90, 18], [150, 38], [230, 16], [300, 34], [400, 14], [400, 0]]);
      [[26, 86], [44, 118], [62, 70], [176, 92], [192, 60], [356, 104], [374, 74]].forEach((p, k) => { c.strokeStyle = k % 2 ? '#0e5a5a' : '#0a4450'; c.lineCap = 'round'; c.lineWidth = 6 * u; c.beginPath(); for (let y = 0; y <= p[1]; y += 6) c[y ? 'lineTo' : 'moveTo'](X(p[0]) + Math.sin(y * .07 + k) * 7 * u, G - y * u); c.stroke(); }); c.lineCap = 'butt';
      c.save(); c.translate(X(110), G - 14 * u); c.rotate(-.24); c.fillStyle = '#041529'; c.beginPath(); c.roundRect(-30 * u, -22 * u, 60 * u, 40 * u, 4 * u); c.fill(); c.fillStyle = '#8fb6c8'; c.fillRect(-26 * u, 0, 52 * u, 8 * u); c.fillStyle = '#041529'; for (let k = 0; k < 6; k++) c.fillRect((-23 + k * 9) * u, 0, 4 * u, 5 * u); c.restore();
      c.strokeStyle = '#d7e6f2'; c.lineWidth = 4 * u; c.lineCap = 'round'; c.beginPath(); c.moveTo(X(300), G); c.lineTo(X(300), G - 128 * u); c.quadraticCurveTo(X(300), G - 144 * u, X(300) - 16 * u, G - 144 * u); c.lineTo(X(300) - 22 * u, G - 144 * u); c.stroke(); c.lineCap = 'butt'; c.fillStyle = '#d7e6f2'; c.beginPath(); c.moveTo(X(300) - 14 * u, G - 143 * u); c.lineTo(X(300) - 30 * u, G - 143 * u); c.lineTo(X(300) - 38 * u, G - 132 * u); c.lineTo(X(300) - 6 * u, G - 132 * u); c.fill(); c.strokeStyle = 'rgba(180,240,255,.5)'; c.lineWidth = 1.4 * u; for (let k = 0; k < 5; k++) { c.beginPath(); c.moveTo(X(300) + (-34 + k * 6) * u, G - 128 * u); c.lineTo(X(300) + (-38 + k * 8) * u, G - 104 * u); c.stroke(); }
      const dx = X(238), dy = G - 17 * u; c.fillStyle = '#ffd23f'; c.beginPath(); c.ellipse(dx, dy, 19 * u, 12 * u, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(dx + 12 * u, dy - 6 * u); c.lineTo(dx + 25 * u, dy - 13 * u); c.lineTo(dx + 17 * u, dy + 3 * u); c.fill(); c.beginPath(); c.arc(dx - 10 * u, dy - 15 * u, 9.5 * u, 0, 7); c.fill(); c.fillStyle = '#ff7a1a'; c.beginPath(); c.moveTo(dx - 18 * u, dy - 17 * u); c.lineTo(dx - 28 * u, dy - 13 * u); c.lineTo(dx - 18 * u, dy - 11 * u); c.fill(); c.fillStyle = '#1a1630'; c.beginPath(); c.arc(dx - 12.500 * u, dy - 17.500 * u, 1.700 * u, 0, 7); c.fill(); c.fillStyle = dark;
    } else if (far) {
      // Home, seen from a long way off; a planet with a ring; and the box they lost in 1968.
      const ex = X(110), ey = G + 250 * u, er = 330 * u, eg = c.createRadialGradient(ex, ey - er * .3, er * .3, ex, ey, er); eg.addColorStop(0, '#1b4fa8'); eg.addColorStop(.86, '#2f8fe0'); eg.addColorStop(1, '#a8f0ff'); c.save(); c.shadowColor = '#4fc8ff'; c.shadowBlur = 26 * u; c.fillStyle = eg; c.beginPath(); c.arc(ex, ey, er, 0, 7); c.fill(); c.restore();
      c.save(); c.beginPath(); c.arc(ex, ey, er, 0, 7); c.clip(); c.fillStyle = '#2f9e6b'; [[60, 62, 34, 12, -.3], [92, 44, 22, 9, .5], [206, 26, 40, 13, .5], [20, 24, 30, 9, -.2]].forEach(p => { c.beginPath(); c.ellipse(X(p[0]), G - p[1] * u, p[2] * u, p[3] * u, p[4], 0, 7); c.fill(); }); c.fillStyle = 'rgba(255,255,255,.55)'; [[110, 66, 46, 4, -.05], [30, 46, 36, 3.5, -.25], [180, 48, 40, 3.5, .2], [240, 6, 40, 4, .5]].forEach(p => { c.beginPath(); c.ellipse(X(p[0]), G - p[1] * u, p[2] * u, p[3] * u, p[4], 0, 7); c.fill(); }); c.restore();
      const px0 = X(300), py0 = Math.max(150, G - 250 * u), pr = 30 * u, pg = c.createLinearGradient(px0 - pr, py0 - pr, px0 + pr, py0 + pr); pg.addColorStop(0, '#ffd23f'); pg.addColorStop(.5, '#ff2d9c'); pg.addColorStop(1, '#4a0f7a');
      const ring = (a, b) => { c.save(); c.translate(px0, py0); c.rotate(-.35); c.strokeStyle = 'rgba(214,232,255,.85)'; c.lineWidth = 5 * u; c.beginPath(); c.ellipse(0, 0, pr * 1.85, pr * .5, 0, a, b); c.stroke(); c.restore(); }; ring(Math.PI, Math.PI * 2); c.fillStyle = pg; c.beginPath(); c.arc(px0, py0, pr, 0, 7); c.fill(); ring(0, Math.PI);
      c.save(); c.translate(X(286), G - 92 * u); c.rotate(.42); c.fillStyle = '#2f5bd8'; c.fillRect(-52 * u, -9 * u, 32 * u, 18 * u); c.fillRect(20 * u, -9 * u, 32 * u, 18 * u); c.strokeStyle = '#a8f0ff'; c.lineWidth = 1 * u; [-52, 20].forEach(q => { for (let k = 1; k < 4; k++) { c.beginPath(); c.moveTo((q + k * 8) * u, -9 * u); c.lineTo((q + k * 8) * u, 9 * u); c.stroke(); } }); c.fillStyle = '#d7dbe8'; c.fillRect(-20 * u, -1.500 * u, 40 * u, 3 * u); if (fok()) c.drawImage(foil, -17 * u, -17 * u, 34 * u, 34 * u); else { c.fillStyle = '#e8e9f2'; c.fillRect(-14 * u, -14 * u, 28 * u, 28 * u); } c.restore(); c.fillStyle = dark;
    } else if (stop.id === 'borl') {
      row(0, 70, 16, 30); row(300, 398, 18, 34);
      [[86, 128], [104, 112]].forEach(p => { b(p[0], 8, p[1], 0); c.fillStyle = 'rgba(255,225,205,.16)'; for (let k = 0; k < 6; k++) { c.beginPath(); c.arc(X(p[0] + 4) + (k * 11 + k * k * 1.6) * u, G - (p[1] + 8 + k * 9) * u, (7 + k * 4) * u, 0, 7); c.fill(); } c.fillStyle = dark; }); b(76, 60, 46);
      dome(206, 58, 6); b(140, 132, 8); for (let r = 0; r < 4; r++) for (let k = 0; k < 9 - r; k++) if (rnd() < .75) lit.push([X(206) + (k - (8 - r) / 2) * (11 - r) * u, G - (16 + r * 12) * u]);
      // a red cottage with white corners, and a horse
      c.fillStyle = '#a5281b'; c.fillRect(X(20), G - 34 * u, 58 * u, 34 * u); c.fillStyle = '#f7f2ea'; [0, 55, 26].forEach(k => c.fillRect(X(20) + k * u, G - 34 * u, 3 * u, 34 * u)); c.fillStyle = '#ffd23f'; [9, 36].forEach(k => c.fillRect(X(20) + k * u, G - 25 * u, 11 * u, 11 * u)); c.fillStyle = '#241038'; c.beginPath(); c.moveTo(X(20) - 6 * u, G - 33 * u); c.lineTo(X(20) + 29 * u, G - 58 * u); c.lineTo(X(20) + 64 * u, G - 33 * u); c.fill();
      c.save(); c.translate(X(330), G); c.scale(u * 1.12, u * 1.12); c.fillStyle = '#e2371f'; c.beginPath(); c.moveTo(-34, 0); c.lineTo(-34, -46); c.quadraticCurveTo(-36, -62, -46, -64); c.lineTo(-53, -62); c.quadraticCurveTo(-60, -66, -56, -73); c.lineTo(-38, -92); c.lineTo(-34, -101); c.lineTo(-30, -93); c.quadraticCurveTo(-14, -90, -10, -66); c.lineTo(22, -66); c.quadraticCurveTo(36, -64, 35, -46); c.lineTo(35, 0); c.lineTo(19, 0); c.lineTo(18, -26); c.quadraticCurveTo(0, -34, -17, -26); c.lineTo(-18, 0); c.closePath(); c.fill();
      c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.moveTo(-36, -84); c.quadraticCurveTo(-24, -72, -29, -52); c.stroke(); c.strokeStyle = '#ffd23f'; c.beginPath(); c.moveTo(-6, -66); c.quadraticCurveTo(6, -40, 18, -66); c.stroke(); c.strokeStyle = '#2f8fe0'; c.beginPath(); c.moveTo(-33, -44); c.quadraticCurveTo(-24, -34, -14, -44); c.stroke(); c.fillStyle = '#fff'; [[6, -46], [-24, -32], [27, -32]].forEach(p => { c.beginPath(); c.arc(p[0], p[1], 2.500, 0, 7); c.fill(); }); c.fillStyle = '#1a1630'; c.beginPath(); c.arc(-42, -78, 2, 0, 7); c.fill(); c.restore(); c.fillStyle = dark;
    } else {
      c.fillStyle = '#3a1444'; poly([[-10, 0], [40, 34], [110, 22], [190, 46], [280, 26], [400, 52], [400, 0]]); c.fillStyle = dark; row(150, 222, 26, 62);
      c.fillStyle = '#f4eef8'; poly([[232, 0], [254, 44], [268, 0]]); poly([[252, 0], [280, 54], [298, 0]]); c.fillStyle = dark;
      [[34, 92], [352, 112], [378, 84]].forEach(p => { c.lineWidth = 3.4 * u; c.beginPath(); c.moveTo(X(p[0]), G); c.quadraticCurveTo(X(p[0]) + 5 * u, G - p[1] * .5 * u, X(p[0]) - 2 * u, G - p[1] * u); c.stroke(); for (let k = 0; k < 7; k++) { const a = Math.PI * (1.02 + k * .16); c.lineWidth = 2.4 * u; c.beginPath(); c.moveTo(X(p[0]) - 2 * u, G - p[1] * u); c.quadraticCurveTo(X(p[0]) + Math.cos(a) * 15 * u, G - p[1] * u + Math.sin(a) * 15 * u, X(p[0]) + Math.cos(a) * 27 * u, G - p[1] * u + Math.sin(a) * 12 * u + 9 * u); c.stroke(); } });
      c.fillRect(X(112) - 1.6 * u, G - 60 * u, 3.2 * u, 60 * u); c.save(); c.translate(X(112), G - 72 * u); c.rotate(Math.PI / 4); c.fillStyle = '#ffd23f'; c.fillRect(-15 * u, -15 * u, 30 * u, 30 * u); c.strokeStyle = dark; c.lineWidth = 1.6 * u; c.strokeRect(-12.5 * u, -12.5 * u, 25 * u, 25 * u); c.restore(); if (rok()) c.drawImage(rimg, X(112) - 11 * u, G - 83 * u, 22 * u, 22 * u);
    }
    lit.forEach(p => { c.fillStyle = `rgba(255,210,63,${(.35 + rnd() * .5).toFixed(2)})`; c.fillRect(p[0], p[1], 2.1 * u, 2.9 * u); });
    // the ground: dark water with the light of the city in it, and the band's cyan grid
    const wg = c.createLinearGradient(0, G, 0, H); wg.addColorStop(0, deep ? '#04203c' : '#12062f'); wg.addColorStop(1, '#0d0424'); c.fillStyle = wg; c.fillRect(0, G, W, H - G);
    lit.forEach((p, i) => { if (i % 3) return; c.fillStyle = 'rgba(255,210,63,.1)'; c.fillRect(p[0], G + 2, 2 * u, (10 + rnd() * 26) * u); });
    c.strokeStyle = 'rgba(34,225,255,.34)'; c.lineWidth = 1; for (let k = 0; k < 6; k++) { const y = G + (H - G) * Math.pow(k / 6, 1.7) + .5; c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
    c.strokeStyle = 'rgba(34,225,255,.2)'; for (let k = -9; k <= 9; k++) { c.beginPath(); c.moveTo(W / 2 + k * W * .07, G); c.lineTo(W / 2 + k * W * .2, H); c.stroke(); }
  }

  const DRAW = {
    b(c, s) {
      if (fok()) { const w = s * 1.08, h = w * foil.naturalHeight / foil.naturalWidth; c.imageSmoothingQuality = 'high'; c.drawImage(foil, -w / 2, -h / 2, w, h); return; }
      const g = c.createLinearGradient(-s / 2, -s / 2, s / 2, s / 2); [[0, '#8d8fa6'], [.2, '#f4f5fb'], [.4, '#b7b9c9'], [.55, '#ffffff'], [.75, '#9a9cb3'], [1, '#e8e9f2']].forEach(k => g.addColorStop(k[0], k[1]));
      c.fillStyle = g; c.beginPath(); c.roundRect(-s / 2, -s * .42, s, s * .84, s * .08); c.fill(); c.strokeStyle = 'rgba(70,70,100,.4)'; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(-s * .35, -s * .2); c.lineTo(s * .3, -s * .1); c.moveTo(-s * .3, s * .18); c.lineTo(s * .32, s * .08); c.stroke();
    },
    // An upright piano, with a pink edge so that nobody can say they did not see it.
    p(c, s) {
      const R = (x, y, w, h, r, f) => { c.fillStyle = f; c.beginPath(); c.roundRect(x * s, y * s, w * s, h * s, (r || 0) * s); c.fill(); };
      c.lineJoin = 'round'; c.strokeStyle = '#ff2d9c'; c.lineWidth = Math.max(3, s * .1); c.beginPath(); c.roundRect(-s * .6, -s * .5, s * 1.2, s * .98, s * .07); c.stroke();
      const g = c.createLinearGradient(-s * .6, -s * .5, s * .6, s * .5); g.addColorStop(0, '#5a4f78'); g.addColorStop(.3, '#2a2340'); g.addColorStop(1, '#0d0914'); R(-.6, -.5, 1.2, .98, .07, g);
      R(-.6, -.5, 1.2, .085, .04, '#7a6f9c'); R(-.5, -.37, 1, .3, .03, '#161022'); R(-.135, -.35, .27, .25, .015, '#f6f2e8'); c.fillStyle = '#8a86a0'; for (let k = 0; k < 3; k++) c.fillRect(-s * .1, s * (-.3 + k * .06), s * .2, Math.max(1, s * .018));
      c.fillStyle = 'rgba(255,255,255,.16)'; c.beginPath(); c.moveTo(-s * .47, -s * .36); c.lineTo(-s * .3, -s * .36); c.lineTo(-s * .43, -s * .08); c.lineTo(-s * .47, -s * .08); c.fill();
      R(-.6, .16, 1.2, .07, .03, '#7a6f9c'); c.fillStyle = '#fffdf6'; c.beginPath(); c.moveTo(-s * .5, -s * .03); c.lineTo(s * .5, -s * .03); c.lineTo(s * .56, s * .165); c.lineTo(-s * .56, s * .165); c.fill();
      c.strokeStyle = '#a9a3bd'; c.lineWidth = Math.max(.7, s * .014); c.beginPath(); for (let k = 1; k < 8; k++) { const x = k / 8 - .5; c.moveTo(x * s, -s * .03); c.lineTo(x * 1.12 * s, s * .165); } c.stroke();
      c.fillStyle = '#141018'; for (let k = 1; k < 8; k++) if (k !== 3 && k !== 7) c.fillRect((k / 8 - .5) * 1.04 * s - s * .034, -s * .03, s * .068, s * .115);
      R(-.5, .27, 1, .16, .02, '#161022'); [-.09, 0, .09].forEach(x => R(x - .028, .38, .056, .075, .02, '#ffd23f'));
    },
    e(c, s) {
      const g = c.createRadialGradient(-s * .15, -s * .2, s * .05, 0, 0, s * .6); g.addColorStop(0, '#fff'); g.addColorStop(.5, '#c9cbe0'); g.addColorStop(1, '#6e7090'); c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, s * .38, s * .5, 0, 0, 7); c.fill();
      c.fillStyle = '#ff2d9c'; c.beginPath(); c.ellipse(s * .12, -s * .2, s * .06, s * .1, .4, 0, 7); c.fill();
    },
    h(c, s) { DRAW.b(c, s * .92); if (fok()) c.translate(s * .08, s * .045); c.fillStyle = '#ff2d9c'; c.strokeStyle = '#fff'; c.lineWidth = Math.max(1.5, s * .05); c.lineJoin = 'round'; c.beginPath(); c.moveTo(0, s * .2); c.bezierCurveTo(-s * .36, -s * .04, -s * .2, -s * .3, 0, -s * .12); c.bezierCurveTo(s * .2, -s * .3, s * .36, -s * .04, 0, s * .2); c.stroke(); c.fill(); },
    bulle(c, s) { c.fillStyle = '#c47a34'; c.beginPath(); c.arc(0, 0, s * .46, 0, 7); c.fill(); c.strokeStyle = '#6b3410'; c.lineWidth = s * .075; c.lineCap = 'round'; c.beginPath(); for (let a = 0; a < 13; a += .3) { const r = s * .035 + a * s * .028; c[a ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } c.stroke(); c.fillStyle = '#fff'; for (let k = 0; k < 9; k++) c.fillRect(Math.cos(k * 2.4) * s * .3 - 1.5, Math.sin(k * 2.4) * s * .3 - 1.5, 3, 3); },
    lussekatt(c, s) { c.strokeStyle = '#b9780a'; c.lineCap = 'round'; const S = () => { c.beginPath(); c.arc(s * .06, -s * .2, s * .19, 2.2, -5.2 + 2 * Math.PI, false); c.moveTo(s * .2, -s * .3); c.bezierCurveTo(-s * .1, -s * .62, -s * .42, -s * .1, 0, 0); c.bezierCurveTo(s * .42, s * .1, s * .1, s * .62, -s * .2, s * .3); c.stroke(); }; c.lineWidth = s * .25; S(); c.strokeStyle = '#ffc93a'; c.lineWidth = s * .17; S(); c.fillStyle = '#3a1a10'; [[.16, -.24], [-.16, .24]].forEach(p => { c.beginPath(); c.arc(p[0] * s, p[1] * s, s * .06, 0, 7); c.fill(); }); },
    semla(c, s) { c.fillStyle = '#c98a4a'; c.beginPath(); c.ellipse(0, s * .16, s * .46, s * .28, 0, 0, 7); c.fill(); c.fillStyle = '#fffaf0'; for (let k = -2; k <= 2; k++) { c.beginPath(); c.arc(k * s * .17, -s * .06, s * .13, 0, 7); c.fill(); } c.fillStyle = '#b8743a'; c.beginPath(); c.moveTo(-s * .3, -s * .14); c.lineTo(s * .3, -s * .14); c.lineTo(0, -s * .46); c.fill(); c.fillStyle = '#fff'; [[-.08, -.2], [.1, -.22], [0, -.32]].forEach(p => c.fillRect(p[0] * s, p[1] * s, 2.5, 2.5)); },
    vaffla(c, s) { c.fillStyle = '#d99a3e'; for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + k * Math.PI * .4; c.beginPath(); c.ellipse(Math.cos(a) * s * .24, Math.sin(a) * s * .24, s * .25, s * .2, a, 0, 7); c.fill(); } c.strokeStyle = '#8a5516'; c.lineWidth = 1.4; for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(k * s * .15, -s * .32); c.lineTo(k * s * .15, s * .32); c.moveTo(-s * .34, k * s * .14); c.lineTo(s * .34, k * s * .14); c.stroke(); } c.fillStyle = '#d3123c'; c.beginPath(); c.arc(0, 0, s * .13, 0, 7); c.fill(); },
    tarta(c, s) { c.fillStyle = '#f3d9a0'; c.fillRect(-s * .44, -s * .02, s * .88, s * .36); c.fillStyle = '#fff'; c.fillRect(-s * .44, s * .1, s * .88, s * .07); c.beginPath(); c.roundRect(-s * .47, -s * .16, s * .94, s * .18, s * .07); c.fill(); c.fillStyle = '#e0203f'; [-.27, 0, .27].forEach(x => { c.beginPath(); c.moveTo(x * s - s * .11, -s * .3); c.quadraticCurveTo(x * s, -s * .42, x * s + s * .11, -s * .3); c.quadraticCurveTo(x * s + s * .06, -s * .1, x * s, -s * .1); c.quadraticCurveTo(x * s - s * .06, -s * .1, x * s - s * .11, -s * .3); c.fill(); }); c.fillStyle = '#3b8a3b'; [-.27, 0, .27].forEach(x => c.fillRect(x * s - 3, -s * .4, 6, 3)); }
  };

  function startCatch(E) {
    const { SV, L, pick, esc, store } = E, calm = still(), fika = fikaNow(); let who = went || (window.SPBand ? SPBand.today() : 't'); CREW.b.n = L('The box', 'Lådan'); Object.keys(CREW).forEach(crewImg); const snowy = (m => m === 11 || m < 2)(new Date().getMonth());
    const sign = st => Array.isArray(st.n) ? st.n[SV ? 1 : 0] : st.n, said = st => st.i ? st.i[SV ? 1 : 0] : sign(st);
    const body = E.open(L('Catch the boxes', 'Fånga lådorna'));
    // The key on the start card: what each falling thing does.
    const KEY = [['b', L('Foil box', 'Folielåda'), L('1 point.', '1 poäng.')], ['e', L('Chrome egg', 'Kromägg'), L('5 points.', '5 poäng.')],
      ['f', '', L('Everything slows down for a while.', 'Allt går långsammare en stund.')], ['h', L('Box with a heart', 'Låda med hjärta'), L('A spare head, up to three.', 'Ett reservhuvud, upp till tre.')],
      ['p', L('Piano', 'Piano'), L('Costs one of your heads.', 'Kostar ett av dina huvuden.')]].map(k => [k[0], esc(k[0] === 'f' ? (SV ? fika[2] : fika[1]) : k[1]) + ':', esc(k[2])]);
    body.innerHTML = `<canvas id="cv" role="img" aria-label="${L('Catch the falling boxes. Avoid the pianos. This game needs eyes and quick hands.', 'Fånga de fallande lådorna. Undvik pianona. Det här spelet kräver syn och snabba händer.')}"></canvas><div class="over" id="cover"><div class="card"><p class="kick">${L('Game no. 2', 'Spel nr 2')}</p><h3>${L('Catch the boxes', 'Fånga lådorna')}</h3><div class="crew" role="group" aria-label="${L('Who goes?', 'Vem går?')}">${['r', 's', 'b', 't'].map(k => `<button type="button" data-c="${k}" aria-pressed="${k === who}"><img src="img/${k === 't' ? 'rooster.png' : 'band/' + CREW[k].src + '.webp'}" alt=""><b>${CREW[k].n}</b></button>`).join('')}</div><p class="small" id="csay"></p><p>${L('Drag along the strip at the bottom to walk.', 'Dra längs remsan längst ner för att gå.')}</p><ul class="ckey" style="list-style:none;padding:0;margin:0 auto 12px;text-align:left;display:grid;gap:6px;max-width:320px">${KEY.map(k => `<li style="display:flex;align-items:center;gap:10px;font-size:15px;line-height:1.3"><canvas data-k="${k[0]}" width="40" height="40" style="width:40px;height:40px;flex:none" aria-hidden="true"></canvas><span><b>${k[1]}</b> ${k[2]}</span></li>`).join('')}</ul><p class="small">${L('You have three heads, shown in the top corner. Start in Stockholm and see how far you get. Some have gone further than Adelaide.', 'Du har tre huvuden, som syns i hörnet. Börja i Stockholm och se hur långt du kommer. Några har kommit längre än till Adelaide.')}</p><button class="btn" id="cgo" type="button">${L('Begin', 'Börja')}</button></div></div>`;
    const q = id => body.querySelector('#' + id), cv = q('cv'), cx = cv.getContext('2d'), cover = q('cover');
    if (!cx.roundRect) CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h) { this.rect(x, y, w, h); };
    const keys = () => body.querySelectorAll('canvas[data-k]').forEach(k => { const r = Math.min(devicePixelRatio || 1, 3), c = k.getContext('2d'); k.width = k.height = 40 * r; c.scale(r, r); c.translate(20, 20); const t = k.dataset.k; (DRAW[t === 'f' ? fika[0] : t])(c, t === 'p' ? 28 : 32); }); keys(); if (!fok()) foil.addEventListener('load', keys, { once: true });
    let W = 0, H = 0, G = 0, dpr = 1, raf = 0, last = 0, T = 0, running = false, bg = null, old = null, fade = 0;
    let F = 70, base = 0, drag = null, hint = 1, safe = 0, lost = [], stamp = null, close = 0, eggs = 0, run = 0, best0 = 0, bestShown = false, pulse = 0;
    let px = .5, face = 1, score = 0, lives = 3, items = [], bits = [], words = [], spawnT = 0, shower = 0, left = false, right = false, hitT = 0, slowT = 0, combo = 0, squash = 0, stop = 0, ban = 0, gaveHead = 0;
    // Every falling thing is drawn once, in the size it has on this screen, and then only moved. The northern lights are soft, so they are painted small and stretched.
    let spr = {}, aur = null, full = 1, late = 0, tried = 0;
    const sprite = (k, s) => { const o = spr[k], f = fok(); if (o && o.s === s && o.f === f) return o; const n = document.createElement('canvas'), d = Math.ceil(s * 1.5); n.width = n.height = Math.ceil(d * dpr); const c = n.getContext('2d'); c.scale(n.width / d, n.height / d); c.translate(d / 2, d / 2); (DRAW[k === 'f' ? fika[0] : k])(c, s); n.s = s; n.d = d; n.f = f; return (spr[k] = n); };
    const paint = () => { const o = document.createElement('canvas'); o.width = W * dpr; o.height = H * dpr; const c = o.getContext('2d'); c.scale(dpr, dpr); scenery(c, W, H, G, STOPS[stop]); return o; };
    const RS = () => Math.min(W * .2, 90);
    const size = () => { const r = cv.getBoundingClientRect(); if (!r.width || !r.height) return; if (Math.abs(r.width - W) < .5 && Math.abs(r.height - H) < .5 && bg) return; dpr = full = Math.min(devicePixelRatio || 1, 2); tried = 0; late = 0; W = r.width; H = r.height; F = Math.round(Math.max(64, Math.min(110, H * .13))); base = H - F; G = base - RS() * 1.12; sharp(dpr); if (!running) draw(); };
    function sharp(d) { dpr = d; spr = {}; cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0); bg = paint(); old = null; }
    // A phone that cannot keep up gets a slightly coarser picture instead of a jerky game. If that does not help (some phones save battery by showing fewer pictures), the fine one comes back.
    function pace(d) { if (tried > 1) return; late = late * .96 + d * .04; if (T < 1.5 || T - (pace.at || 0) < 1.6) return; if (!tried && late > .024 && dpr > 1) { pace.was = late; pace.at = T; tried = 1; sharp(Math.max(1, dpr * .6)); } else if (tried === 1) { tried = 2; if (late > pace.was * .88) sharp(full); } }
    addEventListener('resize', size); const ro = window.ResizeObserver ? new ResizeObserver(() => size()) : null; if (ro) ro.observe(cv);
    const hud = () => E.hud(`<span>${L('Boxes', 'Lådor')} <b>${score}</b></span><span class="vh">${L(`${lives} heads left`, `${lives} huvuden kvar`)}</span><span>${L('Best', 'Rekord')} <b>${Math.max(score, store.get('bestcatch', 0))}</b></span>`);
    // A finger anywhere on the game moves Tuppen by as much as it moves, so it never has to sit on top of him. A mouse still leads him by the hand.
    const wall = () => W ? Math.min(.2, RS() * .43 / W) : .09, inside = n => Math.max(wall(), Math.min(1 - wall(), n));      // his tail does not stick out of the picture
    const put = n => { if (!isFinite(n)) return; hint = Math.min(hint, .99); n = inside(n); if (Math.abs(n - px) > .004) face = n > px ? 1 : -1; px = n; };
    const move = e => {
      if (!running) return; const r = cv.getBoundingClientRect(); if (!r.width || !isFinite(e.clientX)) return;
      if (e.pointerType === 'mouse') { put((e.clientX - r.left) / r.width); return; }
      if (!drag || drag.id !== e.pointerId) return;
      let n = drag.p + (e.clientX - drag.x) / r.width * 1.3;
      if (n !== inside(n)) { n = inside(n); drag.x = e.clientX; drag.p = n; }   // at the edge, so turning back answers at once
      put(n);
    };
    cv.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') drag = { id: e.pointerId, x: e.clientX, p: px }; move(e); try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
    cv.addEventListener('pointermove', move);
    const unhold = e => { if (drag && drag.id === e.pointerId) drag = null; }; cv.addEventListener('pointerup', unhold); cv.addEventListener('pointercancel', unhold);
    const key = (e, v) => { if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') left = v; if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') right = v; }, kd = e => key(e, true), ku = e => key(e, false);
    addEventListener('keydown', kd); addEventListener('keyup', ku);
    const vis = () => { if (document.hidden && running) { halt(); over(`<h3>${L('Paused', 'Pausat')}</h3><p>${L(`${CREW[who].n} waited.`, `${CREW[who].n} väntade.`)}</p><button class="btn" id="cgo" type="button">${L('Carry on', 'Fortsätt')}</button>`, go); } };
    document.addEventListener('visibilitychange', vis);
    const word = (x, y, txt, col, big) => words.push({ x, y, txt, col, t: 1, big });
    const burst = (x, y, col, n) => { if (calm) return; for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, v = 60 + Math.random() * 150; bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, t: .7, col: col[i % col.length] }); } };

    function sky() {
      const id = STOPS[stop].id;
      if (id === 'kiruna' || id === 'umea' || (id === 'sthlm' && snowy)) { // northern lights
        const f = id === 'kiruna' ? .5 : .2, tt = calm ? 0 : T;
        const Q = .3, w = Math.max(1, Math.round(W * Q)), h = Math.max(1, Math.round(G * .75 * Q)); if (!aur) aur = document.createElement('canvas'); if (aur.width !== w || aur.height !== h) { aur.width = w; aur.height = h; }
        const cx0 = cx, au = aur.getContext('2d'); au.setTransform(1, 0, 0, 1, 0, 0); au.clearRect(0, 0, w, h); au.scale(Q, Q); { const cx = au;
        for (let r = 0; r < 3; r++) { const y0 = G * (.2 + r * .11), hgt = G * .24; cx.beginPath(); for (let x = 0; x <= W; x += 14) cx.lineTo(x, y0 + Math.sin(x * .012 + tt * .5 + r * 2) * 20 + Math.sin(x * .027 - tt * .32 + r) * 11); for (let x = W; x >= 0; x -= 14) cx.lineTo(x, y0 + hgt + Math.sin(x * .012 + tt * .5 + r * 2) * 20); const g = cx.createLinearGradient(0, y0 - 24, 0, y0 + hgt); const c = ['109,255,176', '34,225,255', '190,120,255'][r]; g.addColorStop(0, `rgba(${c},0)`); g.addColorStop(.3, `rgba(${c},${f * .5})`); g.addColorStop(1, `rgba(${c},0)`); cx.fillStyle = g; cx.fill(); } }
        cx0.drawImage(aur, 0, 0, w / Q, h / Q);
      }
      if (calm) return;
      if (id === 'gbg') { cx.strokeStyle = 'rgba(190,215,245,.28)'; cx.lineWidth = 1.2; cx.beginPath(); for (let i = 0; i < 46; i++) { const x = (i * 97.3 + T * 40) % (W + 40) - 20, y = (i * 61.7 + T * 620) % (H + 40) - 20; cx.moveTo(x, y); cx.lineTo(x + 2.5, y + 15); } cx.stroke(); }
      else if (id === 'sea') { cx.strokeStyle = 'rgba(200,245,255,.5)'; cx.lineWidth = 1.3; for (let i = 0; i < 26; i++) { const y = H - (i * 71.3 + T * (38 + i % 5 * 13)) % (H + 30), x = (i * 113.9 + Math.sin(T * 1.1 + i) * 12) % W; cx.beginPath(); cx.arc(x, y, 1.6 + i % 4 * 1.3, 0, 7); cx.stroke(); } }
      else if (id === 'space') { const k = (T % 4.6) / .8; if (k < 1) { const n = Math.floor(T / 4.6), x0 = (n * 137.5) % (W * .7) + W * .3, y0 = 60 + (n * 71) % (G * .35), x = x0 - k * W * .45, y = y0 + k * G * .2, g = cx.createLinearGradient(x, y, x + 60, y - 26); g.addColorStop(0, `rgba(255,255,255,${.9 * (1 - k)})`); g.addColorStop(1, 'rgba(255,255,255,0)'); cx.strokeStyle = g; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x + 60, y - 26); cx.stroke(); } }
      else if (snowy && id !== 'adl' && id !== 'borl') { cx.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 30; i++) { const y = (i * 83.1 + T * (26 + i % 5 * 9)) % (H + 20) - 10, x = (i * 131.7 + Math.sin(T * .7 + i) * 18) % W; cx.beginPath(); cx.arc(x, y, 1 + i % 3 * .6, 0, 7); cx.fill(); } }
    }
    function draw() {
      if (!bg) return; cx.save();
      if (hitT > .5 && !calm) cx.translate((Math.random() - .5) * 11 * hitT, (Math.random() - .5) * 11 * hitT);
      cx.drawImage(bg, 0, 0, W, H); if (old && fade > 0) { cx.globalAlpha = fade; cx.drawImage(old, 0, 0, W, H); cx.globalAlpha = 1; }
      sky();
      const nx = STOPS[stop + 1]; cx.textAlign = 'left'; cx.fillStyle = 'rgba(255,255,255,.9)'; cx.font = 'italic 900 17px Montserrat,sans-serif'; cx.fillText(sign(STOPS[stop]), 14, 27);
      if (nx) { const at = STOPS[stop].at, k = Math.max(0, Math.min(1, (score - at) / (nx.at - at))); cx.fillStyle = 'rgba(255,255,255,.72)'; cx.font = '500 13.5px Jost,sans-serif'; cx.fillText(`${sign(nx)}: ${nx.at}`, 14, 45); cx.fillStyle = 'rgba(255,255,255,.18)'; cx.fillRect(14, 52, 110, 4); cx.fillStyle = '#22e1ff'; cx.fillRect(14, 52, 110 * k, 4); }
      if (slowT > 0) { cx.fillStyle = 'rgba(255,180,80,.13)'; cx.fillRect(0, 0, W, H); cx.fillStyle = '#ffd23f'; cx.fillRect(0, 0, W * slowT / 5, 4); }
      strip();
      for (const it of items) { const s = it.s; if (it.k === 'p') { const near = Math.max(0, it.y / base); cx.fillStyle = `rgba(0,0,0,${(.45 * near).toFixed(2)})`; cx.beginPath(); cx.ellipse(it.x * W, base + 3, s * .7 * (.5 + near * .5), 5, 0, 0, 7); cx.fill(); } cx.save(); cx.translate(it.x * W, it.y); cx.rotate(it.r); const im = sprite(it.k, s); cx.drawImage(im, -im.d / 2, -im.d / 2, im.d, im.d); cx.restore(); }
      const rs = RS(), rx = px * W, ry = base - rs, sq = 1 - squash * .16; cx.fillStyle = 'rgba(0,0,0,.4)'; cx.beginPath(); cx.ellipse(rx, base + 2, rs * .36, 5, 0, 0, 7); cx.fill();
      cx.save(); if (safe > 0) cx.globalAlpha = calm ? .5 : .4 + .45 * Math.abs(Math.sin(safe * 14)); cx.translate(rx, ry + rs); cx.scale((who === 't' ? -face : 1) * (2 - sq), sq); const me = CREW[who]; if (me.src && ready(me.im)) { const h = rs * me.h, w = h * me.im.naturalWidth / me.im.naturalHeight; if (!calm && who !== 'b') cx.rotate(face * .05); cx.drawImage(me.im, -w / 2, -h, w, h); } else if (rok()) cx.drawImage(rimg, -rs / 2, -rs, rs, rs); else roo(cx, rs); cx.restore();
      bits.forEach(p => { cx.globalAlpha = Math.max(0, p.t / .7); cx.fillStyle = p.col; cx.fillRect(p.x - 2.5, p.y - 2.5, 5, 5); }); cx.globalAlpha = 1;
      cx.textAlign = 'center'; words.forEach(w => { cx.globalAlpha = Math.min(1, w.t * 2); let fz = w.big ? 22 : 18; do { cx.font = `italic 900 ${fz}px Montserrat,sans-serif`; } while (cx.measureText(w.txt).width > W - 20 && --fz > 10); const tw = cx.measureText(w.txt).width / 2 + 6; cx.lineWidth = 4; cx.strokeStyle = '#0d0424'; const x = Math.max(tw, Math.min(W - tw, w.x)); cx.strokeText(w.txt, x, w.y); cx.fillStyle = w.col; cx.fillText(w.txt, x, w.y); }); cx.globalAlpha = 1;
      if (combo >= 5 && running) { cx.font = 'italic 900 15px Montserrat,sans-serif'; cx.fillStyle = '#6dffb0'; cx.strokeStyle = '#0d0424'; cx.lineWidth = 4; const m = L(`${combo} in a row`, `${combo} i rad`), x = Math.max(52, Math.min(W - 52, rx)); cx.strokeText(m, x, ry - 8); cx.fillText(m, x, ry - 8); }
      if (ban > 0) { const a = Math.min(1, ban * 2.5, (3.2 - ban) * 5), st = STOPS[stop]; cx.globalAlpha = Math.max(0, a); cx.fillStyle = 'rgba(13,4,36,.84)'; cx.fillRect(0, H * .26, W, 86); cx.fillStyle = '#ff2d9c'; cx.fillRect(0, H * .26, W, 3); cx.fillRect(0, H * .26 + 83, W, 3); cx.fillStyle = '#ffd23f'; let bs = 30; do { cx.font = `italic 900 ${bs}px Montserrat,sans-serif`; bs--; } while (cx.measureText(sign(st)).width > W - 24 && bs > 16); cx.fillText(sign(st), W / 2, H * .26 + 40); cx.fillStyle = '#f3eefe'; let fs = 15.5; const m = L(st.en, st.sv); do { cx.font = `500 ${fs}px Jost,sans-serif`; fs -= .5; } while (cx.measureText(m).width > W - 24 && fs > 10); cx.fillText(m, W / 2, H * .26 + 65); cx.globalAlpha = 1; }
      edges(); heads(); stamped();
      cx.restore();
    }
    // The strip they stand on: drag here. The pink knob is always right under them.
    function strip() {
      const y = base, g = cx.createLinearGradient(0, y, 0, H); g.addColorStop(0, 'rgba(13,4,36,.55)'); g.addColorStop(1, 'rgba(13,4,36,.9)'); cx.fillStyle = g; cx.fillRect(0, y, W, H - y);
      const rail = cx.createLinearGradient(0, y - 2, 0, y + 3); rail.addColorStop(0, '#ffffff'); rail.addColorStop(.5, '#9a9cb3'); rail.addColorStop(1, '#4a4c66'); cx.fillStyle = rail; cx.fillRect(0, y - 1, W, 4);
      const ty = y + F * .52; cx.lineCap = 'round'; cx.strokeStyle = 'rgba(34,225,255,.22)'; cx.lineWidth = 8; cx.beginPath(); cx.moveTo(22, ty); cx.lineTo(W - 22, ty); cx.stroke(); cx.lineCap = 'butt';
      const kx = Math.max(22, Math.min(W - 22, px * W)); cx.fillStyle = '#ff2d9c'; cx.beginPath(); cx.roundRect(kx - 22, ty - 7, 44, 14, 7); cx.fill(); cx.fillStyle = 'rgba(255,255,255,.75)'; for (let k = -1; k <= 1; k++) cx.fillRect(kx + k * 7 - 1, ty - 4, 2, 8);
      if (hint > 0) { cx.globalAlpha = Math.max(0, Math.min(1, hint)) * .9; cx.textAlign = 'center'; cx.fillStyle = '#f3eefe'; cx.font = '600 13px Jost,sans-serif'; cx.fillText(L('‹  drag here  ›', '‹  dra här  ›'), W / 2, Math.min(H - 6, ty + 24)); cx.globalAlpha = 1; }
    }
    // Three heads in the corner. A lost one flies off; the last one beats.
    function heads() {
      const hs = Math.max(24, Math.min(32, W * .075)), gap = 6, y = 12;
      for (let i = 0; i < 3; i++) {
        const x = W - 12 - (3 - i) * hs - (2 - i) * gap, on = i < lives; cx.save(); cx.translate(x + hs / 2, y + hs / 2);
        if (on && lives === 1 && running) { const b = calm ? 1.06 : 1 + .12 * Math.max(0, Math.sin(T * 6.5)); cx.scale(b, b); }
        cx.fillStyle = on ? 'rgba(255,45,156,.22)' : 'rgba(255,255,255,.07)'; cx.beginPath(); cx.arc(0, 0, hs / 2 + 2, 0, 7); cx.fill();
        cx.strokeStyle = on ? (lives === 1 ? '#ff2d55' : '#ff2d9c') : 'rgba(255,255,255,.25)'; cx.lineWidth = 2; cx.stroke();
        cx.globalAlpha = on ? 1 : .2; head(cx, hs + 4); cx.restore();
      }
      lost.forEach(h => { cx.save(); cx.globalAlpha = Math.max(0, h.t); cx.translate(h.x, h.y); cx.rotate(h.r); head(cx, h.s * 1.2); cx.restore(); });
    }
    // A big notice in the middle: how many heads are left, or a new best.
    function stamped() {
      if (!stamp) return; const k = stamp.t / stamp.d, inn = Math.min(1, (1 - k) * 8), a = Math.min(1, k * 3), sc = calm ? 1 : 1 + (1 - inn) * .6;
      cx.save(); cx.globalAlpha = Math.max(0, a); cx.translate(W / 2, H * .44); cx.rotate(-.06); cx.scale(sc, sc);
      let fz = 34; do { cx.font = `italic 900 ${fz}px Montserrat,sans-serif`; } while (cx.measureText(stamp.txt).width > W - 70 && --fz > 14);
      const tw = cx.measureText(stamp.txt).width / 2 + 18; cx.fillStyle = 'rgba(13,4,36,.78)'; cx.beginPath(); cx.roundRect(-tw, -fz * .95, tw * 2, fz * 1.5, 8); cx.fill(); cx.strokeStyle = stamp.col; cx.lineWidth = 3; cx.stroke();
      cx.textAlign = 'center'; cx.fillStyle = stamp.col; cx.fillText(stamp.txt, 0, fz * .28);
      if (stamp.sub) { cx.font = '500 14px Jost,sans-serif'; cx.fillStyle = '#f3eefe'; cx.fillText(stamp.sub, 0, fz * 1.25); }
      cx.restore();
    }
    // Red at the edges when a piano lands, and a slow red beat while only one head is left.
    function edges() {
      let a = hitT * .38; if (lives === 1 && running) a = Math.max(a, calm ? .16 : .1 + .1 * (1 + Math.sin(T * 6.5)) / 2);
      if (a <= .01) return; const g = cx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .32, W / 2, H / 2, Math.max(W, H) * .75); g.addColorStop(0, 'rgba(255,30,70,0)'); g.addColorStop(1, `rgba(255,30,70,${a.toFixed(3)})`); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
    }
    // The head of whoever goes, in a round, centred on 0,0. For Tuppen: comb, eye, beak and wattle, cut from his picture.
    function head(c, d) {
      c.save(); c.beginPath(); c.arc(0, 0, d / 2, 0, 7); c.clip();
      const me = CREW[who]; if (me.src && ready(me.im)) { const W0 = me.im.naturalWidth, H0 = me.im.naturalHeight, [fx, fy, fw, fh] = me.face, a = (fw * W0) / (fh * H0), w = a > 1 ? d * .8 : d * .8 * a, h = w / a; c.drawImage(me.im, fx * W0, fy * H0, fw * W0, fh * H0, -w / 2, -h / 2, w, h); }
      else if (rok()) { const k = rimg.naturalWidth / 240; c.drawImage(rimg, 128 * k, 6 * k, 94 * k, 94 * k, -d / 2, -d / 2, d, d); }
      else { c.translate(d * .3, d * 1.1); roo(c, d * 1.5); }
      c.restore();
    }
    const say = (txt, col, sub, d) => { stamp = { txt, col, sub, t: d || 1.7, d: d || 1.7 }; };
    const headAt = i => { const hs = Math.max(24, Math.min(32, W * .075)); return { x: W - 12 - (3 - i) * hs - (2 - i) * 6 + hs / 2, y: 12 + hs / 2, s: hs * .84 }; };
    function add(k, x) { const s = Math.min(W * .13, 58) * (k === 'p' ? 1 : k === 'b' || k === 'e' ? .9 : 1.02); items.push({ k, x: x == null ? .08 + Math.random() * .84 : x, y: -s, s, r: (Math.random() - .5) * .4, vr: calm ? 0 : (Math.random() - .5) * (k === 'f' || k === 'h' ? .5 : 1.2), v: (.27 + Math.random() * .13) * base * Math.min(3.2, 1 + score / 55) }); }
    function spawn() {
      if (shower > 0) { shower--; add('b', .5 + .38 * Math.sin(shower * .62 + stop)); spawnT = .17; return; }     // a new city: a shower of boxes and no pianos
      const r = Math.random(), pc = Math.min(.36, .16 + score / 320);
      if (r < .04) add('e'); else if (r < .066 && score >= 8 && slowT <= 0 && !items.some(i => i.k === 'f')) add('f'); else if (r < .1 && lives < 3 && score >= 12 && score - gaveHead >= 20) { gaveHead = score; add('h'); } else add(r < .1 + pc ? 'p' : 'b');
      spawnT = Math.max(.3, .8 - score / 130);
    }
    function step(t) {
      if (!running) return;
      const gone = (t - last) / 1000 || 0, dt = Math.max(0, Math.min(.05, gone)); last = Math.max(last, t); if (gone > 0 && gone < .2) pace(gone); T += dt; if (!isFinite(px)) px = .5;
      if (left || right) hint = Math.min(hint, .99);
      if (left) { px = inside(px - dt * 1.4); face = -1; } if (right) { px = inside(px + dt * 1.4); face = 1; }
      const w = slowT > 0 ? .45 : 1; slowT = Math.max(0, slowT - dt); spawnT -= dt * (slowT > 0 ? .7 : 1); if (spawnT <= 0 && lives > 0) spawn();
      const rs = RS(), rx = px * W, top = base - rs;
      for (const it of items) {
        it.y += it.v * w * dt; it.r += it.vr * w * dt;
        if (it.done) continue;
        if (lives > 0 && !(it.k === 'p' && (safe > 0 || it.passed)) && it.y + it.s * .35 > top + rs * .25 && it.y < top + rs * .7 && Math.abs(it.x * W - rx) < rs * .45 + it.s * .35) {
          it.done = true; const x = it.x * W, y = top;
          if (it.k === 'b') { score++; combo++; run = Math.max(run, combo); squash = 1; word(x, y - 4, '+1', '#fff'); burst(x, y + 14, ['#fff', '#c9cbe0', '#22e1ff'], 6); play('catch', Math.min(10, combo)); }
          else if (it.k === 'e') { score += 5; combo++; eggs++; run = Math.max(run, combo); squash = 1; word(x, y - 4, '+5', '#ffd23f', true); word(W / 2, H * .22, L('A chrome egg. Do not use it as a lamp.', 'Ett kromägg. Använd det inte som lampa.'), '#ffd23f'); burst(x, y + 14, ['#ffd23f', '#fff', '#ff2d9c'], 16); play('egg'); }
          else if (it.k === 'f') { slowT = 5; squash = 1; word(W / 2, H * .22, L(`${fika[1]}. Everybody slows down.`, `${fika[2]}. Alla tar det lugnt.`), '#ffb35c'); burst(x, y + 14, ['#ffb35c', '#fff'], 12); play('slow'); }
          else if (it.k === 'h') { lives = Math.min(3, lives + 1); say(L(`${lives} heads again`, `${lives} huvuden igen`), '#6dffb0', L('A spare head. Put it somewhere safe.', 'Ett reservhuvud. Ställ det på ett säkert ställe.')); burst(x, y + 14, ['#ff2d9c', '#fff'], 14); play('gift'); }
          else { lives--; hitT = 1; safe = 1.4; combo = 0; const hp = headAt(Math.max(0, lives)); lost.push({ x: hp.x, y: hp.y, s: hp.s, vx: -60 - Math.random() * 80, vy: -160, r: 0, vr: -4 - Math.random() * 3, t: 1.2 });
            if (lives === 2) say(L('2 heads left', '2 huvuden kvar'), '#ff8cc8'); else if (lives === 1) say(L('Last head', 'Sista huvudet'), '#ff2d55', L('One more piano and it is over.', 'Ett piano till så är det slut.'), 2); word(W / 2, H * .22, pick(SV ? ['Ett piano. Vi ber så mycket om ursäkt.', 'Kliv åt sidan nästa gång.', 'De flesta återhämtade sig.'] : ['A piano. We are very sorry.', 'Step aside next time.', 'Most of them recovered.']), '#ff8cc8'); burst(x, y + 14, ['#141018', '#f6f2e8', '#ff2d9c'], 18); play('crash'); if (navigator.vibrate) navigator.vibrate(60); }
          if (!bestShown && best0 > 0 && score > best0) { bestShown = true; say(L('New best', 'Nytt rekord'), '#ffd23f', L(`Past your old ${best0}`, `Förbi ditt gamla ${best0}`)); play('medal'); }
          hud();
          const n = stopFor(score); if (n > stop) { stop = n; old = bg; bg = paint(); fade = 1; ban = 3.2; shower = 8; items = items.filter(i => i.k !== 'p' || i.y > H * .5); play('level'); }
        } else if (it.y > base - it.s * .15) { it.done = true; if (it.k === 'b' || it.k === 'e') combo = 0; if (it.k === 'p') { const d = Math.abs(it.x * W - rx);
            if (safe <= 0 && d < rs * .45 + it.s * .35 + rs * .5) { close++; word(rx, top - 18, L('Close one', 'Nära ögat'), '#22e1ff'); play('whoosh', Math.max(-1, Math.min(1, (it.x * W - rx) / rs))); } else if (d < rs * 1.5) play('thud');
            burst(it.x * W, base - 4, ['#141018', '#f6f2e8'], 6); } }
        if (it.k === 'p' && safe > 0 && it.y + it.s * .35 > top + rs * .25) it.passed = true;   // a piano that fell through during the grace stays harmless
      }
      items = items.filter(i => !i.done); bits.forEach(p => { p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * dt; }); bits = bits.filter(p => p.t > 0);
      words.forEach(p => { p.t -= dt * .85; if (!calm) p.y -= 34 * dt; }); words = words.filter(p => p.t > 0);
      hitT = Math.max(0, hitT - dt * 1.3); safe = Math.max(0, safe - dt); if (hint < 1) hint = Math.max(0, hint - dt * .8);
      if (stamp) { stamp.t -= dt; if (stamp.t <= 0) stamp = null; } lost.forEach(h => { h.t -= dt; h.x += h.vx * dt; h.y += h.vy * dt; h.vy += 520 * dt; h.r += h.vr * dt; }); lost = lost.filter(h => h.t > 0 && h.y < H + 40); squash = Math.max(0, squash - dt * 6); fade = Math.max(0, fade - dt); if (!fade) old = null; ban = Math.max(0, ban - dt);
      draw(); if (lives <= 0) { pulse += dt; if (pulse > (calm ? .2 : .75)) { halt(); end(); return; } } raf = requestAnimationFrame(step);
    }
    function halt() { running = false; cancelAnimationFrame(raf); left = right = false; E.hold(false); }
    function over(html, f) { cover.hidden = false; cover.querySelector('.card').innerHTML = html; q('cgo').onclick = f; E.focus(q('cgo')); }
    function end() {
      play(score > 0 ? 'win' : 'sad');
      const nb = score > store.get('bestcatch', 0); let sent = null; if (nb) { store.set('bestcatch', score); if (window.SPScores) sent = SPScores.submit('catch', score); } if (window.SPLoyal) SPLoyal.mark('catch', { score });
      const line = SV ? (score === 0 ? 'Inga huvuden räddades. Institutet är besviket men inte förvånat.' : score < 15 ? `${score} huvuden är säkrare i kväll. Det är en början.` : score < 40 ? `${score} huvuden är säkrare i kväll. Institutet har lagt märke till dig.` : `${score} huvuden är säkrare i kväll. Du får nu bära en något större låda.`) : (score === 0 ? 'No heads were kept safe. The Institute is disappointed but not surprised.' : score < 15 ? `${score} heads are safer tonight. It is a start.` : score < 40 ? `${score} heads are safer tonight. The Institute has noticed you.` : `${score} heads are safer tonight. You may now wear a slightly larger box.`);
      const st = STOPS[stop], nx = STOPS[stop + 1], road = nx ? L(`You got as far as ${said(st)}. ${sign(nx)} is ${nx.at - score} ${nx.at - score === 1 ? 'point' : 'points'} away.`, `Du kom till ${said(st)}. Det är ${nx.at - score} poäng till ${said(nx)}.`) : L('You went all the way round, and came home. The Institute did not think it could be done.', 'Du kom hela vägen runt, och hem igen. Institutet trodde inte att det gick.');
      over(`<p class="kick">${nb ? L('New best', 'Nytt rekord') : L('Three pianos', 'Tre pianon')}</p><p class="big">${score}</p><p>${esc(line)}</p><p class="small">${esc(road)}</p><p class="small">${esc(L(`Chrome eggs ${eggs} · Longest run ${run} · Close ones ${close}`, `Kromägg ${eggs} · Längsta rad ${run} · Nära ögat ${close}`))}</p><p class="small" id="cpl" hidden></p><div class="row" style="justify-content:center"><button class="btn" id="cgo" type="button">${L('Play again', 'Spela igen')}</button><button class="btn gh" id="cshare" type="button">${L('Share score', 'Dela resultatet')}</button></div>`, () => { score = 0; lives = 3; items = []; bits = []; words = []; spawnT = 0; shower = 0; slowT = 0; combo = 0; gaveHead = 0; ban = 0; hitT = 0; squash = 0; fade = 0; old = null; safe = 0; lost = []; stamp = null; close = 0; eggs = 0; run = 0; bestShown = false; pulse = 0; drag = null; px = .5; face = 1; T = 0; if (stop) { stop = 0; bg = paint(); } hud(); go(); });
      q('cshare').onclick = e => E.share(L(`I kept ${score} heads safe in Catch the boxes, and got as far as ${said(st)}. Bär din låda. (Wear your box.)`, `Jag räddade ${score} huvuden i Fånga lådorna och kom till ${said(st)}. Bär din låda.`), e.currentTarget, 'catch');
      if (nb && window.SPScores) Promise.resolve(sent).then(() => SPScores.place('catch', { sv: SV })).then(r => { const e = q('cpl'); if (r && r.place && e) { e.textContent = r.place; e.hidden = false; } }).catch(() => {});
      hud();
    }
    function go() { cover.hidden = true; size(); rretry(); pace.at = T; if (!running && score === 0) { best0 = store.get('bestcatch', 0); hint = 1; } running = true; E.hold(true); last = performance.now(); raf = requestAnimationFrame(step); }
    const SAY = { r: L('Tall. He sees the pianos first. He does not mention it.', 'Lång. Han ser pianona först. Han säger inget om det.'), s: L('Wide. He takes up exactly the room he needs.', 'Bred. Han tar precis så stor plats som han behöver.'), b: L('A box, catching boxes. Nobody has seen it move.', 'En låda som fångar lådor. Ingen har sett den röra sig.'), t: L('He was not on the list. He was standing there anyway.', 'Han stod inte på listan. Han stod där ändå.') };
    const choose = k => { who = went = k; body.querySelectorAll('[data-c]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.c === k))); q('csay').textContent = SAY[k]; if (!running) draw(); };
    body.querySelectorAll('[data-c]').forEach(b => b.addEventListener('click', () => choose(b.dataset.c))); Object.keys(CREW).forEach(k => { const im = CREW[k].im; if (im && !ready(im)) im.addEventListener('load', () => { if (!running) draw(); }, { once: true }); });
    hud(); size(); { const w = went; choose(who); went = w; } q('cgo').onclick = go; E.focus(q('cgo')); rretry(); if (!rimg.complete) rimg.addEventListener('load', () => { if (!running) draw(); }, { once: true });
    E.stop(() => { if (running) halt(); if (ro) ro.disconnect(); removeEventListener('resize', size); removeEventListener('keydown', kd); removeEventListener('keyup', ku); document.removeEventListener('visibilitychange', vis); });
  }

  /* ---------------------------------------------------------------- GAME 2: Which box?
     The boxes really move past each other: one in front, one behind. That movement is the game, so it stays when a device asks for less motion, only simpler. */
  function startShell(E) {
    const { SV, L, pick, store } = E, calm = still(), SLOT = [2, 35, 68];
    const body = E.open(L('Which box?', 'Vilken låda?'));
    body.innerHTML = `<div class="shell"><div class="bulbs" aria-hidden="true">${'<i></i>'.repeat(14)}</div><div class="tier" id="tier" aria-hidden="true"></div><div class="stagew"><div class="spot" aria-hidden="true"></div><div class="stage" id="stage"></div><div class="sfx" id="sfx" aria-hidden="true"></div></div><div class="pips" id="pips" aria-hidden="true"></div><p class="msg" id="smsg" role="status">${L('The rooster will go into a box. Watch the box.', 'Tuppen går in i en låda. Håll ögonen på lådan.')}</p><div class="row"><button class="btn" id="sgo" type="button">${L('Begin', 'Börja')}</button><button class="btn gh" id="sshare" type="button" hidden>${L('Share', 'Dela')}</button></div><div class="aud" id="aud" aria-hidden="true"></div></div>`;
    const q = id => body.querySelector('#' + id), stage = q('stage'), names = SV ? ['Vänstra lådan', 'Mittersta lådan', 'Högra lådan'] : ['Left box', 'Middle box', 'Right box'];
    let boxes = [], pos = [0, 1, 2], has = 0, round = 1, busy = true, dead = false, over = false, timers = [], moving = [], tick = 0;
    const shell = body.firstElementChild, sfx = q('sfx');
    // The audience: two rows of head boxes, seen from behind. They hop when you are right, and sink a little when you are not.
    (() => {
      const w = Math.max(320, body.clientWidth || 400), seats = (n, c) => Array.from({ length: n }, (_, i) => { const tall = (i * 7 + n) % 3 === 0; return `<i style="--w:${tall ? 30 : 42 + (i * 5) % 9}px;--h:${tall ? 46 : 33 + (i * 3) % 6}px;--t:${((i * 37) % 9) - 4}deg;--d:${(i * 45 + (c ? 60 : 0)) % 900}ms;--s:${5 + (i * 13) % 5}s"${(i * 11 + (c ? 3 : 0)) % 4 === 0 ? ' class="sway"' : ''}><b></b></i>`; }).join('');
      q('aud').innerHTML = `<div class="back">${seats(Math.ceil(w / 58) + 1, 0)}</div><div class="front">${seats(Math.ceil(w / 76) + 1, 1)}</div>`;
    })();
    // Speeds, named. Every few rounds the stage gets a new name and brighter lights; the speed itself is the same as it always was.
    const TIER = [[1, 'Warm-up', 'Uppvärmning'], [4, 'Brisk', 'Raskt'], [7, 'Fast', 'Snabbt'], [10, 'Institute speed', 'Institutets fart'], [14, 'Rooster speed', 'Tuppfart']];
    const tierOf = r => TIER.reduce((a, t, i) => r >= t[0] ? i : a, 0);
    const pips = () => { const run = round - 1, n = run % 10, laps = Math.floor(run / 10); q('pips').innerHTML = Array.from({ length: 10 }, (_, i) => `<i class="${i < n ? 'on' : ''}${i === n - 1 ? ' new' : ''}"></i>`).join('') + (laps ? `<b>×${laps + 1}</b>` : ''); };
    const hud = () => { E.hud(`<span>${L('Round', 'Omgång')} <b>${round}</b></span><span>${L('Best run', 'Bästa svit')} <b>${Math.max(round - 1, store.get('bestshell', 0))}</b></span>`); pips(); }, say = t => { const m = q('smsg'); m.textContent = t; m.classList.remove('new'); void m.offsetWidth; m.classList.add('new'); };
    // Little bits of foil and confetti out of a box, and a word that floats up.
    const centre = el => { const a = el.getBoundingClientRect(), b = sfx.getBoundingClientRect(); return [a.left - b.left + a.width / 2, a.top - b.top + a.height * .45]; };
    function confetti(el, n, cols) { if (calm) return; const [x, y] = centre(el); for (let i = 0; i < n; i++) { const c = document.createElement('i'), a = -Math.PI / 2 + (Math.random() - .5) * 2.4, v = 70 + Math.random() * 130; c.style.left = x + 'px'; c.style.top = y + 'px'; c.style.background = cols[i % cols.length]; c.style.setProperty('--x', Math.cos(a) * v + 'px'); c.style.setProperty('--y', Math.sin(a) * v + 'px'); c.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg'); sfx.appendChild(c); setTimeout(() => c.remove(), 1200); } }
    function float(el, txt, cls) { const [x, y] = centre(el), w = document.createElement('b'); w.textContent = txt; w.className = cls || ''; w.style.left = x + 'px'; w.style.top = (y - 40) + 'px'; sfx.appendChild(w); setTimeout(() => w.remove(), 1300); }
    const flash = c => { shell.classList.remove('ok', 'no'); void shell.offsetWidth; shell.classList.add(c); };
    function banner(i) { const b = q('tier'); b.textContent = L(TIER[i][1], TIER[i][2]); b.classList.remove('on'); void b.offsetWidth; b.classList.add('on'); shell.dataset.tier = i; play('level'); }
    for (let i = 0; i < 3; i++) { const b = document.createElement('button'); b.type = 'button'; b.className = 'sbox'; b.dataset.nosnd = ''; b.setAttribute('aria-label', names[i]); b.innerHTML = '<div class="tr"><img src="img/rooster-xl.webp" alt=""></div><div class="lid"></div>'; b.disabled = true; b.addEventListener('click', () => choose(i)); stage.appendChild(b); boxes.push(b); }
    const place = () => boxes.forEach((b, i) => { b.style.left = SLOT[pos[i]] + '%'; }); place(); hud(); shell.dataset.tier = 0;
    const wait = ms => new Promise(r => timers.push(setTimeout(r, ms)));
    let was = store.get('bestshell', 0); const keep = run => { if (run > store.get('bestshell', 0)) store.set('bestshell', run); };   // kept at every right box, so that a phone that goes to sleep loses nothing
    const slide = (i, to, dur, front, turn) => {
      const el = boxes[i], d = (SLOT[to] - SLOT[pos[i]]) / 100 * stage.clientWidth; el.style.zIndex = front ? 3 : front === false ? 1 : 2;
      const k = calm || front == null ? [{ transform: 'none' }, { transform: `translateX(${d}px)` }] : [{ transform: 'none' }, { transform: `translate(${d * (turn ? .3 : .5)}px,${front ? 16 : -20}px) scale(${front ? 1.12 : .86})`, offset: .5 }, { transform: turn ? 'none' : `translateX(${d}px)` }];
      el.classList.add('mv'); const a = el.animate(k, { duration: dur, easing: 'ease-in-out', fill: 'forwards' }); moving.push(a); return (a.finished || wait(dur)).catch(() => {}).then(() => el.classList.remove('mv'));
    };
    async function shift(to, dur, turn) { // to: the new place of every box
      const mv = [0, 1, 2].filter(i => to[i] !== pos[i]), far = mv.slice().sort((a, b) => Math.abs(to[b] - pos[b]) - Math.abs(to[a] - pos[a])), front = Math.random() < .5 ? far[0] : far[far.length - 1];
      play('whoosh', (to[front] - pos[front]) > 0 ? .5 : -.5); play('step', Math.min(1, tick++ / 12));
      await Promise.race([Promise.all(mv.map(i => slide(i, to[i], dur, i === front, turn))), wait(dur + 260)]);   // never wait for ever if the page is hidden
      if (!turn) pos = to; moving.forEach(a => a.cancel()); moving = []; place(); boxes.forEach(b => { b.style.zIndex = ''; });
    }
    // The run is over: a wrong box, or the visitor leaves while he is still being followed. Either way it counts as far as it got.
    function end() {
      if (over) return; over = true; const run = round - 1;
      if (run > was) { keep(run); if (window.SPScores) SPScores.submit('shell', run); was = run; } if (window.SPLoyal) SPLoyal.mark('shell', { run });
    }
    async function next() {
      over = false; q('sgo').hidden = true; q('sshare').hidden = true; busy = true; has = Math.floor(Math.random() * 3); E.hold(true);
      const ti = tierOf(round); if (round > 1 && TIER[ti][0] === round) banner(ti);
      boxes.forEach((b, i) => { b.classList.toggle('has', i === has); b.classList.remove('pick', 'no', 'fly'); b.classList.add('up'); b.disabled = true; }); play('pop'); setTimeout(() => { if (!dead) { play('cluck'); boxes[has].classList.add('hej'); } }, 260);
      say(round === 1 ? L('He is in that one. For now.', 'Han är i den där. Än så länge.') : pick(SV ? ['Titta noga.', 'Han är där inne. Förmodligen.', 'Vänd dig inte om.'] : ['Watch closely.', 'He is in there. Probably.', 'Do not turn around.']));
      await wait(1100); if (dead) return; boxes.forEach(b => b.classList.remove('up', 'hej')); play('stamp'); await wait(450); if (dead) return; tick = 0;
      const swaps = Math.min(13, 2 + round), dur = Math.max(170, 520 - round * 35); say(L('The boxes are moving.', 'Lådorna flyttas.'));
      for (let k = 0; k < swaps; k++) {
        const r = Math.random(), to = pos.slice();
        if (round >= 4 && r < .25) { const d = Math.random() < .5 ? 1 : 2; await shift(pos.map(p => (p + d) % 3), dur * 1.3); }            // all three at once
        else { const a = Math.floor(Math.random() * 3), c = (a + 1 + Math.floor(Math.random() * 2)) % 3; [to[a], to[c]] = [to[c], to[a]]; if (round >= 6 && r > .85) { await shift(to, dur * .8, true); if (dead) return; } await shift(to, dur); }   // sometimes they only pretend first
        if (dead) return; await wait(40); if (dead) return;
      }
      [0, 1, 2].sort((a, b) => pos[a] - pos[b]).forEach(i => { boxes[i].setAttribute('aria-label', names[pos[i]]); stage.appendChild(boxes[i]); });
      play('roll'); boxes.forEach(b => b.classList.add('pick'));
      say(L('Which box?', 'Vilken låda?')); boxes.forEach(b => { b.disabled = false; }); busy = false; stage.querySelector('.sbox').focus({ preventScroll: true });
    }
    async function choose(i) {
      if (busy) return; busy = true; const n = round; boxes.forEach(b => { b.disabled = true; b.classList.remove('pick'); }); boxes[i].classList.add('up'); play('pop');
      if (i === has) {
        play('ding'); play('cluck'); boxes[i].classList.add('hej', 'fly'); flash('ok'); confetti(boxes[i], 24, ['#e9eaf2', '#ffffff', '#ffd23f', '#ff2d9c', '#22e1ff']); float(boxes[i], '+1');
        if (round === 5 || round === 10 || (round > 10 && round % 5 === 0)) { setTimeout(() => { if (!dead) { play('egg'); float(boxes[i], L(`${n} in a row`, `${n} i rad`), 'big'); } }, 380); }
        say(round === 5 ? L('Five in a row. The rooster is uneasy about this.', 'Fem i rad. Tuppen är lite orolig.') : round === 10 ? L('Ten in a row. The Institute has started filming.', 'Tio i rad. Institutet har börjat filma.') : pick(SV ? ['Rätt. Det var lådan.', 'Ja. Han visste att du skulle välja den.', 'Rätt. Institutet är imponerat.'] : ['Correct. It was the box.', 'Yes. He knew you would.', 'Correct. The Institute is impressed.']));
        round++; keep(round - 1); hud(); await wait(1300); if (dead) return; boxes.forEach(b => b.classList.remove('up', 'hej')); await wait(400); if (!dead) next();
      } else {
        play('err'); boxes[i].classList.add('no'); flash('no'); if (window.SPSound && SPSound.buzz) SPSound.buzz(50); await wait(500); if (dead) return; play('sad'); boxes[has].classList.add('up', 'hej'); float(boxes[has], L('Here!', 'Här!'), 'here'); E.hold(false);
        const run = round - 1; end();
        say(run === 0 ? L('He was in the other one. It was always the other one.', 'Han var i den andra. Det var alltid den andra.') : L(`It was the box. Just not that box. You followed him for ${run} round${run === 1 ? '' : 's'}.`, `Det var lådan. Bara inte den lådan. Du följde honom i ${run} ${run === 1 ? 'omgång' : 'omgångar'}.`)); hud();
        const g = q('sgo'); g.textContent = L('Try again', 'Försök igen'); g.hidden = false; E.focus(g);
        g.onclick = () => { round = 1; shell.dataset.tier = 0; boxes.forEach(b => b.classList.remove('up', 'hej', 'no', 'fly')); hud(); setTimeout(() => { if (!dead) next(); }, 380); };
        const s = q('sshare'); s.hidden = run < 3; s.onclick = e => E.share(L(`I followed the rooster for ${run} rounds in Which box? It was always the box.`, `Jag följde tuppen i ${run} omgångar i Vilken låda? Det var alltid lådan.`), e.currentTarget, 'shell');
      }
    }
    q('sgo').onclick = next; E.focus(q('sgo'));
    E.stop(() => { if (round > 1) end(); dead = true; timers.forEach(clearTimeout); moving.forEach(a => a.cancel()); E.hold(false); });
  }
  window.SPGames = { catch: startCatch, shell: startShell, _stops: STOPS, _fika: fikaNow, _scenery: scenery, _draw: DRAW };
})();
