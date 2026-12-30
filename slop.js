/* The premiere of the film Mind Slop: one card on the website and on the app's Home, and one line on the radio's own page.
   It counts down to AT (midnight in Melbourne, 14:00 in Stockholm), changes by itself to "Watch it now", and is gone after END. Nobody has to switch it on or off.
   SPSlop.mount(el, {sv, base: where media/ is, line: true for one line only})   out of season el stays empty.
   The card leads to the band's YouTube channel, which has the band's whole name: the Google and itch.io versions must leave this file out. */
(function () {
  const AT = Date.UTC(2026, 11, 31, 13), END = AT + 4 * 864e5, URL_ = 'https://www.youtube.com/watch?v=YAZsoeZQ5ok';
  const T = {
    en: { kick: 'The Institute presents · The whole film', soon: 'The doors open at midnight in Melbourne. In Stockholm it is then two in the afternoon. It is the same film.', out: 'The doors are open. Thirty-six minutes, eleven chapters, one ladybug in each. Please sit down.', left: 'Until the doors open', u: ['hours', 'min', 'sec'], about: (h, m) => `${h} hours and ${m} minutes left`, se: ['Stockholm', '14:00', '31 December'], me: ['Melbourne', '00:00', '1 January'], you: s => `On your clock: ${s}`, go: 'Get a reminder on YouTube', now: 'Watch it now', line: ['Mind Slop, the film: midnight in Melbourne, 14:00 in Stockholm.', 'Mind Slop, the film, is out.'], alt: 'A lift, full. Everybody in it wears a suit, a cap and a foil box.' },
    sv: { kick: 'Institutet visar · Hela filmen', soon: 'Dörrarna öppnas klockan två på nyårsafton. I Melbourne är det då midnatt. Det är samma film.', out: 'Dörrarna är öppna. Trettiosex minuter, elva kapitel, en nyckelpiga i varje. Var så god och sitt.', left: 'Tills dörrarna öppnas', u: ['timmar', 'min', 'sek'], about: (h, m) => `${h} timmar och ${m} minuter kvar`, se: ['Stockholm', '14:00', '31 december'], me: ['Melbourne', '00:00', '1 januari'], you: s => `Hos dig: ${s}`, go: 'Få en påminnelse på YouTube', now: 'Se filmen nu', line: ['Filmen Mind Slop: klockan 14 i Stockholm, midnatt i Melbourne.', 'Filmen Mind Slop är här.'], alt: 'En hiss, full. Alla i den har kostym, keps och folielåda.' }
  };
  const CSS = `
.spz{overflow:hidden;margin:0 0 22px;border-radius:18px;border:2px solid #ffd23f;background:#170838;color:#f3eefe;font-family:Jost,system-ui,sans-serif;text-align:left}
.spz p{margin:0;max-width:none}
.spz .pc{position:relative;aspect-ratio:27/16;background:#3a2a1a;overflow:hidden}
.spz .pc img{display:block;width:100%;height:100%;object-fit:cover}
.spz .pc::after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,transparent 45%,#170838)}
.spz .tx{padding:0 18px 18px}
.spz .k{font:italic 800 13px/1.35 Montserrat,sans-serif;letter-spacing:.05em;text-transform:uppercase;color:#ffd23f}
.spz h2{position:relative;margin:-34px 0 8px;font:italic 900 clamp(42px,13.500vw,64px)/.95 Montserrat,sans-serif;letter-spacing:-.02em;color:transparent;background:linear-gradient(100deg,#8d8fa6,#f4f5fb 22%,#b7b9c9 40%,#fff 52%,#9a9cb3 68%,#f4f5fb 84%,#a4a6bc);-webkit-background-clip:text;background-clip:text;filter:drop-shadow(0 3px 0 #0d0424);padding-right:.1em}
.spz .m{margin-top:6px;font-size:17px;line-height:1.45}
.spz .lab{margin-top:14px;font:italic 800 15px Montserrat,sans-serif}
.spz .cd{display:flex;gap:10px;margin:6px 0 14px}
.spz .cd span{text-align:center}.spz .cd small{display:block;margin-top:3px;font-size:13px;color:#c9bfe6}
.spz .cd b{display:block;min-width:62px;padding:7px 6px 5px;border-radius:6px;background:linear-gradient(135deg,#8d8fa6,#f4f5fb 28%,#b7b9c9 50%,#fff 62%,#a4a6bc);color:#1d1530;font:italic 900 30px/1 Montserrat,sans-serif;font-variant-numeric:tabular-nums}
.spz dl{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:0 0 8px}
.spz dl div{padding:9px 12px;border-radius:12px;background:#0d0424;border:1px solid #3a2470}
.spz dt{font-size:14px;color:#c9bfe6}.spz dd{margin:0;font-size:14px;line-height:1.3}.spz dd b{display:block;font:italic 900 24px/1.15 Montserrat,sans-serif;color:#ffd23f}
.spz .you{font-size:14px;color:#c9bfe6}
.spz .go{display:grid;place-items:center;box-sizing:border-box;min-height:50px;margin-top:14px;padding:10px 18px;border-radius:999px;background:#ffd23f;color:#1a0626;text-decoration:none;text-align:center;font:italic 900 16px/1.2 Montserrat,sans-serif}
.spz .go:focus-visible,.spz-l a:focus-visible{outline:3px solid #22e1ff;outline-offset:3px}
.spz.out .cd,.spz.out .lab,.spz.out dl,.spz.out .you{display:none}
.spz .vh{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.spz-l{margin:0 0 14px;border-radius:14px;border:2px solid #ffd23f;background:#170838;font-size:16px;line-height:1.35}
.spz-l a{display:block;padding:13px 16px;color:#f3eefe;text-underline-offset:3px}
@media(min-width:760px){.spz.wide{display:grid;grid-template-columns:minmax(0,1.150fr) minmax(0,1fr)}.spz.wide .pc{aspect-ratio:auto;min-height:100%}.spz.wide .pc::after{background:linear-gradient(90deg,transparent 60%,#170838)}.spz.wide .tx{padding:24px 26px}.spz.wide h2{margin:6px 0 8px;font-size:58px}}`;
  const two = n => String(n).padStart(2, '0'), put = (e, s) => { if (e.textContent !== s) e.textContent = s; };
  function mount(el, o) {
    if (!el) return; o = o || {}; const t = T[o.sv ? 'sv' : 'en']; if (Date.now() >= END) { el.hidden = true; return; }
    if (!document.getElementById('spz-css')) { const s = document.createElement('style'); s.id = 'spz-css'; s.textContent = CSS; document.head.appendChild(s); }
    const link = c => `<a${c} href="${URL_}" target="_blank" rel="noopener"></a>`;
    if (o.line) { el.className = 'spz-l'; el.innerHTML = link(''); }
    else {
      const d = new Date(AT), l = o.sv ? 'sv-SE' : 'en-AU'; let you = ''; try { you = d.toLocaleString(l, { weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' }); } catch (e) {}
      const city = c => `<div><dt>${c[0]}</dt><dd><b>${c[1]}</b>${c[2]}</dd></div>`;
      el.className = 'spz' + (o.wide ? ' wide' : '');
      el.innerHTML = `<div class="pc"><img src="${o.base || 'media/'}mind-slop-lift.webp" alt="${t.alt}" width="864" height="512"></div><div class="tx"><h2>Mind Slop</h2><p class="k">${t.kick}</p><p class="m"></p><p class="lab">${t.left}</p><div class="cd" aria-hidden="true">${t.u.map(u => `<span><b>00</b><small>${u}</small></span>`).join('')}</div><p class="vh"></p><dl>${o.sv ? city(t.se) + city(t.me) : city(t.me) + city(t.se)}</dl><p class="you">${you ? t.you(you) : ''}</p>${link(' class="go"')}</div>`;
    }
    const a = el.querySelector('a'), n = [...el.querySelectorAll('.cd b')]; let was = '', min = -1, iv = 0;
    a.addEventListener('click', () => { if (window.SPRadio) SPRadio.hush(); });
    function tick() {
      const now = Date.now(), s = Math.max(0, Math.ceil((AT - now) / 1e3)), st = now >= END ? 'gone' : s ? 'soon' : 'out';
      if (st !== was) {
        was = st; if (st === 'gone') { el.hidden = true; clearInterval(iv); return; }
        if (o.line) { put(a, t.line[+(st === 'out')]); return; } el.classList.toggle('out', st === 'out'); put(el.querySelector('.m'), t[st]); put(a, st === 'out' ? t.now : t.go); if (st === 'out') put(el.querySelector('.vh'), '');
      }
      if (st !== 'soon' || o.line) return; const v = [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60]; n.forEach((e, i) => put(e, two(v[i])));
      if (min !== v[1]) { min = v[1]; put(el.querySelector('.vh'), t.about(v[0], v[1])); }
    }
    tick(); if (was !== 'gone') { iv = setInterval(() => { if (!document.hidden) tick(); }, 1000); document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); }); }
  }
  window.SPSlop = { mount, AT, END };
})();
