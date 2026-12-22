/* The Institute's records: daily streaks and medals. Shared by the website and the app.
   Everything is kept on this device only (localStorage 'sp-loyal'). Nothing is sent anywhere.
   SPLoyal.init({sv})           call once per page, after the page's language is known. Counts today's visit.
   SPLoyal.mark(kind, info)     something happened today: 'round' {secs, calm, date}, 'care', 'catch' {score}, 'shell' {run}, 'quiz' {score}
   SPLoyal.award(id)            give a medal by id (hidden rooster hunts, care grade A)
   SPLoyal.hold(true|false)     keep the celebration pops waiting while a game is being played
   SPLoyal.done(kind)           has this already happened today?
   SPLoyal.shelf(el)            draw the medal shelf and streak table into el (redraws itself)
   SPLoyal.fill(root)           fill every [data-streak="kind"] with that kind's streak line, and every [data-fika] with the week's fika card
   Window events: 'sp-loyal' (something changed) and 'sp-newday' (the date changed while the page was open).
   Klämdagar: a visitor keeps up to two spare days. A missed day is covered by one, so a good streak survives a day off. */
(function () {
  const KEY = 'sp-loyal';
  let SV = false;
  const L = (en, sv) => SV ? sv : en;
  const KINDS = ['visit', 'round', 'care', 'catch', 'shell', 'quiz'];
  const NAME = {
    visit: ['Visits to the Institute', 'Besök på Institutet'],
    round: ["The Rooster's Round", 'Tuppens Runda'],
    care: ['Looking after Tuppen', 'Vård av Tuppen'],
    catch: ['Catch the boxes', 'Fånga lådorna'],
    shell: ['Which box?', 'Vilken låda?'],
    quiz: ['The band quiz', 'Bandquizet']
  };

  // [id, glyph, en name, en line, sv name, sv line, en hint, sv hint]
  const M = [
    ['welcome', '✓', 'Registered visitor', 'Your visit has been noted. Nothing further is required.', 'Registrerad besökare', 'Ditt besök har noterats. Inget mer krävs.', 'Visit the Institute.', 'Besök Institutet.'],
    ['v3', 3, 'Regular', 'Three days in a row. The Institute has started a file on you.', 'Stamgäst', 'Tre dagar i rad. Institutet har lagt upp en akt om dig.', 'Visit 3 days in a row.', 'Besök 3 dagar i rad.'],
    ['v7', 7, 'Weekly attendee', 'Seven days in a row. Your chair has been labelled.', 'Veckobesökare', 'Sju dagar i rad. Din stol har märkts med ditt namn.', 'Visit 7 days in a row.', 'Besök 7 dagar i rad.'],
    ['v30', 30, 'Part of the furniture', 'Thirty days in a row. Visitors now ask you for directions.', 'En del av möblemanget', 'Trettio dagar i rad. Besökare frågar nu dig om vägen.', 'Visit 30 days in a row.', 'Besök 30 dagar i rad.'],
    ['v100', 100, 'Honorary box', 'One hundred days in a row. You have been issued a box. It is your own head.', 'Hederslåda', 'Hundra dagar i rad. Du har tilldelats en låda. Det är ditt eget huvud.', 'Visit 100 days in a row.', 'Besök 100 dagar i rad.'],

    ['r1', '✓', 'First round', 'The rooster completed his rounds. You were there.', 'Första rundan', 'Tuppen gick sin runda. Du var där.', "Finish today's Rooster's Round.", 'Klara dagens Tuppens Runda.'],
    ['rfast', '⏱', 'Brisk walker', 'Under one minute. The rooster had to jog.', 'Rask promenad', 'Under en minut. Tuppen fick småspringa.', "Finish today's round in under a minute.", 'Klara dagens runda på under en minut.'],
    ['rflash', '⚡', 'Did not stop for coffee', 'Under thirty seconds. The rooster is out of breath and will not say so.', 'Stannade inte för kaffe', 'Under trettio sekunder. Tuppen är andfådd och tänker inte säga det.', "Finish today's round in under 30 seconds.", 'Klara dagens runda på under 30 sekunder.'],
    ['r3', 3, 'Three rounds', 'Three days, three rounds. The rooster has noticed.', 'Tre rundor', 'Tre dagar, tre rundor. Tuppen har märkt det.', 'Finish the daily round 3 days in a row.', 'Klara dagens runda 3 dagar i rad.'],
    ['r7', 7, 'A week of rounds', 'Seven in a row. You have been issued a whistle. It does not work.', 'En vecka av rundor', 'Sju i rad. Du har fått en visselpipa. Den fungerar inte.', 'Finish the daily round 7 days in a row.', 'Klara dagens runda 7 dagar i rad.'],
    ['r14', 14, 'Night watch', 'Fourteen in a row. The rooster now waits for you by the door.', 'Nattvakten', 'Fjorton i rad. Tuppen väntar nu på dig vid dörren.', 'Finish the daily round 14 days in a row.', 'Klara dagens runda 14 dagar i rad.'],
    ['r30', 30, 'Head of rounds', 'Thirty in a row. You are now in charge of the rounds. Nobody asked you.', 'Rundchef', 'Trettio i rad. Du ansvarar nu för rundorna. Ingen bad dig.', 'Finish the daily round 30 days in a row.', 'Klara dagens runda 30 dagar i rad.'],
    ['r100', 100, 'Rooster emeritus', 'One hundred in a row. A small plaque will not be made.', 'Tupp emeritus', 'Hundra i rad. En liten plakett kommer inte att tillverkas.', 'Finish the daily round 100 days in a row.', 'Klara dagens runda 100 dagar i rad.'],

    ['c1', '♥', 'Keeper on duty', 'You fed or watered Tuppen. He did not say thank you. That is normal.', 'Skötare i tjänst', 'Du gav Tuppen mat eller vatten. Han sa inte tack. Det är normalt.', 'Feed Tuppen or give him water.', 'Ge Tuppen mat eller vatten.'],
    ['cA', 'A', 'Exemplary keeper', 'Care grade A. The rooster will not say so. The Institute will.', 'Föredömlig skötare', 'Vårdbetyg A. Tuppen säger det inte. Institutet gör det.', 'Reach care grade A.', 'Nå vårdbetyg A.'],
    ['c3', 3, 'Attentive keeper', 'Three days of care in a row. He has stopped looking at the door.', 'Uppmärksam skötare', 'Tre dagars vård i rad. Han har slutat titta mot dörren.', 'Look after Tuppen 3 days in a row.', 'Ta hand om Tuppen 3 dagar i rad.'],
    ['c7', 7, 'Keeper of the week', 'Seven days in a row. Your photograph is on the noticeboard. It is a photograph of the rooster.', 'Veckans skötare', 'Sju dagar i rad. Ditt foto sitter på anslagstavlan. Det är ett foto av tuppen.', 'Look after Tuppen 7 days in a row.', 'Ta hand om Tuppen 7 dagar i rad.'],
    ['c14', 14, 'Trusted with the bucket', 'Fourteen days in a row. You may now carry the water yourself.', 'Betrodd med hinken', 'Fjorton dagar i rad. Du får nu bära vattnet själv.', 'Look after Tuppen 14 days in a row.', 'Ta hand om Tuppen 14 dagar i rad.'],
    ['c30', 30, 'Senior keeper', 'Thirty days in a row. Tuppen has looked at you directly. Once.', 'Överskötare', 'Trettio dagar i rad. Tuppen har tittat rakt på dig. En gång.', 'Look after Tuppen 30 days in a row.', 'Ta hand om Tuppen 30 dagar i rad.'],
    ['c100', 100, 'Keeper for life', 'One hundred days in a row. He has never said thank you. This is how you know.', 'Skötare på livstid', 'Hundra dagar i rad. Han har aldrig sagt tack. Det är så du vet.', 'Look after Tuppen 100 days in a row.', 'Ta hand om Tuppen 100 dagar i rad.'],

    ['catch50', '◆', 'Safe hands', 'Fifty heads saved in one go. The pianos have been informed.', 'Trygga händer', 'Femtio huvuden räddade på en gång. Pianona har underrättats.', 'Score 50 in Catch the boxes (app).', 'Få 50 poäng i Fånga lådorna (appen).'],
    ['catch150', '◆', 'Many heads saved', 'One hundred and fifty. The Institute has run out of boxes.', 'Många huvuden räddade', 'Hundrafemtio. Institutet har slut på lådor.', 'Score 150 in Catch the boxes (app).', 'Få 150 poäng i Fånga lådorna (appen).'],
    ['shell5', '◎', 'Followed the rooster', 'Five in a row. You kept your eyes on the box.', 'Följde tuppen', 'Fem i rad. Du höll blicken på lådan.', 'Get a run of 5 in Which box? (app).', 'Få en svit på 5 i Vilken låda? (appen).'],
    ['shell10', '◎', 'Eyes of a rooster', 'Ten in a row. The rooster is uneasy about this.', 'Tuppöga', 'Tio i rad. Tuppen är orolig över det här.', 'Get a run of 10 in Which box? (app).', 'Få en svit på 10 i Vilken låda? (appen).'],
    ['quiz8', '?', 'Knows the band, worryingly', 'Eight out of eight. The band would like to know how.', 'Känner bandet, oroväckande väl', 'Åtta av åtta. Bandet undrar hur.', 'Get 8 out of 8 in the band quiz (app).', 'Få 8 av 8 i bandquizet (appen).'],
    ['allround', '★', 'All-rounder', 'You have played every game. The Institute recommends a short rest, seated.', 'Mångsysslare', 'Du har spelat alla spel. Institutet rekommenderar en kort vila, sittande.', 'Play every game at least once.', 'Spela alla spel minst en gång.'],
    ['hunt', '🐓', 'Found every rooster', 'Every hidden rooster, found. They were not invited. Neither were you.', 'Hittade varje tupp', 'Varje gömd tupp, hittad. De var inte bjudna. Inte du heller.', 'Find all the hidden roosters on the website or in the app.', 'Hitta alla gömda tuppar på webbplatsen eller i appen.'],
    ['fika', '☕', 'A full fika card', 'Seven stamps in one week. You have earned a free coffee. It is not valid anywhere.', 'Fullt fikakort', 'Sju stämplar på en vecka. Du har tjänat ihop en gratis kaffe. Den gäller ingenstans.', 'Fill the week\'s fika card, Monday to Sunday.', 'Fyll veckans fikakort, måndag till söndag.'],
    ['klam', '🛋️', 'Klämdag', 'You missed a day, and nobody mentioned it. That is what a klämdag is for.', 'Klämdag', 'Du missade en dag och ingen sa något. Det är det en klämdag är till för.', 'Miss a day, and still keep your streak.', 'Missa en dag och behåll sviten ändå.'],
    ['name', '🎂', 'Happy name day', 'It was your name day, and you spent some of it here. The Institute is moved. It will not show.', 'Grattis på namnsdagen', 'Du hade namnsdag och tillbringade en del av den här. Institutet är rört. Det kommer inte att märkas.', 'Register at the Name Day Office, and visit on your name day.', 'Anmäl dig på Namnsdagskontoret och besök oss på din namnsdag.'],
    ['r312', '⏰', 'Three twelve', 'The rooster was up. So were you. Neither of you will discuss it.', 'Tre och tolv', 'Tuppen var vaken. Det var du också. Ingen av er tänker prata om det.', 'A number the rooster keeps. The old news knows it.', 'Ett klockslag som tuppen håller på. Det står i de gamla nyheterna.'],

    // The Swedish year: one medal for turning up on the right day.
    ['semla', '🧁', 'The lid of the semla', 'You came on Fat Tuesday. The lid was loose. You said nothing.', 'Locket på semlan', 'Du kom på fettisdagen. Locket satt löst. Du sa ingenting.', 'Visit on Fat Tuesday, the day of the cream bun.', 'Besök på fettisdagen.'],
    ['vaffel', '🧇', 'Waffle Day', 'It was a misunderstanding, and it was delicious.', 'Våffeldagen', 'Det var ett missförstånd, och det var gott.', 'Visit on 25 March.', 'Besök den 25 mars.'],
    ['valborg', '🔥', 'Walpurgis Night', 'You sang to the spring. The foil kept its distance.', 'Valborg', 'Du sjöng in våren. Folien höll avståndet.', 'Visit on 30 April.', 'Besök den 30 april.'],
    ['klackt', '🐣', 'Hatching day', 'You came to his party. He stood in the corner. He was pleased.', 'Kläckningsdagen', 'Du kom på hans kalas. Han stod i hörnet. Han var nöjd.', 'Visit on 12 May, the day Tuppen hatched.', 'Besök den 12 maj, dagen då Tuppen kläcktes.'],
    ['spdag', '👑', 'Silver Penis Day', 'Observed worldwide. You observed it.', 'Silver Penis-dagen', 'Firas över hela världen. Du firade den.', 'Visit on 6 June.', 'Besök den 6 juni.'],
    ['midsommar', '🐸', 'Small frog', 'No ears, no ears, no tail have you. The Institute has checked.', 'Liten groda', 'Ej öron, ej öron, ej svansar haver du. Institutet har kontrollerat.', 'Visit over Midsummer, Friday to Sunday.', 'Besök under midsommarhelgen.'],
    ['krafta', '🦞', 'Crayfish party', 'You wore the bib. You wore the hat. You wore the box.', 'Kräftskiva', 'Haklapp på. Hatt på. Låda på.', 'Visit in August.', 'Besök i augusti.'],
    ['bulle', '🥐', 'Cinnamon Bun Day', 'You had one. That is what you told us.', 'Kanelbullens dag', 'Du tog en. Det var i alla fall vad du sa.', 'Visit on 4 October.', 'Besök den 4 oktober.'],
    ['lucia', '🕯️', 'Lucia', 'Candles on the head are fine, apparently.', 'Lucia', 'Ljus på huvudet går tydligen bra.', 'Visit on 13 December.', 'Besök den 13 december.'],
    ['xmas', '❄', 'God Jul', 'You visited over Christmas. The tree has also been given a box.', 'God Jul', 'Du besökte oss i jul. Granen har också fått en låda.', 'Visit between 24 and 26 December.', 'Besök mellan den 24 och 26 december.']
  ];
  const YEAR = ['semla', 'vaffel', 'valborg', 'klackt', 'spdag', 'midsommar', 'krafta', 'bulle', 'lucia', 'xmas'];
  const BY = Object.fromEntries(M.map(m => [m[0], m]));
  const STREAK = { visit: [3, 7, 30, 100], round: [3, 7, 14, 30, 100], care: [3, 7, 14, 30, 100] };
  const PRE = { visit: 'v', round: 'r', care: 'c' };

  function load() { try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && typeof d === 'object') return Object.assign({ s: {}, b: {}, played: [] }, d); } catch (e) {} return { s: {}, b: {}, played: [] }; }
  function save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} }
  const pad = n => String(n).padStart(2, '0');
  const ymd = dt => `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`;
  const today = () => ymd(new Date());
  const shift = (k, n) => { const [y, m, d] = k.split('-').map(Number); return ymd(new Date(y, m - 1, d + n)); };
  const jget = k => { try { return JSON.parse(localStorage.getItem(k) || 'null') || {}; } catch (e) { return {}; } };
  // Every date strictly between two dates, newest last. Long gaps are cut short: they are broken anyway.
  function between(a, b) { const out = []; for (let k = shift(a, 1), i = 0; k < b && i < 40; k = shift(k, 1), i++) out.push(k); return out; }
  const missed = (d, a, b) => between(a, b).filter(k => !(d.kd || {})[k]);
  const days = n => SV ? `${n} ${n === 1 ? 'dag' : 'dagar'}` : `${n} ${n === 1 ? 'day' : 'days'}`;

  // A streak that has missed a day still shows its old number until something new happens, so show 0 instead.
  function live(st, d) { if (!st || !st.last) return 0; return missed(d || load(), st.last, today()).length ? 0 : st.cur; }

  // ---- The celebration pop (one at a time, queued)
  const CSS = `
.spl-pop{position:fixed;left:0;right:0;margin:0 auto;box-sizing:border-box;width:max-content;bottom:calc(var(--tabh,0px) + var(--radio,0px) + env(safe-area-inset-bottom,0px) + 14px);transform:translateY(30px) scale(.9);opacity:0;z-index:9999;display:flex;gap:12px;align-items:center;max-width:min(94vw,440px);padding:12px 16px 12px 12px;border-radius:18px;background:#1b0c40;border:2px solid #ffd23f;box-shadow:0 10px 40px #000a,0 0 30px #ffd23f44;color:#f3eefe;font:15px/1.35 Jost,system-ui,sans-serif;transition:transform .35s cubic-bezier(.2,1.4,.4,1),opacity .3s;pointer-events:none}
.spl-pop.on{transform:none;opacity:1}
.spl-pop b{display:block;font:italic 900 15px Montserrat,sans-serif;color:#ffd23f;letter-spacing:.02em;text-transform:uppercase;font-size:12px}
.spl-pop strong{display:block;font:italic 900 17px Montserrat,sans-serif;color:#fff;margin:1px 0 2px}
.spl-md{flex:none;position:relative;width:54px;height:54px;border-radius:50%;display:grid;place-items:center;font:italic 900 19px Montserrat,sans-serif;color:#2a1650;background:radial-gradient(circle at 32% 28%,#fff 0 12%,#e6e9f2 30%,#9aa3b8 62%,#eef1f7 80%,#7d859b);box-shadow:inset 0 -3px 6px #0005,0 0 0 3px #ff2d9c,0 3px 10px #0008}
.spl-md::before,.spl-md::after{content:"";position:absolute;top:44px;width:14px;height:18px;background:#ff2d9c;z-index:-1;clip-path:polygon(0 0,100% 0,100% 100%,50% 75%,0 100%)}
.spl-md::before{left:10px;transform:rotate(14deg)}.spl-md::after{right:10px;transform:rotate(-14deg);background:#22e1ff}
.spl-pop .spl-md{animation:splspin 1s ease-out}
@keyframes splspin{0%{transform:rotateY(0) scale(.4)}70%{transform:rotateY(540deg) scale(1.1)}100%{transform:rotateY(720deg) scale(1)}}
.spl-cf{position:fixed;z-index:9998;width:9px;height:9px;pointer-events:none;border-radius:2px;animation:splcf 1.6s ease-out forwards}
@keyframes splcf{to{transform:translate(var(--dx),var(--dy)) rotate(540deg);opacity:0}}
.spl{color:#f3eefe}
.spl .spl-top{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px 12px;margin-bottom:6px}
.spl .spl-sum{display:flex;gap:8px;flex-wrap:wrap}
.spl .spl-sum span{background:#2a1a55;border:1px solid #3a2470;border-radius:999px;padding:4px 12px;font-size:14px;color:#c9bfe6}
.spl .spl-sum b{color:#ffd23f;font:italic 900 16px Montserrat,sans-serif;margin-right:2px}
.spl .spl-rl{margin:12px 0 8px;font-size:12.5px;letter-spacing:.06em;text-transform:uppercase;color:#ffd23f;font-weight:700}
.spl .spl-recent{grid-template-columns:repeat(3,minmax(0,1fr))}
.spl .spl-none{grid-column:1/-1;margin:0;color:#c9bfe6;font-size:14.5px}
.spl .spl-more{display:grid;grid-template-rows:0fr;visibility:hidden;transition:grid-template-rows .45s ease,visibility 0s .45s}
.spl .spl-more.open{grid-template-rows:1fr;visibility:visible;transition:grid-template-rows .45s ease}
.spl .spl-in{overflow:hidden;min-height:0}
.spl .spl-tg{all:unset;box-sizing:border-box;cursor:pointer;display:flex;justify-content:center;align-items:center;gap:8px;width:100%;margin-top:12px;padding:11px 14px;border-radius:999px;border:2px solid #22e1ff;color:#f3eefe;font:italic 800 15px Montserrat,sans-serif;text-align:center}
.spl .spl-tg:hover,.spl .spl-tg:focus-visible{background:#22e1ff22}
.spl .spl-tg:focus-visible{outline:3px solid #ffd23f;outline-offset:2px}
@media(prefers-reduced-motion:reduce){.spl .spl-more{transition:none}}
.spl .spl-h{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:4px 12px;margin-bottom:10px}
.spl .spl-n{color:#c9bfe6;font-size:14px}
.spl table{width:100%;border-collapse:collapse;font-size:15px;margin:0 0 14px}
.spl th{text-align:left;font-weight:500;color:#c9bfe6;padding:6px 6px 6px 0}
.spl td{text-align:right;padding:6px 0;white-space:nowrap;font-variant-numeric:tabular-nums}
.spl td b{color:#ffd23f;font-family:Montserrat,sans-serif;font-style:italic;font-weight:900}
.spl tr+tr th,.spl tr+tr td{border-top:1px solid #3a2470}
.spl .spl-k{display:flex;align-items:center;gap:8px;margin:0 0 14px;font-size:14px;line-height:1.35;color:#c9bfe6}
.spl .spl-k b{flex:none;font:italic 900 15px Montserrat,sans-serif;color:#22e1ff;letter-spacing:.12em}
.spl .spl-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(86px,1fr));gap:12px 8px}
.spl .spl-m{all:unset;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;font-size:12.5px;line-height:1.25;color:#f3eefe;padding:6px 2px;border-radius:12px}
.spl .spl-m:focus-visible{outline:3px solid #ffd23f}
.spl .spl-m .spl-md{width:46px;height:46px;font-size:16px}
.spl .spl-m .spl-md::before,.spl .spl-m .spl-md::after{top:37px;width:12px;height:15px}
.spl .spl-m.no{color:#8f84b3}
.spl .spl-m.no .spl-md{background:#2a1a55;color:#6d5f9b;box-shadow:inset 0 0 0 2px #3a2470}
.spl .spl-m.no .spl-md::before,.spl .spl-m.no .spl-md::after{background:#3a2470}
.spl .spl-say{min-height:2.6em;margin:12px 0 0;color:#c9bfe6;font-size:14.5px}
.spl .spl-say strong{color:#fff}
.spl-fika{margin:12px 0 0;padding:10px 12px 11px;border-radius:14px;background:#fff6e4;color:#33205c;text-align:center;font-family:Jost,system-ui,sans-serif}
.spl-fika p{margin:0;font-size:14px;line-height:1.35}
.spl-fika .h{font:italic 900 12.5px Montserrat,sans-serif;letter-spacing:.05em;text-transform:uppercase;color:#6b2a10}
.spl-fika ol{list-style:none;display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;margin:8px auto 7px;padding:0;max-width:340px}
.spl-fika li{position:relative;display:grid;justify-items:center;gap:2px;font-size:12px;font-weight:600}
.spl-fika i{font-style:normal;display:grid;place-items:center;width:min(100%,38px);aspect-ratio:1;border-radius:50%;border:2px dashed #b79a72;font-size:18px;line-height:1}
.spl-fika .fk-on i{border:2px solid #6b2a10;background:#f6c98a}
.spl-fika .fk-now i{box-shadow:0 0 0 3px #ff2d9c}
.spl-fika .fk-kl i{font-size:10px;color:#6b2a10}
.spl-streak{margin:8px 0 0;font-size:14px;color:#c9bfe6}
.spl-streak b{color:#ffd23f}
.spl-vh{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
@media(prefers-reduced-motion:reduce){.spl-pop,.spl-pop .spl-md{transition:none;animation:none}.spl-cf{display:none}}`;
  function css() { if (document.getElementById('spl-css')) return; const s = document.createElement('style'); s.id = 'spl-css'; s.textContent = CSS; document.head.appendChild(s); }
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // The pops wait for the visitor's first tap (so the jingle can be heard) and never cover a game that is being played.
  const q = []; let busy = false, held = 0, awake = false, wt = 0;
  function wake() { if (awake) return; awake = true; clearTimeout(wt); setTimeout(go, 450); }
  ['pointerdown', 'keydown'].forEach(ev => addEventListener(ev, wake, { capture: true, passive: true }));
  function hold(v) { held = Math.max(0, held + (v ? 1 : -1)); if (!held) setTimeout(go, 350); }
  function go() { if (!busy && !held && awake && q.length) next(); }
  function pop(kicker, title, line, glyph) { q.push([kicker, title, line, glyph]); if (!awake && !wt) wt = setTimeout(wake, 5000); go(); }
  function next() {
    const it = held ? null : q.shift(); if (!it) { busy = false; return; }
    busy = true; css();
    const [k, t, l, g] = it;
    const el = document.createElement('div'); el.className = 'spl-pop'; el.setAttribute('role', 'status');
    el.innerHTML = `${g != null ? `<span class="spl-md" aria-hidden="true">${esc(g)}</span>` : ''}<span><b>${esc(k)}</b><strong>${esc(t)}</strong>${esc(l)}</span>`;
    document.body.appendChild(el);
    if (window.SPSound) SPSound.play(g != null ? 'medal' : 'chime');
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('on')));
    if (g != null && !matchMedia('(prefers-reduced-motion: reduce)').matches) confetti(el);
    setTimeout(() => { el.classList.remove('on'); setTimeout(() => { el.remove(); next(); }, 400); }, g != null ? 4800 : 4000);
  }
  function confetti(el) {
    const r = el.getBoundingClientRect(), cols = ['#ffd23f', '#ff2d9c', '#22e1ff', '#e6e9f2', '#9aa3b8'];
    for (let i = 0; i < 26; i++) {
      const c = document.createElement('i'); c.className = 'spl-cf';
      c.style.left = (r.left + 30) + 'px'; c.style.top = (r.top + 30) + 'px'; c.style.background = cols[i % cols.length];
      const a = Math.PI * (1 + Math.random()), d = 60 + Math.random() * 120;
      c.style.setProperty('--dx', Math.cos(a) * d + 'px'); c.style.setProperty('--dy', (Math.sin(a) * d - 30) + 'px');
      document.body.appendChild(c); setTimeout(() => c.remove(), 1700);
    }
  }

  // ---- Medals and streaks
  function award(id, d) {
    const own = !d; d = d || load();
    if (!BY[id] || d.b[id]) return false;
    d.b[id] = today();
    if (own) save(d);
    const m = BY[id];
    pop(L('New medal from the Institute', 'Ny utmärkelse från Institutet'), L(m[2], m[4]), L(m[3], m[5]), m[1]);
    changed();
    return true;
  }
  // date: usually today. A round begun before midnight and finished after it counts for the day it belongs to.
  function bump(d, kind, date) {
    const st = d.s[kind] || { cur: 0, best: 0, last: '' };
    const t = date || today();
    if (st.last >= t) return { st, fresh: false };
    const kept = !!st.last && !missed(d, st.last, t).length;
    const broke = st.last && !kept && st.cur >= 2 ? st.cur : 0;
    st.cur = kept ? st.cur + 1 : 1;
    st.best = Math.max(st.best || 0, st.cur);
    st.last = t;
    d.s[kind] = st;
    return { st, fresh: true, broke };
  }
  // Klämdagar. Spend spare days on the gap since last time, but only to save a streak worth saving (three days or more).
  function squeeze(d) {
    const t = today(); let cover = [];
    ['visit', 'round', 'care'].forEach(k => { const st = d.s[k]; if (!st || st.cur < 3 || st.last >= t) return; const m = missed(d, st.last, t); if (m.length && m.length <= d.kn && m.length > cover.length) cover = m; });
    if (!cover.length) return 0;
    d.kn -= cover.length; d.kd = d.kd || {}; cover.forEach(k => { d.kd[k] = 1; });
    Object.keys(d.kd).sort().slice(0, -40).forEach(k => delete d.kd[k]);
    return cover.length;
  }
  function mark(kind, info) {
    info = info || {};
    const d = load();
    const res = bump(d, kind, info.date);
    if (kind !== 'visit' && kind !== 'care' && !d.played.includes(kind)) d.played.push(kind);
    save(d);
    if (res.fresh && res.broke && kind !== 'visit') pop(L('The Institute notes', 'Institutet noterar'), L(NAME[kind][0], NAME[kind][1]),
      L(`Your streak of ${days(res.broke)} has ended. It has been filed under "nearly". A new one starts today.`, `Din svit på ${days(res.broke)} är bruten. Den har arkiverats under "nästan". En ny börjar i dag.`));
    if (STREAK[kind]) STREAK[kind].forEach(n => { if (res.st.cur >= n) award(PRE[kind] + n); });
    if (kind === 'round') { award('r1'); if (info.secs && info.secs < 60) award('rfast'); if (info.secs && info.secs < 30) award('rflash'); const n = new Date(); if (info.secs === 192 || (n.getHours() === 3 && n.getMinutes() === 12)) award('r312'); }
    if (kind === 'round' && week().every(w => w.on)) award('fika');
    if (kind === 'care') award('c1');
    if (kind === 'catch') { if (info.score >= 50) award('catch50'); if (info.score >= 150) award('catch150'); }
    if (kind === 'shell') { if (info.run >= 5) award('shell5'); if (info.run >= 10) award('shell10'); }
    if (kind === 'quiz' && info.score >= 8) award('quiz8');
    if (['round', 'catch', 'shell', 'quiz'].every(k => load().played.includes(k))) award('allround');
    changed();
    return res;
  }

  function init(opt) {
    SV = !!(opt && opt.sv); css();
    const d = load(), first = !d.s.visit;
    if (typeof d.kn !== 'number') d.kn = 1;                  // everybody starts with one klämdag
    // Rounds solved before the records began still count: rebuild the round streak from the saved daily times.
    let back = null;
    if (!d.s.round) {
      let rec = {}; try { rec = JSON.parse(localStorage.getItem('sp-round') || '{}') || {}; } catch (e) {}
      const ds = Object.keys(rec).filter(k => /^\d{4}-\d{2}-\d{2}$/.test(k)).sort();
      if (ds.length) {
        const dayn = k => { const [y, m, dd] = k.split('-').map(Number); return Math.round(new Date(y, m - 1, dd) / 864e5); };
        let best = 1, run = 1; for (let i = 1; i < ds.length; i++) { run = dayn(ds[i]) - dayn(ds[i - 1]) === 1 ? run + 1 : 1; best = Math.max(best, run); }
        d.s.round = { cur: run, best, last: ds[ds.length - 1] }; if (!d.played.includes('round')) d.played.push('round');
        back = { run, fast: Math.min(...ds.map(k => rec[k])) };
      }
    }
    const res = greet(d, first);
    if (back) { award('r1'); if (back.fast < 60) award('rfast'); if (back.fast < 30) award('rflash'); STREAK.round.forEach(n => { if (live(d.s.round) >= n) award('r' + n); }); }
    fill(document); watch();
    return res;
  }
  // Count today's visit and say hello. Runs when the page opens, and again if the date changes while it is open.
  let seen = '';
  function greet(d, first) {
    seen = today();
    const isNew = !d.s.visit || d.s.visit.last < seen, spent = isNew ? squeeze(d) : 0;
    const res = bump(d, 'visit');
    if (res.fresh) { d.kv = (d.kv || 0) + 1; if (d.kn >= 2) d.kv = 0; else if (d.kv >= 7) { d.kn++; d.kv = 0; } }
    save(d);
    if (res.fresh) {
      if (first) award('welcome');
      else if (spent) pop(L('Klämdag', 'Klämdag'), L('Your streak is safe', 'Din svit är räddad'), spent === 1
        ? L('You missed a day. The Institute has declared it a klämdag. Nobody will mention it.', 'Du missade en dag. Institutet har gjort den till klämdag. Ingen kommer att nämna det.')
        : L('You missed two days. The Institute has declared them both klämdagar. Nobody will mention it.', 'Du missade två dagar. Institutet har gjort båda till klämdagar. Ingen kommer att nämna det.'));
      else if (res.st.cur >= 2) pop(L('The Institute acknowledges your return', 'Institutet bekräftar ditt återbesök'), L(`Day ${res.st.cur} in a row`, `Dag ${res.st.cur} i rad`),
        L('Your attendance has been recorded. The rooster pretended not to notice.', 'Din närvaro har noterats. Tuppen låtsades inte märka något.'));
      else pop(L('Welcome back', 'Välkommen tillbaka'), L('The Institute kept your seat', 'Institutet höll din plats'),
        L('The rooster pretended not to notice you were gone.', 'Tuppen låtsades inte märka att du var borta.'));
      STREAK.visit.forEach(n => { if (res.st.cur >= n) award('v' + n); });
      if (spent) award('klam');
    }
    season();
    return res;
  }
  // One medal for each of the big days in the Swedish year.
  function season() {
    const n = new Date(), m = n.getMonth() + 1, dd = n.getDate(), md = m * 100 + dd, D = window.SPDays;
    const is = { 325: 'vaffel', 430: 'valborg', 512: 'klackt', 606: 'spdag', 1004: 'bulle', 1213: 'lucia', 1224: 'xmas', 1225: 'xmas', 1226: 'xmas' }[md];
    if (is) award(is);
    if (m === 8) award('krafta');
    if (!D) return;
    const day = D.info(n).days.map(x => x.id), ms = D.midsummer(n.getFullYear());
    if (day.includes('semla')) award('semla');
    if ([0, 1, 2].some(i => D.ymd(D.plus(ms, i)) === today())) award('midsommar');
  }
  // The app is often left open overnight. When the date changes, count the visit and tell the page.
  function watch() {
    const look = () => {
      if (document.hidden || today() === seen) return;
      if (window.SPRound && SPRound.busy && SPRound.busy()) return;   // let the rooster finish first
      greet(load(), false); changed();
      try { window.dispatchEvent(new CustomEvent('sp-newday')); } catch (e) {}
    };
    setInterval(look, 30000);
    document.addEventListener('visibilitychange', look); addEventListener('focus', look); addEventListener('pageshow', look);
  }

  function line(kind) {
    const st = load().s[kind], n = live(st);
    if (!st || !st.best) return '';
    return n ? L(`Streak: ${days(n)} in a row · Best: ${days(st.best)}`, `I rad: ${days(n)} · Bäst: ${days(st.best)}`)
      : L(`No streak today yet · Best: ${days(st.best)}`, `Ingen svit i dag än · Bäst: ${days(st.best)}`);
  }
  // The week's fika card: one stamp for every day the round has been walked, Monday to Sunday.
  function week() {
    const a = jget('sp-round'), x = jget('sp-round-x'), kd = load().kd || {}, t = today(), wd = (new Date().getDay() + 6) % 7;
    return Array.from({ length: 7 }, (_, i) => { const k = shift(t, i - wd); return { k, on: !!(a[k] || (x[k] && x[k].c)), klam: !!kd[k], now: k === t, past: k < t }; });
  }
  function fika(el) {
    const w = week(), n = w.filter(d => d.on).length, no = window.SPDays ? ' ' + SPDays.week(new Date()) : '';
    const ab = SV ? ['M', 'T', 'O', 'T', 'F', 'L', 'S'] : ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
    const full = i => { const [y, m, d] = w[i].k.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString(SV ? 'sv-SE' : 'en-AU', { weekday: 'long' }); };
    const st = d => d.on ? L('stamped', 'stämplad') : d.klam ? 'klämdag' : d.now ? L('today, not stamped yet', 'i dag, inte stämplad än') : d.past ? L('no stamp', 'ingen stämpel') : L('still to come', 'kommer');
    const say = n === 7 ? L('Seven of seven. You have earned a free coffee. It is not valid anywhere.', 'Sju av sju. Du har tjänat ihop en gratis kaffe. Den gäller ingenstans.')
      : n >= 4 ? L(`${n} of 7. It is beginning to look like something.`, `${n} av 7. Nu börjar det likna något.`)
      : n ? L(`${n} of 7. The Institute does not applaud beginnings. But it has seen this one.`, `${n} av 7. Institutet applåderar inte en början. Men det har sett den.`)
      : L('One stamp for every round. The card is empty, and the rooster has said nothing.', 'En stämpel per runda. Kortet är tomt och tuppen har inte sagt något.');
    el.classList.add('spl-fika');
    el.innerHTML = `<p class="h">${esc(L("This week's fika card", 'Veckans fikakort') + (no ? L(' · week', ' · vecka') + no : ''))}</p>
<ol>${w.map((d, i) => `<li class="${d.on ? 'fk-on' : d.klam ? 'fk-kl' : ''}${d.now ? ' fk-now' : ''}"><span class="spl-vh">${esc(full(i) + ': ' + st(d))}</span><i aria-hidden="true">${d.on ? '☕' : d.klam ? L('off', 'ledig') : ''}</i><span aria-hidden="true">${ab[i]}</span></li>`).join('')}</ol><p>${esc(say)}</p>`;
  }
  function fill(root) {
    css();
    (root || document).querySelectorAll('[data-streak]').forEach(e => { const t = line(e.dataset.streak); e.textContent = t; e.hidden = !t; });
    (root || document).querySelectorAll('[data-fika]').forEach(fika);
  }
  const shelves = new Set();
  function changed() { fill(document); shelves.forEach(draw); try { window.dispatchEvent(new CustomEvent('sp-loyal')); } catch (e) {} }
  const done = kind => { const st = load().s[kind]; return !!(st && st.last >= today()); };
  // Today's Rooster's Round, for the cards that invite people back: {done, secs (0 when walked without the clock), streak: days in a row}
  function roundToday() {
    const secs = jget('sp-round')[today()] || 0, x = jget('sp-round-x')[today()];
    return { done: !!(secs || (x && x.c)), secs, streak: live(load().s.round) };
  }
  function roundLine() {
    const r = roundToday(), f = x => `${Math.floor(x / 60)}:${String(x % 60).padStart(2, '0')}`;
    const st = r.streak >= 2 ? L(` Streak: ${days(r.streak)} in a row.`, ` I rad: ${days(r.streak)}.`) : '';
    if (r.done && !r.secs) return L('Walked today, without a clock. The rooster thanks you, silently.', 'Klar i dag, utan klocka. Tuppen tackar dig, tyst.') + st;
    if (r.done) return L(`Done today in ${f(r.secs)}. The rooster thanks you, silently.`, `Klar i dag på ${f(r.secs)}. Tuppen tackar dig, tyst.`) + st;
    if (r.streak >= 2) return L(`Not walked yet today. Keep your ${days(r.streak)} in a row going.`, `Du har inte gått den i dag än. Håll i gång sviten: ${days(r.streak)} i rad.`);
    if (r.streak === 1) return L('You walked it yesterday. Walk it today to start a streak.', 'Du gick den i går. Gå den i dag för att starta en svit.');
    return L('A new round is waiting. Same for everyone, every day.', 'En ny runda väntar. Samma för alla, varje dag.');
  }
  const OPEN = 'sp-loyal-open';
  const isOpen = () => { try { return localStorage.getItem(OPEN) === '1'; } catch (e) { return false; } };
  function medal(m, h, cls) {
    return `<button type="button" class="spl-m${h ? '' : ' no'}${cls || ''}" data-m="${m[0]}" aria-label="${esc(h ? L(m[2], m[4]) : L('Not yet', 'Inte än') + '. ' + L(m[6], m[7]))}"><span class="spl-md" aria-hidden="true">${esc(h ? m[1] : '?')}</span>${esc(h ? L(m[2], m[4]) : L('Not yet', 'Inte än'))}</button>`;
  }
  function draw(el) {
    const d = load(), got = M.filter(m => d.b[m[0]]).length, open = isOpen(), kn = typeof d.kn === 'number' ? Math.max(0, Math.min(2, d.kn)) : 1;
    // Most recent first: by date, and among the same day the one awarded last.
    const recent = Object.keys(d.b).filter(id => BY[id]).map((id, i) => [id, d.b[id], i]).sort((x, y) => y[1] < x[1] ? -1 : y[1] > x[1] ? 1 : y[2] - x[2]).slice(0, 3);
    const sum = ['round', 'care', 'visit'].map(k => `<span><b>${live(d.s[k], d)}</b> ${esc(L(['Round', 'Care', 'Visits'][['round', 'care', 'visit'].indexOf(k)], ['Runda', 'Vård', 'Besök'][['round', 'care', 'visit'].indexOf(k)]))}</span>`).join('');
    const rows = KINDS.filter(k => k === 'visit' || k === 'round' || k === 'care' || (d.s[k] && d.s[k].best)).map(k => {
      const st = d.s[k]; return `<tr><th scope="row">${esc(L(NAME[k][0], NAME[k][1]))}</th><td><b>${live(st, d)}</b> · ${esc(L('best', 'bäst'))} ${st ? st.best : 0}</td></tr>`;
    }).join('');
    el.innerHTML = `<div class="spl-top"><div class="spl-sum" aria-label="${esc(L('Days in a row', 'Dagar i rad'))}">${sum}</div><span class="spl-n">${esc(L(`${got} of ${M.length} medals`, `${got} av ${M.length} utmärkelser`))}</span></div>
<p class="spl-rl">${esc(L('Most recent', 'Senast'))}</p>
<div class="spl-g spl-recent">${recent.length ? recent.map(r => medal(BY[r[0]], r[1])).join('') : `<p class="spl-none">${esc(L('No medals yet. Walk today\'s round to earn your first.', 'Inga utmärkelser än. Gå dagens runda för att få din första.'))}</p>`}</div>
<div class="spl-more${open ? ' open' : ''}"><div class="spl-in">
<p class="spl-rl">${esc(L('Days in a row', 'Dagar i rad'))}</p>
<table>${rows}</table>
<p class="spl-k"><b aria-hidden="true">${'●'.repeat(kn)}${'○'.repeat(2 - kn)}</b><span>${esc(L(`Klämdagar: ${kn} of 2. A klämdag is a day squeezed between two days off, and one of them forgives a day you miss. You earn one for every seven visits.`, `Klämdagar: ${kn} av 2. En klämdag förlåter en dag du missar. Du får en ny för var sjunde besök.`))}</span></p>
<p class="spl-rl">${esc(L('The Swedish year', 'Det svenska året'))}</p>
<div class="spl-g">${YEAR.map(id => medal(BY[id], d.b[id])).join('')}</div>
<p class="spl-rl">${esc(L('Every other medal', 'Alla andra utmärkelser'))}</p>
<div class="spl-g">${M.filter(m => !YEAR.includes(m[0])).map(m => medal(m, d.b[m[0]])).join('')}</div>
</div></div>
<p class="spl-say" aria-live="polite">${esc(L('Tap a medal to read what it is for. Medals stay on this device.', 'Tryck på en utmärkelse för att läsa vad den gäller. Utmärkelserna stannar på den här enheten.'))}</p>
<button type="button" class="spl-tg" aria-expanded="${open}">${esc(open ? L('Show less', 'Visa mindre') : L(`Show all ${M.length} medals and streaks`, `Visa alla ${M.length} utmärkelser och sviter`))}<span aria-hidden="true">${open ? '▲' : '▼'}</span></button>`;
    el.querySelectorAll('[data-m]').forEach(b => b.addEventListener('click', () => {
      const m = BY[b.dataset.m], h = d.b[m[0]];
      el.querySelector('.spl-say').innerHTML = h
        ? `<strong>${esc(L(m[2], m[4]))}.</strong> ${esc(L(m[3], m[5]))} <small>${esc(L('Awarded', 'Tilldelad'))} ${esc(h)}</small>`
        : `<strong>${esc(L('Not earned yet', 'Inte tilldelad än'))}.</strong> ${esc(L(m[6], m[7]))}`;
    }));
    el.querySelector('.spl-tg').addEventListener('click', () => {
      const o = !isOpen(); try { localStorage.setItem(OPEN, o ? '1' : '0'); } catch (e) {}
      const mo = el.querySelector('.spl-more'), tg = el.querySelector('.spl-tg');
      mo.classList.toggle('open', o); tg.setAttribute('aria-expanded', String(o));
      tg.innerHTML = `${esc(o ? L('Show less', 'Visa mindre') : L(`Show all ${M.length} medals and streaks`, `Visa alla ${M.length} utmärkelser och sviter`))}<span aria-hidden="true">${o ? '▲' : '▼'}</span>`;
      if (!o) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });
  }
  function shelf(el) { if (!el) return; css(); el.classList.add('spl'); shelves.add(el); draw(el); }
  window.addEventListener('storage', e => { if (e.key === KEY) changed(); });
  window.SPLoyal = { init, mark, award, hold, done, shelf, fill, line, roundToday, roundLine, _all: M };
})();
