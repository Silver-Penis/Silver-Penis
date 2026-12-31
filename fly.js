/* What both pages need before anybody flies: Tuppen's wardrobe, and the door to Low-Flying Rooster (Lågflygande tupp).
   The game itself is in flight.js. It is fetched when somebody opens the door, not before. In the app it is kept with the rest, so it also works offline.
   When flight.js changes, raise its number here (FILE) and in app/sw.js, and this file's own number as usual.
   SPFly.old       true puts Catch the boxes back everywhere it stood (its card, its buttons, its links, its medals). Nothing that anybody has saved in either game is touched by it.
   SPFly.open({sv, film})   opens the game over the page. film: {from} is the filming mode, only for us: app/?go=film&n=45
   SPFly.best()    the longest ordinary flight from Stockholm on this device.   SPFly.on: is it open?
   Window events: 'sp-fly' (the game was closed) and 'sp-wear' (he has put something else on).
   SPWear          everything he can wear, in one list, for Visit Tuppen and for the flying. An outfit changes how he looks. Never his size, speed, luck or score.
     id; set: 'care' (earned by looking after him: level is the standing he needs), 'fly' (earned by flying) or 'pack' (the paid pack: empty until there is one);
     at: [width, left, top, turn] in hundredths of his picture; hat: it sits where the comb is; n: its name; how: how it is earned; ok(D): whether it is, from the flying record. */
