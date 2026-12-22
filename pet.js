/* Tuppen, the Institute's care programme. One rooster per visitor, kept in this browser.
   Shared by the website and the app (same storage key, same origin).
   Use: SPPet.mount(element, {sv: true|false, img: 'media/rooster.png', where: 'browser'|'phone'}) */
(function () {
  const KEY = 'sp-pet';
  const RATE = { food: 4, water: 6 };          // points lost per hour
  const CAP_H = 24 * 21;                        // never count more than three weeks away
  const clamp = v => Math.max(0, Math.min(100, v));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  // Worldwide and Swedish ranking (Firebase project silver-penis-tuppen, free plan). The web key is public by design; the database rules do the guarding.
  const FB = { key: 'AIzaSyAuBpc7x3hvJl1ReYZDpoexLVuWEo5ahZo', project: 'silver-penis-tuppen' };
  // A keeper counts as Swedish when the browser is set to Swedish time. Only that yes or no is used, never a location.
  const SE = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone === 'Europe/Stockholm'; } catch (e) { return false; } })();

  function load() {
    let s = null;
    try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
    const now = Date.now();
    if (!s || typeof s.t !== 'number') s = { food: 80, water: 80, mood: 60, t: now, born: now };
    // Work out what happened while nobody was looking.
    const h = Math.min(CAP_H, Math.max(0, (now - s.t) / 36e5));
    if (h > 0) {
      // Care record: hours he was looked after properly (fed, watered, not upset).
      const okStart = s.food >= 25 && s.water >= 25 && s.mood >= 45;
      const okFor = okStart ? Math.min(h, (s.food - 25) / RATE.food, (s.water - 25) / RATE.water) : 0;
      s.good = (s.good || 0) + Math.max(0, okFor);
      s.total = (s.total || 0) + h;
      s.food = clamp(s.food - RATE.food * h);
      s.water = clamp(s.water - RATE.water * h);
      const needy = (s.food < 20 ? 1 : 0) + (s.water < 20 ? 1 : 0);
      if (needy) s.mood = clamp(s.mood - 3 * needy * h);
      else s.mood = s.mood > 50 ? Math.max(50, s.mood - 2 * h) : Math.min(50, s.mood + 1 * h);
      s.t = now;
    }
    return s;
  }
  function save(s) { s.t = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }

  function grade(s) {
    if (!s.total || s.total < 1) return null;
    const p = Math.round(100 * (s.good || 0) / s.total);
    const g = p >= 90 ? 'A' : p >= 75 ? 'B' : p >= 55 ? 'C' : p >= 35 ? 'D' : 'E';
    return { p, g };
  }
  function state(s) {
    if (s.food < 10 && s.water < 10) return 'meh';
    if (s.mood < 25) return 'angry';
    if (s.water < 25) return 'thirsty';
    if (s.food < 25) return 'hungry';
    if (s.mood > 75 && s.food > 50 && s.water > 50) return 'happy';
    if (s.mood >= 45 && s.food > 40 && s.water > 40) return 'content';
    return 'tolerant';
  }

  const T = {
    en: {
      kick: 'Tuppen is in your care', title: 'Visit Tuppen',
      day: n => `Day ${n} in your care`,
      food: 'Food', water: 'Water', mood: 'Mood', st: 'State',
      bFeed: 'Feed', bWater: 'Water', bLove: 'Love', bHate: 'Hate',
      aFeed: 'Feed Tuppen', aWater: 'Give Tuppen water', aLove: 'Show Tuppen love', aHate: 'Show Tuppen hate',
      states: { meh: 'Very unimpressed', angry: 'Angry', thirsty: 'Thirsty', hungry: 'Hungry', happy: 'Happy, for a rooster', content: 'Content', tolerant: 'Tolerating you' },
      lines: {
        meh: 'No food, no water. He is not dead. He is unimpressed.',
        angry: 'He is angry. He has been through a lot.',
        thirsty: 'He keeps looking at the empty bowl, then at you.',
        hungry: 'He is pecking at nothing. It is a message.',
        happy: 'He is happy, for a rooster. He will not say so.',
        content: 'He is content. Please do not make a fuss.',
        tolerant: 'He is tolerating you.'
      },
      feed: ['He eats. He does not say thank you.', 'He eats it in a dignified way.'],
      full: 'He is full. He eats it anyway, to make a point.',
      drink: ['He drinks. Some of it.', 'He drinks, then looks at you for a long time.'],
      wet: 'He has had enough water. He looks at the bowl.',
      love: ['He allows it.', 'His comb goes slightly pinker.', 'He leans in. Barely.'],
      loveAngry: 'He is still angry. But he noticed.',
      hate: ['He will remember this.', 'He turns his back on you. Slowly.', 'It knows where you live.'],
      grade: 'Institute care grade',
      gl: { A: 'Exemplary. The rooster will not say so.', B: 'Good. He has noticed.', C: 'Acceptable, by Institute standards.', D: 'Under review.', E: 'The Institute has been informed.' },
      gp: p => `Looked after properly ${p}% of the time`,
      gnew: 'Your grade appears after his first hour in your care.',
      fine: w => `He lives in this ${w}. Every visitor has their own Tuppen. He never dies. He just gets very unimpressed.`,
      phone: 'phone', browser: 'browser',
      rk: x => `Your care beats ${x}% of Tuppen keepers worldwide.`,
      rkFew: n => n < 2 ? 'You are the first Tuppen keeper in the world. The Institute is still counting.' : `You are one of the first ${n} Tuppen keepers in the world. The Institute is still counting.`,
      rkSe: x => `Your care beats ${x}% of Tuppen keepers in Sweden.`,
      rkSeFew: n => `Sweden has only ${n} Tuppen ${n === 1 ? 'keeper' : 'keepers'} so far.`,
      rkSeNone: 'Nobody in Sweden is looking after a Tuppen yet. The Institute is concerned.'
    },
    sv: {
      kick: 'Tuppen är i din vård', title: 'Besök Tuppen',
      day: n => `Dag ${n} i din vård`,
      food: 'Mat', water: 'Vatten', mood: 'Humör', st: 'Tillstånd',
      bFeed: 'Mata', bWater: 'Vatten', bLove: 'Kärlek', bHate: 'Hat',
      aFeed: 'Mata Tuppen', aWater: 'Ge Tuppen vatten', aLove: 'Visa Tuppen kärlek', aHate: 'Visa Tuppen hat',
      states: { meh: 'Mycket oimponerad', angry: 'Arg', thirsty: 'Törstig', hungry: 'Hungrig', happy: 'Lycklig, för att vara en tupp', content: 'Nöjd', tolerant: 'Står ut med dig' },
      lines: {
        meh: 'Ingen mat, inget vatten. Han är inte död. Han är oimponerad.',
        angry: 'Han är arg. Han har varit med om mycket.',
        thirsty: 'Han tittar på den tomma skålen, och sedan på dig.',
        hungry: 'Han hackar på ingenting. Det är ett budskap.',
        happy: 'Han är lycklig, för att vara en tupp. Han kommer inte att säga det.',
        content: 'Han är nöjd. Gör ingen stor sak av det.',
        tolerant: 'Han står ut med dig.'
      },
      feed: ['Han äter. Han säger inte tack.', 'Han äter, med värdighet.'],
      full: 'Han är mätt. Han äter ändå, för att markera.',
      drink: ['Han dricker. En del av det.', 'Han dricker, och tittar sedan länge på dig.'],
      wet: 'Han har fått nog med vatten. Han tittar på skålen.',
      love: ['Han tillåter det.', 'Kammen blir lite rosare.', 'Han lutar sig närmare. Knappt.'],
      loveAngry: 'Han är fortfarande arg. Men han märkte det.',
      hate: ['Det här kommer han att minnas.', 'Han vänder ryggen åt dig. Långsamt.', 'Den vet var du bor.'],
      grade: 'Institutets vårdbetyg',
      gl: { A: 'Föredömlig. Tuppen kommer inte att säga det.', B: 'Bra. Han har märkt det.', C: 'Godkänd, enligt Institutets normer.', D: 'Under utredning.', E: 'Institutet har underrättats.' },
      gp: p => `Väl omhändertagen ${p} % av tiden`,
      gnew: 'Ditt betyg visas efter hans första timme i din vård.',
      fine: w => `Han bor i den här ${w}. Varje besökare har sin egen Tuppen. Han dör aldrig. Han blir bara mycket oimponerad.`,
      phone: 'mobilen', browser: 'webbläsaren',
      rk: x => `Din vård slår ${x} % av alla tuppskötare i världen.`,
      rkFew: n => n < 2 ? 'Du är den första tuppskötaren i världen. Institutet räknar fortfarande.' : `Du är en av de första ${n} tuppskötarna i världen. Institutet räknar fortfarande.`,
      rkSe: x => `Din vård slår ${x} % av alla tuppskötare i Sverige.`,
      rkSeFew: n => `Sverige har bara ${n} tuppskötare än så länge.`,
      rkSeNone: 'Ingen i Sverige tar hand om en Tuppen än. Institutet är bekymrat.'
    }
  };

  const CSS = `
.spp{background:#170838;border:1px solid #3a2470;border-radius:18px;padding:16px;color:#f3eefe;font-family:Jost,system-ui,sans-serif;position:relative}
.spp .k{font:italic 800 13px Montserrat,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#ff2d9c;margin:0 0 4px}
.spp h3{font:italic 900 21px Montserrat,sans-serif;margin:0 0 2px;color:#f3eefe}
.spp .d{font-size:13px;color:#c9bfe6;margin:0 0 10px}
.spp .pstage{display:grid;grid-template-columns:96px minmax(0,1fr);gap:14px;align-items:center}
.spp .pet{position:relative;width:96px;height:96px;border-radius:50%;background:radial-gradient(circle at 50% 60%,#2a1a5e,#0d0424 70%);display:grid;place-items:center}
.spp .pet img{width:78px;height:78px;object-fit:contain;transition:filter .4s,transform .4s}
.spp .fx{position:absolute;inset:0;pointer-events:none;font-size:18px}
.spp .fx b{position:absolute;left:50%;top:40%;animation:spp-up 1.4s ease-out forwards;font-style:normal}
.spp .st{font:italic 800 16px Montserrat,sans-serif;margin:0 0 4px}
.spp .ln{font-size:15px;color:#c9bfe6;margin:0;min-height:2.6em}
.spp .bars{display:grid;gap:7px;margin:12px 0}
.spp .bar{display:grid;grid-template-columns:62px minmax(0,1fr) 36px;gap:8px;align-items:center;font-size:14px}
.spp .bar i{display:block;height:10px;border-radius:6px;background:#0d0424;overflow:hidden;border:1px solid #3a2470}
.spp .bar i span{display:block;height:100%;border-radius:6px;transition:width .5s}
.spp .bar em{font-style:normal;text-align:right;color:#c9bfe6;font-variant-numeric:tabular-nums}
.spp .btns{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
.spp .btns button{min-height:48px;border-radius:14px;border:1px solid #3a2470;background:#22104a;color:#f3eefe;font:italic 800 14px Montserrat,sans-serif;cursor:pointer;display:grid;place-items:center;gap:2px;padding:6px 4px}
.spp .btns button svg{width:20px;height:20px}
.spp .btns button:active{transform:translateY(2px)}
.spp .btns .h{border-color:#7a2a4a}
.spp .f{font-size:13px;color:#c9bfe6;margin:12px 0 0}
.spp .gr{display:flex;align-items:center;gap:12px;margin:12px 0 0;padding:10px 12px;border-radius:14px;background:#0d0424;border:1px solid #3a2470}
.spp .gr b{flex:none;width:42px;height:42px;border-radius:50%;display:grid;place-items:center;font:italic 900 22px Montserrat,sans-serif;background:#ffd23f;color:#1a0626}
.spp .gr p{margin:0;font-size:14px;line-height:1.35}
.spp .gr small{display:block;color:#c9bfe6;font-size:13px}
.spp .rk{margin:8px 0 0;font-size:14px;line-height:1.4;color:#ffd23f;font-style:italic}
.spp .rk span{display:block}
.spp .rk span+span{margin-top:3px;color:#c9bfe6}
.spp .rk[hidden]{display:none}
.spp[data-s="happy"] .pet img{filter:drop-shadow(0 0 10px #ff2d9c);animation:spp-bob 1.8s ease-in-out infinite}
.spp[data-s="content"] .pet img{filter:drop-shadow(0 0 6px #22e1ff)}
.spp[data-s="angry"] .pet img{filter:sepia(1) saturate(5) hue-rotate(-30deg) drop-shadow(0 0 8px #ff2b2b);animation:spp-shake .5s linear infinite}
.spp[data-s="angry"] .pet{background:radial-gradient(circle at 50% 60%,#5e1a1a,#0d0424 70%)}
.spp[data-s="hungry"] .pet img,.spp[data-s="thirsty"] .pet img{transform:rotate(10deg) translateY(4px)}
.spp[data-s="meh"] .pet img{filter:grayscale(1) brightness(.8);transform:rotate(-14deg) translateY(6px)}
.spp[data-s="tolerant"] .pet img{transform:scaleX(-1)}
@keyframes spp-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
@keyframes spp-shake{0%,100%{transform:translateX(0)}25%{transform:translateX(-2px) rotate(-3deg)}75%{transform:translateX(2px) rotate(3deg)}}
@keyframes spp-up{from{opacity:1;transform:translate(-50%,0)}to{opacity:0;transform:translate(-50%,-46px)}}
@media(prefers-reduced-motion:reduce){.spp .pet img{animation:none!important}}
@media(max-width:380px){.spp .pstage{grid-template-columns:80px minmax(0,1fr)}.spp .pet{width:80px;height:80px}.spp .pet img{width:64px;height:64px}}`;

  const ICON = {
    feed: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13h16a8 8 0 0 1-16 0z" fill="#ffd23f"/><circle cx="9" cy="10" r="1.4" fill="#ffd23f"/><circle cx="13" cy="9" r="1.4" fill="#ffd23f"/><circle cx="16" cy="11" r="1.4" fill="#ffd23f"/></svg>',
    water: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z" fill="#22e1ff"/></svg>',
    love: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill="#ff2d9c"/></svg>',
    hate: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 6l14 12M19 6L5 18" stroke="#ff5a5a" stroke-width="3" stroke-linecap="round"/></svg>'
  };
  const COL = { food: '#ffd23f', water: '#22e1ff', mood: '#ff2d9c' };

  // ---- Worldwide ranking. Each browser signs in anonymously and keeps one record:
  // its care percentage and hours of care. Nothing else is sent.
  const AK = 'sp-pet-auth', RK = 'sp-pet-rank', EVERY = 20 * 6e4;
  const jget = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  const jset = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  function rankCache() { const c = jget(RK); return c && typeof c.x === 'number' ? c : null; }
  async function token() {
    let a = jget(AK);
    if (a && a.id && a.exp > Date.now() + 6e4) return a;
    let j;
    if (a && a.rt) {
      const res = await fetch('https://securetoken.googleapis.com/v1/token?key=' + FB.key, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(a.rt) });
      if (res.ok) { j = await res.json(); a = { id: j.id_token, rt: j.refresh_token, uid: j.user_id, exp: Date.now() + (+j.expires_in || 3600) * 1e3 }; }
      else a = null;
    }
    if (!a || !a.id) {
      const res = await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=' + FB.key, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{"returnSecureToken":true}' });
      if (!res.ok) throw new Error('auth');
      j = await res.json();
      a = { id: j.idToken, rt: j.refreshToken, uid: j.localId, exp: Date.now() + (+j.expiresIn || 3600) * 1e3 };
    }
    jset(AK, a);
    return a;
  }
  async function count(a, col, below) {
    const q = { from: [{ collectionId: col }] };
    if (below != null) q.where = { fieldFilter: { field: { fieldPath: 'pct' }, op: 'LESS_THAN', value: { integerValue: String(below) } } };
    const res = await fetch(`https://firestore.googleapis.com/v1/projects/${FB.project}/databases/(default)/documents:runAggregationQuery`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + a.id }, body: JSON.stringify({ structuredAggregationQuery: { structuredQuery: q, aggregations: [{ alias: 'n', count: {} }] } }) });
    if (!res.ok) throw new Error('count');
    const j = await res.json();
    return +(((j[0] || {}).result || {}).aggregateFields || {}).n?.integerValue || 0;
  }
  let busy = false;
  async function syncRank(g, hrs) {
    if (!FB.key || !FB.project || !g || busy || !navigator.onLine) return;
    const c = jget(RK);
    if (c && c.p === g.p && Date.now() - c.at < EVERY) return;
    busy = true;
    try {
      const a = await token();
      const body = JSON.stringify({ fields: { pct: { integerValue: String(g.p) }, hrs: { integerValue: String(Math.max(1, Math.min(200000, Math.round(hrs)))) } } });
      const put = col => fetch(`https://firestore.googleapis.com/v1/projects/${FB.project}/databases/(default)/documents/${col}/${a.uid}?updateMask.fieldPaths=pct&updateMask.fieldPaths=hrs`, { method: 'PATCH', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + a.id }, body }).then(r => { if (!r.ok) throw new Error('save'); });
      await Promise.all(SE ? [put('keepers'), put('sweden')] : [put('keepers')]);
      const [n, below, sn, sbelow] = await Promise.all([count(a, 'keepers', null), count(a, 'keepers', g.p), count(a, 'sweden', null), count(a, 'sweden', g.p)]);
      const others = (tot, me) => Math.max(0, tot - (me ? 1 : 0));
      const pc = (b, tot) => tot > 0 ? Math.round(100 * b / tot) : 0;
      jset(RK, { at: Date.now(), p: g.p, n, x: pc(below, others(n, true)), sn, sx: pc(sbelow, others(sn, SE)) });
    } finally { busy = false; }
  }

  function mount(el, opt) {
    if (!el) return;
    opt = opt || {};
    const t = T[opt.sv ? 'sv' : 'en'];
    if (!document.getElementById('spp-css')) { const st = document.createElement('style'); st.id = 'spp-css'; st.textContent = CSS; document.head.appendChild(st); }
    let s = load(); save(s);
    el.classList.add('spp');
    el.innerHTML = `<p class="k">${t.kick}</p><h3>${t.title}</h3><p class="d" data-r="day"></p>
<div class="pstage"><div class="pet"><img src="${opt.img || 'media/rooster.png'}" alt=""><div class="fx" data-r="fx"></div></div>
<div><p class="st" data-r="st"></p><p class="ln" data-r="ln" aria-live="polite"></p></div></div>
<div class="bars">${['food', 'water', 'mood'].map(k => `<div class="bar"><span>${t[k]}</span><i><span data-r="${k}" style="background:${COL[k]}"></span></i><em data-r="${k}n"></em></div>`).join('')}</div>
<div class="btns"><button type="button" data-a="feed" aria-label="${t.aFeed}">${ICON.feed}<span>${t.bFeed}</span></button><button type="button" data-a="water" aria-label="${t.aWater}">${ICON.water}<span>${t.bWater}</span></button><button type="button" data-a="love" aria-label="${t.aLove}">${ICON.love}<span>${t.bLove}</span></button><button type="button" class="h" data-a="hate" aria-label="${t.aHate}">${ICON.hate}<span>${t.bHate}</span></button></div>
<div class="gr" data-r="gr"></div>
<p class="spl-streak" data-streak="care" hidden></p>
<div class="rk" data-r="rk" aria-live="polite" hidden></div>
<p class="f">${t.fine(t[opt.where === 'phone' ? 'phone' : 'browser'])}</p>`;
    const r = n => el.querySelector(`[data-r="${n}"]`);
    let said = null;
    function draw() {
      const k = state(s);
      el.dataset.s = k;
      r('st').textContent = `${t.st}: ${t.states[k]}`;
      r('ln').textContent = said || t.lines[k];
      ['food', 'water', 'mood'].forEach(x => { const v = Math.round(s[x]); r(x).style.width = v + '%'; r(x + 'n').textContent = v; r(x).parentNode.setAttribute('aria-label', `${t[x]} ${v} / 100`); });
      const n = Math.floor((Date.now() - (s.born || Date.now())) / 864e5) + 1;
      r('day').textContent = t.day(n);
      const g = grade(s);
      if (g && g.g === 'A' && window.SPLoyal) SPLoyal.award('cA');
      r('gr').innerHTML = g ? `<b aria-hidden="true">${g.g}</b><p>${t.grade}: ${g.g}. ${t.gl[g.g]}<small>${t.gp(g.p)}</small></p>` : `<p><small>${t.gnew}</small></p>`;
    }
    function showRank() {
      const c = rankCache(), e = r('rk');
      if (!c || !grade(s)) { e.hidden = true; return; }
      const lines = [c.n < 5 ? t.rkFew(c.n) : t.rk(c.x)];
      if (typeof c.sn === 'number') lines.push(c.sn === 0 ? t.rkSeNone : c.sn < 5 ? t.rkSeFew(c.sn) : t.rkSe(c.sx));
      e.replaceChildren(...lines.map(x => { const sp = document.createElement('span'); sp.textContent = x; return sp; }));
      e.hidden = false;
    }
    function pop(ch) { const b = document.createElement('b'); b.textContent = ch; r('fx').appendChild(b); setTimeout(() => b.remove(), 1500); }
    el.querySelectorAll('[data-a]').forEach(b => b.addEventListener('click', () => {
      s = load();
      const a = b.dataset.a;
      if (a === 'feed') { said = s.food > 92 ? t.full : pick(t.feed); s.food = clamp(s.food + 25); s.mood = clamp(s.mood + 2); pop('·'); }
      if (a === 'water') { said = s.water > 92 ? t.wet : pick(t.drink); s.water = clamp(s.water + 30); s.mood = clamp(s.mood + 2); pop('💧'); }
      if (a === 'love') { said = s.mood < 25 ? t.loveAngry : pick(t.love); s.mood = clamp(s.mood + 12); pop('♥'); }
      if (a === 'hate') { said = pick(t.hate); s.mood = clamp(s.mood - 15); pop('!'); }
      save(s); draw();
      if (window.SPSound) SPSound.play(a);
      if ((a === 'feed' || a === 'water') && window.SPLoyal) SPLoyal.mark('care');
      clearTimeout(el._spp); el._spp = setTimeout(() => { said = null; draw(); }, 5000);
    }));
    draw(); showRank();
    const sync = () => syncRank(grade(s), s.total).then(showRank, () => {});
    sync();
    // Keep him ticking while the page is open, and catch up when it comes back.
    setInterval(() => { s = load(); save(s); draw(); sync(); }, 60000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) { s = load(); save(s); draw(); sync(); } });
  }
  window.SPPet = { mount };
})();
