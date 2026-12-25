/* Tuppen needs 12 test pilots: the card that asks people to join the test on Google Play.
   Google lets a new developer in only after 12 people have been in the test for 14 days in a row.
   JOIN holds the two addresses. While either of them is empty the card is not there at all, so nobody can be asked before there is something to join.
     group: the page of the Google group. The group must be set to: anyone on the web can join, only the owners see the members and their addresses.
     test:  the page where they say yes to the test (Play Console, Closed testing, Testers, Join on the web).
   When the test is over, empty them again. iPhones are not asked: the test is for Android.
   SPTesters.mount(el, {sv, h, join})   el is hidden until there is something to show. join: other addresses, for a try-out. */
(function () {
  const JOIN = { group: '', test: '' };
  const T = {
    en: {
      kick: 'Android phones only', h: 'Tuppen needs 12 test pilots', p: 'He is moving to Google Play. Before he is let in, at least twelve people have to keep him on their phones for 14 days in a row. He did not ask for help. We are asking for him.',
      s1: 'Join the group with the Google account you use on your phone.', b1: 'Join the group', s2: 'Then say yes to the test, on Google\u2019s own page. The same page leads to the app.', b2: 'Say yes to the test',
      s3: 'Open him now and then for 14 days, and try everything. If you leave early, your 14 days start again. Tell him what you think in Google Play. He will not reply.',
      f: 'It is free. The band sees the email address you join with and uses it only for this test. The other test pilots do not see it. Leave whenever you like.', done: 'I have joined. Hide this'
    },
    sv: {
      kick: 'Bara för Android', h: 'Tuppen söker 12 testpiloter', p: 'Han ska flytta till Google Play. Innan han släpps in måste minst tolv personer ha honom på mobilen i 14 dagar i sträck. Han har inte bett om hjälp. Vi ber åt honom.',
      s1: 'Gå med i gruppen med det Google-konto du har på mobilen.', b1: 'Gå med i gruppen', s2: 'Säg sedan ja till testet, på Googles egen sida. Samma sida leder till appen.', b2: 'Säg ja till testet',
      s3: 'Öppna honom då och då i 14 dagar, och prova allt. Om du lämnar testet i förtid börjar dina 14 dagar om. Skriv vad du tycker i Google Play. Han svarar inte.',
      f: 'Det är gratis. Bandet ser e-postadressen du använder, och har den bara till testet. De andra testpiloterna ser den inte. Lämna när du vill.', done: 'Jag är med. Dölj det här'
    }
  };
  const CSS = `
.spt{text-align:left}.spt ol{list-style:none;counter-reset:n;margin:14px 0;padding:0;display:grid;gap:14px}
.spt li{counter-increment:n;display:grid;grid-template-columns:34px minmax(0,1fr);gap:2px 12px;align-items:start;font-size:16px;line-height:1.4}
.spt li:before{content:counter(n);grid-row:span 2;width:34px;height:34px;border-radius:50%;background:#ff2d9c;color:#1a0626;display:grid;place-items:center;font:italic 900 17px Montserrat,sans-serif}
.spt li p{margin:4px 0 0}.spt li a.btn{grid-column:2;justify-self:start;margin-top:8px}.spt .f{font-size:14px;line-height:1.4;margin:0;opacity:.85}
.spt .x{background:none;border:0;padding:10px 0;min-height:44px;color:#22e1ff;text-decoration:underline;font:15px Jost,sans-serif;cursor:pointer}`;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  function mount(host, opt) {
    if (!host) return; opt = opt || {}; const t = T[opt.sv ? 'sv' : 'en'], j = opt.join || JOIN, KEY = 'sp-pilot'; let done = false; try { done = !!localStorage.getItem(KEY); } catch (e) {}
    if (!j.group || !j.test || done || (/iPhone|iPad|iPod/.test(navigator.userAgent) && !opt.join)) return;
    if (!document.getElementById('spt-css')) { const s = el('style'); s.id = 'spt-css'; s.textContent = CSS; document.head.appendChild(s); }
    const box = el('div', 'spt'), ol = el('ol'), step = (text, name, url) => { const li = el('li'); li.append(el('p', '', text)); if (url) { const a = el('a', 'btn', name); a.href = url; a.target = '_blank'; a.rel = 'noopener'; li.append(a); } ol.append(li); };
    step(t.s1, t.b1, j.group); step(t.s2, t.b2, j.test); step(t.s3);
    const x = el('button', 'x', t.done); x.type = 'button'; x.addEventListener('click', () => { try { localStorage.setItem(KEY, '1'); } catch (e) {} host.hidden = true; });
    box.append(el('p', opt.kick || 'kick', t.kick), el(opt.h || 'h3', '', t.h), el('p', '', t.p), ol, el('p', 'f', t.f), x); (opt.into || host).append(box); host.hidden = false;
  }
  window.SPTesters = { mount };
})();