(function () {
  const OLD = false;      // <- the switch. true: Catch the boxes is back
  const FILE = 'flight.js?v=3';
  const S = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * 8}" height="${h * 8}">${body}</svg>`, K = 'stroke="#1a0626" stroke-linejoin="round" stroke-linecap="round"';
  const LIST = [
    { id: 'box', set: 'care', level: 1, at: [27, 55, -11, 8], n: ['A foil box', 'En folielåda'], svg: S(30, 26, '<path d="M2 8 15 3 28 8 15 12Z" fill="#f1f3f9"/><path d="M2 8 15 12 15 24 2 20Z" fill="#c9ccdb"/><path d="M15 12 28 8 28 20 15 24Z" fill="#a4a8bd"/><path d="M2 8 15 3 28 8 28 20 15 24 2 20Z M2 8 15 12 28 8 M15 12V24" fill="none" stroke="#2a2440" stroke-width="1.1" stroke-linejoin="round"/><path d="M5 13l5 2M19 16l6-2M18 6l4 1" stroke="#fff" stroke-width=".9" opacity=".8"/>') },
    { id: 'bow', set: 'care', level: 2, at: [15, 66, 39, 0], n: ['A bow tie', 'En fluga'], svg: S(24, 14, '<path d="M12 7 2 1V13ZM12 7 22 1V13Z" fill="#ff2d9c" stroke="#3a1030" stroke-linejoin="round"/><circle cx="12" cy="7" r="2.6" fill="#ff7fc4" stroke="#3a1030"/>') },
    { id: 'beret', set: 'care', level: 4, at: [31, 55, 0, -10], n: ['A beret', 'En basker'], svg: S(30, 16, '<ellipse cx="15" cy="10" rx="14" ry="5.5" fill="#2b2140" stroke="#0d0618"/><path d="M14 5q1-4 3-3" stroke="#0d0618" stroke-width="1.6" fill="none"/>') },
    { id: 'shades', set: 'care', level: 6, at: [16, 60, 20, 0], n: ['Sunglasses', 'Solglasögon'], svg: S(30, 12, '<path d="M0 4H16" stroke="#111" stroke-width="1.8"/><path d="M14 2h14v4a7 5.5 0 0 1-14 0z" fill="#111" stroke="#555" stroke-width=".8"/><path d="M18 4l5-1" stroke="#fff" stroke-opacity=".55" stroke-width="1.2"/>') },
    { id: 'crown', set: 'care', level: 8, at: [20, 60, -6, 6], n: ['A crown', 'En krona'], svg: S(26, 18, '<path d="M2 16V5l6 5 5-8 5 8 6-5v11Z" fill="#ffd23f" stroke="#7a5200" stroke-width="1.2" stroke-linejoin="round"/><circle cx="13" cy="12" r="1.8" fill="#ff2d9c"/>') },
    // Six for flying. If the "What would you wear?" vote has a winner, it goes in here first.
    { id: 'scarf', set: 'fly', at: [46, 27, 30, -3], n: ['A scarf', 'En halsduk'], how: ['Reach the Institute.', 'Nå Institutet.'], ok: D => D.far >= 10, svg: S(47, 22, `<path d="M32 9C24 4 18 15 9 9 6 7 4 7 1 9l2 8c5-1 6 1 10 2 8 1 12-7 20-4z" fill="#c4106c" ${K} stroke-width="1.2"/><path d="M6 7.5l1 8.8M13.500 10.5l0 8M21 9l1.200 7.6" stroke="#ffd23f" stroke-width="2"/><path d="M29 6c4 3 11 2.5 16-1.5l1.300 5.8c-5 5-13 5.7-18.3 2.2z" fill="#ff5cb2" ${K} stroke-width="1.2"/><path d="M33.500 8.2l-.6 6M39 7.9l.8 5.7" stroke="#ffd23f" stroke-width="2"/>`) },
    { id: 'goggles', set: 'fly', at: [27, 54, 14.5, 4], n: ['Flying goggles', 'Flygglasögon'], how: ['Reach Falun.', 'Nå Falun.'], ok: D => D.far >= 25, svg: S(28, 18, `<path d="M0 7 13 5v7L0 11z" fill="#6b3a1e" ${K} stroke-width="1"/><circle cx="18" cy="9" r="7.6" fill="#d9a441" ${K} stroke-width="1.2"/><circle cx="18" cy="9" r="5" fill="#8fe6ff" ${K} stroke-width="1"/><path d="M15 8.5a3.500 3.5 0 0 1 3-3" stroke="#fff" stroke-width="1.5" fill="none"/><circle cx="19" cy="9.5" r="1.7" fill="#1a0626"/>`) },
    { id: 'bathing', set: 'fly', at: [35, 51.5, -7, 6], hat: 1, n: ['A bathing cap', 'En badmössa'], how: ['Reach Lake Siljan.', 'Nå Siljan.'], ok: D => D.far >= 70, svg: S(34, 26, `<path d="M3 23C1 9 8 3 17 3s16 6 14 19c-9-4-19-3-28 1z" fill="#22b8d8" ${K} stroke-width="1.3"/><path d="M3.500 20c9-4 18-5 27-1.5" stroke="#fff" stroke-width="2" fill="none"/><path d="M8 11c5-3 13-4 19-1" stroke="#7feaff" stroke-width="1.6" fill="none"/><g fill="#ff5cb2" ${K} stroke-width=".8"><circle cx="9" cy="6" r="2.6"/><circle cx="13.5" cy="4.5" r="2.6"/><circle cx="8.5" cy="11" r="2.6"/><circle cx="14" cy="9.5" r="2.6"/></g><circle cx="11.3" cy="7.8" r="2" fill="#ffd23f"/>`) },
    { id: 'bobble', set: 'fly', at: [35, 51.5, -17, 7], hat: 1, n: ['A bobble hat', 'En toppluva'], how: ['Collect seven stamps for errands.', 'Samla sju stämplar för ärenden.'], ok: D => D.stamps >= 7, svg: S(34, 34, `<circle cx="17" cy="6" r="5.2" fill="#ffd23f" ${K} stroke-width="1.3"/><path d="M5 27C4 15 9 9.5 17 9.5S30 15 29 27z" fill="#2f5bd8" ${K} stroke-width="1.3"/><path d="M7 19l4-4 4 4 4-4 4 4 4-4 1.5 2" fill="none" stroke="#fff" stroke-width="2"/><rect x="2.5" y="24" width="29" height="7.5" rx="3" fill="#ffd23f" ${K} stroke-width="1.3"/><path d="M8 25v5.500M13 25v5.500M18 25v5.500M23 25v5.500M27.500 25v5.500" stroke="#c98a10" stroke-width="1.3"/>`) },
    { id: 'post', set: 'fly', at: [38, 51, -7, 4], hat: 1, n: ['The postman’s cap', 'Brevbärarens mössa'], how: ['Pick up six postcards.', 'Plocka upp sex vykort.'], ok: D => D.cards >= 6, svg: S(38, 24, `<path d="M3 12C4 5 12 2 19 2s13 3 13 9l-1 6H5z" fill="#1d2a6e" ${K} stroke-width="1.3"/><path d="M4 13h28v6H5z" fill="#ffd23f" ${K} stroke-width="1.2"/><path d="M20 18.5c6-1 13-.5 17 3-6 1.5-13 1.5-19-.5z" fill="#0c0322" ${K} stroke-width="1"/><rect x="21" y="5" width="8" height="6" rx=".8" fill="#fffdf0" ${K} stroke-width=".9"/><path d="M21 5l4 3.2L29 5" fill="none" ${K} stroke-width=".9"/>`) },
    { id: 'number', set: 'fly', at: [21, 53, 41, -7], n: ['A queue number', 'En nummerlapp'], how: ['Meet twelve who were not expected.', 'Möt tolv som inte var väntade.'], ok: D => D.seen >= 12, svg: S(22, 22, `<path d="M4 6 11 .8 18 6" fill="none" stroke="#c4106c" stroke-width="1.4"/><rect x="1.5" y="5.5" width="19" height="14.5" rx="1.5" fill="#fffdf0" ${K} stroke-width="1.2"/><text x="11" y="16.5" text-anchor="middle" font-family="Montserrat,Arial,sans-serif" font-weight="900" font-style="italic" font-size="9.5" fill="#c4106c">312</text>`) }
    // The paid pack comes here, with set: 'pack' and a code from the shop. There is none yet, so nothing is shown.
  ];
  // The address of a shop. While it is empty no shop, lock or price is shown anywhere.
  const SHOP = '';
  const jget = k => { try { return JSON.parse(localStorage.getItem(k) || 'null') || {}; } catch (e) { return {}; } };
  const by = id => LIST.find(w => w.id === id), rec = () => jget('sp-fly');
  const has = w => !!w && (w.set === 'care' ? !!window.SPPet && SPPet._level(+jget('sp-pet').bond || 0) >= w.level : w.set === 'fly' && !!((rec().book || {}).got || {})[w.id]);
  // What he has on. It is kept with him, in Visit Tuppen's own record, and only that one word of it is ever changed from here.
  const now = () => { const id = jget('sp-pet').wear || ''; return id && has(by(id)) ? id : ''; };
  function put(id) { const p = jget('sp-pet'); if (typeof p.t !== 'number' || id && !has(by(id))) return false; p.wear = id; try { localStorage.setItem('sp-pet', JSON.stringify(p)); } catch (e) {} dispatchEvent(new CustomEvent('sp-wear')); return true; }
  window.SPWear = { list: LIST, shop: SHOP, by, has, now, put, url: w => 'data:image/svg+xml,' + encodeURIComponent(w.svg) };

  /* ---------------------------------------------------------------- the door */
  const me = document.currentScript && document.currentScript.src, home = me ? me.slice(0, me.lastIndexOf('/') + 1) : './';
  let asked = null, host = null, close = null;
  const bring = () => window.SPFlightShow ? Promise.resolve() : asked = asked || new Promise((ok, no) => { const s = document.createElement('script'); s.src = home + FILE; s.onload = ok; s.onerror = () => { asked = null; s.remove(); no(); }; document.head.appendChild(s); });
  function open(o) {
    if (host) return; o = o || {}; const sv = !!o.sv, L = (a, b) => sv ? b : a, back = document.activeElement, was = document.body.style.overflow, vv = window.visualViewport; let show = null, layer = null;
    const el = host = document.createElement('div'); el.className = 'spfly'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', L('Low-Flying Rooster', 'Lågflygande tupp'));
    el.style.cssText = 'position:fixed;inset:0;z-index:60;background:#0a0320;color:#f3eefe;font:500 17px/1.45 Jost,system-ui,sans-serif;display:grid;place-items:center;text-align:center;overflow:hidden;overscroll-behavior:none';
    // Only what is on the page now is switched off, and only that is switched on again.
    const behind = [...document.body.children].filter(e => !e.inert && !/^(SCRIPT|STYLE)$/.test(e.tagName) && !e.classList.contains('spl-pop')); behind.forEach(e => { e.inert = true; e.classList.add('still'); e.style.visibility = 'hidden'; });      // nothing behind him needs drawing
    document.body.appendChild(el); document.body.style.overflow = 'hidden'; if (window.SPRadio) SPRadio.soft(true); if (window.SPLoyal) SPLoyal.hold(true);
    // It fills the part of the screen that can be seen, also when the page is zoomed or wider than the phone.
    const fit = () => { const s = el.style, v = vv; if (v && (Math.abs(v.width - innerWidth) > 1 || Math.abs(v.height - innerHeight) > 1 || v.offsetLeft || v.offsetTop)) { s.inset = 'auto'; s.left = v.offsetLeft + 'px'; s.top = v.offsetTop + 'px'; s.width = v.width + 'px'; s.height = v.height + 'px'; } else { s.left = s.top = s.width = s.height = ''; s.inset = '0'; } };
    fit(); if (vv) { vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); }
    close = () => {
      if (host !== el) return; host = close = null; if (show) show.stop(); if (vv) { vv.removeEventListener('resize', fit); vv.removeEventListener('scroll', fit); }
      el.remove(); behind.forEach(e => { e.inert = false; e.classList.remove('still'); e.style.visibility = ''; }); document.body.style.overflow = was; if (window.SPRadio) SPRadio.soft(false); if (window.SPLoyal) SPLoyal.hold(false);
      if (layer) { const f = layer; layer = null; f(); } if (back && back.isConnected && back.focus) back.focus({ preventScroll: true }); dispatchEvent(new CustomEvent('sp-fly'));
    };
    layer = window.SPBack ? SPBack.open(() => { layer = null; if (close) close(); }) : null;
    const word = (t, b, f) => { el.innerHTML = '<div style="padding:24px"><p style="margin:0 0 16px"></p></div>'; el.firstChild.firstChild.textContent = t; b.forEach((x, i) => { const n = document.createElement('button'); n.type = 'button'; n.textContent = x; n.style.cssText = 'min-height:48px;margin:0 5px;padding:8px 22px;border-radius:99px;border:2px solid #ff2d9c;background:#22104a;color:#fff;font:italic 800 16px Montserrat,sans-serif;cursor:pointer'; n.onclick = f[i]; el.firstChild.appendChild(n); if (!i) n.focus({ preventScroll: true }); }); };
    const go = () => { word(L('He is looking for the door.', 'Han letar efter dörren.'), [L('Leave', 'Gå hem')], [() => close && close()]);
      bring().then(() => { if (host !== el) return; el.textContent = ''; el.style.display = 'block'; show = window.SPFlightShow(el, { ...o, sv, home, close: () => close && close() }); },
        () => { if (host === el) word(L('The door could not be found. Try again when you have the internet.', 'Dörren gick inte att hitta. Försök igen när du har internet.'), [L('Try again', 'Försök igen'), L('Leave', 'Gå hem')], [go, () => close && close()]); }); };
    go();
  }
  // Everything that belongs to only one of the two games says so: data-was is the old one, data-now the new one.
  const swap = () => document.querySelectorAll('[data-was],[data-now]').forEach(e => { e.hidden = 'was' in e.dataset ? !OLD : OLD; });
  swap();
  window.SPFly = { old: OLD, open, close: () => close && close(), best: () => +rec().best || 0, get on() { return !!host; }, _file: FILE };
})();
