/* The turn of the year: the New Year look, on the website and in the app, from 30 December to 6 January by the visitor's own clock.
   In 2027 it ends when 1 January does (LAST, and the same in the line in the head of each page).
   It comes on and goes off by itself. The line in the head of each page puts the class 'ny' on <html> (and 'ny-new' from midnight), and the colours in each page follow it.
   SPNyar.on(date)     null, or { Y: the new year, old: true before midnight, sign: what Tuppen's sign says, md }
   SPNyar.mount(o)     fills #ny (the jetty and the clock) and every [data-ny="walk|tin|vows|sofa|bells"] on the page (a Swedish tradition each). Out of season it does nothing.
                       The window event 'sp-newyear' tells the page that the year has changed while it was open.
                       o = {sv, base: where img/band/ is, roo: the rooster's picture, busy: () => true when midnight must not cover the page, say: a short notice}
   SPNyar.sky(el)      square fireworks behind something, for example the front of the website.
   The fireworks: things made of squares, moved with transform and opacity only, one or two at a time and only where somebody is looking. They swell and fade; nothing flashes.
   With less motion on the phone they stand still. At midnight nothing is covered that somebody is using: not a game, the camera, a film, a quiz or the round. The radio is left alone too.
   The traditions are real and were looked up (LORE.md, "The turn of the year"). Only the last sentence of each belongs to the Institute. */
