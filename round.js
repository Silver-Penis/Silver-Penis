/* Tuppens runda (The rooster's round). A one-line path puzzle from the Institute.
   Draw one line from box 1 through every square, visiting the numbered boxes in order. Pianos are walls.
   Every puzzle is made from a path that already works, so each one can be solved.
   Shared by the website and the app. Use: SPRound.mount(element, {sv: true|false, img: 'media/rooster.png'}) */
(function () {
  const STORE = 'sp-round';
  const T = {
    en: {
      daily: d => `Today's round · ${d}`, practice: n => `Practice round · ${n} × ${n}`,
      help: 'Start at box 1. Draw one line through every square and visit the boxes in order. Pianos cannot be crossed.',
      order: 'That box is not next. The rooster goes in order.',
      wall: 'There is a piano in the way. The rooster will not climb it.',
      notAll: 'Not every square has been visited. The rooster has noticed.',
      lastBox: 'That is the last box. Now cover the squares that are left, and the round is done.',
      win: t => `The rooster has completed his rounds. Time: ${t}.`,
      winDaily: 'The Institute has recorded it. There will be another round tomorrow.',
      winBest: t => `Your best today: ${t}. The Institute has recorded it. There will be another round tomorrow.`,
      winPractice: 'Practice is not recorded. The rooster still noticed.',
      done: t => `You finished today's round in ${t}. A new round comes at midnight. You can walk it again.`,
      undo: 'Undo', reset: 'Start over', toPractice: 'Practice', newPractice: 'New practice round', toDaily: "Today's round",
      board: 'Puzzle grid. Drag from box 1, or use the arrow keys.', time: 'Time', loc: 'en-AU'
    },
    sv: {
      daily: d => `Dagens runda · ${d}`, practice: n => `Övningsrunda · ${n} × ${n}`,
      help: 'Börja vid låda 1. Dra en linje genom varje ruta och besök lådorna i ordning. Pianon går inte att passera.',
      order: 'Den lådan är inte näst på tur. Tuppen går i ordning.',
      wall: 'Det står ett piano i vägen. Tuppen klättrar inte över det.',
      notAll: 'Alla rutor är inte besökta. Tuppen har märkt det.',
      lastBox: 'Det är den sista lådan. Täck nu rutorna som är kvar, så är rundan klar.',
      win: t => `Tuppen har gått sin runda. Tid: ${t}.`,
      winDaily: 'Institutet har noterat tiden. I morgon blir det en ny runda.',
      winBest: t => `Ditt bästa i dag: ${t}. Institutet har noterat tiden. I morgon blir det en ny runda.`,
      winPractice: 'Övningar noteras inte. Tuppen märkte det ändå.',
      done: t => `Du klarade dagens runda på ${t}. En ny runda kommer vid midnatt. Du kan gå den igen.`,
      undo: 'Ångra', reset: 'Börja om', toPractice: 'Öva', newPractice: 'Ny övningsrunda', toDaily: 'Dagens runda',
      board: 'Pusselrutnät. Dra från låda 1, eller använd piltangenterna.', time: 'Tid', loc: 'sv-SE'
    }
  };

  // ---- Seeded random numbers, so a date always gives the same puzzle.
  function hash(str) { let h = 1779033703 ^ str.length; for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); } return () => { h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return (h ^= h >>> 16) >>> 0; }; }
  function rngFrom(seed) { let a = hash(seed)(); return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const shuffle = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // ---- Make a puzzle: a path through every square, numbered boxes along it, and pianos where the path never goes.
  function nbrs(N, c) { const x = c % N, y = (c / N) | 0, o = []; if (x > 0) o.push(c - 1); if (x < N - 1) o.push(c + 1); if (y > 0) o.push(c - N); if (y < N - 1) o.push(c + N); return o; }
  function hamPath(N, r) {
    const L = N * N;
    for (let tries = 0; tries < 200; tries++) {
      const seen = new Uint8Array(L), path = [];
      let budget = 40000;
      const go = c => {
        seen[c] = 1; path.push(c);
        if (path.length === L) return true;
        if (--budget < 0) return false;
        const opts = shuffle(nbrs(N, c).filter(n => !seen[n]), r)
          .map(n => [n, nbrs(N, n).filter(m => !seen[m]).length]).sort((a, b) => a[1] - b[1]);
        for (const [n] of opts) if (go(n)) return true;
        seen[c] = 0; path.pop(); return false;
      };
      // On an odd grid a full path must start on a square of the majority colour, like a chessboard.
      let st = Math.floor(r() * L);
      if (N % 2 && ((st % N) + ((st / N) | 0)) % 2) st = (st + 1) % L;
      if (go(st)) return path;
    }
    // Fallback that always works: a snake.
    const p = []; for (let y = 0; y < N; y++) for (let i = 0; i < N; i++) p.push(y * N + (y % 2 ? N - 1 - i : i)); return p;
  }
  function makePuzzle(seed, N) {
    const r = rngFrom(seed), sol = hamPath(N, r), L = N * N;
    const K = N <= 5 ? 6 : N === 6 ? 8 : 10;
    const mid = shuffle(Array.from({ length: L - 2 }, (_, i) => i + 1), r).slice(0, K - 2).sort((a, b) => a - b);
    const idx = [0, ...mid, L - 1], num = {};
    idx.forEach((p, i) => { num[sol[p]] = i + 1; });
    const onPath = new Set(); for (let i = 1; i < L; i++) onPath.add(key(sol[i - 1], sol[i]));
    const cand = [];
    for (let c = 0; c < L; c++) for (const n of nbrs(N, c)) if (n > c && !onPath.has(key(c, n))) cand.push(key(c, n));
    const walls = new Set(shuffle(cand, r).slice(0, N + 1));
    return { N, num, K, walls, start: sol[0] };
  }
  // The round is done when every square has been visited and the boxes were met in order (1, 2, 3...).
  // The line may end anywhere, not only on the last box.
  function isDone(P, path) {
    if (path.length !== P.N * P.N || new Set(path).size !== path.length) return false;
    let n = 1; for (const c of path) { if (P.num[c]) { if (P.num[c] !== n) return false; n++; } }
    return n === P.K + 1;
  }
  const key = (a, b) => a < b ? a + '-' + b : b + '-' + a;
  const fmt = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const load = () => { try { return JSON.parse(localStorage.getItem(STORE) || '{}') || {}; } catch (e) { return {}; } };
  const keep = v => { try { localStorage.setItem(STORE, JSON.stringify(v)); } catch (e) {} };

  const CSS = `
.spr{color:#f3eefe;font-family:Jost,system-ui,sans-serif;max-width:460px;margin:0 auto}
.spr .spr-top{display:flex;justify-content:space-between;align-items:baseline;gap:10px;margin:0 0 8px}
.spr .spr-lbl{font:italic 800 14px Montserrat,sans-serif;color:#ffd23f;margin:0}
.spr .spr-tm{font:italic 800 16px Montserrat,sans-serif;font-variant-numeric:tabular-nums;margin:0}
.spr .spr-b{position:relative;width:100%;aspect-ratio:1;border-radius:16px;background:#0d0424;border:2px solid #3a2470;touch-action:none;user-select:none;-webkit-user-select:none;outline:none;overflow:hidden}
.spr .spr-b:focus-visible{border-color:#22e1ff}
.spr .spr-g{position:absolute;inset:0;display:grid}
.spr .spr-c{min-width:0;min-height:0;overflow:hidden;border:1px solid #23124d;display:grid;place-items:center;transition:background .15s}
.spr .spr-c.on{background:rgba(255,45,156,.16)}
.spr .spr-n{position:relative;z-index:3;width:62%;height:62%;border-radius:22%;display:grid;place-items:center;font:italic 900 clamp(13px,4vw,20px) Montserrat,sans-serif;color:#1a0626;background:linear-gradient(135deg,#f5f5f7,#a9aab6 45%,#e9e9ef 55%,#8e8f9c);box-shadow:0 2px 0 #5b5c68,inset 0 0 0 1px #fff8}
.spr .spr-c.on .spr-n{background:linear-gradient(135deg,#ffe36e,#ffb800 50%,#ffd23f);box-shadow:0 2px 0 #9a6b00}
.spr svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2}
.spr .spr-w{position:absolute;z-index:4;border-radius:3px;pointer-events:none;background:repeating-linear-gradient(var(--d),#fdfdfd 0 6px,#111 6px 9px);box-shadow:0 0 0 2px #111}
.spr .spr-h{position:absolute;z-index:5;pointer-events:none;transition:left .12s,top .12s}
.spr .spr-h img{width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 2px 3px #000a)}
.spr .spr-msg{min-height:3em;margin:10px 0 0;font-size:15px;line-height:1.4;color:#c9bfe6}
.spr .spr-msg b{color:#ffd23f}
.spr .spr-btns{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
.spr .spr-btns button{flex:1 1 auto;min-height:44px;padding:8px 12px;border-radius:999px;border:1px solid #3a2470;background:#22104a;color:#f3eefe;font:italic 800 14px Montserrat,sans-serif;cursor:pointer}
.spr .spr-btns button.p{border-color:#22e1ff}
.spr.win .spr-b{border-color:#ffd23f;box-shadow:0 0 24px #ffd23f55}
@media(prefers-reduced-motion:reduce){.spr .spr-h{transition:none}}`;

  function mount(el, opt) {
    if (!el) return;
    opt = opt || {};
    const t = T[opt.sv ? 'sv' : 'en'];
    if (!document.getElementById('spr-css')) { const st = document.createElement('style'); st.id = 'spr-css'; st.textContent = CSS; document.head.appendChild(st); }
    el.classList.add('spr');
    el.innerHTML = `<div class="spr-top"><p class="spr-lbl" data-x="lbl"></p><p class="spr-tm" aria-label="${t.time}" data-x="tm">0:00</p></div>
<div class="spr-b" tabindex="0" role="application" aria-label="${t.board}" data-x="b"><div class="spr-g" data-x="g"></div><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline data-x="ln" fill="none" stroke="#ff2d9c" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/></svg><div class="spr-h" data-x="h"><img src="${opt.img || 'media/rooster.png'}" alt=""></div></div>
<p class="spr-msg" aria-live="polite" data-x="msg"></p>
<p class="spl-streak" data-streak="round" hidden></p>
<div class="spr-btns"><button type="button" data-x="undo">${t.undo}</button><button type="button" data-x="reset">${t.reset}</button><button type="button" class="p" data-x="mode"></button></div>`;
    const x = n => el.querySelector(`[data-x="${n}"]`);
    const B = x('b'), G = x('g');
    let P, path, nextNum, started, t0, timer, won, mode = 'daily', pseed = 0, cells = [];

    function setup() {
      clearInterval(timer); started = false; won = false; el.classList.remove('win');
      const date = today();
      if (mode === 'daily') P = makePuzzle('tuppen-' + date, 6);
      else { const N = [5, 6, 7][pseed % 3]; P = makePuzzle('practice-' + Date.now() + '-' + pseed, N); }
      const N = P.N;
      x('lbl').textContent = mode === 'daily' ? t.daily(new Date().toLocaleDateString(t.loc, { day: 'numeric', month: 'long' })) : t.practice(N);
      x('mode').textContent = mode === 'daily' ? t.toPractice : t.newPractice;
      if (lbBtn) lbBtn.hidden = mode !== 'daily';
      G.style.gridTemplateColumns = G.style.gridTemplateRows = `repeat(${N},minmax(0,1fr))`;
      G.innerHTML = ''; cells = [];
      for (let c = 0; c < N * N; c++) {
        const d = document.createElement('div'); d.className = 'spr-c';
        if (P.num[c]) { const b = document.createElement('span'); b.className = 'spr-n'; b.textContent = P.num[c]; d.appendChild(b); }
        G.appendChild(d); cells.push(d);
      }
      B.querySelectorAll('.spr-w').forEach(w => w.remove());
      const s = 100 / N;
      P.walls.forEach(k => {
        const [a, b] = k.split('-').map(Number), w = document.createElement('div'); w.className = 'spr-w';
        const ax = a % N, ay = (a / N) | 0;
        if (b === a + 1) { w.style.cssText = `left:calc(${(ax + 1) * s}% - 4px);top:calc(${ay * s}% + 3px);width:8px;height:calc(${s}% - 6px);--d:180deg`; }
        else { w.style.cssText = `left:calc(${ax * s}% + 3px);top:calc(${(ay + 1) * s}% - 4px);height:8px;width:calc(${s}% - 6px);--d:90deg`; }
        B.appendChild(w);
      });
      x('ln').setAttribute('stroke-width', String(Math.max(3, 38 / N)));
      const h = x('h'); h.style.width = h.style.height = `calc(${s}% - 4px)`;
      path = [P.start]; nextNum = 2;
      x('tm').textContent = '0:00';
      const rec = load()[date];
      say(mode === 'daily' && rec ? t.done(fmt(rec)) : t.help);
      draw();
    }
    function say(m) { x('msg').textContent = m; }
    function draw() {
      const N = P.N, s = 100 / N, on = new Set(path);
      cells.forEach((d, c) => d.classList.toggle('on', on.has(c)));
      x('ln').setAttribute('points', path.map(c => `${(c % N + .5) * s},${(((c / N) | 0) + .5) * s}`).join(' '));
      const hd = path[path.length - 1], h = x('h');
      h.style.left = `calc(${(hd % N) * s}% + 2px)`; h.style.top = `calc(${((hd / N) | 0) * s}% + 2px)`;
    }
    function recount() { nextNum = 1; path.forEach(c => { if (P.num[c] === nextNum) nextNum++; }); }
    function tick() { x('tm').textContent = fmt(Math.floor((Date.now() - t0) / 1000)); }
    function step(c) {
      if (won) return false;
      const hd = path[path.length - 1];
      if (path.length > 1 && c === path[path.length - 2]) { path.pop(); recount(); draw(); return true; }
      if (path.includes(c) || !nbrs(P.N, hd).includes(c)) return false;
      const snd = n => { if (window.SPSound) SPSound.play(n, path.length / (P.N * P.N)); };
      if (P.walls.has(key(hd, c))) { say(t.wall); snd('err'); return false; }
      if (P.num[c] && P.num[c] !== nextNum) { say(t.order); snd('err'); return false; }
      if (!started) { started = true; t0 = Date.now(); timer = setInterval(tick, 1000); }
      path.push(c); if (P.num[c]) nextNum++; snd(P.num[c] ? 'box' : 'step');
      draw(); check(); return true;
    }
    function check() {
      if (isDone(P, path)) return finish();
      if (P.num[path[path.length - 1]] === P.K) say(t.lastBox);
    }
    function finish() {
      won = true; clearInterval(timer); el.classList.add('win'); if (window.SPSound) SPSound.play('win');
      const secs = Math.max(1, Math.round((Date.now() - t0) / 1000)); x('tm').textContent = fmt(secs);
      let extra = t.winPractice;
      if (mode === 'daily') {
        const all = load(), d = today(), prev = all[d];
        if (!prev || secs < prev) { all[d] = secs; Object.keys(all).sort().slice(0, -30).forEach(k => delete all[k]); keep(all); }
        extra = prev ? t.winBest(fmt(Math.min(prev, secs))) : t.winDaily;
        if (window.SPScores) SPScores.submit('round_' + d.replace(/-/g, ''), secs);
        if (window.SPLoyal) SPLoyal.mark('round', { secs });
      }
      say(`${t.win(fmt(secs))} ${extra}`);
    }
    function cellAt(e) {
      const r = B.getBoundingClientRect(), N = P.N;
      const cx = Math.floor((e.clientX - r.left) / r.width * N), cy = Math.floor((e.clientY - r.top) / r.height * N);
      if (cx < 0 || cy < 0 || cx >= N || cy >= N) return -1;
      return cy * N + cx;
    }
    // Walk toward the finger one square at a time, so a fast swipe does not skip squares.
    function towards(c) {
      const N = P.N;
      for (let guard = 0; guard < N * 2; guard++) {
        const hd = path[path.length - 1];
        if (hd === c) return;
        if (path.length > 1 && path.indexOf(c) === path.length - 2) { step(c); return; }
        const dx = (c % N) - (hd % N), dy = ((c / N) | 0) - ((hd / N) | 0);
        const opts = Math.abs(dx) >= Math.abs(dy) ? [dx ? hd + Math.sign(dx) : -1, dy ? hd + Math.sign(dy) * N : -1] : [dy ? hd + Math.sign(dy) * N : -1, dx ? hd + Math.sign(dx) : -1];
        if (!opts.some(o => o >= 0 && step(o))) return;
      }
    }
    let drag = false;
    B.addEventListener('pointerdown', e => {
      if (won) return;
      const c = cellAt(e); if (c < 0) return;
      const i = path.indexOf(c);
      if (i >= 0) { if (i < path.length - 1) { path = path.slice(0, i + 1); recount(); draw(); } }
      else towards(c);
      drag = true; B.setPointerCapture(e.pointerId); e.preventDefault(); B.focus({ preventScroll: true });
    });
    B.addEventListener('pointermove', e => { if (!drag) return; const c = cellAt(e); if (c >= 0) towards(c); });
    const end = () => { drag = false; };
    B.addEventListener('pointerup', end); B.addEventListener('pointercancel', end);
    B.addEventListener('keydown', e => {
      const N = P.N, hd = path[path.length - 1], m = { ArrowLeft: hd % N ? hd - 1 : -1, ArrowRight: hd % N < N - 1 ? hd + 1 : -1, ArrowUp: hd >= N ? hd - N : -1, ArrowDown: hd < N * (N - 1) ? hd + N : -1 }[e.key];
      if (m === undefined) { if (e.key === 'Backspace') { x('undo').click(); e.preventDefault(); } return; }
      e.preventDefault(); if (m >= 0) step(m);
    });
    x('undo').addEventListener('click', () => { if (won || path.length < 2) return; path.pop(); recount(); draw(); say(t.help); });
    x('reset').addEventListener('click', () => { if (won) { setup(); return; } path = [P.start]; recount(); draw(); say(t.help); });
    x('mode').addEventListener('click', () => { if (mode === 'daily') mode = 'practice'; pseed++; setup(); renderMode(); });
    function renderMode() {
      if (lbBtn) { lbBtn.hidden = mode !== 'daily'; if (mode !== 'daily' && lbBtn.getAttribute('aria-expanded') === 'true') lbBtn.click(); }
      let back = el.querySelector('[data-x="daily"]');
      if (mode === 'practice' && !back) { back = document.createElement('button'); back.type = 'button'; back.dataset.x = 'daily'; back.textContent = t.toDaily; back.addEventListener('click', () => { mode = 'daily'; setup(); back.remove(); renderMode(); }); el.querySelector('.spr-btns').appendChild(back); }
    }
    let lbBtn = null;
    if (window.SPLoyal) SPLoyal.fill(el);
    if (window.SPScores) lbBtn = SPScores.toggle(el.querySelector('.spr-btns'), () => 'round_' + today().replace(/-/g, ''), { sv: opt.sv });
    setup();
  }
  window.SPRound = { mount, _make: makePuzzle, _done: isDone };
})();
