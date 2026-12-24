/* Radio Tuppen. The band's own restored songs in a small player that keeps going while you walk the round, play a game or read.
   One thing is heard at a time: whatever starts last, a film, a song or the radio, stops the others. The rooster's own tune ('sp-tune') only
   borrows the air for a moment, and then the radio carries on.
   If the signal goes, it says so, waits, and comes back by itself where it was. A song that will not load is skipped.
   Shared by the website and the app. Use: SPRadio.mount(element, {sv, base: 'media/'})  draws a card with a switch. SPRadio.toggle()
   SPRadio.songs(element, [[file, title, length], ...], {sv, base})  draws the songs as a list. A song picked there is played by the same radio, and the rooster walks along the line.
   SPRadio.deck(element, {sv, base})  draws the Institute's tape recorder. The reels turn when something is heard.
   SPRadio.hush()  everything quiet, before a film starts. Window event 'sp-quiet' (detail: the player that has just started) tells a page with films in it to stop them.
   SPRadio.soft(true|false)  plays quietly behind a game, where the phone allows it. */
(function () {
  // [file in media/, title, length, optional: joins the radio by itself at this time (same as the cinema's 'from')]
  const ALL = [['midnight-light', 'The Midnight Light', '2:56'], ['tonal-dump', 'Tonal Dump', '5:17'], ['i-dont-wanna', "I Don't Wanna Sing This Song", '3:23'], ['please-touch', 'Please Touch My', '1:53'],
    ['mind-blast', 'Mind Blast', '3:37', '2026-12-24T08:05:00Z'], ['odyssen', 'Odyssén', '4:41']];
  const live = () => ALL.filter(s => !s[3] || Date.now() >= Date.parse(s[3]));
  let SONGS = live();
  // How loud each master is, measured in LUFS. On the air they are evened out to the quietest one, so nobody has to reach for the volume between songs. A song without a number gets the usual one.
  const LUFS = { 'midnight-light': -10.3, 'tonal-dump': -10, 'i-dont-wanna': -9.9, 'please-touch': -9.8, 'mind-blast': -10.8, odyssen: -13.1 };
  const even = f => Math.min(1, Math.pow(10, (-13.1 - (f in LUFS ? LUFS[f] : -10)) / 20));
  const COUNT = { en: ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'], sv: ['Inga', 'En', 'Två', 'Tre', 'Fyra', 'Fem', 'Sex', 'Sju', 'Åtta', 'Nio', 'Tio'] };
  const many = (w, n) => w[n] || String(n);
  const T = {
    en: { on: 'Turn on the radio', off: 'Turn off the radio', play: 'Play', pause: 'Pause', next: 'Next song', close: 'Turn off the radio', bar: 'Radio Tuppen', now: s => `Now playing: ${s}`,
      lines: [n => `${many(COUNT.en, n)} songs from the restored tapes. The rooster decides the order.`, 'It keeps playing while you walk the round, play games or read the news.'], play1: s => `Play ${s}`, pause1: s => `Pause ${s}`, master: 'Restored master', tape: 'Threading the tape', where: s => `${s}: where in the song`, of: (a, b) => `${a} of ${b}`, wait: 'Tuning in.', err: 'The radio cannot find the station. It needs the internet.', errS: 'Waiting for a signal.', deck: ['Start the tape recorder', 'Stop the tape recorder'], deckT: 'The tape recorder is from 1967. The rooster sits on the reel. He has been asked not to.' },
    sv: { on: 'Slå på radion', off: 'Stäng av radion', play: 'Spela', pause: 'Pausa', next: 'Nästa låt', close: 'Stäng av radion', bar: 'Radio Tuppen', now: s => `Nu spelas: ${s}`,
      lines: [n => `${many(COUNT.sv, n)} låtar från de restaurerade banden. Tuppen bestämmer ordningen.`, 'Den fortsätter medan du går rundan, spelar eller läser nyheterna.'], play1: s => `Spela ${s}`, pause1: s => `Pausa ${s}`, master: 'Restaurerad master', tape: 'Bandet läggs på', where: s => `${s}: var i låten`, of: (a, b) => `${a} av ${b}`, wait: 'Söker in stationen.', err: 'Radion hittar inte stationen. Den behöver internet.', errS: 'Väntar på signal.', deck: ['Starta bandspelaren', 'Stanna bandspelaren'], deckT: 'Bandspelaren är från 1967. Tuppen sitter på rullen. Han har ombetts att låta bli.' }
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
.spb i{position:absolute;left:0;right:0;top:-2px;height:2px;background:#ff2d9c;transform:scaleX(0);transform-origin:0 50%}
.spb.tuning b::after{content:'';display:inline-block;width:.55em;height:.55em;margin-left:.5em;border-radius:50%;background:#ffd23f;animation:spa-tune .5s ease-in-out infinite alternate}
@keyframes spa-tune{from{opacity:.2}}
@media(min-width:620px){.spb{border:2px solid #22e1ff;border-radius:14px;bottom:calc(var(--tabh,0px) + 10px)}.spb i{border-radius:2px}}
.spk div{position:relative}
.spk button{all:unset;box-sizing:border-box;position:absolute;inset:0;cursor:pointer;border-radius:18px}
.spk button:focus-visible{outline:3px solid #ffd23f;outline-offset:3px}
.spk svg{display:block;width:100%;height:auto;overflow:visible;filter:drop-shadow(0 12px 22px rgb(0 0 0/.45))}
.spk p{max-width:none;margin:10px 0 0;font-size:14px;line-height:1.4;color:#c9bfe6}
.spk .rl{transform-box:view-box;animation:spk-reel 3.4s linear infinite paused}.spk .rl.a{animation-duration:2.7s}
.spk .vu{transform-box:view-box;transform:rotate(-40deg);transition:transform .5s}
.spk .lamp{opacity:.25;transition:opacity .3s}
.spk.on .rl{animation-play-state:running}.spk.on .vu{animation:spk-vu 2.3s ease-in-out infinite}.spk.on .lamp{opacity:1}
@keyframes spk-reel{to{transform:rotate(360deg)}}
@keyframes spk-vu{0%,100%{transform:rotate(-22deg)}9%{transform:rotate(16deg)}17%{transform:rotate(-8deg)}28%{transform:rotate(24deg)}39%{transform:rotate(2deg)}46%{transform:rotate(19deg)}58%{transform:rotate(-14deg)}66%{transform:rotate(28deg)}78%{transform:rotate(6deg)}88%{transform:rotate(17deg)}}
.sps{display:grid;gap:10px}
.sps .sg{display:grid;grid-template-columns:76px minmax(0,1fr);gap:14px;align-items:center;padding:9px 14px 9px 9px;border-radius:16px;background:#170838;border:1px solid #3a2470;color:#f3eefe;transition:border-color .25s,background-color .25s}
.sps .sg.is{border-color:#22e1ff;background:#22104a}
.sps .pl{all:unset;box-sizing:border-box;cursor:pointer;position:relative;display:block;width:76px;height:76px;border-radius:11px;overflow:hidden;background:#0d0424}
.sps .pl img{width:100%;height:100%;object-fit:cover;display:block}
.sps .pl span{position:absolute;inset:0;display:grid;place-items:center;background:radial-gradient(circle,rgb(13 4 36/.62) 0 24px,rgb(13 4 36/.18) 25px)}
.sps .pl svg{width:28px;height:28px;fill:#fff}
.sps .pl:hover span,.sps .is .pl span{background:radial-gradient(circle,#dc1482 0 24px,rgb(13 4 36/.18) 25px)}
.sps .pl:focus-visible{outline:3px solid #ffd23f;outline-offset:2px}
.sps p{margin:0;max-width:none}
.sps .nm{font-weight:700;font-size:17px;line-height:1.2}
.sps .ti{display:flex;justify-content:space-between;gap:10px;font-size:14px;color:#c9bfe6;font-variant-numeric:tabular-nums}
.sps .ti span:last-child{flex:none}
.sps .sg.bad .ti span:first-child{color:#ffd23f}
.sps input{-webkit-appearance:none;appearance:none;display:block;width:100%;height:32px;margin:0 0 -2px;background:none;cursor:pointer;opacity:.55;transition:opacity .25s}
.sps .is input,.sps input:hover,.sps input:focus-visible{opacity:1}
.sps input:focus-visible{outline:3px solid #ffd23f;outline-offset:2px;border-radius:8px}
.sps input::-webkit-slider-runnable-track{height:32px;background:linear-gradient(90deg,#ff2d9c,#ffd23f) 0 28px/calc(var(--p,0)*1%) 3px no-repeat,repeating-linear-gradient(90deg,#8f84b3 0 7px,transparent 7px 13px) 0 28px/100% 2px no-repeat}
.sps input::-moz-range-track{height:32px;background:repeating-linear-gradient(90deg,#8f84b3 0 7px,transparent 7px 13px) 0 28px/100% 2px no-repeat}
.sps input::-moz-range-progress{height:32px;background:linear-gradient(90deg,#ff2d9c,#ffd23f) 0 28px/100% 3px no-repeat}
.sps input::-webkit-slider-thumb{-webkit-appearance:none;width:28px;height:28px;border:0;border-radius:0;background:var(--roo) center/contain no-repeat}
.sps input::-moz-range-thumb{width:28px;height:28px;border:0;border-radius:0;background:var(--roo) center/contain no-repeat}
@media(prefers-reduced-motion:reduce){.spa.on .eq rect,.spb.tuning b::after{animation:none!important;transform:scaleY(.7)}.spk .rl,.spk.on .vu{animation:none}.spk.on .vu{transform:rotate(4deg)}}`;
  const ICON = { play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z"/></svg>', pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5h4.2v14H6zM13.8 5H18v14h-4.2z"/></svg>', next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5v14l9.5-7zM16 5h3v14h-3z"/></svg>', close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.4 5 5 6.4 10.6 12 5 17.6 6.4 19l5.6-5.6 5.6 5.6 1.4-1.4-5.6-5.6L19 6.4 17.6 5 12 10.6z"/></svg>' };
  const SET = '<svg viewBox="0 0 120 92" aria-hidden="true"><path d="M30 24 96 5" stroke="#c9cbe0" stroke-width="3" stroke-linecap="round"/><circle cx="96" cy="5" r="3.5" fill="#ff2d9c"/><rect x="4" y="22" width="112" height="66" rx="12" fill="#b9bdce"/><rect x="4" y="22" width="112" height="30" rx="12" fill="#eef0f7"/><rect x="4" y="22" width="112" height="66" rx="12" fill="none" stroke="#1a0626" stroke-width="3"/><circle cx="36" cy="57" r="21" fill="#1a0626"/><circle cx="36" cy="57" r="13" fill="none" stroke="#8d8fa6" stroke-width="2.5"/><circle cx="36" cy="57" r="5" fill="#ff2d9c"/><rect x="65" y="33" width="42" height="26" rx="5" fill="#1a0626"/><g class="eq" fill="#22e1ff"><rect x="70" y="38" width="5" height="17"/><rect x="78" y="38" width="5" height="17"/><rect x="86" y="38" width="5" height="17"/><rect x="94" y="38" width="5" height="17"/></g><circle cx="74" cy="73" r="6" fill="#ffd23f" stroke="#1a0626" stroke-width="2.5"/><circle cx="97" cy="73" r="6" fill="#ff2d9c" stroke="#1a0626" stroke-width="2.5"/></svg>';
  // The Institute's tape recorder. A flange with three windows, the tape behind it, and somebody who should not be there.
  const DECK = roo => {
    const at = (r, a) => `${(r * Math.cos(a * Math.PI / 180)).toFixed(1)} ${(r * Math.sin(a * Math.PI / 180)).toFixed(1)}`;
    const win = [0, 120, 240].map(a => `M${at(27, a - 38)}L${at(63, a - 46)}A63 63 0 0 1 ${at(63, a + 46)}L${at(27, a + 38)}A27 27 0 0 0 ${at(27, a - 38)}Z`).join('');
    const reel = (x, cls, pack, extra) => `<g transform="translate(${x} 98)"><circle r="${pack}" fill="#5b2a18"/><circle r="${pack}" fill="none" stroke="#3a180c" stroke-width="1" stroke-dasharray="2 5"/><g class="rl ${cls}" style="transform-origin:0 0"><path d="M-76 0A76 76 0 1 0 76 0 76 76 0 1 0 -76 0Z${win}" fill="url(#spk-m)" fill-rule="evenodd" stroke="#1a0626" stroke-width="2.5"/><circle r="17" fill="#ff2d9c" stroke="#1a0626" stroke-width="2.5"/><path d="M0 -10V10M-8.7 -5 8.7 5M-8.7 5 8.7 -5" stroke="#1a0626" stroke-width="3" stroke-linecap="round"/>${extra || ''}</g></g>`;
    return `<svg viewBox="0 0 420 266" aria-hidden="true"><defs><linearGradient id="spk-m" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="#c3c9da"/><stop offset=".55" stop-color="#8f96ad"/><stop offset=".7" stop-color="#eef0f7"/><stop offset="1" stop-color="#a3a9bd"/></linearGradient><linearGradient id="spk-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a2a92"/><stop offset="1" stop-color="#22104a"/></linearGradient></defs>
<rect x="4" y="6" width="412" height="254" rx="18" fill="url(#spk-b)" stroke="#1a0626" stroke-width="4"/><rect x="12" y="14" width="396" height="238" rx="12" fill="none" stroke="#6f50c4" stroke-width="1.5"/>
<path d="M45 146 132 199H288L375 146" fill="none" stroke="#5b2a18" stroke-width="3.5"/>${reel(104, 'a', 46)}${reel(316, 'b', 66, `<image href="${roo}" x="-20" y="-71" width="40" height="40"/>`)}
<circle cx="132" cy="199" r="8" fill="url(#spk-m)" stroke="#1a0626" stroke-width="2"/><circle cx="288" cy="199" r="8" fill="url(#spk-m)" stroke="#1a0626" stroke-width="2"/>
<rect x="172" y="178" width="76" height="32" rx="6" fill="url(#spk-m)" stroke="#1a0626" stroke-width="2.5"/><rect x="183" y="194" width="12" height="10" fill="#1a0626"/><rect x="204" y="194" width="12" height="10" fill="#1a0626"/><rect x="225" y="194" width="12" height="10" fill="#1a0626"/><circle class="lamp" cx="210" cy="186" r="3.5" fill="#ff2d9c"/>
<g transform="translate(24 206)"><rect width="84" height="38" rx="5" fill="#fff3d0" stroke="#1a0626" stroke-width="2.5"/><path d="M12 26A40 40 0 0 1 56 15" fill="none" stroke="#1a0626" stroke-width="2"/><path d="M56 15A40 40 0 0 1 72 26" fill="none" stroke="#e0217f" stroke-width="3.5"/><path class="vu" style="transform-origin:42px 40px" d="M42 38V13" stroke="#1a0626" stroke-width="2"/><rect x="1.5" y="33" width="81" height="4" fill="#1a0626"/></g>
<g fill="url(#spk-m)" stroke="#1a0626" stroke-width="2"><rect x="126" y="222" width="24" height="18" rx="4"/><rect x="156" y="222" width="24" height="18" rx="4"/><rect x="186" y="222" width="24" height="18" rx="4"/></g><path d="M134 227v8l8-4zM164 227v8h7v-8z" fill="#1a0626"/><circle cx="198" cy="231" r="4" fill="#e0217f"/>
<g fill="#ffd23f" font-family="Montserrat,sans-serif" font-style="italic" font-weight="800"><text x="224" y="229" font-size="10" textLength="172" lengthAdjust="spacingAndGlyphs">STATENS HUVUDLÅDEINSTITUT</text><text x="224" y="243" font-size="9" fill="#c9bfe6">BANDSPELARE 14 · 1967</text></g></svg>`;
  };
  const cards = new Set(), decks = [], rows = [], left = {}, snd = (n, x) => { if (window.SPSound) SPSound.play(n, x); };
  let au = null, bar = null, t = T.en, base = 'media/', i = Math.floor(Date.now() / 864e5) % SONGS.length;
  // open: the radio is on. want: it should be playing (false when somebody has paused it). tuning: it wants to, but nothing is heard yet.
  let open = false, want = false, ducked = false, failed = false, tuning = false, soft = false, misses = 0, resumeAt = 0, lostAt = 0, retryT = 0, tuneT = 0, stuckT = 0, fadeT = 0, bag = [], gone = [];

  // A new release can join while the radio is on. Everybody keeps their place by name, not by number.
  function refresh() {
    const was = SONGS; SONGS = live(); if (SONGS.length === was.length) return;
    const at = k => was[k] ? SONGS.findIndex(s => s[0] === was[k][0]) : -1; i = Math.max(0, at(i)); bag = bag.map(at).filter(k => k >= 0); gone = gone.map(at).filter(k => k >= 0);
  }
  // The rooster decides the order: every song once, in a new order each time round, and never the same one twice in a row.
  function another() {
    if (!bag.length) { bag = SONGS.map((_, k) => k).filter(k => k !== i); for (let k = bag.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [bag[k], bag[j]] = [bag[j], bag[k]]; } }
    gone.push(i); if (gone.length > 50) gone.shift(); i = bag.length ? bag.pop() : 0; if (i >= SONGS.length) i = 0;
  }
  const before = () => { if (gone.length) { bag.push(i); i = Math.min(gone.pop(), SONGS.length - 1); } };
  // A phone that does not let a page set the volume simply gets the change at once.
  function fade(to, ms, then) {
    clearInterval(fadeT); const from = au.volume == null ? 1 : au.volume, n = document.hidden ? 1 : Math.max(1, Math.round(ms / 25)); let k = 0;        // behind a locked screen the clock ticks once a second: no fading there
    const step = () => { k++; try { au.volume = Math.max(0, Math.min(1, from + (to - from) * k / n)); } catch (e) {} if (k >= n) { clearInterval(fadeT); if (then) then(); } };
    if (n === 1) step(); else fadeT = setInterval(step, 25);
  }
  const level = () => even(SONGS[i][0]) * (soft ? 0.55 : 1);
  const secs = l => String(l).split(':').reduce((a, x) => a * 60 + (+x || 0), 0), mmss = n => `${Math.floor(n / 60)}:${String(Math.floor(n % 60)).padStart(2, '0')}`;
  const long = () => au && isFinite(au.duration) && au.duration > 1 ? au.duration : secs(SONGS[i][2]);
  const loaded = () => { try { return au.buffered.length ? au.buffered.end(au.buffered.length - 1) : 0; } catch (e) { return 0; } };
  function say(on) {
    clearTimeout(tuneT); clearTimeout(stuckT); if (!on) { tuning = false; return; }
    tuneT = setTimeout(() => { if (open && want && !failed) { tuning = true; paint(); } }, 350);         // no message for a wait nobody notices
    const watch = had => { stuckT = setTimeout(() => { if (!open || !want || failed || !tuning) return; const now = loaded(); if (now > had) watch(now); else lost(); }, 25e3); }; watch(loaded());        // nothing at all for 25 seconds: that is not a slow line, that is no line
  }

  function build() {
    if (bar) return;
    bar = document.createElement('div'); bar.className = 'spb'; bar.hidden = true; bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', t.bar);
    bar.innerHTML = `<i></i><img alt=""><div><b>${t.bar}</b><span aria-live="polite"></span></div><button type="button" data-b="p" data-nosnd></button><button type="button" data-b="n" data-nosnd aria-label="${t.next}">${ICON.next}</button><button type="button" data-b="x" data-nosnd aria-label="${t.close}">${ICON.close}</button>`;
    au = document.createElement('audio'); au.preload = 'none'; bar.appendChild(au); document.body.appendChild(bar);
    bar.querySelector('[data-b="p"]').addEventListener('click', () => { if (want && !failed) pause(); else { misses = lostAt = 0; start(); } });
    bar.querySelector('[data-b="n"]').addEventListener('click', () => { snd('static', 0.28); next(); });
    bar.querySelector('[data-b="x"]').addEventListener('click', stop);
    au.addEventListener('ended', next);
    au.addEventListener('timeupdate', () => { if (au.currentTime > 0) resumeAt = au.currentTime; bar.querySelector('i').style.transform = `scaleX(${Math.min(1, au.currentTime / long())})`; walk(); });
    au.addEventListener('playing', () => { misses = lostAt = 0; failed = false; say(false); paint(); place(); });
    au.addEventListener('waiting', () => { say(true); });
    // Paused by something else: a film, a headphone that was pulled out, the phone itself.
    au.addEventListener('pause', () => { if (!ducked && !au.ended && !au.error && open && want && !failed) want = false; paint(); });
    au.addEventListener('play', paint);
    au.addEventListener('error', () => { if (open && au.getAttribute('src')) lost(); });
    addEventListener('online', () => { if (open && failed && want && Date.now() - lostAt < 6e5) { misses = 0; start(); } });       // back by itself, but not an hour later in the middle of a meeting
    // The rooster's tune comes first.
    addEventListener('sp-tune', e => { if (e.detail) { if (open && want && !failed) { ducked = true; au.pause(); } } else if (ducked) { ducked = false; if (open && want) start(); } });
  }
  // The buttons on a phone's lock screen, a watch or a pair of headphones.
  function session(s) {
    const m = navigator.mediaSession; if (!m) return;
    const h = (n, f) => { try { m.setActionHandler(n, f); } catch (e) {} };
    h('play', () => start()); h('pause', pause); h('stop', stop); h('nexttrack', next); h('previoustrack', () => { if (resumeAt > 8) seek(0); else { before(); start(true); } }); h('seekto', e => { if (e && e.seekTime >= 0) seek(e.seekTime); });
    if (window.MediaMetadata) try { m.metadata = new MediaMetadata({ title: s[1], artist: 'Silver Penis', album: 'Radio Tuppen', artwork: [{ src: new URL(base + s[0] + '.jpg', location.href).href, sizes: '512x512', type: 'image/jpeg' }] }); } catch (e) {}
  }
  // How far the song has come, for the line on the lock screen.
  function place() { const m = navigator.mediaSession; if (m && m.setPositionState) try { m.setPositionState({ duration: long(), playbackRate: 1, position: Math.max(0, Math.min(long(), resumeAt)) }); } catch (e) {} }
  function next() { if (!open) return; another(); start(true); }
  // Go to a place in the song, whether it has arrived yet or not.
  function seek(n) {
    if (!au) return; n = Math.max(0, Math.min(long() - 1, n)); resumeAt = n;
    if (au.readyState > 0) { try { au.currentTime = n; } catch (e) {} } else { const go = () => { au.removeEventListener('loadedmetadata', go); try { au.currentTime = resumeAt; } catch (e) {} }; au.addEventListener('loadedmetadata', go); }
    walk(); place();
  }
  // A song picked by hand. Half-heard songs carry on where they were left.
  function pick(f, at) {
    build(); refresh(); const k = SONGS.findIndex(s => s[0] === f); if (k < 0) return;
    if (open && k === i && !failed) { if (at != null) seek(at); if (!want) start(); return; }
    if (open || resumeAt) gone.push(i); i = k; bag = bag.filter(x => x !== k); start(true, at != null ? at : left[f] || 0);
  }
  // Nothing came. Without internet: say so and wait for it. With internet: it is that song, so try the next one, and rest a while if none will play.
  function lost() {
    say(false); misses++; clearTimeout(retryT);
    if (navigator.onLine !== false && misses < Math.min(4, SONGS.length)) { retryT = setTimeout(() => { if (open && want) { if (resumeAt > 1 && misses === 1) start(); else { another(); start(true); } } }, 700); return; }
    if (!failed) lostAt = lostAt || Date.now(); failed = true; paint(); retryT = setTimeout(() => { if (open && failed && want && Date.now() - lostAt < 6e5) { misses = 0; start(); } }, 2e4);
  }
  function start(fresh, from) {
    build(); open = want = true; ducked = false; clearTimeout(retryT);
    refresh();
    const s = SONGS[i], src = base + s[0] + '.mp3', again = failed || !!au.error, was = au.dataset.f;
    if (fresh || au.getAttribute('src') !== src || again) {
      if (was && was !== s[0]) left[was] = resumeAt > 5 && !au.ended ? resumeAt : 0;
      const at = fresh ? from || 0 : again ? resumeAt : 0; resumeAt = at; failed = false; left[s[0]] = 0;
      au.dataset.f = s[0]; au.src = src; bar.querySelector('img').src = base + s[0] + '.jpg'; bar.querySelector('i').style.transform = 'scaleX(0)';
      if (at > 1) seek(at);
      try { au.volume = 0; } catch (e) {}
    }
    session(s); say(true); const p = au.play(); fade(level(), 450);
    if (p) p.catch(e => { if (!e || e.name === 'AbortError') return; if (e.name === 'NotAllowedError') { want = false; say(false); paint(); } });       // a file that will not load reports itself through 'error'
    paint();
  }
  function pause() { if (!bar) return; want = false; ducked = false; clearTimeout(retryT); say(false); fade(0, 160, () => { if (!want) au.pause(); try { au.volume = level(); } catch (e) {} paint(); }); paint(); }
  function stop() {
    if (!bar) return; if (open && au.dataset.f) left[au.dataset.f] = resumeAt > 5 && !au.ended ? resumeAt : 0;
    open = want = false; ducked = failed = false; misses = resumeAt = lostAt = 0; clearTimeout(retryT); say(false);
    fade(0, 160, () => { if (open) return; au.pause(); au.removeAttribute('src'); delete au.dataset.f; au.load(); try { au.volume = level(); } catch (e) {} }); paint();
    if (navigator.mediaSession) try { navigator.mediaSession.playbackState = 'none'; } catch (e) {}
    const c = [...cards][0]; if (c) { const b = c.querySelector('.go'); if (b && b.offsetParent) b.focus({ preventScroll: true }); }
  }
  function paint() {
    const s = SONGS[i], going = open && want && !failed && !ducked, heard = going && !tuning && !!au && !au.paused;
    if (bar) {
      bar.hidden = !open; bar.classList.toggle('tuning', going && tuning); document.documentElement.style.setProperty('--radio', open ? '56px' : '0px');
      const p = bar.querySelector('[data-b="p"]'), ic = going ? 'pause' : 'play'; if (p.dataset.ic !== ic) { p.dataset.ic = ic; p.innerHTML = ICON[ic]; p.setAttribute('aria-label', t[ic]); }
      const m = failed ? t.errS : going && tuning ? t.wait : s[1], e = bar.querySelector('span'); if (e.textContent !== m) e.textContent = m;
      if (open && navigator.mediaSession) try { navigator.mediaSession.playbackState = going ? 'playing' : 'paused'; } catch (x) {}
    }
    cards.forEach(c => { c.classList.toggle('on', heard); c.querySelector('.go').textContent = open ? t.off : t.on; const l = c.querySelector('[data-l]'), m = failed ? t.err : open ? t.now(s[1]) : t.lines[0](SONGS.length); if (l.textContent !== m) l.textContent = m; });
    decks.forEach(d => { d.classList.toggle('on', heard); d.querySelector('button').setAttribute('aria-label', t.deck[going ? 1 : 0]); });
    rows.forEach(o => {
      const is = open && s[0] === o.f, on = is && going, lab = on ? t.pause1(o.s) : t.play1(o.s), ic = on ? 'pause' : 'play';
      o.e.classList.toggle('is', is); o.e.classList.toggle('bad', is && failed); if (o.ic !== ic) { o.ic = ic; o.b.setAttribute('aria-label', lab); o.b.lastChild.innerHTML = ICON[ic]; }
      const m = is && failed ? t.errS : on && tuning ? t.tape : t.master; if (o.k.textContent !== m) o.k.textContent = m;
    });
    walk();
  }
  // The rooster on each line shows how far the song has come.
  function walk() {
    rows.forEach(o => {
      const is = open && SONGS[i][0] === o.f, n = o.drag != null ? o.drag : is ? resumeAt : left[o.f] || 0, all = is ? long() : o.n, v = Math.round(n);
      if (o.v === v && o.all === all && o.is === is) return; o.v = v; o.all = all; o.is = is;
      o.r.max = Math.floor(all); o.r.value = v; o.r.style.setProperty('--p', (100 * Math.min(1, n / all)).toFixed(2)); o.r.setAttribute('aria-valuetext', t.of(mmss(n), mmss(all)));
      o.t.textContent = is || n ? `${mmss(n)} / ${mmss(all)}` : o.l;
    });
  }
  function deck(el, opt) {
    if (!el) return; opt = opt || {}; t = T[opt.sv ? 'sv' : 'en']; base = opt.base || base; css();
    el.classList.add('spk'); el.innerHTML = `<div>${DECK(new URL(opt.img || base + 'rooster.png', location.href).href)}<button type="button" data-nosnd aria-label="${t.deck[0]}"></button></div><p>${t.deckT}</p>`;
    el.querySelector('button').addEventListener('click', () => { if (open && want && !failed) pause(); else { misses = lostAt = 0; if (open) start(); else if (rows.length) pick(rows[0].f); else start(true); } });
    decks.push(el); paint();
  }
  function songs(el, list, opt) {
    if (!el) return; opt = opt || {}; t = T[opt.sv ? 'sv' : 'en']; base = opt.base || base; css();
    el.classList.add('sps'); el.style.setProperty('--roo', `url("${new URL(opt.img || base + 'rooster.png', location.href).href}")`); el.textContent = '';
    list.forEach(([f, title, len]) => {
      if (!ALL.some(x => x[0] === f)) ALL.push([f, title, len]);                 // on the page but not on the air yet: now it is
      const e = document.createElement('div'); e.className = 'sg';
      e.innerHTML = `<button type="button" class="pl" data-nosnd><img alt="" loading="lazy" width="76" height="76"><span></span></button><div><p class="nm"></p><p class="ti"><span></span><span></span></p><input type="range" min="0" step="1" value="0"></div>`;
      const q = x => e.querySelector(x), o = { f, s: title, l: len, n: secs(len) || 1, e, b: q('.pl'), k: q('.ti').firstChild, t: q('.ti').lastChild, r: q('input') };
      q('img').src = base + f + '.jpg'; q('.nm').textContent = title; o.t.textContent = len; o.r.setAttribute('aria-label', t.where(title));
      o.b.addEventListener('click', () => { if (open && SONGS[i][0] === f && want && !failed) pause(); else { misses = lostAt = 0; pick(f); } });
      o.r.addEventListener('input', () => { o.drag = +o.r.value; walk(); }); o.r.addEventListener('change', () => { const n = o.drag != null ? o.drag : +o.r.value; o.drag = null; pick(f, n); });
      rows.push(o); el.appendChild(e);
    });
    refresh(); paint();
  }
  const toggle = () => { if (open) { stop(); return; } snd('static', 0.75); start(true); };
  function css() { if (!document.getElementById('spa-css')) { const s = document.createElement('style'); s.id = 'spa-css'; s.textContent = CSS; document.head.appendChild(s); } }
  function mount(el, opt) {
    if (!el) return; opt = opt || {}; t = T[opt.sv ? 'sv' : 'en']; base = opt.base || base; css();
    el.classList.add('spa');
    el.innerHTML = `${SET}<div><p class="t">Radio Tuppen</p><p data-l aria-live="polite">${t.lines[0](SONGS.length)}</p><button type="button" class="go" data-nosnd>${t.on}</button></div>`;
    el.querySelector('.go').addEventListener('click', toggle);
    cards.add(el); paint();
  }
  // One thing at a time. The radio is stopped for good when something else starts: it does not come back in the middle of a film.
  function rest() { if (!bar || !open || !(want || ducked)) return; ducked = false; want = false; clearTimeout(retryT); say(false); clearInterval(fadeT); au.pause(); try { au.volume = level(); } catch (e) {} paint(); }
  function hush(keep) {
    document.querySelectorAll('audio,video').forEach(m => { if (m !== keep && m !== au) m.pause(); }); if (keep !== au || !au) rest();
    try { window.dispatchEvent(new CustomEvent('sp-quiet', { detail: keep || null })); } catch (e) {}
  }
  document.addEventListener('play', e => hush(e.target), true);
  window.SPRadio = { mount, songs, deck, toggle, hush: () => hush(null), soft(v) { soft = !!v; if (au && open && want) fade(level(), 500); }, get _songs() { return SONGS; }, get _now() { return SONGS[i][0]; }, get on() { return open && want && !failed; } };
})();