(function () {
  const T = {
    en: {
      kick: 'Årsskiftet · The turn of the year', trad: 'Swedish New Year',
      hi: { old: ['Gott slut', 'It means “a good end”. Swedes may say it for two days.'], day: ['Gott nytt år', 'Happy New Year.'], on: ['God fortsättning', 'It means “a good continuation”. It is said until the sixth.'] },
      left: y => `Left of ${y}`, used: y => `Used of ${y}`, u: ['days', 'hours', 'min', 'sec'], u1: 'day', about: (d, h, m) => `${d ? d + (d > 1 ? ' days, ' : ' day, ') : ''}${h} hours and ${m} minutes`,
      ad: 'Adelaide', se: 'Sweden',
      gap: { before: 'Adelaide goes first. Sweden follows nine and a half hours later.', both: 'It is both years at the moment. What happens now gets no date.', after: 'Both have gone over. Nobody has come back.' },
      day: {
        1230: 'The old year is being collected. Please put it where it can be seen. Taking part is voluntary. Thank you for taking part.',
        1231: 'The Institute will count down from twelve. Tuppen will start at nine. The fireworks are approved. They are square.',
        101: 'Good morning. The new year has been counted. There was one.',
        102: 'The old year has been handed back in good condition. One day is missing. It was a Tuesday.',
        103: 'One of the fireworks was round. This is being looked into.',
        104: 'The new year may now be written on forms. Those who have already done so are thanked.',
        105: 'The new year has been in use for some days. No complaints. There is no form for complaints.',
        106: 'This is the last day of the year being new. From tomorrow it is just the year.'
      },
      sign: n => `Tuppen holds up a sign. It says ${n}.`, scene: 'Rikko, Sinret and a foil box on a jetty at night, under a square clock and square fireworks.',
      re: 'Rehearse midnight', again: 'Have midnight again', close: 'Close', cap: 'The Institute is counting', nine: 'Tuppen is on nine',
      end: { real: ['Gott nytt år', 'Happy New Year. The year is approved.'], re: ['That was a rehearsal', 'The year has not been used.'], again: ['Gott nytt år', 'Again.'] }, tap: 'Tap the sky',
      walk: ['The year walk', 'On New Year’s Eve people used to walk to the church, alone in the dark, to find out what the year would bring. You were not to say a word. In Swedish it is called årsgång.', 'Tuppen goes every day. He has not said what he saw.'],
      tin: ['Your year in tin', 'Melted tin was poured into cold water, and the lump told you what the year would be.', 'The Institute uses foil.'], pour: 'Pour a year', pour2: 'Pour another one',
      lump: { box: 'A box. It means a box.', gate: 'A gate. It is closed. Try again in March.', jetty: 'A jetty. Not yet.', bun: 'The last bun. You will be offered it. You will say no.', roo: 'A rooster. The foil is not supposed to do that.', key: 'A piano key. Somebody is looking for it.', tram: 'A tram. It comes. You let it go.', lump: 'A lump. It is the most common year.', round: 'It turned out round. It has been poured again: a box.' },
      vows: ['New Year’s resolutions', 'They are a fairly new custom in Sweden. In the old farming days nobody had heard of them.', 'These have been handed in.'],
      vow: [['Rikko', 'Will open the gate. Renewed from last year.'], ['Sinret', 'Will play one note less. That makes two.'], ['The box', 'A blank sheet. It was there before the others.'], ['Tuppen', 'Promised nothing. He has kept it.']],
      sofa: ['The first of January', 'Sweden eats pizza and watches ski jumping on television. The film Ivanhoe has been on that day every year since 1982.', 'The pizza comes in a box. Rikko and Sinret stand up when it is carried in.'],
      bells: ['The bells', 'At midnight a poem about bells is read aloud at Skansen in Stockholm, and on television, every year. It was English from the start. Nobody brings that up.', 'The band offered to play. They were thanked.'], ring: 'Ring it'
    },
    sv: {
      kick: 'Institutet · Årsskiftet', trad: 'Svenskt nyår',
      hi: { old: ['Gott slut', 'Hälsningen gäller i två dagar.'], day: ['Gott nytt år', 'Hälsningen gäller från och med nu.'], on: ['God fortsättning', 'Hälsningen gäller till och med den sjätte.'] },
      left: y => `Kvar av ${y}`, used: y => `Använt av ${y}`, u: ['dagar', 'timmar', 'min', 'sek'], u1: 'dag', about: (d, h, m) => `${d ? d + (d > 1 ? ' dagar, ' : ' dag, ') : ''}${h} timmar och ${m} minuter`,
      ad: 'Adelaide', se: 'Sverige',
      gap: { before: 'Adelaide går först. Sverige kommer nio och en halv timme senare.', both: 'Just nu är det båda åren. Det som händer nu får inget datum.', after: 'Båda har gått över. Ingen har kommit tillbaka.' },
      day: {
        1230: 'Det gamla året hämtas nu. Lägg det så att det syns. Deltagandet är frivilligt. Tack för att du deltar.',
        1231: 'Institutet räknar ner från tolv. Tuppen börjar på nio. Fyrverkeriet är godkänt. Det är fyrkantigt.',
        101: 'God morgon. Det nya året är räknat. Det blev ett.',
        102: 'Det gamla året är återlämnat i gott skick. En dag saknas. Det var en tisdag.',
        103: 'En av raketerna blev rund. Det utreds.',
        104: 'Det nya året får nu skrivas på blanketter. De som redan har gjort det tackas.',
        105: 'Det nya året har varit i bruk i några dagar. Inga klagomål. Det finns ingen blankett för klagomål.',
        106: 'Det här är sista dagen som året är nytt. Från och med i morgon är det bara året.'
      },
      sign: n => `Tuppen håller upp en skylt. Det står ${n}.`, scene: 'Rikko, Sinret och en folielåda på en brygga om natten, under en fyrkantig klocka och fyrkantiga fyrverkerier.',
      re: 'Öva på midnatt', again: 'Ta om midnatt', close: 'Stäng', cap: 'Institutet räknar', nine: 'Tuppen är på nio',
      end: { real: ['Gott nytt år', 'Året är godkänt.'], re: ['Det var en övning', 'Året är inte använt.'], again: ['Gott nytt år', 'Igen.'] }, tap: 'Tryck på himlen',
      walk: ['Årsgången', 'Förr gick man till kyrkan på nyårsnatten, ensam i mörkret, för att få veta vad året skulle föra med sig. Man fick inte säga ett ord.', 'Tuppen går varje dag. Han har inte sagt vad han såg.'],
      tin: ['Ditt år i tenn', 'Smält tenn hälldes i kallt vatten, och klumpen berättade hur året skulle bli.', 'Institutet använder folie.'], pour: 'Stöp ett år', pour2: 'Stöp ett till',
      lump: { box: 'En låda. Det betyder en låda.', gate: 'En grind. Den är stängd. Försök igen i mars.', jetty: 'En brygga. Inte än.', bun: 'Den sista bullen. Du kommer att bli erbjuden den. Du kommer att säga nej.', roo: 'En tupp. Så ska folien inte göra.', key: 'En tangent. Någon letar efter den.', tram: 'En spårvagn. Den kommer. Du låter den gå.', lump: 'En klump. Det är det vanligaste året.', round: 'Den blev rund. Den har stöpts om: en låda.' },
      vows: ['Nyårslöften', 'De är en ganska ny sed i Sverige. I bondesamhället hade ingen hört talas om dem.', 'De här har lämnats in.'],
      vow: [['Rikko', 'Ska öppna grinden. Förnyat från i fjol.'], ['Sinret', 'Ska spela en ton mindre. Då blir det två.'], ['Lådan', 'Ett tomt papper. Det låg där före de andra.'], ['Tuppen', 'Lovade ingenting. Det har han hållit.']],
      sofa: ['Nyårsdagen', 'Sverige äter pizza och ser på backhoppning. Filmen Ivanhoe har gått på tv den dagen varje år sedan 1982.', 'Pizzan kommer i en låda. Rikko och Sinret reser sig när den bärs in.'],
      bells: ['Nyårsklockan', 'Vid midnatt läses en dikt om klockor på Skansen i Stockholm, och i tv, varje år. Den var engelsk från början. Ingen tar upp det.', 'Bandet erbjöd sig att spela. Man tackade.'], ring: 'Ring i den'
    }
  };

  // ---- Which day it is
  const LAST = { 2027: 1 };      // the last day in January, when it is not the sixth
  function on(d) {
    d = d || new Date(); const m = d.getMonth() + 1, dd = d.getDate(), md = m * 100 + dd;
    if (md >= 1230) return { Y: d.getFullYear() + 1, old: true, sign: 9, md };
    if (md >= 101 && md <= 100 + (LAST[d.getFullYear()] || 6)) return { Y: d.getFullYear(), old: false, sign: dd === 1 ? 9 : 10 - dd, md };
    return null;
  }
  // Adelaide is ten and a half hours ahead of the world's clock at New Year, Sweden one.
  const first = Y => Date.UTC(Y, 0, 1) - 10.5 * 36e5, last = Y => Date.UTC(Y, 0, 1) - 36e5;
  const gap = (Y, t) => t < first(Y) ? 'before' : t < last(Y) ? 'both' : 'after';

  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches, rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const snd = (n, x) => { if (window.SPSound && !(window.SPRadio && SPRadio.on)) SPSound.play(n, x); };

  // ---- Square fireworks. A ring is one still picture made of small squares, and the picture is what moves.
  const COL = [['#ffd23f', '#ff5cb2', '#fff6d0'], ['#eef1ff', '#58e6ff', '#ffffff'], ['#ffb340', '#ffe9a0', '#ff5cb2'], ['#ff5cb2', '#ffd23f', '#ffffff'], ['#58e6ff', '#b9a6ff', '#ffffff'], ['#ffe38a', '#ffd23f', '#ffffff']], made = {};
  function ring(n, col, s, round) {
    const k = [n, col, s, round].join(); if (made[k]) return made[k]; let b = '';
    const bit = (x, y, i) => { const z = s * (i % 3 ? 1 : 1.5); b += `<rect x='${(x - z / 2).toFixed(1)}' y='${(y - z / 2).toFixed(1)}' width='${z}' height='${z}' transform='rotate(${i * 37 % 90} ${x.toFixed(1)} ${y.toFixed(1)})'/>`; const f = i % 2 ? .8 : .7; b += `<path d='M${x.toFixed(1)} ${y.toFixed(1)}L${(50 + (x - 50) * f).toFixed(1)} ${(50 + (y - 50) * f).toFixed(1)}' stroke='${col}' stroke-width='${(s * .32).toFixed(2)}' opacity='.5'/>`; };
    if (round) for (let i = 0; i < n * 4; i++) { const a = i / n / 4 * 2 * Math.PI; bit(50 + 45 * Math.cos(a), 50 + 45 * Math.sin(a), i); }
    else for (let i = 0; i < n; i++) { const p = 5 + 90 * i / n; bit(p, 5, i); bit(95, p, i + 1); bit(100 - p, 95, i + 2); bit(5, 100 - p, i); }
    return made[k] = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' fill='${col}'>${b}</svg>`).replace(/'/g, '%27')}")`;
  }
  let shots = 0;
  function burst(fw, x, y, size, quick) {
    if (fw.childElementCount > 5) return;
    const c = pick(COL), round = ++shots % 13 === 0, d = document.createElement('div'); d.className = 'spn-b' + (calm() ? ' set' : '');
    d.style.cssText = `left:${x}px;top:${y}px;width:${size}px;height:${size}px;--r:${rnd(-9, 9).toFixed(1)}deg;--w:${quick ? 0 : .55}s;--g:${c[1]}`;
    d.innerHTML = (quick ? '' : '<u></u>') + `<s></s>${[[1, 7, c[0], 3.2], [.64, 5, c[1], 4.2], [.32, 3, c[2], 7]].map(([k, n, col, s], i) => `<b style="--k:${k};--e:${i * .07}s"><i style='background-image:${ring(n, col, s, round)}'></i></b>`).join('')}`;
    fw.appendChild(d); if (!calm()) setTimeout(() => d.remove(), 3900); return d;
  }
  const skies = [];
  // Somebody is looking at the page itself, not at a game, the camera or a card on top of it.
  const open = () => { const e = document.elementFromPoint(innerWidth / 2, innerHeight / 2); return !e || e === document.body || e === document.documentElement || !!e.closest('main,header,.marq,.spn-mid'); };
  function sky(host, o) {
    o = o || {}; const fw = document.createElement('div'); fw.className = 'spn-fw'; fw.setAttribute('aria-hidden', 'true'); (o.at ? o.at : host).prepend(fw);
    const k = { fw, seen: false, next: 0, o, low: o.low || .5 }; skies.push(k);
    k.go = (x, y, quick) => { const w = fw.clientWidth, h = fw.clientHeight, z = Math.min(o.max || 190, h * .85, w * .5) * rnd(.7, 1.1); if (!w) return; const p = x === undefined ? (o.spots ? o.spots(w, h) : [rnd(.08, .92) * w, rnd(.1, k.low) * h]) : [x, y]; burst(fw, p[0], p[1], z, quick); };
    if (calm()) requestAnimationFrame(() => { const w = fw.clientWidth, h = fw.clientHeight, z = Math.min(o.max || 190, h * .7, w * .4); if (w) [[.17, .3, .8], [.83, .24, 1], [.62, .5, .45]].forEach(p => burst(fw, p[0] * w, p[1] * h, z * p[2], true)); });
    if (window.IntersectionObserver) new IntersectionObserver(es => es.forEach(e => { k.seen = e.isIntersecting; }), { rootMargin: '-40px 0px' }).observe(fw);
    // A tap on the sky sends one up there.
    host.addEventListener('click', e => { if (calm() || e.target.closest('a,button,input,[role=button]')) return; const r = fw.getBoundingClientRect(), y = e.clientY - r.top; if (y < 0 || y > r.height * (k.low + .25)) return; k.go(e.clientX - r.left, y, true); snd('pop'); });
    return k;
  }
  function tick() {
    if (document.hidden || calm()) return; const t = Date.now(), v = skies.filter(k => k.seen && k.next < t); if (!v.length || !open()) return;
    const n = on(), k = pick(v); k.go(); k.next = t + (n && !n.old && n.md > 101 ? rnd(3200, 6500) : rnd(1700, 3600));
  }

  // ---- The pictures
  const foil = id => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8d8fa6"/><stop offset=".28" stop-color="#f4f5fb"/><stop offset=".5" stop-color="#b7b9c9"/><stop offset=".62" stop-color="#fff"/><stop offset="1" stop-color="#9a9cb3"/></linearGradient>`;
  const stool = (x, y, w) => `<g transform="translate(${x} ${y}) scale(${w / 60})"><path d="M10 6 4 44M50 6l6 38" stroke="#7a4a33" stroke-width="5"/><path d="M8 26h44" stroke="#7a4a33" stroke-width="3.500"/><rect x="0" y="0" width="60" height="9" rx="3" fill="#b98a55"/></g>`;
  const svg = (body, defs) => `<svg class="spn-g" viewBox="0 0 400 260" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs>${defs || ''}</defs>${body}</svg>`;
  const lights = (y, a) => a.map(([x, w, c]) => `<rect x="${x}" y="${y}" width="${w}" height="3" fill="${c}" opacity=".9"/><rect x="${x}" y="${y + 9}" width="${w}" height="26" fill="${c}" opacity=".13"/>`).join('');
  const SC = {
    main: () => svg(`<path d="M0 158V148h26v-9h18v9h30v-14h12v14h46v10zM268 158v-12h34v-10h14v10h30v-20h9v20h45v12z" fill="#0b1238"/>${lights(152, [[12, 4, '#ffd23f'], [34, 4, '#ffe9a0'], [62, 4, '#ffd23f'], [96, 4, '#ff5cb2'], [282, 4, '#ffd23f'], [306, 4, '#ffe9a0'], [334, 4, '#58e6ff'], [372, 4, '#ffd23f']])}
      <rect x="0" y="158" width="400" height="102" fill="url(#spn-sea)"/><path d="M20 176h44M90 190h30M300 174h52M250 196h24M350 204h36M14 206h26" stroke="#7fa0ff" stroke-width="1.500" opacity=".35"/>
      <path d="M176 160h48l36 66H140z" fill="#5b3a2c"/><path d="M173 166h54M168 176h64M162 188h76M154 203h92" stroke="#3c241b" stroke-width="2"/>
      <path d="M34 236v24M118 236v24M282 236v24M366 236v24" stroke="#3c241b" stroke-width="9"/><rect x="0" y="222" width="400" height="20" fill="#8a5a3f"/><path d="M0 222h400" stroke="#c08a5c" stroke-width="3"/><path d="M40 224v18M92 224v18M146 224v18M200 224v18M254 224v18M308 224v18M360 224v18" stroke="#5b3a2c" stroke-width="2"/>
      <rect x="196" y="92" width="8" height="132" fill="#2c3f86"/><rect x="150" y="18" width="100" height="100" rx="7" fill="url(#spn-f1)"/><rect x="159" y="27" width="82" height="82" rx="3" fill="#fbf1dd"/>
      ${[...Array(12)].map((_, i) => { const a = i * Math.PI / 6, m = Math.max(Math.abs(Math.sin(a)), Math.abs(Math.cos(a))), q = i % 3 ? 5 : 9, X = r => (200 + Math.sin(a) / m * r).toFixed(1), Y = r => (68 - Math.cos(a) / m * r).toFixed(1); return `<path d="M${X(37)} ${Y(37)}L${X(37 - q)} ${Y(37 - q)}" stroke="#1d1530" stroke-width="${i % 3 ? 1.6 : 3}"/>`; }).join('')}
      <g class="hh"><path d="M200 72V47" stroke="#1d1530" stroke-width="5" stroke-linecap="round"/></g><g class="mh"><path d="M200 74V37" stroke="#1d1530" stroke-width="3" stroke-linecap="round"/></g><g class="sh"><path d="M200 78V36" stroke="#e0127f" stroke-width="1.500"/></g><circle cx="200" cy="68" r="3.500" fill="#e0127f"/>${stool(174, 196, 52)}`,
      `<linearGradient id="spn-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b2f78"/><stop offset="1" stop-color="#070d30"/></linearGradient>${foil('spn-f1')}`) + '<img class="r" data-m="rikko-mini"><img class="b" data-m="box"><img class="s" data-m="sinret-mini"><span class="t"><img data-m="roo"><em><b></b></em></span>',
    walk: () => svg(`<path d="M0 176 14 120l13 56 12-74 17 74 11-52 14 52zM318 178l13-62 14 62 11-84 18 84 12-56 14 56z" fill="#0a1236"/><path d="M0 196Q90 160 200 176T400 170v90H0z" fill="#c9d4f4"/><path d="M0 224q110-32 210-20t190-16v72H0z" fill="#eef2ff"/>
      <g transform="translate(250 92)"><path d="M0 38h62v52H0z" fill="#f7f3e8"/><path d="M-5 40 31 14l36 26z" fill="#2a1f4a"/><path d="M50 8h24v82H50z" fill="#fffaf0"/><path d="M47 10 62-26 77 10z" fill="#2a1f4a"/><path d="M62-26v-12M57-33h10" stroke="#ffd23f" stroke-width="2.500"/><path d="M8 52h11v15H8zM28 52h11v15H28zM56 24h12v14H56z" fill="#ffd23f"/><path d="M57 66h11v24H57z" fill="#7a3a2a"/></g>
      <path d="M36 236h9v6h-9zM70 228h9v6h-9zM106 224h9v6h-9zM142 216h9v6h-9zM178 214h9v6h-9zM214 204h9v6h-9zM246 198h8v5h-8z" fill="#9fb0de"/>`) + '<img class="b far" data-m="box"><span class="rail"><img data-m="roo"></span>',
    tin: () => svg(`<rect x="0" y="200" width="400" height="60" fill="#8a5a3f"/><path d="M0 200h400" stroke="#c08a5c" stroke-width="4"/><path d="M0 224h400M0 246h400" stroke="#6b4230" stroke-width="2"/><path d="M130 176h140l-14 50H144z" fill="url(#spn-f2)"/><ellipse cx="200" cy="176" rx="70" ry="13" fill="#6f7389"/><ellipse cx="200" cy="177" rx="62" ry="10" fill="#1c4fa8"/><path d="M158 177h30M206 180h36" stroke="#8fc3ff" stroke-width="2" opacity=".7"/>
      <g class="drop"><path d="M200 60q9 16 0 24-9-8 0-24z" fill="#f4f5fb"/></g>`, foil('spn-f2')) + '<img class="r back" data-m="rikko-mini"><img class="s back" data-m="sinret-mini"><img class="b tab" data-m="box"><img class="t tab" data-m="roo"><span class="lump"></span>',
    vows: () => svg(`<path d="M0 214h400v46H0z" fill="#1b2a6e"/><path d="M0 214h400" stroke="#ffd23f" stroke-width="3"/>${stool(170, 196, 48)}`) + '<img class="r" data-m="rikko-mini"><img class="b" data-m="box"><img class="s" data-m="sinret-mini"><img class="t" data-m="roo"><i class="note n1"></i><i class="note n2"></i><i class="note n3"></i>',
    sofa: () => svg(`<path d="M0 210h400v50H0z" fill="#7a2f4a"/><path d="M0 210h400" stroke="#ffd23f" stroke-width="3"/><path d="M150 176l-12 40M250 176l12 40" stroke="#3c241b" stroke-width="6"/><rect x="118" y="66" width="164" height="114" rx="10" fill="#5b3a2c"/><rect x="128" y="76" width="126" height="94" rx="6" fill="#9fd6ff"/><circle cx="268" cy="96" r="6" fill="#ffd23f"/><circle cx="268" cy="116" r="6" fill="#c08a5c"/><path d="M262 136h12M262 144h12M262 152h12" stroke="#3c241b" stroke-width="2.500"/>
      <path d="M128 90h12q22 4 38 26l6 3v6l-14-6q-14-14-42-15z" fill="#fff"/><path d="M128 104v66M150 108v62" stroke="#7aa6cc" stroke-width="2.500"/><path d="M178 170q28-30 76-34v34z" fill="#fff"/><path d="M200 156l4 10M220 147l4 10M238 142l3 10" stroke="#9fb0de" stroke-width="2"/>${stool(170, 204, 60)}<g transform="translate(162 189)"><path d="M0 6h76l-5 10H5z" fill="#d9b98a"/><path d="M0 6 8 0h60l8 6z" fill="#f2dcb4"/><path d="M26 2.500h24" stroke="#d8452f" stroke-width="2"/></g>`) + '<span class="jump"><img data-m="roo"></span><img class="r side" data-m="rikko-mini"><img class="s side" data-m="sinret-mini">',
    bells: () => svg(`<path d="M0 214h400v46H0z" fill="#dfe6fb"/><path d="M150 226 164 92h72l14 134z" fill="#7a3327"/><path d="M158 150h84M154 188h92" stroke="#5a231b" stroke-width="3"/><path d="M160 92h80l-40-44z" fill="#2a1f4a"/><rect x="170" y="98" width="60" height="50" fill="#0a1236"/><path d="M186 226v-26h28v26z" fill="#3c1711"/><g class="bell"><path d="M200 100v6" stroke="#c08a5c" stroke-width="4"/><path d="M183 138q5-6 5-18 2-13 12-13t12 13q0 12 5 18z" fill="#ffd23f"/><path d="M183 138h34" stroke="#c98a2b" stroke-width="3"/><circle cx="200" cy="143" r="4" fill="#c98a2b"/></g>`) + '<span class="man r"><img data-m="rikko-play"><img data-m="rikko-head"></span><span class="man s"><img data-m="sinret-play"><img data-m="sinret-head"></span><img class="t top" data-m="roo">'
  };
  const LUMP = {
    box: '<path d="M26 26 58 14l22 8v32L48 68 26 58z"/><path d="M26 26l22 8 32-12M48 34v34"/>', gate: '<path d="M16 22v44M84 22v44M16 30h68M16 44h68M16 58h68M20 58l60-28"/>', jetty: '<path d="M8 36h84v9H8zM20 45v22M44 45v22M68 45v22M86 45v14"/>',
    bun: '<path d="M18 48q0-28 32-28t32 28q-2 16-32 16T18 48z"/><path d="M34 44q0-12 16-12t14 12-12 9-8-7"/>', roo: '<path d="M22 40q14 0 22 4 10-4 12-24 6-6 12 0l8 6-8 4q0 32-24 32-18 0-22-22zM42 62v10M52 62v10M58 16q2-8 6-2 4-6 6 2"/>', key: '<path d="M36 12h28v56H36zM36 44h10V12"/>',
    tram: '<path d="M14 26h72q6 0 6 8v24H8V34q0-8 6-8z"/><path d="M18 34h14v11H18zM43 34h14v11H43zM68 34h14v11H68zM50 26l12-12M24 58a6 6 0 1 0 12 0M64 58a6 6 0 1 0 12 0"/>', lump: '<path d="M22 50q-6-14 10-18 2-16 20-12 12-6 18 8 16 4 8 20 0 14-20 12-14 8-22 0-14 0-14-10z"/>', round: '<path d="M26 26 58 14l22 8v32L48 68 26 58z"/><path d="M26 26l22 8 32-12M48 34v34"/>'
  };
  const art = (k, o) => `<div class="spn-sc ${k}"><i class="spn-st"></i>${SC[k]().replace(/<img ([^>]*?)data-m="([\w-]+)">/g, (_, a, m) => `<img ${a}src="${m === 'roo' ? o.roo : o.base + m + '.webp'}" alt="">`)}</div>`;

  // ---- Swedish traditions, one in each part
  function strip(el, k, o) {
    const t = o.t, x = t[k]; el.className = 'spn spn-strip ' + k + (o.slim ? '' : ' wide');
    el.innerHTML = `${art(k, o)}<div class="tx"><p class="k">${t.trad}</p><h3>${esc(x[0])}</h3><p>${esc(x[1])}</p><p class="i">${esc(x[2])}</p>${k === 'vows' ? `<dl>${t.vow.map(v => `<div><dt>${esc(v[0])}</dt><dd>${esc(v[1])}</dd></div>`).join('')}</dl>` : ''}${k === 'tin' ? `<p class="ans" role="status"></p><button type="button" class="spn-btn" data-nosnd>${t.pour}</button>` : ''}${k === 'bells' ? `<button type="button" class="spn-btn" data-nosnd>${t.ring}</button>` : ''}</div>`;
    const sc = el.querySelector('.spn-sc'), again = (e, c, ms) => { e.classList.remove(c); void e.offsetWidth; e.classList.add(c); clearTimeout(e._t); e._t = setTimeout(() => e.classList.remove(c), ms); }; sky(sc, { max: 170, low: k === 'sofa' ? .24 : .4 });
    if (k === 'tin') {
      const b = el.querySelector('button'), a = el.querySelector('.ans'), l = el.querySelector('.lump'); let bag = [], n = 0;
      b.addEventListener('click', () => {
        if (!bag.length) { bag = Object.keys(LUMP).sort(() => Math.random() - .5); if (!n) bag.push(bag.splice(bag.indexOf('box'), 1)[0]); } n++;      // the first one is a box
        const w = bag.pop(); l.classList.remove('on'); a.textContent = ''; again(sc, 'pour', 900); snd('pour'); b.disabled = true;
        setTimeout(() => { b.disabled = false; b.textContent = t.pour2; l.innerHTML = `<svg viewBox="0 0 100 80" aria-hidden="true"><defs>${foil('spn-f3')}</defs><g fill="url(#spn-f3)" stroke="#4d5068" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${LUMP[w]}</g></svg>`; l.classList.add('on'); a.textContent = t.lump[w]; snd(w === 'roo' ? 'cluck' : 'clank', .5); }, calm() ? 60 : 800);
      });
    }
    if (k === 'bells') el.querySelector('button').addEventListener('click', () => { again(sc, 'ring', 2600); snd('bell'); });
  }

  // ---- The jetty and the clock
  let me = null;
  function board(el, o) {
    const t = o.t; el.className = 'spn spn-main' + (o.slim ? '' : ' wide');   // slim: the app's column is narrow on a computer too
    el.innerHTML = `${art('main', o)}<div class="tx"><p class="k">${t.kick}</p><h2 class="hi"></h2><p class="sub"></p><p class="lab"></p><div class="cd" aria-hidden="true">${t.u.map((u, i) => `<span data-u="${i}"><b><i></i><i></i></b><small>${u}</small></span>`).join('')}</div><p class="spn-vh about"></p>
      <div class="two"><span><small>${t.ad}</small><b></b></span><span><small>${t.se}</small><b></b></span><p></p></div><p class="memo"></p><button type="button" class="spn-btn" data-nosnd></button></div>`;
    const q = s => el.querySelector(s), sc = q('.spn-sc'); sc.setAttribute('role', 'img'); const k = sky(sc, { max: 210, low: .4, spots: (w, h) => [(Math.random() < .5 ? rnd(.06, .32) : rnd(.68, .94)) * w, rnd(.14, .4) * h] });
    q('.spn-btn').addEventListener('click', () => { const n = on(); midnight(n && !n.old ? 'again' : 're'); });
    let was = '', mins = -1, old = false; const put = (e, s) => { if (e.textContent !== s) e.textContent = s; };
    me = { k, paint() {
      const now = new Date(), n = on(now); if (!n) return; const key = n.md + n.Y;
      if (was !== key) {
        was = key; document.documentElement.classList.toggle('ny-new', !n.old); if (me && !n.old && old) try { window.dispatchEvent(new CustomEvent('sp-newyear')); } catch (e) {} old = n.old; const h = t.hi[n.old ? 'old' : n.md === 101 ? 'day' : 'on'];
        put(q('.hi'), h[0]); put(q('.sub'), h[1]); put(q('.lab'), n.old ? t.left(n.Y - 1) : t.used(n.Y)); put(q('.memo'), t.day[n.md]); put(q('.spn-btn'), n.old ? t.re : t.again); q('.t em b').textContent = n.sign; sc.setAttribute('aria-label', t.scene + ' ' + t.sign(n.sign));
      }
      const N = new Date(n.Y, 0, 1), s = Math.max(0, n.old ? Math.ceil((N - now) / 1e3) : Math.floor((now - N) / 1e3)), v = [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60];
      el.querySelectorAll('.cd span').forEach((e, i) => { if (!i) e.hidden = !v[0]; const d = String(v[i]).padStart(2, '0'), c = e.querySelectorAll('i'); put(c[0], d[0]); put(c[1], d[1]); }); put(q('[data-u="0"] small'), v[0] === 1 ? t.u1 : t.u[0]);
      const c = (g, a) => q(g).setAttribute('transform', `rotate(${a} 200 68)`), H = now.getHours() % 12, M = now.getMinutes();
      if (n.old) { c('.hh', H * 30 + M / 2); c('.mh', M * 6); c('.sh', now.getSeconds() * 6); } else { c('.hh', 96); c('.mh', 72); c('.sh', 0); }       // 3:12
      if (mins !== M) { mins = M; put(q('.about'), t.about(v[0], v[1], v[2])); const g = gap(n.Y, +now), y = [g !== 'before', g === 'after']; el.querySelectorAll('.two b').forEach((e, i) => { put(e, String(y[i] ? n.Y : n.Y - 1)); e.parentNode.classList.toggle('in', y[i]); }); put(q('.two p'), t.gap[g]); }
    } };
    me.paint();
  }

  // ---- Midnight. It lies over the page without being in the way: a finger goes straight through it.
  let mid = null, S = null;
  function midnight(kind) {
    if (mid) return; const t = S.t, Y = (on() || { Y: new Date().getFullYear() + 1 }).Y, real = kind === 'real', to = real ? +new Date(Y, 0, 1) : Date.now() + 12100;
    const d = document.createElement('div'); d.className = 'spn spn-mid'; d.innerHTML = `<div class="in"><p class="cap" aria-hidden="true">${t.cap}</p><p class="num" aria-hidden="true"><b></b></p><p class="end" role="status"></p><p class="ro" aria-hidden="true"><img src="${S.roo}" alt=""><em><b>9</b></em></p><button type="button" class="spn-btn" data-nosnd>${t.close}</button></div>`;
    document.body.appendChild(d); const num = d.querySelector('.num b'), end = d.querySelector('.end'), k = sky(d, { max: 260, low: .75 }); k.seen = false; let at = 99, iv = 0, done = false, ends = 0;
    const off = !real && window.SPBack ? SPBack.open(() => close(true)) : null;
    function close(back) { if (!mid) return; mid = null; clearInterval(iv); skies.splice(skies.indexOf(k), 1); removeEventListener('keydown', key); if (off && back !== true) off(); d.classList.add('out'); setTimeout(() => d.remove(), 500); if (me) me.paint(); }
    const key = e => { if (e.key === 'Escape') close(); }; addEventListener('keydown', key); d.querySelector('button').addEventListener('click', () => close());
    mid = { close, to, real };
    const step = () => {
      const left = to - Date.now(), n = Math.min(12, Math.ceil(left / 1e3));
      if (left > 0) { if (n !== at) { at = n; num.textContent = n; if (!calm()) { num.classList.remove('go'); void num.offsetWidth; num.classList.add('go'); } snd('bell', .5); } return; }
      if (!done) {
        done = true; ends = Date.now() + 13000; d.classList.add('new'); num.textContent = Y; const E = t.end[kind]; end.innerHTML = `<b>${esc(E[0])}</b><span>${esc(E[1])}</span>`; snd('bell', 1); setTimeout(() => { if (mid) snd('crow'); }, 1500); if (me) me.paint();
        if (!calm()) { const w = innerWidth, h = innerHeight; [[.2, .2, 0], [.8, .26, 500], [.5, .12, 1100], [.16, .55, 1700], [.84, .6, 2300]].forEach(p => setTimeout(() => { if (mid && !document.hidden) k.go(p[0] * w, p[1] * h); }, p[2])); }
        k.next = Date.now() + 3200;
      } else if (Date.now() > ends) return close();
      if (done && !document.hidden && !calm() && k.next < Date.now()) { k.go(); k.next = Date.now() + 1100; }
    };
    step(); iv = setInterval(step, 100);
  }
  // Is somebody in the middle of something? Then the year changes quietly.
  const busy = (o = S) => { if (document.hidden || document.fullscreenElement || !open()) return true; const e = document.elementFromPoint(innerWidth / 2, innerHeight / 2), a = document.activeElement; return !!(o.busy && o.busy()) || !!(e && e.closest('iframe,video,#round,#practice,#vols')) || !!(a && /^(INPUT|TEXTAREA|IFRAME)$/.test(a.tagName)); };
  let told = 0;
  function watch() {
    const n = on(); if (!n) { return; }
    if (n.old) { const left = new Date(n.Y, 0, 1) - Date.now(); if (left < 12200 && left > 900 && told !== n.Y) { told = n.Y; if (!busy()) { if (mid) mid.close(); midnight('real'); } else S.late = n.Y; } }
    else if (S.late === n.Y) { S.late = 0; if (S.say && open()) S.say(`${n.Y}. ${S.t.end.real[0]}.`); }
  }

  // The app is often left open overnight. When somebody comes back to a page that was opened before the eight days began, or before they ended, it is opened again.
  // Not while they are in the middle of something, listen to the radio or have no signal: then it waits until the next time they come back.
  let turning = false;
  function turn(was, o) {
    if (turning) return; turning = true;
    const look = () => { if (document.hidden || !!on() === was || navigator.onLine === false || (window.SPRadio && SPRadio.on) || busy(o)) return; location.reload(); };
    document.addEventListener('visibilitychange', look); addEventListener('pageshow', look);
  }

  function mount(o) {
    const n = on(); turn(!!n, o); if (!n || S) return n; S = Object.assign({ base: 'img/band/', roo: 'img/rooster.png' }, o); S.t = T[S.sv ? 'sv' : 'en'];
    if (!document.getElementById('spn-css')) { const s = document.createElement('style'); s.id = 'spn-css'; s.textContent = CSS; document.head.appendChild(s); }
    const el = document.getElementById('ny'); if (el) board(el, S);
    document.querySelectorAll('[data-ny]').forEach(e => strip(e, e.dataset.ny, S));
    setInterval(tick, 700); setInterval(() => { if (document.hidden) return; if (me && (me.k.seen || calm())) me.paint(); watch(); }, 500);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && me) me.paint(); });
    return n;
  }

  const CSS = `
.spn{--gold:#ffd23f;color:#f3f5ff;position:relative}
.spn-vh{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.spn p{margin:0}
.spn .k{font:italic 800 13px Montserrat,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:var(--gold);margin:0 0 6px}
.spn-main,.spn-strip{border-radius:18px;overflow:hidden;background:#0b1540;border:2px solid var(--gold);box-shadow:0 0 26px #ffd23f2e;margin:0 0 26px}
.spn-strip{border:1px solid #c98a2b;box-shadow:none;margin:0 0 20px}
.spn-main .tx,.spn-strip .tx{padding:16px 18px 18px}
.spn-sc{position:relative;overflow:hidden;aspect-ratio:400/250;background:linear-gradient(#040820 0%,#0c1a55 55%,#3a3f96 78%,#c98a2b 118%);isolation:isolate;container-type:inline-size;cursor:pointer;-webkit-tap-highlight-color:transparent}
.spn-strip .spn-sc{aspect-ratio:400/205}
.ny-new .spn-sc{background:linear-gradient(#0b1a5c 0%,#4a3f9e 38%,#e5679a 62%,#ffc266 84%)}
.ny-new .spn-st{opacity:.35}
.spn-st{position:absolute;inset:0 0 40%;background:radial-gradient(circle,#fff 0 1px,transparent 1.500px) 12px 9px/61px 47px,radial-gradient(circle,#cfd8ff 0 .8px,transparent 1.300px) 40px 30px/83px 59px;opacity:.75}
.spn-fw{position:absolute;inset:0;overflow:hidden;pointer-events:none}
.spn-g{position:absolute;inset:0;width:100%;height:100%}
.spn-sc>img,.spn-sc>span{position:absolute;pointer-events:none}
.spn-sc img{max-width:none;display:block}
.spn-sc>img{height:auto;translate:-50% 0}
.spn-sc>.r{left:17%;bottom:11%;height:63%}
.spn-sc>.s{left:85%;bottom:11%;height:44%}
.spn-sc>.b{left:50%;bottom:22%;width:13.500%}
.spn-sc>.t{left:58%;bottom:7%;width:19%}
.spn-sc>.t img{width:100%}
.spn-sc .t em{position:absolute;left:79%;bottom:22%;width:36%;aspect-ratio:1;background:#fffdf3;border:2px solid #1d1530;border-radius:3px;display:grid;place-items:center;rotate:6deg}
.spn-sc .t em::after,.spn-mid em::after{content:"";position:absolute;left:46%;top:100%;width:8%;height:55%;background:#7a4a33}
.spn-sc .t em b,.spn-mid em b{font:italic 900 5cqw/1 Montserrat,sans-serif;color:#c40f6c}
.spn-sc.walk>.far{left:14%;bottom:26%;width:8%}
.spn-sc .rail{left:0;right:30%;bottom:9%;height:24%;transform:translateX(-96%);animation:spn-walk 26s linear infinite}
.spn-sc .rail img{position:absolute;right:0;height:100%;width:auto;animation:spn-step .5s ease-in-out infinite alternate}
@keyframes spn-walk{0%,8%{transform:translate(-96%,0)}70%{transform:translate(0,-34%) scale(1)}78%{transform:translate(0,-34%);opacity:1}82%,100%{transform:translate(0,-34%);opacity:0}}
@keyframes spn-step{from{translate:0 0}to{translate:0 -3px}}
.spn-sc>.back{bottom:19%!important}.spn-sc.tin>.r{left:20%}.spn-sc.tin>.s{left:81%;height:40%}
.spn-sc.tin .spn-g{z-index:1}.spn-sc.tin>.tab{z-index:2;bottom:12%}.spn-sc.tin>.b.tab{left:90%;width:12%;bottom:8%}.spn-sc.tin>.t.tab{left:10%;width:15%;bottom:8%}
.spn-sc .drop{opacity:0}.spn-sc.pour .drop{animation:spn-drop .8s ease-in both}
@keyframes spn-drop{0%{opacity:0;transform:translateY(-40px)}15%{opacity:1}95%{opacity:1;transform:translateY(92px)}100%{opacity:0;transform:translateY(96px)}}
.spn-sc .lump{z-index:3;left:50%;bottom:27%;width:25%;translate:-50% 0;opacity:0;transform:translateY(40%) scale(.4)}
.spn-sc .lump.on{opacity:1;transform:none;transition:transform .5s cubic-bezier(.3,1.5,.5,1),opacity .2s}
.spn-sc .lump svg{display:block;width:100%;filter:drop-shadow(0 4px 6px #0008)}
.spn-sc.vows>.r{left:16%}.spn-sc.vows>.b{left:48.500%;bottom:23%}.spn-sc.vows>.s{left:72%}.spn-sc.vows>.t{left:90%;width:17%}
.spn-sc .note{position:absolute;width:8%;aspect-ratio:3/4;background:repeating-linear-gradient(#fffdf3 0 4px,#b9c2e8 4px 5px);border-radius:1px;rotate:-6deg;box-shadow:0 2px 4px #0006}
.spn-sc .n1{left:19%;bottom:23%}.spn-sc .n2{left:33%;bottom:13%;background:#fffdf3;rotate:8deg}.spn-sc .n3{left:75%;bottom:18%;rotate:5deg}
.spn-sc.sofa>.side{bottom:5%}.spn-sc.sofa>.r{left:15%;height:78%}.spn-sc.sofa>.s{left:86%;height:55%}
.spn-sc .jump{left:32.500%;top:26%;width:30.500%;height:36%;overflow:hidden}
.spn-sc .jump img{position:absolute;left:0;top:0;width:24%;animation:spn-jump 7s linear infinite}
@keyframes spn-jump{0%,10%{transform:translate(-110%,0) rotate(8deg);animation-timing-function:ease-in}30%{transform:translate(125%,75%) rotate(14deg);animation-timing-function:ease-out}48%{transform:translate(220%,60%) rotate(-8deg);animation-timing-function:ease-in}68%{transform:translate(330%,190%) rotate(4deg)}84%,100%{transform:translate(450%,170%) rotate(0)}}
.spn-sc .man{height:80%;aspect-ratio:1/2;bottom:6%;translate:-50% 0}.spn-sc .man img{position:absolute;inset:0;width:100%;height:100%}
.spn-sc .man.r{left:16%}.spn-sc .man.s{left:84%}.spn-sc.bells>.top{left:50%;bottom:78%;width:13%}
.spn-sc .bell{transform-origin:200px 100px;transform-box:view-box}.spn-sc.ring .bell{animation:spn-bell 2.600s ease-in-out}
@keyframes spn-bell{0%,100%{transform:rotate(0)}12%{transform:rotate(26deg)}30%{transform:rotate(-23deg)}48%{transform:rotate(17deg)}66%{transform:rotate(-11deg)}84%{transform:rotate(5deg)}}

.spn-b{position:absolute;translate:-50% -50%;rotate:var(--r)}
.spn-b b,.spn-b i,.spn-b s{position:absolute;inset:0;display:block}
.spn-b b{scale:var(--k)}
.spn-b i{background:center/100% 100% no-repeat;opacity:0;animation:spn-grow 2.900s cubic-bezier(.08,.72,.2,1) calc(var(--w) + var(--e)) both,spn-fade 2.900s linear calc(var(--w) + var(--e)) both}
.spn-b s{inset:18%;background:radial-gradient(closest-side,var(--g),transparent);opacity:0;animation:spn-glow 1.800s ease-out var(--w) both}
.spn-b u{position:absolute;left:50%;top:50%;width:3px;height:44px;margin-left:-1px;border-radius:2px;background:linear-gradient(#fff6d0,#ffb34000);opacity:0;animation:spn-up .6s ease-out both}
@keyframes spn-grow{0%{transform:translateY(0) scale(.05)}60%{transform:translateY(0) scale(.96)}100%{transform:translateY(7%) scale(1)}}
@keyframes spn-fade{0%{opacity:0}7%{opacity:1}42%{opacity:.95}100%{opacity:0}}
@keyframes spn-glow{0%{opacity:0;transform:scale(.3)}22%{opacity:.34}100%{opacity:0;transform:scale(1.150)}}
@keyframes spn-up{0%{transform:translateY(150px);opacity:0}25%{opacity:.9}100%{transform:translateY(0);opacity:0}}
.spn-b.set i{opacity:.9;animation:none}.spn-b.set s{opacity:.2;animation:none}

.spn h2.hi,.spn-mid .end b{font:italic 900 clamp(30px,8.500vw,44px)/1.050 Montserrat,sans-serif;margin:0 0 4px;background:linear-gradient(180deg,#fff 0%,#ffe9a0 38%,#c98a2b 54%,#fff3c4 70%,#ffd23f 100%);-webkit-background-clip:text;background-clip:text;color:transparent;padding-right:.1em}
.spn .sub{color:#d3dbf7;font-size:16px}
.spn .lab{margin-top:14px;font:italic 800 15px Montserrat,sans-serif}
.spn .cd{display:flex;gap:8px;margin:6px 0 14px}
.spn .cd span{flex:0 1 auto;text-align:center}.spn .cd [hidden]{display:none}
.spn .cd b{display:flex;gap:3px}
.spn .cd i{display:grid;place-items:center;width:clamp(27px,8.200vw,38px);aspect-ratio:1/1.080;border-radius:4px;background:linear-gradient(135deg,#8d8fa6,#f4f5fb 28%,#b7b9c9 50%,#fff 62%,#a4a6bc);color:#1d1530;font:italic 900 clamp(20px,6vw,27px)/1 Montserrat,sans-serif}
.spn .cd small{display:block;margin-top:3px;font-size:13px;color:#d3dbf7}
.spn .two{display:grid;grid-template-columns:auto auto 1fr;gap:8px 10px;align-items:center;border-top:1px solid #2c3f86;border-bottom:1px solid #2c3f86;padding:10px 0;margin-bottom:12px}
.spn .two span{padding:4px 9px 5px;border:2px solid #6f7fbf;border-radius:4px;text-align:center;line-height:1.050;color:#c3cdee}.spn .two span.in{border-color:var(--gold);color:var(--gold)}
.spn .two small{display:block;font-size:12px}.spn .two b{font:italic 900 18px/1.100 Montserrat,sans-serif}
.spn .two p{font-size:15px;line-height:1.350}
.spn .memo{background:#fbf1dd;color:#1d1530;border-left:5px solid #e0127f;border-radius:0 8px 8px 0;padding:10px 13px;font-size:16px;line-height:1.400;margin-bottom:14px}
.spn-btn{display:inline-flex;align-items:center;justify-content:center;min-height:46px;padding:9px 20px;border-radius:999px;border:2px solid var(--gold);background:linear-gradient(180deg,#ffe38a,#ffc93a);color:#1a0626;font:italic 800 16px Montserrat,sans-serif;cursor:pointer}
.spn-btn:active{translate:0 2px}.spn-btn:disabled{opacity:.6}
.spn-strip h3{font:italic 800 21px/1.150 Montserrat,sans-serif;margin:0 0 6px;color:#fff}
.spn-strip .tx p:not(.k){font-size:16px;line-height:1.450}
.spn-strip .i{margin-top:6px!important;color:var(--gold)}
.spn-strip .ans{min-height:1.450em;margin:10px 0!important;font-weight:700}
.spn-strip.bells .spn-btn{margin-top:12px}
.spn dl{margin:12px 0 0;display:grid;gap:7px}.spn dl div{background:#fbf1dd;color:#1d1530;border-radius:4px;padding:7px 11px;font-size:16px;line-height:1.350}.spn dt{display:inline;font-weight:700}.spn dt::after{content:": "}.spn dd{display:inline;margin:0}

.spn-mid{position:fixed!important;inset:0;z-index:19;pointer-events:none;background:rgb(3 6 28/.88);animation:spn-in .4s both;display:grid;place-items:center;text-align:center}
.spn-mid.out{opacity:0;transition:opacity .45s;animation:none}
@keyframes spn-in{from{opacity:0}to{opacity:1}}
.spn-mid .in{position:relative;display:grid;justify-items:center;gap:10px;padding:0 16px;width:100%}
.spn-mid .cap{font:italic 800 16px Montserrat,sans-serif;color:var(--gold)}.spn-mid.new .cap{visibility:hidden}
.spn-mid .num{width:min(46vw,200px);aspect-ratio:1;border-radius:10px;display:grid;place-items:center;background:linear-gradient(135deg,#8d8fa6,#f4f5fb 26%,#b7b9c9 46%,#fff 58%,#9a9cb3 80%,#e8e9f2);box-shadow:0 10px 50px #ffd23f55}
.spn-mid .num b{font:italic 900 min(26vw,112px)/1 Montserrat,sans-serif;color:#1d1530;padding-right:.06em}.spn-mid.new .num b{font-size:min(14.500vw,62px)}
.spn-mid .num b.go{animation:spn-num .45s cubic-bezier(.2,1.400,.4,1)}
@keyframes spn-num{from{transform:scale(1.350);opacity:.2}to{transform:none;opacity:1}}
.spn-mid .end{min-height:92px;display:grid;align-content:start}.spn-mid .end span{font-size:18px}
.spn-mid .ro{position:relative;width:92px}.spn-mid .ro img{width:92px;height:auto;display:block}
.spn-mid em{position:absolute;left:82%;bottom:30%;width:38px;height:38px;background:#fffdf3;border:2px solid #1d1530;border-radius:3px;display:grid;place-items:center;rotate:6deg}.spn-mid em b{font-size:23px}
.spn-mid .spn-btn{pointer-events:auto;min-height:44px;background:#0b1540;color:#fff}
@media(max-height:560px){.spn-mid .ro{display:none}}
@media(max-width:380px){.spn .two{grid-template-columns:auto 1fr}.spn .two span{justify-self:start}.spn .two p{grid-column:1/-1}}

@media(min-width:820px){
.spn-main.wide{display:grid;grid-template-columns:minmax(0,1.250fr) minmax(0,1fr);align-items:stretch}.spn-main.wide .spn-sc{aspect-ratio:auto;min-height:440px}
.spn-strip.wide{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.100fr);align-items:stretch;margin-block:28px}.spn-strip.wide .spn-sc{aspect-ratio:auto;min-height:270px}
.spn-main.wide .tx{padding:26px 28px}.spn-strip.wide .tx{padding:22px 26px;align-self:center}.spn.wide .hi{font-size:40px!important}
}
@media(prefers-reduced-motion:reduce){.spn *,.spn-mid{animation:none!important;transition:none!important}.spn-sc .rail{transform:translate(-30%,-16%)}.spn-sc .jump img{transform:translate(220%,60%) rotate(-8deg)}}`;

  window.SPNyar = { on, mount, sky, midnight: k => S && midnight(k), _T: T, _gap: gap };
})();
