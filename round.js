/* Tuppens runda (The rooster's round). A one-line path puzzle from the Institute.
   Draw one line from box 1 through every square, visiting the numbered boxes in order. Pianos are walls.
   Every puzzle is made from a path that already works, so each one can be solved. A date always gives the same puzzle to everybody.
   The day's round starts under a cover: the clock begins when you press Start, and stops if you leave the page.
   Only the first walk of the day is recorded. "Without the clock" has no time and no scoreboard, but counts for everything else.
   Shared by the website and the app. Use: SPRound.mount(element, {sv: true|false, img: 'media/rooster.png'}); SPRound.busy()
   Kept on the device: 'sp-round' {date: seconds}, 'sp-round-x' {date: {c: walked calmly, g: one letter per box, and p, t, h, b while unfinished}} */
(function () {
  const STORE = 'sp-round', EXTRA = 'sp-round-x', CALM = 'sp-round-calm', PRICE = 10;
  const T = {
    en: {
      title: "Today's round", daily: d => `Today's round · ${d}`, practice: n => `Practice round · ${n} × ${n}`,
      start: 'Start', resume: 'Carry on', again: 'Walk it again', paused: 'Paused',
      clock: 'The clock starts when you press.', noClock: 'No clock. Take as long as you like.', firstOnly: 'Only the first walk of the day is recorded. A new round comes at midnight.',
      still: 'The rooster is standing exactly where you left him.', doneIn: t => `Done today: ${t}`, doneCalm: 'Walked today',
      help: 'Start at box 1. Draw one line through every square and visit the boxes in order. Pianos cannot be crossed.',
      order: n => `Not that one yet. Box ${n} is next. The rooster goes in order.`,
      wall: ['There is a piano in the way. The rooster will not climb it.', 'That was a piano. It is in tune, at least.', 'The piano has not moved since last time.', 'The piano was here first.'],
      stuck: 'It stops here. Step back a little, or ask the rooster.',
      lastBox: 'That was the last box. Now cover the squares that are left, and the round is done.',
      win: t => `The rooster has completed his round. Time: ${t}.`, winCalm: 'The rooster has completed his round. Nobody timed him. He liked that.',
      winAgain: t => `Walked again in ${t}, for pleasure. Only the first walk of the day is recorded.`, winPractice: 'Practice is not recorded. The rooster still noticed.',
      undo: 'Undo', unline: 'Bring my line back', back: 'Your line is back.', reset: 'Start over', ask: 'Ask the rooster', askCost: 'costs ten seconds',
      asked: 'The rooster took one step for you.', askedBack: 'The rooster walked back to where it went wrong, and took one step for you.', cost: 'Ten seconds.',
      toPractice: 'Practice', newPractice: 'New practice round', toDaily: "Today's round",
      calm: 'Without the clock', calmOn: 'No clock and no scoreboard. The round still counts for your streak and your fika card.', calmOff: 'The clock is back.', calmLate: 'The clock will be back for the next round.', calmTm: 'no clock',
      count: 'The Institute is counting.', offline: 'No contact with the scoreboard right now. Your time is kept here and sent later.',
      tune: "Today's tune", share: 'Share your round', next: (h, m) => `Next round in ${h ? h + ' h ' : ''}${m} min`, legend: '📦 found   🎹 walked into a piano   🐓 asked the rooster',
      sum: (a, b, c) => `${a} boxes found, ${b} times a piano was in the way, ${c} times the rooster was asked`, row: d => `${d} days in a row`, shName: d => `The Rooster's Round, ${d}`, shCalm: 'without a clock',
      board: 'Puzzle grid. Drag from box 1, or use the arrow keys.', keys: 'Arrow keys walk. Backspace takes a step back. Space tells you what is around you and where the next box is.',
      at: (r, c) => `Row ${r}, column ${c}.`, box: n => `Box ${n}.`, dirs: ['Up', 'Right', 'Down', 'Left'], edge: 'edge', piano: 'piano', been: 'already visited', free: 'free', bx: n => `box ${n}`,
      nxt: (n, w) => `Next is box ${n}: ${w}.`, v: ['up', 'down'], h: ['left', 'right'], left: n => `${n} squares left.`, time: 'Time', loc: 'en-AU',
      wd: ['The Sunday walk. Half of Sweden is out doing the same.', 'Monday. The rooster would also have liked to sleep in.', 'Tuesday. Nothing is special about Tuesday. That is what is nice about it.', 'Little Saturday. In Sweden, Wednesday is allowed to pretend.', 'Thursday. Sweden is having pea soup and pancakes. It has been decided.', 'Fredagsmys, the cosy Friday. First the round, then the sofa.', 'In Sweden, Saturday is the day for sweets. The round counts as one.']
    },
    sv: {
      title: 'Dagens runda', daily: d => `Dagens runda · ${d}`, practice: n => `Övningsrunda · ${n} × ${n}`,
      start: 'Starta', resume: 'Fortsätt', again: 'Gå den igen', paused: 'Paus',
      clock: 'Klockan startar när du trycker.', noClock: 'Ingen klocka. Ta den tid du behöver.', firstOnly: 'Bara dagens första runda noteras. En ny kommer vid midnatt.',
      still: 'Tuppen står precis där du lämnade honom.', doneIn: t => `Klar i dag: ${t}`, doneCalm: 'Klar i dag',
      help: 'Börja vid låda 1. Dra en linje genom varje ruta och besök lådorna i ordning. Pianon går inte att passera.',
      order: n => `Inte den än. Låda ${n} är näst på tur. Tuppen går i ordning.`,
      wall: ['Det står ett piano i vägen. Tuppen klättrar inte över det.', 'Det där var ett piano. Det är i alla fall stämt.', 'Pianot har inte flyttat på sig sedan sist.', 'Pianot stod här först.'],
      stuck: 'Här tar det stopp. Backa lite, eller fråga tuppen.',
      lastBox: 'Det var den sista lådan. Täck nu rutorna som är kvar, så är rundan klar.',
      win: t => `Tuppen har gått sin runda. Tid: ${t}.`, winCalm: 'Tuppen har gått sin runda. Ingen tog tid. Det gillade han.',
      winAgain: t => `Du gick den igen på ${t}, för nöjes skull. Bara dagens första runda noteras.`, winPractice: 'Övningar noteras inte. Tuppen märkte det ändå.',
      undo: 'Ångra', unline: 'Ta tillbaka min linje', back: 'Din linje är tillbaka.', reset: 'Börja om', ask: 'Fråga tuppen', askCost: 'kostar tio sekunder',
      asked: 'Tuppen tog ett steg åt dig.', askedBack: 'Tuppen backade till där det gick fel och tog ett steg åt dig.', cost: 'Tio sekunder.',
      toPractice: 'Öva', newPractice: 'Ny övningsrunda', toDaily: 'Dagens runda',
      calm: 'Utan klocka', calmOn: 'Ingen klocka och ingen topplista. Rundan räknas ändå för din svit och ditt fikakort.', calmOff: 'Klockan är tillbaka.', calmLate: 'Klockan är tillbaka till nästa runda.', calmTm: 'utan klocka',
      count: 'Institutet räknar.', offline: 'Ingen kontakt med topplistan just nu. Tiden sparas här och skickas senare.',
      tune: 'Dagens låt', share: 'Dela din runda', next: (h, m) => `Nästa runda om ${h ? h + ' tim ' : ''}${m} min`, legend: '📦 hittad   🎹 gick in i ett piano   🐓 frågade tuppen',
      sum: (a, b, c) => `${a} lådor hittade, ${b} gånger stod ett piano i vägen, ${c} gånger fick tuppen hjälpa till`, row: d => `${d} dagar i rad`, shName: d => `Tuppens runda, ${d}`, shCalm: 'utan klocka',
      board: 'Pusselrutnät. Dra från låda 1, eller använd piltangenterna.', keys: 'Piltangenterna går. Backsteg tar ett steg tillbaka. Mellanslag berättar vad som finns runt dig och var nästa låda är.',
      at: (r, c) => `Rad ${r}, kolumn ${c}.`, box: n => `Låda ${n}.`, dirs: ['Upp', 'Höger', 'Ner', 'Vänster'], edge: 'kant', piano: 'piano', been: 'redan besökt', free: 'fritt', bx: n => `låda ${n}`,
      nxt: (n, w) => `Näst på tur är låda ${n}: ${w}.`, v: ['upp', 'ner'], h: ['till vänster', 'till höger'], left: n => `${n} rutor kvar.`, time: 'Tid', loc: 'sv-SE',
      wd: ['Söndagspromenad. Halva Sverige är ute och går samma runda.', 'Måndag. Inte ens tuppen är uppe med tuppen.', 'Tisdag. Det är inget särskilt med tisdagar. Det är det fina med dem.', 'Lillördag. Onsdagen får låtsas i dag.', 'Torsdag. Ärtsoppa och pannkakor. Det är bestämt.', 'Fredagsmys. Först rundan, sedan soffan.', 'Lördagsgodis. Rundan räknas som godis.']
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
    return { N, num, K, walls, start: sol[0], sol };
  }
  // The round is done when every square has been visited and the boxes were met in order (1, 2, 3...).
  // The line may end anywhere, not only on the last box.
  function isDone(P, path) {
    if (path.length !== P.N * P.N || new Set(path).size !== path.length) return false;
    let n = 1; for (const c of path) { if (P.num[c]) { if (P.num[c] !== n) return false; n++; } }
    return n === P.K + 1;
  }
  const key = (a, b) => a < b ? a + '-' + b : b + '-' + a;
  // From 2027 the week has a shape: small rounds on Monday and Friday, a big one to make last on Saturday and Sunday.
  function sizeFor(date) {
    if (date < '2027-01-01') return 6;
    const [y, m, d] = date.split('-').map(Number); return [7, 5, 6, 6, 6, 5, 7][new Date(y, m - 1, d).getDay()];
  }
  // Finish a walk that has been started. Gives every square in order, null if it cannot be done, undefined if the search gave up.
  function complete(P, begun, budget) {
    const N = P.N, L = N * N, seen = new Uint8Array(L), path = begun.slice(), mark = new Uint32Array(L), q = new Uint8Array(L);
    const near = P.near || (P.near = Array.from({ length: L }, (_, c) => nbrs(N, c).filter(n => !P.walls.has(key(c, n)))));
    let next = 1, stamp = 0, left = budget || 20000;
    path.forEach(c => { seen[c] = 1; if (P.num[c]) next++; });
    // Can every square that is left still be reached, with at most one dead end among them?
    const alive = hd => {
      let h = 0, e = 0, ends = 0; mark[hd] = ++stamp; q[e++] = hd;
      while (h < e) for (const m of near[q[h++]]) if (!seen[m] && mark[m] !== stamp) { mark[m] = stamp; q[e++] = m; }
      if (e - 1 !== L - path.length) return false;
      for (let i = 1; i < e; i++) { let f = 0; for (const m of near[q[i]]) if (!seen[m] || m === hd) f++; if (!f || (f === 1 && ++ends > 1)) return false; }
      return true;
    };
    const go = hd => {
      if (path.length === L) return true;
      if (--left < 0) return undefined;
      if (!alive(hd)) return false;
      const o = near[hd].filter(n => !seen[n] && (!P.num[n] || P.num[n] === next)).map(n => [n, near[n].filter(m => !seen[m]).length]).sort((a, b) => a[1] - b[1]);
      for (const [n] of o) {
        const b = P.num[n] ? 1 : 0; seen[n] = 1; path.push(n); next += b;
        const r = go(n); if (r !== false) return r;
        next -= b; path.pop(); seen[n] = 0;
      }
      return false;
    };
    const r = go(path[path.length - 1]); return r ? path : r === false ? null : undefined;
  }
  // The rooster's advice: how much of the walk is still good, and the next square after that.
  function advice(P, path) {
    for (let n = path.length; n > 0; n--) { const f = complete(P, path.slice(0, n), n === path.length ? 40000 : 8000); if (f && f.length > n) return { keep: n, next: f[n] }; }
    let n = 0; while (n < path.length && path[n] === P.sol[n]) n++;
    return { keep: n, next: P.sol[n] };
  }
  const fmt = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const load = k => { try { return JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch (e) { return {}; } };
  const put = (k, date, v) => { const all = load(k); if (v == null) delete all[date]; else all[date] = v; Object.keys(all).sort().slice(0, -30).forEach(x => delete all[x]); try { localStorage.setItem(k, JSON.stringify(all)); } catch (e) {} };
  const isCalm = () => { try { return localStorage.getItem(CALM) === '1'; } catch (e) { return false; } };
  // What this device has already done on a date: null, or {secs} (0 when it was walked without the clock).
  const result = date => { const secs = load(STORE)[date] || 0, x = load(EXTRA)[date]; return secs || (x && x.c) ? { secs, g: x && typeof x.g === 'string' ? x.g : '' } : null; };
  const live = new Set();                       // the boards on this page, so that busy() can ask them

  const CSS = `
.spr{color:#f3eefe;font-family:Jost,system-ui,sans-serif;max-width:460px;margin:0 auto}
.spr-vh{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.spr .spr-top{display:flex;justify-content:space-between;align-items:baseline;gap:10px;margin:0 0 8px}
.spr .spr-lbl{font:italic 800 14px Montserrat,sans-serif;color:#ffd23f;margin:0}
.spr .spr-tm{font:italic 800 16px Montserrat,sans-serif;font-variant-numeric:tabular-nums;margin:0;white-space:nowrap}
.spr [hidden]{display:none!important}
.spr .spr-f{position:relative;max-width:max(236px,calc(100vh - 140px));max-width:max(236px,calc(100svh - 140px));margin:0 auto;container-type:inline-size}
.spr .spr-b{position:relative;width:100%;aspect-ratio:1;border-radius:16px;background:#0d0424;border:2px solid #3a2470;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;outline:none;overflow:hidden}
.spr.play .spr-b{touch-action:none;cursor:pointer}
.spr .spr-b:focus-visible{border-color:#22e1ff;box-shadow:0 0 0 3px #22e1ff55}
.spr.hid .spr-g,.spr.hid svg,.spr.hid .spr-w,.spr.hid .spr-h{visibility:hidden}
.spr .spr-g{position:absolute;inset:0;display:grid}
.spr .spr-c{min-width:0;min-height:0;overflow:hidden;border:1px solid #23124d;display:grid;place-items:center;transition:background .15s}
.spr .spr-c.on{background:rgba(255,45,156,.16)}
.spr .spr-c.lit{background:rgba(255,210,63,.3)}
.spr .spr-n{position:relative;z-index:3;width:62%;height:62%;border-radius:22%;display:grid;place-items:center;font:italic 900 clamp(13px,4vw,20px) Montserrat,sans-serif;font-size:clamp(12px,5.4cqw,20px);color:#1a0626;background:linear-gradient(135deg,#f5f5f7,#a9aab6 45%,#e9e9ef 55%,#8e8f9c);box-shadow:0 2px 0 #5b5c68,inset 0 0 0 1px #fff8}
.spr .spr-c.on .spr-n{background:linear-gradient(135deg,#ffe36e,#ffb800 50%,#ffd23f);box-shadow:0 2px 0 #9a6b00}
.spr .spr-c.got .spr-n{animation:spr-got .34s ease-out}
.spr .spr-b svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2}
.spr .spr-w{position:absolute;z-index:4;border-radius:3px;pointer-events:none;background:repeating-linear-gradient(var(--d),#fdfdfd 0 6px,#111 6px 9px);box-shadow:0 0 0 2px #111}
.spr .spr-w.hit{animation:spr-hit .34s linear}
.spr .spr-h{position:absolute;left:0;top:0;z-index:5;pointer-events:none;transition:transform .12s}
.spr .spr-h img{display:block;width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 2px 3px #000a);transform:scaleX(var(--f,1)) rotate(var(--r,0deg));transition:transform .12s}
.spr .spr-cover{position:absolute;inset:0;z-index:8;box-sizing:border-box;overflow:auto;display:grid;align-content:center;justify-items:center;gap:8px;padding:14px;text-align:center;border-radius:16px;border:2px solid #ff2d9c;background:radial-gradient(circle at 50% 30%,#4a1766,#190838 62%,#0d0424)}
.spr .spr-cover[hidden]{display:none}
.spr .spr-cover img{width:27%;max-width:118px;filter:drop-shadow(0 8px 14px #0009)}
.spr .spr-cover .t{font:italic 900 clamp(20px,6.4vw,28px)/1.05 Montserrat,sans-serif;color:#fff;margin:0}
.spr .spr-cover p{margin:0;font-size:14.5px;line-height:1.3;color:#d8d0f0;max-width:34ch;text-wrap:balance}
.spr .spr-cover .go{all:unset;box-sizing:border-box;cursor:pointer;min-width:min(62%,220px);min-height:52px;padding:12px 26px;margin:4px 0 2px;border-radius:999px;border:2px solid #ff2d9c;background:linear-gradient(180deg,#dc1482,#c40f6c);color:#fff;font:italic 900 20px/1.2 Montserrat,sans-serif;text-align:center;box-shadow:0 8px 24px #ff2d9c55}
.spr .spr-cover .go.calm{background:#22104a;border-color:#22e1ff;box-shadow:none;font-size:16px;min-height:46px}
.spr .spr-cover .go:focus-visible,.spr .spr-btns button:focus-visible{outline:3px solid #ffd23f;outline-offset:3px}
.spr .spr-cover .go:active{transform:translateY(2px)}
@container (max-width:310px){.spr .spr-cover{gap:4px;padding:8px}.spr .spr-cover img{width:19%}.spr .spr-cover .t{font-size:19px}.spr .spr-cover p{font-size:13px;line-height:1.2}.spr .spr-cover .go{min-height:44px;padding:8px 20px;font-size:17px;margin:2px 0}}
@container (max-width:270px){.spr .spr-cover img{display:none}}
.spr .spr-msg{min-height:2.8em;margin:10px 0 0;font-size:15px;line-height:1.4;color:#c9bfe6}
.spr .spr-btns{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
.spr .spr-btns button{flex:1 1 auto;min-height:44px;padding:8px 12px;border-radius:999px;border:1px solid #3a2470;background:#22104a;color:#f3eefe;font:italic 800 14px Montserrat,sans-serif;cursor:pointer}
.spr .spr-btns button:disabled{opacity:.45;cursor:default}
.spr .spr-btns [data-x=undo],.spr .spr-btns [data-x=reset]{flex:1 1 0;min-width:0;padding:3px 8px;line-height:1.15}.spr .spr-btns [data-x=ask]{flex-basis:100%}
.spr .spr-btns button.p{border-color:#22e1ff}
.spr .spr-btns .sw{display:inline-flex;align-items:center;justify-content:center;gap:8px}
.spr .spr-btns .sw i{flex:none;width:34px;height:20px;border-radius:99px;background:#3a2470;position:relative;transition:background .15s}
.spr .spr-btns .sw i::after{content:"";position:absolute;left:3px;top:3px;width:14px;height:14px;border-radius:50%;background:#c9bfe6;transition:left .15s}
.spr .spr-btns .sw[aria-checked="true"] i{background:#22e1ff}.spr .spr-btns .sw[aria-checked="true"] i::after{left:17px;background:#0d0424}
.spr .spr-res{margin-top:12px;padding:14px;border-radius:16px;background:#1b0c40;border:2px solid #ffd23f;text-align:center}
.spr .spr-res[hidden]{display:none}
.spr .spr-res>p{margin:0 0 6px;font-size:15px;line-height:1.35;color:#d8d0f0}
.spr .spr-res>.rt{font:italic 900 30px/1 Montserrat,sans-serif;color:#ffd23f;font-variant-numeric:tabular-nums;margin-bottom:8px}
.spr .spr-res>.ic{font-size:22px;line-height:1.2;letter-spacing:.04em;margin:8px 0 2px}
.spr .spr-res>.lg{font-size:12.5px;color:#a99cd0;white-space:pre-wrap}
.spr .spr-res>.tn{margin:8px 0 0;font-size:13.5px;color:#a99cd0}
.spr .spr-res .spr-btns .p{flex-basis:100%;background:linear-gradient(180deg,#dc1482,#c40f6c);border-color:#ff2d9c;min-height:48px;font-size:16px}
.spr .spr-res>.spr-nx{margin:10px 0 0;font:italic 800 14px Montserrat,sans-serif;color:#22e1ff;font-variant-numeric:tabular-nums}
.spr.win .spr-b{border-color:#ffd23f;box-shadow:0 0 24px #ffd23f55}
@keyframes spr-got{40%{transform:scale(1.28) rotate(-6deg)}}
@keyframes spr-hit{20%{transform:translate(2px,-2px) rotate(2deg)}50%{transform:translate(-2px,1px) rotate(-2deg)}80%{transform:translate(1px,2px)}}
@media(prefers-reduced-motion:reduce){.spr .spr-h,.spr .spr-h img{transition:none}.spr .spr-w.hit,.spr .spr-c.got .spr-n{animation:none!important}}`;

  function mount(el, opt) {
    if (!el) return;
    opt = opt || {};
    const sv = !!opt.sv, t = T[sv ? 'sv' : 'en'], img = opt.img || 'media/rooster.png', still = matchMedia('(prefers-reduced-motion: reduce)');
    const snd = (n, v) => { if (window.SPSound) SPSound.play(n, v); };
    const esc = v => String(v).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    if (!document.getElementById('spr-css')) { const st = document.createElement('style'); st.id = 'spr-css'; st.textContent = CSS; document.head.appendChild(st); }
    const kid = 'spr-k' + live.size;
    el.classList.add('spr');
    el.innerHTML = `<div class="spr-top"><p class="spr-lbl" data-x="lbl"></p><p class="spr-tm"><span class="spr-vh">${t.time}: </span><span data-x="tm">0:00</span></p></div>
<div class="spr-f"><div class="spr-b" tabindex="-1" role="application" aria-label="${t.board}" aria-describedby="${kid}" data-x="b"><div class="spr-g" data-x="g"></div><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline data-x="ln" fill="none" stroke="#ff2d9c" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/></svg><div class="spr-h" data-x="h"><img src="${img}" alt=""></div></div><div class="spr-cover" data-x="cv" hidden></div></div>
<p class="spr-vh" id="${kid}">${t.keys}</p><p class="spr-vh" aria-live="assertive" data-x="sr"></p>
<p class="spr-msg" aria-live="polite" data-x="msg"></p>
<div class="spr-btns" data-x="b1"><button type="button" data-x="undo">${t.undo}</button><button type="button" data-x="reset">${t.reset}</button><button type="button" data-x="ask">🐓 ${t.ask}</button></div>
<div class="spr-res" data-x="res" hidden></div>
<p class="spl-streak" data-streak="round" hidden></p>
<div class="spr-btns" data-x="b2"><button type="button" class="p" data-x="mode"></button><button type="button" class="p" data-x="daily" hidden>${t.toDaily}</button><button type="button" role="switch" class="sw" data-x="calm"><i aria-hidden="true"></i>${t.calm}</button></div>`;
    const x = n => el.querySelector(`[data-x="${n}"]`);
    const B = x('b'), G = x('g'), H = x('h');
    let P, path, nextNum, phase = 'ready', running = false, acc = 0, t0 = 0, last = 0, timer, mode = 'daily', pseed = 0, cells = [], walls = {};
    let pdate = '', calm = false, old = null, hints = 0, bumps = 0, legs = [], cut = null, lastNo = '', wonAt = 0, lbBtn = null, quiet = false, stopWalk = null, crowd = '', seen = false, sent = null;

    // Nothing pops up over the board while somebody is walking.
    const hush = v => { if (v !== quiet && window.SPLoyal && SPLoyal.hold) { quiet = v; SPLoyal.hold(v); } };
    const elapsed = () => Math.floor((acc + (running ? Date.now() - t0 : 0)) / 1000) + hints * PRICE;
    const clock = () => { x('tm').textContent = calm && mode === 'daily' && phase !== 'won' ? t.calmTm : fmt(elapsed()); };
    const say = m => { x('msg').textContent = m; };
    const tell = m => { const e = x('sr'); e.textContent = ''; setTimeout(() => { e.textContent = m; }, 30); };
    const longDate = () => { const [y, m, d] = pdate.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString(t.loc, { day: 'numeric', month: 'long' }); };
    const isFirst = () => mode === 'daily' && !old;     // the walk that is recorded

    function setup() {
      if (stopWalk) stopWalk();
      clearInterval(timer); hush(false); phase = 'ready'; running = false; acc = t0 = hints = bumps = 0; legs = []; cut = null; lastNo = ''; crowd = ''; sent = null;
      el.classList.remove('win', 'play');
      pdate = today(); calm = isCalm();
      const daily = mode === 'daily', N = daily ? sizeFor(pdate) : [5, 6, 7][pseed % 3];
      P = makePuzzle(daily ? 'tuppen-' + pdate : 'practice-' + Date.now() + '-' + pseed, N);
      old = daily ? result(pdate) : null;
      x('lbl').textContent = daily ? t.daily(longDate()) : t.practice(N);
      x('mode').textContent = daily ? t.toPractice : t.newPractice;
      x('daily').hidden = daily; x('calm').hidden = !daily; x('calm').setAttribute('aria-checked', String(calm));
      if (lbBtn) { if (!daily && lbBtn.getAttribute('aria-expanded') === 'true') lbBtn.click(); lbBtn.hidden = !daily || calm; }
      G.style.gridTemplateColumns = G.style.gridTemplateRows = `repeat(${N},minmax(0,1fr))`;
      G.innerHTML = ''; cells = []; walls = {};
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
        B.appendChild(w); walls[k] = w;
      });
      x('ln').setAttribute('stroke-width', String(Math.max(3, 38 / N)));
      H.style.width = H.style.height = `calc(${s}% - 4px)`; H.style.setProperty('--f', 1);
      path = [P.start]; nextNum = 2;
      // Half a round from earlier today: the rooster is still standing there, and so is the clock.
      const half = isFirst() && load(EXTRA)[pdate];
      // Only a walk he could really have made is taken up again: one step at a time, no square twice, no pianos, and the boxes in order.
      const real = p => { const on = new Set(); let n = 1; return p.every((c, i) => { if (on.has(c) || (i && (!nbrs(N, p[i - 1]).includes(c) || P.walls.has(key(p[i - 1], c)))) || (P.num[c] && P.num[c] !== n)) return false; on.add(c); if (P.num[c]) n++; return true; }); };
      if (half && Array.isArray(half.p) && half.p[0] === P.start && half.p.length < N * N && real(half.p)) {
        path = half.p.slice(); acc = +half.t || 0; hints = +half.h || 0; bumps = +half.b || 0; legs = String(half.g || '').split('').map(c => c === '-' ? '' : c); recount();
      }
      draw(); clock();
      if (daily) { say(''); cover(); } else begin();
      results();
    }

    // ---- The cover: nothing of the puzzle shows until the clock is running.
    function cover() {
      const c = x('cv'), half = acc > 0 || path.length > 1, d = new Date();
      c.hidden = false; el.classList.remove('play'); el.classList.toggle('hid', !old); B.tabIndex = -1; buttons();
      c.innerHTML = `<img src="${img}" alt=""><p class="t">${esc(old ? (old.secs ? t.doneIn(fmt(old.secs)) : t.doneCalm) : half ? t.paused : t.title)}</p>
<p>${esc(old ? t.firstOnly : half ? t.still : t.wd[d.getDay()])}</p>
<button type="button" class="go${old ? ' calm' : ''}" data-x="go">${esc(old ? t.again : half ? t.resume : t.start)}</button>
${old ? '' : `<p>${P.N} × ${P.N} · ${esc(calm && mode === 'daily' ? t.noClock : half ? `${t.time}: ${fmt(elapsed())}` : t.clock)}</p>`}${old || half ? '' : `<p data-x="cr">${esc(crowd)}</p>`}`;
      x('go').addEventListener('click', () => { snd('cluck'); begin(true); });
      if (seen && !old && !half) people();
    }
    // How many have walked it today. Asked only when the board can be seen.
    function people() {
      if (crowd || !window.SPScores || !SPScores.crowd) return;
      SPScores.crowd('round_' + pdate.replace(/-/g, ''), { sv }).then(m => { crowd = m; const e = x('cr'); if (e) e.textContent = m; }, () => {});
    }
    function begin(focus) {
      if (mode === 'daily' && pdate !== today()) { setup(); }   // the page was opened yesterday
      if (phase === 'won') setup();
      phase = 'play'; x('cv').hidden = true; el.classList.remove('hid'); el.classList.add('play'); B.tabIndex = 0; buttons();
      last = Date.now(); if (mode === 'daily') run();
      hush(seen);
      if (path.length < 2) say(t.help); else if (!x('msg').textContent) say(t.help);
      if (focus) B.focus({ preventScroll: true });
      if (focus) frame();
    }
    // The part of the screen that the page's own bars (menu, tabs, radio) leave free.
    function room(cx) {
      const bar = y => { for (let e = document.elementFromPoint(cx, y); e && e !== document.body; e = e.parentElement) { const p = getComputedStyle(e).position; if (p === 'fixed' || p === 'sticky') return e.getBoundingClientRect(); } return null; };
      let a = 0, z = innerHeight, r = bar(2); if (r && r.bottom < z / 2) a = r.bottom;
      for (let i = 0; i < 3 && (r = bar(z - 3)) && r.top > innerHeight / 2 && r.top < z; i++) z = r.top;
      return [a, z];
    }
    // Move the page so that the whole board can be seen. After a win it goes as high as it can, so that the result shows under it.
    function frame(won) {
      const b = B.getBoundingClientRect(), [a, z] = room(b.left + b.width / 2), gap = Math.max(4, (z - a - b.height) / 2);
      if (won ? x('res').hidden || x('res').getBoundingClientRect().top < z - 150 : b.top >= a + 4 && b.bottom <= z - 4) return;
      scrollBy({ top: b.top - a - (won ? Math.min(gap, 34) : gap), behavior: still.matches ? 'auto' : 'smooth' });
    }
    function run() { if (running) return; running = true; t0 = Date.now(); clearInterval(timer); timer = setInterval(clock, 1000); clock(); }
    function pause() {
      if (phase !== 'play' || !running) return;
      acc += Date.now() - t0; running = false; clearInterval(timer); hush(false);
      if (mode !== 'daily') { phase = 'ready'; el.classList.remove('play'); el.classList.add('hid'); cover(); return; }
      phase = 'ready'; store(); cover();
    }
    // Remember a half walked round, so that a phone that closes the page does no harm.
    function store() { if (isFirst() && path.length) put(EXTRA, pdate, { p: path, t: Math.round(acc + (running ? Date.now() - t0 : 0)), h: hints, b: bumps, g: Array.from(legs, c => c || '-').join('') }); }
    function buttons() {
      const won = phase === 'won'; x('b1').hidden = won && mode === 'daily'; ['undo', 'ask'].forEach(n => { x(n).hidden = won; x(n).disabled = phase !== 'play'; });
      x('reset').disabled = phase === 'ready'; x('reset').textContent = won ? t.again : t.reset; x('ask').title = calm || mode !== 'daily' ? '' : t.askCost;
    }

    // ---- Walking
    function draw(quick) {
      const N = P.N, s = 100 / N, on = new Set(path);
      cells.forEach((d, c) => { d.classList.toggle('on', on.has(c)); if (!quick) d.classList.remove('lit'); });
      x('ln').setAttribute('points', path.map(c => `${(c % N + .5) * s},${(((c / N) | 0) + .5) * s}`).join(' '));
      stand(path.length - 1);
      const u = x('undo'), w = cut ? t.unline : t.undo; if (u.textContent !== w) u.textContent = w;       // after Start over it brings the whole line back, and says so
    }
    function stand(i) {
      const N = P.N, c = path[i], b = path[i - 1];
      H.style.transform = `translate(calc(${c % N} * (100% + 4px) + 2px),calc(${(c / N) | 0} * (100% + 4px) + 2px))`;      // his own size plus four pixels is one square
      if (b === c + 1) H.style.setProperty('--f', -1); else if (b === c - 1) H.style.setProperty('--f', 1);
      H.style.setProperty('--r', still.matches || !i ? '0deg' : i % 2 ? '7deg' : '-7deg');
    }
    function recount() { nextNum = 1; path.forEach(c => { if (P.num[c] === nextNum) nextNum++; }); }
    // What would happen if he walked there: ok, back, wall, order or no.
    function look(c) {
      const hd = path[path.length - 1];
      if (path.length > 1 && c === path[path.length - 2]) return 'back';
      if (path.includes(c) || !nbrs(P.N, hd).includes(c)) return 'no';
      if (P.walls.has(key(hd, c))) return 'wall';
      return P.num[c] && P.num[c] !== nextNum ? 'order' : 'ok';
    }
    function refuse(c, why) {
      const hd = path[path.length - 1], id = hd + '>' + c; if (id === lastNo) return; lastNo = id;
      if (why === 'wall') {
        const w = walls[key(hd, c)]; w.classList.remove('hit'); void w.offsetWidth; w.classList.add('hit');
        legs[nextNum - 2] = legs[nextNum - 2] || 'p'; say(t.wall[bumps++ % t.wall.length]); snd('plonk'); if (window.SPSound && SPSound.buzz) SPSound.buzz(25);
      } else { say(t.order(nextNum)); snd('err'); }
    }
    function step(c) {
      if (phase !== 'play') return false;
      const w = look(c); if (w === 'no') return false;
      if (w === 'wall' || w === 'order') { refuse(c, w); return false; }
      last = Date.now(); lastNo = ''; cut = null;
      if (w === 'back') { path.pop(); recount(); draw(); store(); return true; }
      if (!running) run();
      path.push(c); const box = P.num[c]; if (box) nextNum++;
      draw(); snd(box ? 'box' : 'step', path.length / (P.N * P.N));
      if (box) { const d = cells[c]; d.classList.remove('got'); void d.offsetWidth; d.classList.add('got'); if (window.SPSound && SPSound.buzz) SPSound.buzz(12); }
      check(); return true;
    }
    function check() {
      if (isDone(P, path)) return finish();
      store();
      const hd = path[path.length - 1];
      if (!nbrs(P.N, hd).some(c => c !== path[path.length - 2] && look(c) === 'ok')) say(t.stuck);
      else if (P.num[hd] === P.K) say(t.lastBox);
      else if (P.num[hd] || x('msg').textContent === t.stuck) say('');
    }
    function finish() {
      acc += Date.now() - t0; running = false; clearInterval(timer);
      const secs = Math.max(1, elapsed()), first = isFirst();        // what is recorded is what the clock says
      phase = 'won'; wonAt = Date.now();
      el.classList.add('win'); el.classList.remove('play'); buttons(); clock();
      if (!first) {
        say(mode === 'daily' ? t.winAgain(fmt(secs)) : `${t.win(fmt(secs))} ${t.winPractice}`);
        snd('win'); results(); parade(null); return;
      }
      const g = Array.from({ length: P.K }, (_, i) => legs[i] || 'b').join('');
      put(EXTRA, pdate, calm ? { c: 1, g } : { g }); if (!calm) put(STORE, pdate, secs);
      old = { secs: calm ? 0 : secs, g };
      if (!calm && window.SPScores) sent = SPScores.submit('round_' + pdate.replace(/-/g, ''), secs);
      hush(true);
      if (window.SPLoyal) SPLoyal.mark('round', { secs: calm ? 0 : secs, calm, date: pdate });
      say(calm ? t.winCalm : t.win(fmt(secs)));
      results(); parade(window.SPSound && SPSound.tuneFor(new Date(...pdate.split('-').map((v, i) => i === 1 ? v - 1 : +v))));
      frame(true);
    }
    // The rooster walks his round once more, to the day's tune. A tap on the board stops him.
    function parade(id) {
      if (stopWalk) stopWalk();
      const L = path.length; let at = 0, want = id ? 0 : L - 1, iv = 0, song = null, over = false;
      const lit = i => { cells[path[i]].classList.add('lit'); };
      stopWalk = () => {
        if (over) return; over = true; clearInterval(iv); stopWalk = null; if (song) song.stop();
        if (phase === 'won' || phase === 'ready') { path.forEach((c, i) => lit(i)); stand(L - 1); }
        el.dispatchEvent(new CustomEvent('spr-tune')); hush(false);
      };
      hush(true); cells.forEach(d => d.classList.remove('lit'));
      if (still.matches) { path.forEach((c, i) => lit(i)); if (!id) return stopWalk(); }
      else { stand(0); lit(0); iv = setInterval(() => { if (at < want) { at++; stand(at); lit(at); } else if (!id && at >= L - 1) stopWalk(); }, id ? 40 : 22); }
      if (id) song = SPSound.tune(id, { onNote: (i, n) => { want = Math.round(i / (n - 1) * (L - 1)); }, onEnd: () => { want = L - 1; setTimeout(() => { if (stopWalk) stopWalk(); }, SPSound.on ? 1500 : 500); } });
      el.dispatchEvent(new CustomEvent('spr-tune'));
    }

    // ---- After the round: time, place, share, tune, fika card and when to come back
    function results() {
      const R = x('res'); if (mode !== 'daily' || !old) { R.hidden = true; R.innerHTML = ''; return; }
      const n = k => old.g.split('').filter(c => c === k).length, S = window.SPSound, id = S && S.tuneFor(new Date(...pdate.split('-').map((v, i) => i === 1 ? v - 1 : +v))), nm = S ? S.tuneName(id) : ['', ''];
      const pic = old.g.split('').map(c => ({ b: '📦', p: '🎹', r: '🐓' }[c] || '📦')).join('');
      R.hidden = false;
      R.innerHTML = `<p class="rt">${esc(old.secs ? fmt(old.secs) : t.doneCalm)}</p>${old.secs ? `<p data-x="pl" aria-live="polite">${esc(t.count)}</p><p data-x="vs"></p>` : ''}
${pic ? `<p class="ic" role="img" aria-label="${esc(t.sum(n('b'), n('p'), n('r')))}">${pic}</p>${/[pr]/.test(old.g) ? `<p class="lg" aria-hidden="true">${esc(t.legend)}</p>` : ''}` : ''}
<div class="spr-btns"><button type="button" class="p" data-x="share">${esc(t.share)}</button>${S ? `<button type="button" data-x="tune" data-nosnd></button>` : ''}${phase === 'won' ? `<button type="button" data-x="again">${esc(t.again)}</button>` : ''}</div>
${S ? `<p class="tn">♪ ${esc(sv || nm[0] === nm[1] ? nm[0] : `${nm[0]} (${nm[1]})`)}</p>` : ''}<div data-fika></div><p class="spr-nx" data-x="nx"></p>`;
      if (window.SPLoyal) SPLoyal.fill(R); countdown();
      x('share').addEventListener('click', e => {
        const row = window.SPLoyal ? SPLoyal.roundToday().streak : 0;
        const text = `${t.shName(longDate())}\n${pic ? pic + '\n' : ''}${old.secs ? fmt(old.secs) : t.shCalm}${row > 1 ? ' · ' + t.row(row) : ''}`;
        if (window.SPShare) SPShare.send(text, SPShare.link('app/?go=round', sv), { sv, btn: e.currentTarget });
      });
      if (x('again')) x('again').addEventListener('click', () => { setup(); begin(true); });
      if (S) {
        const b = x('tune'), lab = () => { b.textContent = (stopWalk ? '■ ' : '♪ ') + t.tune; };
        lab(); el.removeEventListener('spr-tune', el._lab); el._lab = lab; el.addEventListener('spr-tune', lab);
        b.addEventListener('click', () => { if (stopWalk) { stopWalk(); return; } if (phase === 'won') parade(id); else { const s = S.tune(id, { onEnd: () => setTimeout(() => { if (stopWalk) stopWalk(); }, 1400) }); stopWalk = () => { stopWalk = null; s.stop(); lab(); }; lab(); } });
      }
      if (old.secs && window.SPScores && SPScores.place) Promise.resolve(sent).then(() => SPScores.place('round_' + pdate.replace(/-/g, ''), { sv })).then(r => {
        const a = x('pl'), b = x('vs'); if (!a) return; a.textContent = r.place; a.hidden = !r.place; b.textContent = r.versus; b.hidden = !r.versus;
      }, () => { const a = x('pl'); if (a) a.textContent = t.offline; });
    }
    function countdown() {
      const e = x('nx'); if (!e) return;
      const n = new Date(), m = Math.max(1, Math.ceil((new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1) - n) / 6e4)); e.textContent = t.next(Math.floor(m / 60), m % 60);
    }
    setInterval(() => { if (!document.hidden) countdown(); }, 2e4);

    // ---- Fingers and keys
    function cellAt(e) {
      const r = B.getBoundingClientRect(), N = P.N;
      const cx = Math.floor((e.clientX - r.left) / r.width * N), cy = Math.floor((e.clientY - r.top) / r.height * N);
      return cx < 0 || cy < 0 || cx >= N || cy >= N ? -1 : cy * N + cx;
    }
    // Walk toward the finger one square at a time, so a fast swipe does not skip squares.
    function towards(c) {
      const N = P.N;
      for (let guard = 0; guard < N * 2 && phase === 'play'; guard++) {
        const hd = path[path.length - 1];
        if (hd === c) return;
        if (path.length > 1 && path.indexOf(c) === path.length - 2) { step(c); return; }
        const dx = (c % N) - (hd % N), dy = ((c / N) | 0) - ((hd / N) | 0), h = dx ? hd + Math.sign(dx) : -1, v = dy ? hd + Math.sign(dy) * N : -1;
        const o = (Math.abs(dx) >= Math.abs(dy) ? [h, v] : [v, h]).filter(n => n >= 0), go = o.find(n => ['ok', 'back'].includes(look(n)));
        if (go == null) { const no = o.find(n => ['wall', 'order'].includes(look(n))); if (no != null) step(no); return; }
        step(go);
      }
    }
    let drag = false;
    B.addEventListener('pointerdown', e => {
      if (phase !== 'play') return;
      const c = cellAt(e); if (c < 0) return;
      const i = path.indexOf(c); lastNo = '';
      if (i >= 0) { if (i < path.length - 1) { cut = path; path = path.slice(0, i + 1); recount(); draw(); store(); } }
      else towards(c);
      if (phase !== 'play') return;
      drag = true; try { B.setPointerCapture(e.pointerId); } catch (err) {} e.preventDefault(); B.focus({ preventScroll: true });
    });
    B.addEventListener('pointermove', e => { if (!drag) return; const c = cellAt(e); if (c >= 0) towards(c); });
    const end = () => { drag = false; };
    B.addEventListener('pointerup', end); B.addEventListener('pointercancel', end);
    B.addEventListener('click', () => { if (phase === 'won' && Date.now() - wonAt > 600 && stopWalk) stopWalk(); });
    const where = () => { const hd = path[path.length - 1]; return t.at(((hd / P.N) | 0) + 1, hd % P.N + 1) + (P.num[hd] ? ' ' + t.box(P.num[hd]) : ''); };
    function around() {
      const N = P.N, hd = path[path.length - 1], c = [hd >= N ? hd - N : -1, hd % N < N - 1 ? hd + 1 : -1, hd < N * (N - 1) ? hd + N : -1, hd % N ? hd - 1 : -1];
      let m = where() + ' ' + c.map((n, i) => `${t.dirs[i]}: ${n < 0 ? t.edge : P.walls.has(key(hd, n)) ? t.piano : path.includes(n) ? t.been : P.num[n] ? t.bx(P.num[n]) : t.free}.`).join(' ');
      if (nextNum <= P.K) { const to = +Object.keys(P.num).find(k => P.num[k] === nextNum), dy = ((to / N) | 0) - ((hd / N) | 0), dx = to % N - hd % N; m += ' ' + t.nxt(nextNum, [dy && `${Math.abs(dy)} ${t.v[dy < 0 ? 0 : 1]}`, dx && `${Math.abs(dx)} ${t.h[dx < 0 ? 0 : 1]}`].filter(Boolean).join(', ')); }
      return m + ' ' + t.left(N * N - path.length);
    }
    B.addEventListener('keydown', e => {
      if (phase !== 'play') return;
      const N = P.N, hd = path[path.length - 1], m = { ArrowLeft: hd % N ? hd - 1 : -1, ArrowRight: hd % N < N - 1 ? hd + 1 : -1, ArrowUp: hd >= N ? hd - N : -1, ArrowDown: hd < N * (N - 1) ? hd + N : -1 }[e.key];
      if (e.key === ' ') { e.preventDefault(); tell(around()); return; }
      if (e.key === 'Backspace') { e.preventDefault(); x('undo').click(); tell(where()); return; }
      if (m === undefined) return;
      e.preventDefault(); lastNo = ''; if (m >= 0 && step(m) && phase === 'play') tell(where());
    });

    // ---- Buttons
    x('undo').addEventListener('click', () => {
      if (phase !== 'play') return; last = Date.now(); lastNo = '';
      const all = !!cut; if (all) { path = cut; cut = null; } else if (path.length > 1) path.pop(); else return;
      recount(); draw(); store(); say(all ? t.back : '');
    });
    x('reset').addEventListener('click', () => {
      if (phase === 'won') { if (mode === 'daily') { setup(); begin(true); } else { path = [P.start]; phase = 'ready'; acc = hints = bumps = 0; legs = []; el.classList.remove('win'); if (stopWalk) stopWalk(); recount(); draw(); clock(); begin(true); } return; }
      if (phase !== 'play') return; lastNo = '';
      if (path.length > 1) cut = path; path = [P.start]; recount(); draw(); store(); say(t.help);
    });
    x('ask').addEventListener('click', () => {
      if (phase !== 'play') return; last = Date.now(); lastNo = ''; cut = null;
      const a = advice(P, path), back = a.keep < path.length;
      path = path.slice(0, a.keep); recount(); legs[nextNum - 2] = 'r'; hints++;
      if (!running) run();
      path.push(a.next); if (P.num[a.next]) nextNum++;
      draw(); clock(); snd('cluck'); check();
      if (phase === 'play') say(`${back ? t.askedBack : t.asked}${calm || !isFirst() ? '' : ' ' + t.cost}`);
      if (phase === 'play') tell(where());
    });
    x('mode').addEventListener('click', () => { pause(); mode = 'practice'; pseed++; setup(); });
    x('daily').addEventListener('click', () => { mode = 'daily'; setup(); });
    x('calm').addEventListener('click', () => {
      const v = !isCalm(), under = isFirst() && (acc > 0 || running || path.length > 1);
      try { localStorage.setItem(CALM, v ? '1' : '0'); } catch (e) {}
      x('calm').setAttribute('aria-checked', String(v)); if (lbBtn) { if (v && lbBtn.getAttribute('aria-expanded') === 'true') lbBtn.click(); lbBtn.hidden = v; }
      if (v || !under) calm = v;
      if (phase === 'ready') cover(); buttons(); clock();
      say(v ? t.calmOn : under ? t.calmLate : t.calmOff);
    });

    // ---- Leaving, coming back, and midnight
    document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); if (stopWalk) stopWalk(); } });
    addEventListener('pagehide', pause);
    if (window.IntersectionObserver) new IntersectionObserver(es => {
      seen = es[es.length - 1].isIntersecting;
      if (seen) { if (phase === 'ready' && !old && mode === 'daily' && !(acc > 0 || path.length > 1)) people(); if (phase === 'play') hush(true); }
      else { if (phase === 'play') { hush(false); if (Date.now() - last > 800) pause(); } }
    }, { threshold: 0.02 }).observe(B); else seen = true;
    const me = { busy: () => (phase === 'play' && running && Date.now() - last < 6e5) || (phase === 'won' && Date.now() - wonAt < 6e4) };
    live.add(me);
    function newday() { if (pdate === today() || mode !== 'daily') return; if (me.busy()) { setTimeout(newday, 2e4); return; } setup(); }
    addEventListener('sp-newday', newday);

    if (window.SPScores) { lbBtn = SPScores.toggle(x('b2'), () => 'round_' + pdate.replace(/-/g, ''), { sv }); }
    setup();
    if (window.SPLoyal) SPLoyal.fill(el);
  }
  window.SPRound = { mount, busy: () => [...live].some(b => b.busy()), _make: makePuzzle, _done: isDone, _complete: complete, _advice: advice, _size: sizeFor };
})();
