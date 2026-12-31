/* The Institute's scoreboards. One worldwide top 10 and one Sweden top 10 per game.
   Each browser signs in anonymously (the same sign-in Tuppen uses) and keeps one score per game.
   Nobody types a name: everyone is shown as an Institute volunteer number made from their anonymous id.
   Use: SPScores.submit(game, score); SPScores.panel(element, game, {sv}). Games: fly, catch (retired, its board stays), shell, quiz, round_YYYYMMDD (time in seconds, lower is better).
   SPScores.place(game, {sv})   Promise of { place, versus }: two finished sentences, your place and how Sweden is doing against the rest of the world
   SPScores.crowd(game, {sv})   Promise of one sentence: how many people have been here today
   SPScores.signIn()            Promise of the anonymous sign-in, { id, uid }: also used for Tuppen's care grade in pet.js, so one visitor is one volunteer
   SPScores.number(id)          the volunteer number that belongs to an anonymous id
   A score made without a connection is kept and sent the next time there is one.
   The database itself refuses other people's entries, made-up boards and impossible scores (asked 22 Dec 2026). */
(function () {
  const FB = { key: 'AIzaSyAuBpc7x3hvJl1ReYZDpoexLVuWEo5ahZo', project: 'silver-penis-tuppen' };
  const SE = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone === 'Europe/Stockholm'; } catch (e) { return false; } })();
  const AK = 'sp-pet-auth', SENT = 'sp-lb-sent', CACHE = 'sp-lb-cache', WAIT = 'sp-lb-wait', CROWD = 'sp-lb-crowd', FRESH = 10 * 6e4, PATIENCE = 8000;
  const DB = `https://firestore.googleapis.com/v1/projects/${FB.project}/databases/(default)/documents`;
  const jget = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  const jset = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const low = g => g.indexOf('round_') === 0;               // lower is better
  const better = (g, a, b) => low(g) ? a < b : a > b;
  const MOST = { fly: 1500, catch: 5000, shell: 500 };      // half an hour of perfect play and then some: the lists leave out anything above it
  const fit = (g, s) => low(g) ? Math.min(36000, Math.max(5, s)) : s;   // the database takes no Round under five seconds or over ten hours
  const fmt = (g, s) => low(g) ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : String(s);
  function vol(uid) { let h = 2166136261; for (let i = 0; i < uid.length; i++) { h ^= uid.charCodeAt(i); h = Math.imul(h, 16777619); } return 1000 + ((h >>> 0) % 9000); }

  // A slow connection gives up after eight seconds instead of leaving somebody looking at "counting".
  function get(url, o) {
    const c = window.AbortController ? new AbortController() : null, id = c && setTimeout(() => c.abort(), PATIENCE);
    return fetch(url, c ? Object.assign({ signal: c.signal }, o) : o).finally(() => clearTimeout(id));
  }
  let tokP = null;
  async function token() {
    let a = jget(AK);
    if (a && a.id && a.exp > Date.now() + 6e4) return a;
    if (tokP) return tokP;
    tokP = (async () => {
      let j;
      if (a && a.rt) {
        const r = await get('https://securetoken.googleapis.com/v1/token?key=' + FB.key, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(a.rt) });
        if (r.ok) { j = await r.json(); a = { id: j.id_token, rt: j.refresh_token, uid: j.user_id, exp: Date.now() + (+j.expires_in || 3600) * 1e3 }; }
        else if (r.status === 400) a = null;                      // only this answer means that the sign-in is gone. A server with hiccups must not cost anybody their number and their scores
        else throw new Error('auth');
      }
      if (!a || !a.id) {
        const r = await get('https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=' + FB.key, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{"returnSecureToken":true}' });
        if (!r.ok) throw new Error('auth');
        j = await r.json(); a = { id: j.idToken, rt: j.refreshToken, uid: j.localId, exp: Date.now() + (+j.expiresIn || 3600) * 1e3 };
      }
      jset(AK, a); return a;
    })();
    try { return await tokP; } finally { tokP = null; }
  }
  const col = (g, se) => 'lb_' + g + (se ? '_se' : '');
  const H = a => ({ 'Content-Type': 'application/json', Authorization: 'Bearer ' + a.id });

  const tidy = o => { Object.keys(o).filter(k => low(k)).sort().slice(0, -7).forEach(k => delete o[k]); return o; };
  // Send a score only when it beats what this browser already sent.
  async function submit(g, s) {
    s = fit(g, Math.round(+s));
    if (!isFinite(s) || (!low(g) && s <= 0)) return;
    const sent = jget(SENT) || {}, wait = jget(WAIT) || {};
    if (sent[g] != null && !better(g, s, sent[g])) return;
    if (wait[g] != null && better(g, fit(g, wait[g]), s)) s = fit(g, wait[g]);
    wait[g] = s; jset(WAIT, tidy(wait));                     // kept until it has arrived
    try {
      const a = await token(), body = JSON.stringify({ fields: { s: { integerValue: String(s) } } });
      const put = c => get(`${DB}/${c}/${a.uid}?updateMask.fieldPaths=s`, { method: 'PATCH', headers: H(a), body }).then(r => { if (!r.ok) throw new Error('save'); });
      await Promise.all(SE ? [put(col(g)), put(col(g, true))] : [put(col(g))]);
      const now = jget(SENT) || {}; now[g] = s; jset(SENT, tidy(now));
      const left = jget(WAIT) || {}; if (left[g] != null && !better(g, left[g], s)) { delete left[g]; jset(WAIT, left); }
      const c = jget(CACHE) || {}; delete c[g]; jset(CACHE, c);
      const cr = jget(CROWD) || {}; delete cr[g]; jset(CROWD, cr);
    } catch (e) {}
  }
  // Scores that never arrived: try again a little after opening, and when the connection comes back.
  async function resend() { const w = jget(WAIT) || {}; for (const g of Object.keys(w)) await submit(g, w[g]); }
  setTimeout(resend, 5000); addEventListener('online', resend);
  // A Firestore condition on the score: f if there is one, and the ceiling if the game has one.
  const is = (op, v) => ({ fieldFilter: { field: { fieldPath: 's' }, op, value: { integerValue: String(v) } } });
  function where(q, g, f) {
    const all = [f, MOST[g] && is('LESS_THAN_OR_EQUAL', MOST[g])].filter(Boolean);
    if (all.length) q.where = all.length > 1 ? { compositeFilter: { op: 'AND', filters: all } } : all[0];
    return q;
  }
  async function top(a, c, g) {
    const r = await get(`${DB}:runQuery`, { method: 'POST', headers: H(a), body: JSON.stringify({ structuredQuery: where({ from: [{ collectionId: c }], orderBy: [{ field: { fieldPath: 's' }, direction: low(g) ? 'ASCENDING' : 'DESCENDING' }], limit: 10 }, g) }) });
    if (!r.ok) throw new Error('top');
    return (await r.json()).filter(x => x.document).map(x => { const id = x.document.name.split('/').pop(); return { id, n: vol(id), s: +x.document.fields.s.integerValue }; });
  }
  // How many scores are better than s, or how many there are at all when s is left out.
  async function ahead(a, c, g, s) {
    const query = where({ from: [{ collectionId: c }] }, g, s != null && is(low(g) ? 'LESS_THAN' : 'GREATER_THAN', s));
    const r = await get(`${DB}:runAggregationQuery`, { method: 'POST', headers: H(a), body: JSON.stringify({ structuredAggregationQuery: { structuredQuery: query, aggregations: [{ alias: 'n', count: {} }] } }) });
    if (!r.ok) throw new Error('count');
    const j = await r.json(); return +(((j[0] || {}).result || {}).aggregateFields || {}).n?.integerValue || 0;
  }
  // Load a board, at most once every ten minutes per game, so the free plan's daily reads last.
  async function board(g) {
    const c = jget(CACHE) || {};
    if (c[g] && Date.now() - c[g].at < FRESH) return c[g];
    const a = await token(), mine = (jget(SENT) || {})[g];
    const [w, s, wr, sr, wn, sn] = await Promise.all([top(a, col(g), g), top(a, col(g, true), g),
      mine != null ? ahead(a, col(g), g, mine) : null, mine != null && SE ? ahead(a, col(g, true), g, mine) : null,
      ahead(a, col(g), g).catch(() => null), ahead(a, col(g, true), g).catch(() => null)]);
    const d = { at: Date.now(), uid: a.uid, me: vol(a.uid), mine, w, s, wr: wr == null ? null : wr + 1, sr: sr == null ? null : sr + 1, wn, sn };
    c[g] = d;
    Object.keys(c).forEach(k => { if (Date.now() - c[k].at > 864e5) delete c[k]; });
    jset(CACHE, c);
    return d;
  }

  // Sweden against everybody else, from the two boards: 'none', 'noSe', 'onlySe', 'se', 'world' or 'draw'.
  function versus(g, d) {
    if (!d.w.length) return 'none';
    if (!d.s.length) return 'noSe';
    const ids = new Set(d.s.map(x => x.id)), other = d.w.find(x => !ids.has(x.id));
    if (!other) return d.wn != null && d.sn != null && d.wn > d.sn ? 'se' : d.wn == null && d.w.length >= 10 ? 'se' : 'onlySe';
    return d.s[0].s === other.s ? 'draw' : better(g, d.s[0].s, other.s) ? 'se' : 'world';
  }
  async function place(g, opt) {
    const t = T[(opt || {}).sv ? 'sv' : 'en'], d = await board(g), v = versus(g, d);
    return { place: d.mine == null || d.wr == null ? '' : t.place(d.me, d.wr, Math.max(d.wn || 0, d.wr)), versus: v === 'none' ? '' : t.vs[v], rank: d.wr, of: d.wn };
  }
  async function crowd(g, opt) {
    const t = T[(opt || {}).sv ? 'sv' : 'en'], c = jget(CROWD) || {};
    let n = c[g] && Date.now() - c[g].at < FRESH ? c[g].n : null;
    if (n == null) { n = await ahead(await token(), col(g), g); const o = {}; o[g] = { at: Date.now(), n }; jset(CROWD, o); }
    return t.crowd(n);
  }

  const T = {
    en: { world: 'World', sweden: 'Sweden', vol: n => `Volunteer ${n}`, you: 'you', load: 'The Institute is counting.', err: 'The Institute could not reach the scoreboard.', again: 'Try again', none: 'No scores yet. The rooster is waiting.', noneSe: 'Nobody in Sweden has played yet. The Institute is concerned.',
      meW: (n, r) => `You are Volunteer ${n}. You are number ${r} in the world.`, meS: (n, r) => `You are Volunteer ${n}. You are number ${r} in Sweden.`,
      meSeNo: n => `You are Volunteer ${n}. Only players whose phone or computer is set to Swedish time count for Sweden.`,
      play: 'Play once and the Institute will issue you a volunteer number.', fine: 'No names. Everyone gets an Institute volunteer number.',
      place: (n, r, of) => r === 1 ? `Volunteer ${n}, you are number 1${of > 1 ? ` of ${of}` : ''} so far. The rooster has straightened up.` : `Volunteer ${n}, you are number ${r} of ${of} so far.`,
      vs: { noSe: 'Nobody in Sweden has done it yet. The Institute is concerned.', onlySe: 'So far only Sweden is here. The rest of the world is asleep.', se: 'Sweden is ahead of the rest of the world right now. The Institute is quietly pleased.', world: 'The rest of the world is ahead of Sweden right now. The Institute is disappointed, but polite.', draw: 'Sweden and the rest of the world are level right now. The Institute calls this lagom.' },
      crowd: n => n === 0 ? 'Nobody has walked it yet today. Somebody has to be first.' : n === 1 ? 'One person has walked it today. The rooster remembers who.' : `${n} people have walked it today.` },
    sv: { world: 'Världen', sweden: 'Sverige', vol: n => `Volontär ${n}`, you: 'du', load: 'Institutet räknar.', err: 'Institutet kom inte åt topplistan.', again: 'Försök igen', none: 'Inga resultat än. Tuppen väntar.', noneSe: 'Ingen i Sverige har spelat än. Institutet är bekymrat.',
      meW: (n, r) => `Du är Volontär ${n}. Du är nummer ${r} i världen.`, meS: (n, r) => `Du är Volontär ${n}. Du är nummer ${r} i Sverige.`,
      meSeNo: n => `Du är Volontär ${n}. Bara spelare vars mobil eller dator står på svensk tid räknas för Sverige.`,
      play: 'Spela en gång så utfärdar Institutet ett volontärnummer åt dig.', fine: 'Inga namn. Alla får ett volontärnummer från Institutet.',
      place: (n, r, of) => r === 1 ? `Volontär ${n}, du är nummer 1${of > 1 ? ` av ${of}` : ''} hittills. Tuppen har rätat på sig.` : `Volontär ${n}, du är nummer ${r} av ${of} hittills.`,
      vs: { noSe: 'Ingen i Sverige har klarat den än. Institutet är bekymrat.', onlySe: 'Hittills är bara Sverige här. Resten av världen sover.', se: 'Just nu leder Sverige över resten av världen. Institutet är nöjt, i tysthet.', world: 'Just nu leder resten av världen över Sverige. Institutet är besviket, men artigt.', draw: 'Just nu är det oavgjort mellan Sverige och resten av världen. Institutet kallar det lagom.' },
      crowd: n => n === 0 ? 'Ingen har gått den än i dag. Någon måste vara först.' : n === 1 ? 'En person har gått den i dag. Tuppen minns vem.' : `${n} personer har gått den i dag.` }
  };
  const CSS = `
.splb{margin-top:12px;padding:12px;border-radius:14px;background:#0d0424;border:1px solid #3a2470;color:#f3eefe;font-family:Jost,system-ui,sans-serif;text-align:left}
.splb .splb-t{display:flex;gap:6px;margin-bottom:8px}
.splb .splb-t button{flex:1;min-height:40px;border-radius:999px;border:1px solid #3a2470;background:#170838;color:#c9bfe6;font:italic 800 14px Montserrat,sans-serif;cursor:pointer}
.splb .splb-t button[aria-pressed="true"]{background:#22104a;color:#fff;border-color:#22e1ff}
.splb ol{list-style:none;margin:0;padding:0;display:grid;gap:4px}
.splb li{display:grid;grid-template-columns:28px minmax(0,1fr) auto;gap:8px;align-items:center;padding:6px 8px;border-radius:10px;background:#170838;font-size:15px}
.splb li b{font:italic 900 14px Montserrat,sans-serif;color:#ffd23f}
.splb li em{font-style:normal;font-variant-numeric:tabular-nums;font-weight:700}
.splb li.me{background:#3a1458;outline:1px solid #ff2d9c}
.splb .splb-a{margin-top:10px;min-height:44px;padding:0 18px;border-radius:999px;border:1px solid #22e1ff;background:#170838;color:#fff;font:italic 800 14px Montserrat,sans-serif;cursor:pointer}
.splb .splb-a[aria-disabled]{opacity:.5}
.splb p{margin:8px 0 0;font-size:14px;color:#c9bfe6;line-height:1.4}`;

  function panel(el, g, opt) {
    if (!el) return;
    const t = T[(opt || {}).sv ? 'sv' : 'en'];
    if (!document.getElementById('splb-css')) { const st = document.createElement('style'); st.id = 'splb-css'; st.textContent = CSS; document.head.appendChild(st); }
    el.classList.add('splb');
    let tab = SE ? 's' : 'w';
    el.innerHTML = `<div class="splb-t" role="group"><button type="button" data-t="w">${t.world}</button><button type="button" data-t="s">${t.sweden}</button></div><div data-v><p>${t.load}</p></div>`;
    const v = el.querySelector('[data-v]');
    let d = null;
    const draw = () => {
      el.querySelectorAll('[data-t]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.t === tab)));
      if (!d) return;
      const list = tab === 'w' ? d.w : d.s;
      const ol = document.createElement('ol');
      list.forEach((x, i) => { const li = document.createElement('li'); if (x.id === d.uid) li.className = 'me'; li.innerHTML = `<b>${i + 1}</b><span></span><em>${fmt(g, x.s)}</em>`; li.querySelector('span').textContent = t.vol(x.n) + (x.id === d.uid ? ` (${t.you})` : ''); ol.appendChild(li); });
      v.replaceChildren();
      if (list.length) v.appendChild(ol); else { const p = document.createElement('p'); p.textContent = tab === 'w' ? t.none : t.noneSe; v.appendChild(p); }
      const p = document.createElement('p');
      p.textContent = d.mine == null ? t.play : tab === 'w' ? t.meW(d.me, d.wr) : SE ? t.meS(d.me, d.sr) : t.meSeNo(d.me);
      v.appendChild(p);
      const vs = low(g) && t.vs[versus(g, d)]; if (vs) { const q = document.createElement('p'); q.textContent = vs; v.appendChild(q); }
      const f = document.createElement('p'); f.textContent = t.fine; v.appendChild(f);
    };
    el.querySelectorAll('[data-t]').forEach(b => b.addEventListener('click', () => { tab = b.dataset.t; draw(); }));
    draw();
    const count = () => board(g).then(x => { d = x; draw(); }, () => {
      const p = document.createElement('p'), b = document.createElement('button'), back = v.contains(document.activeElement); p.textContent = t.err; b.type = 'button'; b.className = 'splb-a'; b.textContent = t.again;
      // A second try that fails at once would look like a button that does nothing, so the Institute counts for a moment first.
      b.addEventListener('click', () => { p.textContent = t.load; b.setAttribute('aria-disabled', 'true'); if (b.dataset.on) return; b.dataset.on = 1; setTimeout(count, 700); });
      v.replaceChildren(p, b); if (back) b.focus({ preventScroll: true });
    });
    count();
  }
  // A small toggle button that opens the panel under it, loading only when opened.
  function toggle(btnHost, g, opt) {
    const t = (opt || {}).sv ? 'Topplista' : 'Scoreboard', tc = (opt || {}).sv ? 'Stäng topplistan' : 'Close scoreboard';
    const b = document.createElement('button'); b.type = 'button'; b.className = (opt || {}).cls || ''; b.textContent = t; b.setAttribute('aria-expanded', 'false');
    const box = document.createElement('div'); box.hidden = true;
    b.addEventListener('click', () => {
      const open = box.hidden; box.hidden = !open; b.setAttribute('aria-expanded', String(open)); b.textContent = open ? tc : t;
      if (open) panel(box, typeof g === 'function' ? g() : g, opt);
    });
    btnHost.appendChild(b); btnHost.insertAdjacentElement('afterend', box);
    return b;
  }
  window.SPScores = { submit, panel, toggle, place, crowd, signIn: token, _versus: versus, volunteer: async () => vol((await token()).uid), number: vol };
})();
