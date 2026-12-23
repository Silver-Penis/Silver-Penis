/* Radio Tuppen. The band's own restored songs in a small player that keeps going while you walk the round, play a game or read.
   It pauses for films, for the other players on the page and for the rooster's own tune ('sp-tune'), and then carries on.
   Shared by the website and the app. Use: SPRadio.mount(element, {sv, base: 'media/'})  draws a card with a switch. SPRadio.toggle() */
(function () {
  // [file in media/, title, length, optional: joins the radio by itself at this time (same as the cinema's 'from')]
  const ALL = [['midnight-light', 'The Midnight Light', '2:56'], ['tonal-dump', 'Tonal Dump', '5:17'], ['i-dont-wanna', "I Don't Wanna Sing This Song", '3:23'], ['please-touch', 'Please Touch My', '1:53'],
    ['mind-blast', 'Mind Blast', '3:37', '2026-12-24T08:05:00Z'], ['odyssen', 'Odyssén', '4:41']];
  const live = () => ALL.filter(s => !s[3] || Date.now() >= Date.parse(s[3]));
  let SONGS = live();
  const COUNT = { en: ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'], sv: ['Inga', 'En', 'Två', 'Tre', 'Fyra', 'Fem', 'Sex', 'Sju', 'Åtta', 'Nio', 'Tio'] };
  const many = (w, n) => w[n] || String(n);
  const T = {
    en: { on: 'Turn on the radio', off: 'Turn off the radio', play: 'Play', pause: 'Pause', next: 'Next song', close: 'Turn off the radio', bar: 'Radio Tuppen', now: s => `Now playing: ${s}`,
      lines: [n => `${many(COUNT.en, n)} songs from the restored tapes. The rooster decides the order.`, 'It keeps playing while you walk the round, play games or read the news.'], wait: 'Tuning in.', err: 'The radio cannot find the station. It needs the internet.' },
    sv: { on: 'Slå på radion', off: 'Stäng av radion', play: 'Spela', pause: 'Pausa', next: 'Nästa låt', close: 'Stäng av radion', bar: 'Radio Tuppen', now: s => `Nu spelas: ${s}`,
      lines: [n => `${many(COUNT.sv, n)} låtar från de restaurerade banden. Tuppen bestämmer ordningen.`, 'Den fortsätter medan du går rundan, spelar eller läser nyheterna.'], wait: 'Söker in stationen.', err: 'Radion hittar inte stationen. Den behöver internet.' }
  };
  const CSS = `
.spa{display:grid;grid-template-columns:92px minmax(0,1fr);gap:14px;align-items:center;color:#f3eefe;font-family:Jost,system-ui,sans-serif}
.spa svg{width:92px;height:auto;display:block}
.spa p{margin:0 0 8px;font-size:15px;line-height:1.35;color:#c9bfe6}
.spa p.t{font:italic 900 21px/1.1 Montserrat,sans-serif;margin:0 0 4px;color:#fff}
.spa .go{all:unset;box-sizing:border-box;cursor:pointer;min-height:44px;padding:9px 18px;border-radius:999px;border:2px solid #22e1ff;background:#22104a;color:#f3eefe;font:italic 800 15px Montserrat,sans-serif;text-align:center}
.spa .go:focus-visible,.spb button:focus-visible{outline:3px solid #ffd23f;outline-offset:2px}
.spa .eq rect{transform-box:fill-box;transform-origin:50% 100%;transform:scaleY(.25)}
.spa.on .eq rect{animation:spa-eq .7s ease-in-out infinite alternate}
.spa.on .eq rect:nth-child(2n){animation-duration:.52s;animation-delay:-.2s}.spa.on .eq rect:nth-child(3n){animation-duration:.86s;animation-delay:-.4s}
@keyframes spa-eq{to{transform:scaleY(1)}}
.spb{position:fixed;z-index:35;left:0;right:0;margin:0 auto;bottom:calc(var(--tabh,0px) + env(safe-area-inset-bottom,0px));width:100%;max-width:560px;box-sizing:border-box;display:flex;align-items:center;gap:6px;height:54px;padding:5px 8px 5px 10px;background:#22104a;border-top:2px solid #22e1ff;color:#f3eefe;font-family:Jost,system-ui,sans-serif}
.spb[hidden]{display:none}
.spb img{width:40px;height:40px;border-radius:8px;object-fit:cover;flex:none}
.spb div{flex:1;min-width:0;line-height:1.2}
.spb b{display:block;font:italic 800 11.5px Montserrat,sans-serif;letter-spacing:.05em;text-transform:uppercase;color:#22e1ff}
.spb span{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:15px;font-weight:600}
.spb button{flex:none;width:44px;height:44px;border:0;border-radius:50%;background:none;color:#f3eefe;cursor:pointer;display:grid;place-items:center;padding:0}
.spb button svg{width:24px;height:24px;fill:currentColor}
.spb i{position:absolute;left:0;top:-2px;height:2px;background:#ff2d9c;width:0}
@media(min-width:620px){.spb{border:2px solid #22e1ff;border-radius:14px;bottom:calc(var(--tabh,0px) + 10px)}.spb i{border-radius:2px}}
@media(prefers-reduced-motion:reduce){.spa.on .eq rect{animation:none!important;transform:scaleY(.7)}}`;
  const ICON = { play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z"/></svg>', pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5h4.2v14H6zM13.8 5H18v14h-4.2z"/></svg>', next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5v14l9.5-7zM16 5h3v14h-3z"/></svg>', close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.4 5 5 6.4 10.6 12 5 17.6 6.4 19l5.6-5.6 5.6 5.6 1.4-1.4-5.6-5.6L19 6.4 17.6 5 12 10.6z"/></svg>' };
  const SET = '<svg viewBox="0 0 120 92" aria-hidden="true"><path d="M30 24 96 5" stroke="#c9cbe0" stroke-width="3" stroke-linecap="round"/><circle cx="96" cy="5" r="3.5" fill="#ff2d9c"/><rect x="4" y="22" width="112" height="66" rx="12" fill="#b9bdce"/><rect x="4" y="22" width="112" height="30" rx="12" fill="#eef0f7"/><rect x="4" y="22" width="112" height="66" rx="12" fill="none" stroke="#1a0626" stroke-width="3"/><circle cx="36" cy="57" r="21" fill="#1a0626"/><circle cx="36" cy="57" r="13" fill="none" stroke="#8d8fa6" stroke-width="2.5"/><circle cx="36" cy="57" r="5" fill="#ff2d9c"/><rect x="65" y="33" width="42" height="26" rx="5" fill="#1a0626"/><g class="eq" fill="#22e1ff"><rect x="70" y="38" width="5" height="17"/><rect x="78" y="38" width="5" height="17"/><rect x="86" y="38" width="5" height="17"/><rect x="94" y="38" width="5" height="17"/></g><circle cx="74" cy="73" r="6" fill="#ffd23f" stroke="#1a0626" stroke-width="2.5"/><circle cx="97" cy="73" r="6" fill="#ff2d9c" stroke="#1a0626" stroke-width="2.5"/></svg>';
  const cards = new Set(); let au = null, bar = null, t = T.en, base = 'media/', i = Math.floor(Date.now() / 864e5) % SONGS.length, open = false, ducked = false, failed = false;

  function build() {
    if (bar) return;
    bar = document.createElement('div'); bar.className = 'spb'; bar.hidden = true; bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', t.bar);
    bar.innerHTML = `<i></i><img alt=""><div><b>${t.bar}</b><span aria-live="polite"></span></div><button type="button" data-b="p" data-nosnd></button><button type="button" data-b="n" data-nosnd aria-label="${t.next}">${ICON.next}</button><button type="button" data-b="x" data-nosnd aria-label="${t.close}">${ICON.close}</button>`;
    au = document.createElement('audio'); au.preload = 'none'; bar.appendChild(au); document.body.appendChild(bar);
    bar.querySelector('[data-b="p"]').addEventListener('click', () => au.paused ? start() : au.pause());
    bar.querySelector('[data-b="n"]').addEventListener('click', () => { i = (i + 1) % SONGS.length; start(true); });
    bar.querySelector('[data-b="x"]').addEventListener('click', stop);
    au.addEventListener('ended', () => { i = (i + 1) % SONGS.length; start(true); });
    au.addEventListener('timeupdate', () => { bar.querySelector('i').style.width = au.duration ? (100 * au.currentTime / au.duration) + '%' : 0; });
    ['play', 'pause', 'playing', 'waiting'].forEach(e => au.addEventListener(e, paint));
    au.addEventListener('error', () => { if (open) { failed = true; paint(); } });
    // The rooster's tune comes first.
    addEventListener('sp-tune', e => { if (e.detail && !au.paused) { ducked = true; au.pause(); } else if (!e.detail && ducked) { ducked = false; if (open) start(); } });
    if (navigator.mediaSession) {
      const h = (n, f) => { try { navigator.mediaSession.setActionHandler(n, f); } catch (e) {} };
      h('play', () => start()); h('pause', () => au.pause()); h('nexttrack', () => { i = (i + 1) % SONGS.length; start(true); }); h('previoustrack', () => { i = (i + SONGS.length - 1) % SONGS.length; start(true); });
    }
  }
  function start(fresh) {
    build(); open = true; failed = false; ducked = false;
    SONGS = live(); i %= SONGS.length;
    const s = SONGS[i], src = base + s[0] + '.mp3';
    if (fresh || au.getAttribute('src') !== src) { au.src = src; bar.querySelector('img').src = base + s[0] + '.jpg'; }
    if (navigator.mediaSession && window.MediaMetadata) try { navigator.mediaSession.metadata = new MediaMetadata({ title: s[1], artist: 'Silver Penis', album: 'Radio Tuppen', artwork: [{ src: new URL(base + s[0] + '.jpg', location.href).href, sizes: '512x512', type: 'image/jpeg' }] }); } catch (e) {}
    const p = au.play(); if (p) p.catch(e => { if (e && e.name !== 'AbortError') { failed = e.name !== 'NotAllowedError'; paint(); } });
    paint();
  }
  function stop() { if (!bar) return; open = false; ducked = false; au.pause(); au.removeAttribute('src'); au.load(); paint(); const c = [...cards][0]; if (c) { const b = c.querySelector('.go'); if (b && b.offsetParent) b.focus({ preventScroll: true }); } }
  function paint() {
    const s = SONGS[i], going = open && au && !au.paused;
    if (bar) {
      bar.hidden = !open; document.documentElement.style.setProperty('--radio', open ? '56px' : '0px');
      const p = bar.querySelector('[data-b="p"]'); p.innerHTML = going ? ICON.pause : ICON.play; p.setAttribute('aria-label', going ? t.pause : t.play);
      const m = failed ? t.err : s[1], e = bar.querySelector('span'); if (e.textContent !== m) e.textContent = m;
    }
    cards.forEach(c => { c.classList.toggle('on', !!going && !failed); c.querySelector('.go').textContent = open ? t.off : t.on; c.querySelector('[data-l]').textContent = failed ? t.err : open ? t.now(s[1]) : t.lines[0](SONGS.length); });
  }
  function mount(el, opt) {
    if (!el) return; opt = opt || {}; t = T[opt.sv ? 'sv' : 'en']; base = opt.base || base;
    if (!document.getElementById('spa-css')) { const s = document.createElement('style'); s.id = 'spa-css'; s.textContent = CSS; document.head.appendChild(s); }
    el.classList.add('spa');
    el.innerHTML = `${SET}<div><p class="t">Radio Tuppen</p><p data-l aria-live="polite">${t.lines[0](SONGS.length)}</p><button type="button" class="go" data-nosnd>${t.on}</button></div>`;
    el.querySelector('.go').addEventListener('click', () => open ? stop() : start(true));
    cards.add(el); paint();
  }
  window.SPRadio = { mount, toggle: () => open ? stop() : start(true), get _songs() { return SONGS; }, get on() { return open; } };
})();
