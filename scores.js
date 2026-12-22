/* The Institute's scoreboards. One worldwide top 10 and one Sweden top 10 per game.
   Each browser signs in anonymously (the same sign-in Tuppen uses) and keeps one score per game.
   Nobody types a name: everyone is shown as an Institute volunteer number made from their anonymous id.
   Use: SPScores.submit(game, score); SPScores.panel(element, game, {sv}). Games: catch, shell, quiz, round_YYYYMMDD (time in seconds, lower is better). */
(function () {
  const FB = { key: 'AIzaSyAuBpc7x3hvJl1ReYZDpoexLVuWEo5ahZo', project: 'silver-penis-tuppen' };
  const SE = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone === 'Europe/Stockholm'; } catch (e) { return false; } })();
  const AK = 'sp-pet-auth', SENT = 'sp-lb-sent', CACHE = 'sp-lb-cache', FRESH = 10 * 6e4;
  const DB = `https://firestore.googleapis.com/v1/projects/${FB.project}/databases/(default)/documents`;
  const jget = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  const jset = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const low = g => g.indexOf('round_') === 0;               // lower is better
  const better = (g, a, b) => low(g) ? a < b : a > b;
  const fmt = (g, s) => low(g) ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : String(s);
  function vol(uid) { let h = 2166136261; for (let i = 0; i < uid.length; i++) { h ^= uid.charCodeAt(i); h = Math.imul(h, 16777619); } return 1000 + ((h >>> 0) % 9000); }

  let tokP = null;
  async function token() {
    let a = jget(AK);
    if (a && a.id && a.exp > Date.now() + 6e4) return a;
    if (tokP) return tokP;
    tokP = (async () => {
      let j;
      if (a && a.rt) {
        const r = await fetch('https://securetoken.googleapis.com/v1/token?key=' + FB.key, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(a.rt) });
        if (r.ok) { j = await r.json(); a = { id: j.id_token, rt: j.refresh_token, uid: j.user_id, exp: Date.now() + (+j.expires_in || 3600) * 1e3 }; } else a = null;
      }
      if (!a || !a.id) {
        const r = await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=' + FB.key, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{"returnSecureToken":true}' });
        if (!r.ok) throw new Error('auth');
        j = await r.json(); a = { id: j.idToken, rt: j.refreshToken, uid: j.localId, exp: Date.now() + (+j.expiresIn || 3600) * 1e3 };
      }
      jset(AK, a); return a;
    })();
    try { return await tokP; } finally { tokP = null; }
  }
  const col = (g, se) => 'lb_' + g + (se ? '_se' : '');
  const H = a => ({ 'Content-Type': 'application/json', Authorization: 'Bearer ' + a.id });

  // Send a score only when it beats what this browser already sent.
  async function submit(g, s) {
    s = Math.round(+s);
    if (!isFinite(s) || (!low(g) && s <= 0)) return;
    const sent = jget(SENT) || {};
    if (sent[g] != null && !better(g, s, sent[g])) return;
    try {
      const a = await token(), body = JSON.stringify({ fields: { s: { integerValue: String(s) } } });
      const put = c => fetch(`${DB}/${c}/${a.uid}?updateMask.fieldPaths=s`, { method: 'PATCH', headers: H(a), body }).then(r => { if (!r.ok) throw new Error('save'); });
      await Promise.all(SE ? [put(col(g)), put(col(g, true))] : [put(col(g))]);
      sent[g] = s;
      Object.keys(sent).filter(k => low(k)).sort().slice(0, -7).forEach(k => delete sent[k]);
      jset(SENT, sent);
      const c = jget(CACHE) || {}; delete c[g]; jset(CACHE, c);
    } catch (e) {}
  }
  async function top(a, c, g) {
    const r = await fetch(`${DB}:runQuery`, { method: 'POST', headers: H(a), body: JSON.stringify({ structuredQuery: { from: [{ collectionId: c }], orderBy: [{ field: { fieldPath: 's' }, direction: low(g) ? 'ASCENDING' : 'DESCENDING' }], limit: 10 } }) });
    if (!r.ok) throw new Error('top');
    return (await r.json()).filter(x => x.document).map(x => { const id = x.document.name.split('/').pop(); return { id, n: vol(id), s: +x.document.fields.s.integerValue }; });
  }
  async function ahead(a, c, g, s) {
    const r = await fetch(`${DB}:runAggregationQuery`, { method: 'POST', headers: H(a), body: JSON.stringify({ structuredAggregationQuery: { structuredQuery: { from: [{ collectionId: c }], where: { fieldFilter: { field: { fieldPath: 's' }, op: low(g) ? 'LESS_THAN' : 'GREATER_THAN', value: { integerValue: String(s) } } } }, aggregations: [{ alias: 'n', count: {} }] } }) });
    if (!r.ok) throw new Error('count');
    const j = await r.json(); return +(((j[0] || {}).result || {}).aggregateFields || {}).n?.integerValue || 0;
  }
  // Load a board, at most once every ten minutes per game, so the free plan's daily reads last.
  async function board(g) {
    const c = jget(CACHE) || {};
    if (c[g] && Date.now() - c[g].at < FRESH) return c[g];
    const a = await token(), mine = (jget(SENT) || {})[g];
    const [w, s, wr, sr] = await Promise.all([top(a, col(g), g), top(a, col(g, true), g),
      mine != null ? ahead(a, col(g), g, mine) : null, mine != null && SE ? ahead(a, col(g, true), g, mine) : null]);
    const d = { at: Date.now(), uid: a.uid, me: vol(a.uid), mine, w, s, wr: wr == null ? null : wr + 1, sr: sr == null ? null : sr + 1 };
    c[g] = d;
    Object.keys(c).forEach(k => { if (Date.now() - c[k].at > 864e5) delete c[k]; });
    jset(CACHE, c);
    return d;
  }

  const T = {
    en: { world: 'World', sweden: 'Sweden', vol: n => `Volunteer ${n}`, you: 'you', load: 'The Institute is counting.', err: 'The Institute could not reach the scoreboard. Try again later.', none: 'No scores yet. The rooster is waiting.', noneSe: 'Nobody in Sweden has played yet. The Institute is concerned.',
      meW: (n, r) => `You are Volunteer ${n}. You are number ${r} in the world.`, meS: (n, r) => `You are Volunteer ${n}. You are number ${r} in Sweden.`,
      meSeNo: n => `You are Volunteer ${n}. Only players whose phone or computer is set to Swedish time count for Sweden.`,
      play: 'Play once and the Institute will issue you a volunteer number.', fine: 'No names. Everyone gets an Institute volunteer number.' },
    sv: { world: 'Världen', sweden: 'Sverige', vol: n => `Volontär ${n}`, you: 'du', load: 'Institutet räknar.', err: 'Institutet kom inte åt topplistan. Försök igen senare.', none: 'Inga resultat än. Tuppen väntar.', noneSe: 'Ingen i Sverige har spelat än. Institutet är bekymrat.',
      meW: (n, r) => `Du är Volontär ${n}. Du är nummer ${r} i världen.`, meS: (n, r) => `Du är Volontär ${n}. Du är nummer ${r} i Sverige.`,
      meSeNo: n => `Du är Volontär ${n}. Bara spelare vars mobil eller dator står på svensk tid räknas för Sverige.`,
      play: 'Spela en gång så utfärdar Institutet ett volontärnummer åt dig.', fine: 'Inga namn. Alla får ett volontärnummer från Institutet.' }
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
      const f = document.createElement('p'); f.textContent = t.fine; v.appendChild(f);
    };
    el.querySelectorAll('[data-t]').forEach(b => b.addEventListener('click', () => { tab = b.dataset.t; draw(); }));
    draw();
    board(g).then(x => { d = x; draw(); }, () => { v.innerHTML = ''; const p = document.createElement('p'); p.textContent = t.err; v.appendChild(p); });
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
  window.SPScores = { submit, panel, toggle, volunteer: async () => vol((await token()).uid) };
})();
