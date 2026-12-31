/* The Institute's records: daily streaks and medals. Shared by the website and the app.
   Everything is kept on this device only (localStorage 'sp-loyal'). Nothing is sent anywhere.
   SPLoyal.init({sv})           call once per page, after the page's language is known. Counts today's visit.
   SPLoyal.mark(kind, info)     something happened today: 'round' {secs, calm, date}, 'care', 'catch' {score}, 'shell' {run}, 'quiz' {score}, 'fly' {score}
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
  const KINDS = ['visit', 'round', 'care', 'fly', 'catch', 'shell', 'quiz'];
  const NAME = {
    visit: ['Visits to the Institute', 'Besök på Institutet'],
    round: ["The Rooster's Round", 'Tuppens Runda'],
    care: ['Looking after Tuppen', 'Vård av Tuppen'],
    fly: ['Low-Flying Rooster', 'Lågflygande tupp'],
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
    // The deeper care programme for Visit Tuppen.
    ['shine', '✦', 'Mirror finish', 'You polished him until he gleamed. You could see yourself in him. He could see himself in you.', 'Spegelblank', 'Du putsade honom tills han glänste. Du kunde se dig själv i honom. Han kunde se sig själv i dig.', 'Polish Tuppen until he gleams.', 'Putsa Tuppen tills han glänser.'],
    ['fav', '♥', 'Knows his favourite', 'You found the treat he likes best. He pretended it was a coincidence.', 'Känner hans favorit', 'Du hittade godiset han tycker bäst om. Han låtsades att det var en slump.', 'Find the treat Tuppen likes best.', 'Hitta godiset Tuppen tycker bäst om.'],
    ['wish', '★', 'Wish granted', 'You did what he wished for today. He will not ask again. He will hint.', 'Önskan uppfylld', 'Du gjorde det han önskade sig i dag. Han kommer inte att be igen. Han kommer att antyda.', "Grant Tuppen's wish of the day.", 'Uppfyll Tuppens önskan för dagen.'],
    ['ball', '●', 'Fetch', 'He brought the frisbee back. Nobody at the Institute has seen this before.', 'Apport', 'Han kom tillbaka med frisbeen. Ingen på Institutet har sett det förut.', 'Get Tuppen to bring the frisbee back.', 'Få Tuppen att komma tillbaka med frisbeen.'],
    ['read', '¶', 'Reading hour', 'You read him a paragraph from the Institute. He had views.', 'Läsestund', 'Du läste en paragraf från Institutet för honom. Han hade åsikter.', 'Read to Tuppen.', 'Läs för Tuppen.'],
    ['tuck', '☾', 'Lights out', 'You tucked him in with the tea towel. He was not tired. He was asleep at once.', 'Släck lampan', 'Du stoppade om honom med kökshandduken. Han var inte trött. Han somnade direkt.', 'Tuck Tuppen in at night.', 'Stoppa om Tuppen på kvällen.'],
    ['dress', '🎀', 'Dressed for the occasion', 'He wore something. Nobody mentioned it. Everybody noticed.', 'Klädd för tillfället', 'Han bar något. Ingen sa något. Alla märkte det.', "Put on something from Tuppen's wardrobe.", 'Klä Tuppen i något ur garderoben.'],
    ['makeup', '♥', 'All is forgiven', 'You came back after days away, and he forgave you. He has written it down anyway.', 'Allt är förlåtet', 'Du kom tillbaka efter flera dagar, och han förlät dig. Han har skrivit upp det ändå.', 'Come back after two days away and show him some love.', 'Kom tillbaka efter två dagar borta och visa honom lite kärlek.'],
    ['mem10', '✎', 'A shared history', 'Ten memories in his file. He reads them when you are not looking.', 'En gemensam historia', 'Tio minnen i hans akt. Han läser dem när du inte tittar.', "Collect ten memories in Tuppen's file.", 'Samla tio minnen i Tuppens akt.'],
    ['lv5', '★', 'Trusted', 'Your standing with Tuppen is Trusted. He lets you see him eat.', 'Betrodd', 'Din ställning hos Tuppen är Betrodd. Han låter dig se honom äta.', 'Reach the standing Trusted with Tuppen.', 'Nå ställningen Betrodd hos Tuppen.'],
    ['lv9', '♛', 'Fellow rooster', 'The highest standing there is. The Institute has issued you a comb. It is imaginary.', 'Medtupp', 'Den högsta ställningen som finns. Institutet har tilldelat dig en kam. Den är inbillad.', 'Reach the standing Fellow rooster with Tuppen.', 'Nå ställningen Medtupp hos Tuppen.'],

    ['f-out', '5', 'Out', 'He went out. Five gates noticed.', 'Ute', 'Han gick ut. Fem grindar märkte det.', 'Pass five gates in Low-Flying Rooster.', 'Passera fem grindar i Lågflygande tupp.'],
    ['f-chord', '♫', 'Between two chords', 'He has reached the church. Three towns are proud.', 'Mellan två ackord', 'Han har nått kyrkan. Tre orter är stolta.', 'Reach the church in Low-Flying Rooster.', 'Nå kyrkan i Lågflygande tupp.'],
    ['f-moved', '←', 'Forwarded', 'He has reached Kiruna. It has since been moved.', 'Eftersänd', 'Han har nått Kiruna. Det har flyttats sedan dess.', 'Reach Kiruna in Low-Flying Rooster.', 'Nå Kiruna i Lågflygande tupp.'],
    ['f-down', '↕', 'No down', 'He has reached space. He landed anyway.', 'Inget nedåt', 'Han har nått rymden. Han landade ändå.', 'Reach space in Low-Flying Rooster.', 'Nå rymden i Lågflygande tupp.'],
    ['f-jetty', 312, 'Some jetty', 'Nobody has asked which one. Thank you.', 'Någon brygga', 'Ingen har frågat vilken. Tack.', 'Pass 312 gates in Low-Flying Rooster.', 'Passera 312 grindar i Lågflygande tupp.'],
    ['f-lagom', '=', 'Lagom', 'Five gates in a row, through the middle. Not more.', 'Lagom', 'Fem grindar i rad, genom mitten. Inte mer.', 'Go through the middle of five gates in a row in Low-Flying Rooster.', 'Flyg genom mitten på fem grindar i rad i Lågflygande tupp.'],
    ['f-all', 24, 'Nobody is missing', 'He has met them all. They say the same about him.', 'Ingen saknas', 'Han har mött alla. De säger detsamma om honom.', 'Meet all twenty-four in Low-Flying Rooster.', 'Möt alla tjugofyra i Lågflygande tupp.'],
    ['f-notyet', '✉', 'Not yet', 'All twelve postcards. The thirteenth has been posted.', 'Inte än', 'Alla tolv vykorten. Det trettonde är postat.', 'Pick up all twelve postcards in Low-Flying Rooster.', 'Plocka upp alla tolv vykort i Lågflygande tupp.'],
    ['f-air', '≈', 'Climate', 'All thirty orders carried out. The air has been returned.', 'Klimat', 'Alla trettio order utförda. Luften är återlämnad.', 'Carry out all thirty orders from the Air Department in Low-Flying Rooster.', 'Utför alla trettio order från Luftavdelningen i Lågflygande tupp.'],
    ['f-wind', 10, 'Affected', 'Ten places have noticed. None of them has complained in writing.', 'Berörda', 'Tio platser har märkt det. Ingen har klagat skriftligt.', 'Get a reaction in all ten places in Low-Flying Rooster.', 'Få en reaktion på alla tio platser i Lågflygande tupp.'],
    // These three belong to Catch the boxes, which is retired. Whoever has them keeps them, and nobody else is shown them (GONE, below).
    ['catch50', '◆', 'Safe hands', 'Fifty heads saved in one go. The pianos have been informed.', 'Trygga händer', 'Femtio huvuden räddade på en gång. Pianona har underrättats.', 'Score 50 in Catch the boxes (app).', 'Få 50 poäng i Fånga lådorna (appen).'],
    ['catch150', '◆', 'Many heads saved', 'One hundred and fifty. The Institute has run out of boxes.', 'Många huvuden räddade', 'Hundrafemtio. Institutet har slut på lådor.', 'Score 150 in Catch the boxes (app).', 'Få 150 poäng i Fånga lådorna (appen).'],
    ['space', '★', 'Weightless', 'You caught boxes in space. Down was only a suggestion.', 'Viktlös', 'Du fångade lådor i rymden. Nedåt var bara ett förslag.', 'Get as far as space in Catch the boxes (app).', 'Kom ända till rymden i Fånga lådorna (appen).'],
    ['shell5', '◎', 'Followed the rooster', 'Five in a row. You kept your eyes on the box.', 'Följde tuppen', 'Fem i rad. Du höll blicken på lådan.', 'Get a run of 5 in Which box? (app).', 'Få en svit på 5 i Vilken låda? (appen).'],
    ['shell10', '◎', 'Eyes of a rooster', 'Ten in a row. The rooster is uneasy about this.', 'Tuppöga', 'Tio i rad. Tuppen är orolig över det här.', 'Get a run of 10 in Which box? (app).', 'Få en svit på 10 i Vilken låda? (appen).'],
    ['quiz8', '?', 'Knows the band, worryingly', 'Eight out of eight. The band would like to know how.', 'Känner bandet, oroväckande väl', 'Åtta av åtta. Bandet undrar hur.', 'Get 8 out of 8 in the band quiz (app).', 'Få 8 av 8 i bandquizet (appen).'],
    ['allround', '★', 'All-rounder', 'You have played every game. The Institute recommends a short rest, seated.', 'Mångsysslare', 'Du har spelat alla spel. Institutet rekommenderar en kort vila, sittande.', 'Play every game at least once.', 'Spela alla spel minst en gång.'],
    ['hunt', '🐓', 'Found every rooster', 'Every hidden rooster, found. They were not invited. Neither were you.', 'Hittade varje tupp', 'Varje gömd tupp, hittad. De var inte bjudna. Inte du heller.', 'Find all the hidden roosters on the website or in the app.', 'Hitta alla gömda tuppar på webbplatsen eller i appen.'],
    ['foto', '◉', 'Photographed', 'One picture, for the files. You did not blink. Nobody can prove otherwise.', 'Fotograferad', 'En bild till arkivet. Du blinkade inte. Ingen kan bevisa motsatsen.', 'Have your picture taken by the Institute, as a volunteer.', 'Låt Institutet ta en bild av dig som volontär.'],
    ['wall', '▣', 'On the wall', 'Your picture hangs in the gallery. Tuppen looked at it and nodded. It may have been a peck.', 'På väggen', 'Din bild hänger i galleriet. Tuppen tittade på den och nickade. Det kan ha varit ett pick.', 'Hand in your picture, and have it hung in the gallery.', 'Lämna in din bild och få den upphängd i galleriet.'],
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
  // The medals of the game that is not there: today Catch the boxes, or the flying ones if fly.js brings the old game back. They are shown only to those who have them, and count only for them.
  const CATCH = ['catch50', 'catch150', 'space'], old = () => !!(window.SPFly && SPFly.old), gone = id => old() ? /^f-/.test(id) : CATCH.includes(id), shown = d => M.filter(m => d.b[m[0]] || !gone(m[0]));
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
.spl-pop.on{transform:none;opacity:1;pointer-events:auto;cursor:pointer}
.spl-pop .x{flex:none;align-self:flex-start;width:44px;height:44px;margin:-10px -14px -10px -8px;padding:0;border:0;background:none;color:#f3eefe;font:400 24px/1 Jost,system-ui,sans-serif;cursor:pointer}
.spl-pop .x:focus-visible{outline:3px solid #22e1ff;outline-offset:-4px;border-radius:12px}
.spl-pop b{display:block;font:italic 900 15px Montserrat,sans-serif;color:#ffd23f;letter-spacing:.02em;text-transform:uppercase;font-size:12px}
.spl-pop strong{display:block;font:italic 900 17px Montserrat,sans-serif;color:#fff;margin:1px 0 2px}
.spl-md{--z:54px;flex:none;position:relative;display:block;width:var(--z);height:var(--z);margin-bottom:calc(var(--z)*.2);isolation:isolate}
.spl-md svg{position:absolute;left:0;top:0;width:100%;height:128%;overflow:visible}
.spl-md .b{filter:drop-shadow(0 3px 4px #0009)}
.spl-md .q{font:italic 900 36px Montserrat,sans-serif;text-anchor:middle}
.spl-md .ry{position:absolute;inset:-26%;z-index:-1;border-radius:50%;background:repeating-conic-gradient(var(--c0) 0 7deg,transparent 11deg 26deg,var(--c0) 30deg);-webkit-mask:radial-gradient(closest-side,#000 45%,transparent);mask:radial-gradient(closest-side,#000 45%,transparent);opacity:.6}
.spl-md .gl{position:absolute;inset:5%;border-radius:50%;overflow:hidden}
.spl-md .gl i{position:absolute;inset:-20% 0;background:linear-gradient(90deg,transparent 32%,#fff6 44%,#fffd 50%,#fff6 56%,transparent 68%);transform:translateX(-120%) rotate(22deg)}
.spl-md.off .gl i{opacity:.16}
.spl-md .l1,.spl-md .l2{opacity:.25}
.spl-md .sp{position:absolute;width:26%;height:26%;background:#fff;clip-path:polygon(50% 0,57% 43%,100% 50%,57% 57%,50% 100%,43% 57%,0 50%,43% 43%);opacity:0;transform:scale(0)}
.spl-md .s1{left:-6%;top:6%}.spl-md .s2{right:-8%;top:30%;width:20%;height:20%}.spl-md .s3{left:16%;bottom:-2%;width:17%;height:17%}
.spl-md.holo .b{animation:splhue 5s ease-in-out infinite alternate paused}
.spl-md .ry{animation:splturn 14s linear infinite paused}
.spl-md .l1{animation:spllit 1.6s ease-in-out var(--d,0s) infinite paused}
.spl-md .l2{animation:spllit 1.6s ease-in-out calc(var(--d,0s) - .8s) infinite paused}
.spl-md .gl i{animation:splglint 5s ease-in-out var(--d,0s) infinite paused}
.spl-md .sp{animation:splstar 3.6s ease-in-out var(--d,0s) infinite paused}
.spl-md .s2{animation-delay:calc(var(--d,0s) - 1.3s)}.spl-md .s3{animation-delay:calc(var(--d,0s) - 2.4s)}
.spl-md.go .b,.spl-md.go .ry,.spl-md.go .l1,.spl-md.go .l2,.spl-md.go .gl i,.spl-md.go .sp{animation-play-state:running}
@keyframes splturn{to{transform:rotate(360deg)}}
@keyframes spllit{0%,100%{opacity:.1}50%{opacity:1}}
@keyframes splglint{0%,55%{transform:translateX(-120%) rotate(22deg)}85%,100%{transform:translateX(120%) rotate(22deg)}}
@keyframes splstar{0%,60%,100%{opacity:0;transform:scale(0) rotate(0)}80%{opacity:1;transform:scale(1) rotate(45deg)}}
@keyframes splhue{0%{filter:drop-shadow(0 3px 4px #0009) hue-rotate(-35deg)}100%{filter:drop-shadow(0 3px 4px #0009) hue-rotate(35deg)}}
.spl-pop .spl-md{--z:62px;animation:splspin 1s ease-out}
.spl-box{border:0;padding:16px;margin:auto;background:none;color:#f3eefe;max-width:min(94vw,380px);width:100%;overflow:visible;touch-action:none;font:16px/1.45 Jost,system-ui,sans-serif}
.spl-box::backdrop{background:#08021aea}
.spl-bx{text-align:center}
.spl-sg{perspective:700px;display:grid;place-items:center;padding:44px 0 26px}
.spl-st{transition:transform .25s ease-out;transform-style:preserve-3d}
.spl-box .spl-md{--z:190px}
.spl-box[open] .spl-md{animation:splspin 1.1s cubic-bezier(.2,.8,.3,1)}
.spl-box h4{margin:0 0 6px;font:italic 900 24px/1.15 Montserrat,sans-serif;color:#fff}
.spl-box p{margin:0 0 6px;color:#e2daf7}
.spl-box small{color:#ffd23f;font-size:14px}
.spl-box .spl-x{display:block;margin:20px auto 0;padding:11px 30px;border-radius:999px;border:2px solid #22e1ff;background:#1b0c40;color:#fff;font:italic 800 16px Montserrat,sans-serif;cursor:pointer}
.spl-box .spl-x:focus-visible{outline:3px solid #ffd23f;outline-offset:2px}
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
.spl .spl-in{margin:0 -18px;padding:0 18px;overflow:hidden;min-height:0}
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
.spl .spl-g{padding-top:10px;display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:20px 8px}
.spl .spl-m{all:unset;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;font-size:12.5px;line-height:1.25;color:#f3eefe;padding:6px 2px;border-radius:12px}
.spl .spl-m:focus-visible{outline:3px solid #ffd23f}
.spl .spl-m .spl-md{--z:min(74px,19vw);transition:transform .2s}
.spl .spl-recent .spl-md{--z:min(84px,21vw)}
.spl .spl-m:hover .spl-md{transform:scale(1.07)}
.spl .spl-m:active .spl-md{transform:scale(.93)}
.spl .spl-m.no{color:#8f84b3}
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
@media(prefers-reduced-motion:reduce){.spl-pop,.spl-pop .spl-md{transition:none;animation:none}.spl-cf{display:none}.spl-md *,.spl-box[open] .spl-md{animation:none!important}.spl-md .l1,.spl-md .l2{opacity:.8}}`;
  function css() { if (document.getElementById('spl-css')) return; const s = document.createElement('style'); s.id = 'spl-css'; s.textContent = CSS; document.head.appendChild(s);
    const v = document.createElement('div'); v.setAttribute('aria-hidden', 'true'); v.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden'; v.innerHTML = `<svg width="0" height="0"><defs>${DEFS()}</defs></svg>`; document.body.appendChild(v); }
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // The pops wait for the visitor's first tap (so the jingle can be heard) and never cover a game that is being played.
  const q = []; let busy = false, held = 0, awake = false, wt = 0;
  function wake() { if (awake) return; awake = true; clearTimeout(wt); setTimeout(go, 450); }
  ['pointerdown', 'keydown'].forEach(ev => addEventListener(ev, wake, { capture: true, passive: true }));
  function hold(v) { held = Math.max(0, held + (v ? 1 : -1)); if (!held) setTimeout(go, 350); }
  function go() { if (!busy && !held && awake && q.length && !document.hidden) next(); }       // nobody is given a medal behind their back
  document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(go, 600); });
  function pop(kicker, title, line, id) { q.push([kicker, title, line, id]); if (!awake && !wt) wt = setTimeout(wake, 5000); go(); }
  function next() {
    const it = held || document.hidden ? null : q.shift(); if (!it) { busy = false; return; }
    busy = true; css();
    const [k, t, l, g] = it;
    const el = document.createElement('div'); el.className = 'spl-pop'; el.setAttribute('role', 'status');
    el.innerHTML = `${g != null ? `${disc(g, 1)}` : ''}<span><b>${esc(k)}</b><strong>${esc(t)}</strong>${esc(l)}</span><button type="button" class="x" aria-label="${L('Close', 'Stäng')}">×</button>`;
    document.body.appendChild(el); el.querySelectorAll('.spl-md').forEach(m => m.classList.add('go'));
    if (window.SPSound) SPSound.play(g != null ? 'medal' : 'chime');
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('on')));
    if (g != null && !matchMedia('(prefers-reduced-motion: reduce)').matches) confetti(el);
    // It goes by itself, or at a tap. It lies over the page, so the tap must stop here and not press what is under it.
    let gone = false; const away = () => { if (gone) return; gone = true; clearTimeout(tm); el.classList.remove('on'); setTimeout(() => { el.remove(); next(); }, 400); }, tm = setTimeout(away, q.length ? 2600 : g != null ? 4800 : 4000); el.addEventListener('click', e => { e.stopPropagation(); away(); });       // several in a row: nobody has all day
  }
  function confetti(el, into) {
    const r = el.getBoundingClientRect(), mid = into ? r.width / 2 : 30, far = into ? 2 : 1, cols = ['#ffd23f', '#ff2d9c', '#22e1ff', '#e6e9f2', '#9aa3b8'];
    for (let i = 0; i < 26; i++) {
      const c = document.createElement('i'); c.className = 'spl-cf';
      c.style.left = (r.left + mid) + 'px'; c.style.top = (r.top + mid) + 'px'; c.style.background = cols[i % cols.length];
      const a = Math.PI * (1 + Math.random()), d = (60 + Math.random() * 120) * far;
      c.style.setProperty('--dx', Math.cos(a) * d + 'px'); c.style.setProperty('--dy', (Math.sin(a) * d - 30) + 'px');
      (into || document.body).appendChild(c); setTimeout(() => c.remove(), 1700);
    }
  }

  // ---- The medals themselves: drawn here, so they look the same on every phone.
  // [shape, metal, enamel colour, picture]. Pictures sit in a 40 x 40 square around 0,0. A number or letter is set as type.
  const ART = {
    welcome: ['round', 'silver', 'pink', 'tick'], v3: ['round', 'bronze', 'blue'], v7: ['hex', 'silver', 'blue'], v30: ['burst', 'gold', 'blue'], v100: ['star', 'holo', 'blue'],
    r1: ['round', 'bronze', 'pink', 'tick'], rfast: ['gear', 'silver', 'cyan', 'watch'], rflash: ['burst', 'gold', 'violet', 'bolt'], r3: ['round', 'bronze', 'pink'], r7: ['hex', 'silver', 'pink'], r14: ['flower', 'silver', 'violet'], r30: ['burst', 'gold', 'pink'], r100: ['star', 'holo', 'pink'],
    shine: ['burst', 'silver', 'cyan', 'spark'], fav: ['flower', 'gold', 'red', 'bun'], wish: ['round', 'silver', 'violet', 'think'], ball: ['round', 'silver', 'blue', 'ball'], read: ['hex', 'bronze', 'brown', 'scroll'], tuck: ['round', 'silver', 'night', 'moon'], dress: ['flower', 'silver', 'pink', 'bow'], makeup: ['hex', 'gold', 'red', 'heart'], mem10: ['hex', 'silver', 'violet', 'book'], lv5: ['burst', 'gold', 'violet', 'star'], lv9: ['star', 'holo', 'orange', 'crown'],
    c1: ['flower', 'silver', 'red', 'heart'], cA: ['burst', 'gold', 'green'], c3: ['round', 'bronze', 'green'], c7: ['hex', 'silver', 'green'], c14: ['flower', 'silver', 'blue'], c30: ['burst', 'gold', 'green'], c100: ['star', 'holo', 'green'],
    'f-out': ['round', 'bronze', 'violet'], 'f-chord': ['hex', 'silver', 'violet', 'organ'], 'f-moved': ['flower', 'silver', 'cyan', 'wheels'], 'f-down': ['burst', 'gold', 'night', 'planet'], 'f-jetty': ['star', 'holo', 'cyan'], 'f-lagom': ['round', 'gold', 'green', 'lagom'], 'f-all': ['burst', 'gold', 'orange'], 'f-notyet': ['hex', 'gold', 'blue', 'letter'], 'f-air': ['burst', 'silver', 'green'], 'f-wind': ['flower', 'gold', 'green'],
    catch50: ['hex', 'silver', 'orange', 'box'], catch150: ['burst', 'gold', 'red', 'box'], space: ['star', 'holo', 'night', 'planet'], shell5: ['round', 'silver', 'violet', 'eye'], shell10: ['burst', 'gold', 'cyan', 'eye'], quiz8: ['flower', 'gold', 'violet'], allround: ['star', 'holo', 'violet', 'star'], hunt: ['burst', 'gold', 'red', 'cock'], foto: ['round', 'silver', 'cyan', 'camera'], wall: ['burst', 'gold', 'pink', 'frame'],
    fika: ['flower', 'gold', 'brown', 'cup'], klam: ['hex', 'silver', 'green', 'sofa'], name: ['flower', 'gold', 'pink', 'cake'], r312: ['gear', 'holo', 'night', 'alarm'],
    semla: ['flower', 'silver', 'brown', 'semla'], vaffel: ['flower', 'gold', 'red', 'waffle'], valborg: ['burst', 'gold', 'night', 'flame'], klackt: ['burst', 'gold', 'green', 'chick'], spdag: ['star', 'holo', 'pink', 'crown'], midsommar: ['flower', 'gold', 'blue', 'frog'], krafta: ['gear', 'gold', 'blue', 'cray'], bulle: ['flower', 'gold', 'orange', 'bun'], lucia: ['burst', 'gold', 'red', 'candles'], xmas: ['hex', 'silver', 'cyan', 'flake']
  };
  const INK = { pink: ['#ff8fd0', '#ff1f93', '#8a0050'], cyan: ['#a8f7ff', '#0fc4e6', '#045a80'], blue: ['#9cc4ff', '#2f6bff', '#142a9c'], violet: ['#d9b0ff', '#8d3bff', '#3b0f96'], red: ['#ff9d94', '#f5283c', '#86001f'], green: ['#a6ffcf', '#0fbf74', '#045240'], orange: ['#ffd79a', '#ff8412', '#983000'], brown: ['#e8b98c', '#a3552a', '#4a1d0c'], night: ['#8f8cff', '#3a2bb0', '#120a4a'] };
  const METAL = { bronze: ['#ffe3c4', '#e08a4c', '#8a3f17', '#ffc392', '#6b2c0e'], silver: ['#ffffff', '#c3cbe0', '#6f7a99', '#f6f8ff', '#59627f'], gold: ['#fffbd6', '#ffd23f', '#c47a00', '#fff0a0', '#8f5200'], holo: ['#ff8fd6', '#ffe27a', '#6ff5e0', '#7aa8ff', '#d07bff'] };
  const W = 'fill="#fff"', LN = 'fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round"';
  const flakeArm = '<path d="M0 0V-18M-5 -15 0 -10 5 -15M-4 -7.5 0 -4 4 -7.5"/>';
  const PIC = {
    tick: `<path ${LN} stroke-width="7.5" d="M-14 1 -4 11 14 -10"/>`,
    watch: `<path ${LN} stroke-width="4" d="M-4 -18H4M0 -17V-12M12 -10 15 -13"/><circle cy="3" r="14" ${W}/><circle cy="3" r="10" fill="#0b3558"/><path ${LN} stroke-width="3" d="M0 3 5 -3"/><path d="M0 3V-7A10 10 0 0 1 10 3Z" fill="#ffd23f"/>`,
    bolt: `<path d="M5 -20 -13 4H-2L-6 20 13 -5H2Z" fill="#ffe14d" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>`,
    heart: `<path d="M0 17C-28 -1 -15 -18 -5 -14 -2 -13 0 -9 0 -9S2 -13 5 -14C15 -18 28 -1 0 17Z" ${W}/><path d="M-11 -4C-11 -8 -8 -10 -6 -9.5" fill="none" stroke="#ff7ab0" stroke-width="3" stroke-linecap="round"/>`,
    box: `<path d="M0 -17 16 -9 0 -1 -16 -9Z" fill="#fff"/><path d="M-16 -9 0 -1V18L-16 9Z" fill="#c9d2e8"/><path d="M16 -9 0 -1V18L16 9Z" fill="#8d98b8"/><circle cx="-11" cy="3" r="2" fill="#1b0c40"/><circle cx="-5" cy="6" r="2" fill="#1b0c40"/><path d="M-8 -13 8 -5" stroke="#8d98b8" stroke-width="2"/>`,
    organ: `<path d="M-17 15V-4h6V15zM-9 15V-11h6V15zM11 15V-4h6V15z" ${W}/><path d="M7 15V-11H1V15" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="3 3"/><path ${LN} stroke-width="4" d="M-18 17H18"/>`,
    wheels: `<path d="M-15 -4 0 -17 15 -4V9H-15Z" ${W}/><path d="M-9 -1H-2V9H-9ZM4 -1H10V5H4Z" fill="#c4106c"/><circle cx="-9" cy="13" r="5" fill="#1b0c40" stroke="#fff" stroke-width="2.5"/><circle cx="9" cy="13" r="5" fill="#1b0c40" stroke="#fff" stroke-width="2.5"/>`,
    lagom: `<path d="M-17 -13H17V-6H-17ZM-17 6H17V13H-17Z" ${W}/><path d="M-11 0H11" stroke="#ffd23f" stroke-width="4" stroke-linecap="round" stroke-dasharray=".1 7.3"/>`,
    letter: `<path d="M-18 -12H18V12H-18Z" ${W}/><path d="M-18 -12 0 3 18 -12" fill="none" stroke="#1d2a6e" stroke-width="3" stroke-linejoin="round"/><path d="M-9 8C-5 6 4 7 9 8" fill="none" stroke="#c4106c" stroke-width="2.6" stroke-linecap="round"/>`,
    eye: `<path d="M-19 0Q0 -19 19 0 0 19 -19 0Z" ${W}/><circle r="8" fill="#ff8412"/><circle r="4.5" fill="#1b0c40"/><circle cx="3" cy="-3" r="2" ${W}/>`,
    star: `<path d="M0 -19 5.5 -6.5 19 -5 9 4 12 18 0 11 -12 18 -9 4 -19 -5 -5.5 -6.5Z" fill="#ffe14d" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>`,
    cock: `<path d="M-9 -8C-13 -15 -7 -18 -5 -13 -5 -21 3 -21 2 -13 6 -19 12 -15 7 -8Z" fill="#ff2d4a" stroke="#fff" stroke-width="1.5"/><path d="M-9 -7C-7 -13 8 -13 9 -4 10 4 13 10 16 18H-13C-9 10 -10 2 -9 -7Z" ${W}/><path d="M-9 -4 -19 0 -9 3Z" fill="#ffd23f"/><path d="M-8 4C-13 7 -11 14 -7 12 -4 10 -5 6 -8 4Z" fill="#ff2d4a"/><circle cx="-2" cy="-4" r="2.400" fill="#1b0c40"/><path d="M3 5C6 9 8 13 9 17M-1 10C1 12 2 15 2 17" fill="none" stroke="#9aa3b8" stroke-width="2" stroke-linecap="round"/>`,
    cup: `<path ${LN} stroke-width="3" d="M-6 -10C-10 -14 -2 -15 -6 -19M3 -10C-1 -14 7 -15 3 -19"/><path d="M-14 -5H11V5C11 12 6 15 -1.5 15S-14 12 -14 5Z" ${W}/><path ${LN} stroke-width="3.5" d="M11 -1C19 -2 19 9 10 8"/><path d="M-11 -5H8V-2H-11Z" fill="#6b2a10"/><path ${LN} stroke-width="3" d="M-16 19H14"/>`,
    sofa: `<path d="M-13 -11Q-13 -15 -9 -15H9Q13 -15 13 -11V2H-13Z" fill="#dfe6f8"/><path d="M-19 -3Q-19 -7 -15.5 -7T-12 -3V3H12V-3Q12 -7 15.5 -7T19 -3V12H-19Z" ${W}/><path d="M0 -14V3M-12 7H12" stroke="#8d98b8" stroke-width="2"/><path ${LN} stroke-width="3.5" d="M-14 13V17M14 13V17"/>`,
    cake: `<path d="M0 -20C4 -15 2 -12 0 -12S-4 -15 0 -20Z" fill="#ffe14d"/><path d="M-1.5 -11H1.5V-4H-1.5Z" ${W}/><path d="M-15 0Q-15 -4 -11 -4H11Q15 -4 15 0V17H-15Z" ${W}/><path d="M-15 3Q-11 9 -7.5 3 -4 9 0 3 4 9 7.5 3 11 9 15 3V0Q15 -4 11 -4H-11Q-15 -4 -15 0Z" fill="#ffd23f"/>`,
    alarm: `<circle cx="-11" cy="-12" r="6" fill="#ffd23f"/><circle cx="11" cy="-12" r="6" fill="#ffd23f"/><path ${LN} stroke-width="4" d="M-9 14 -13 19M9 14 13 19"/><circle cy="2" r="15" ${W}/><circle cy="2" r="11" fill="#1b0c40"/><path ${LN} stroke-width="3" d="M7 1 0 2 3.5 -5"/>`,
    semla: `<path d="M-16 5H16Q15 17 0 17T-16 5Z" fill="#e39a4c"/><path d="M-17 5C-21 -2 -13 -4 -11 -2 -8 -7 -2 -6 0 -3 3 -7 9 -6 11 -2 15 -4 21 -1 17 5Z" ${W}/><path d="M-11 -4Q-9 -16 1 -17T13 -6Q1 -10 -11 -4Z" fill="#d88436"/><circle cx="-2" cy="-12" r="1.300" ${W}/><circle cx="4" cy="-13" r="1.300" ${W}/><circle cx="6" cy="-9.5" r="1.100" ${W}/>`,
    waffle: `<path d="M0 17C-28 -1 -15 -18 -5 -14 -2 -13 0 -9 0 -9S2 -13 5 -14C15 -18 28 -1 0 17Z" fill="#ffc65c" stroke="#fff" stroke-width="2.5"/><path d="M-13 -9 6 11M-6 -12 11 5M-16 0 -5 11M13 -9 -6 11M6 -12 -11 5M16 0 5 11" stroke="#b8640f" stroke-width="2"/><path d="M-4 -3H4V4H-4Z" fill="#fff6c9"/>`,
    flame: `<path d="M1 -20C3 -10 15 -6 14 6 13 14 7 18 0 18S-14 13 -14 5C-14 -1 -10 -4 -9 -9 -6 -7 -5 -5 -5 -3 0 -7 1 -13 1 -20Z" fill="#ff8412" stroke="#ffe14d" stroke-width="2" stroke-linejoin="round"/><path d="M1 -4C2 2 8 4 7 10 6 14 3 16 0 16S-7 14 -7 9C-7 5 0 3 1 -4Z" fill="#fff3a8"/>`,
    chick: `<circle cy="-5" r="12" fill="#ffe14d"/><circle cx="-4.5" cy="-7" r="2" fill="#1b0c40"/><circle cx="4.5" cy="-7" r="2" fill="#1b0c40"/><path d="M-3.5 -3.5H3.5L0 1.5Z" fill="#ff8412"/><path d="M-16 2 -10 7 -5 1 0 7 5 1 10 7 16 2C16 13 9 19 0 19S-16 13 -16 2Z" ${W}/>`,
    crown: `<path d="M-17 12 -19 -9 -9 0 0 -16 9 0 19 -9 17 12Z" fill="#ffe14d" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><circle cy="-17" r="3" ${W}/><circle cx="-19" cy="-10" r="2.5" ${W}/><circle cx="19" cy="-10" r="2.5" ${W}/><circle cy="6" r="3" fill="#ff2d9c"/><circle cx="-9" cy="6" r="2.300" fill="#22e1ff"/><circle cx="9" cy="6" r="2.300" fill="#22e1ff"/>`,
    frog: `<circle cx="-9" cy="-10" r="7" fill="#8ff06a"/><circle cx="9" cy="-10" r="7" fill="#8ff06a"/><ellipse cy="3" rx="18" ry="13" fill="#8ff06a"/><circle cx="-9" cy="-11" r="4" ${W}/><circle cx="9" cy="-11" r="4" ${W}/><circle cx="-8.5" cy="-10.5" r="2" fill="#1b0c40"/><circle cx="8.5" cy="-10.5" r="2" fill="#1b0c40"/><path d="M-11 4Q0 13 11 4" fill="none" stroke="#14602c" stroke-width="2.5" stroke-linecap="round"/><circle cx="-13" cy="2" r="2.300" fill="#ff9dbd"/><circle cx="13" cy="2" r="2.300" fill="#ff9dbd"/>`,
    cray: `<path fill="none" stroke="#ff5a3c" stroke-width="3.5" stroke-linecap="round" d="M-5 -2 -12 -6V-10M5 -2 12 -6V-10M-6 3H-13M6 3H13M-5 8 -11 11M5 8 11 11"/><path d="M-12 -9C-20 -10 -18 -20 -12 -19L-13 -14 -8 -18C-5 -13 -8 -9 -12 -9ZM12 -9C20 -10 18 -20 12 -19L13 -14 8 -18C5 -13 8 -9 12 -9Z" fill="#ff5a3c"/><path d="M0 -11C6 -11 7 -4 6 3L4 13H-4L-6 3C-7 -4 -6 -11 0 -11Z" fill="#ff5a3c"/><path d="M-4 13H4L9 19H-9Z" fill="#ff8a66"/><path d="M-5 4H5M-4.5 8.5H4.5" stroke="#fff" stroke-width="1.700"/><circle cx="-2.5" cy="-7" r="1.5" ${W}/><circle cx="2.5" cy="-7" r="1.5" ${W}/>`,
    bun: `<circle r="17" fill="#f0a850" stroke="#fff" stroke-width="2"/><path d="M1 1C-3 1 -3 -5 2 -5 9 -5 9 6 1 7 -10 8 -11 -10 1 -11 15 -11 17 10 3 13" fill="none" stroke="#8a3f12" stroke-width="3.200" stroke-linecap="round"/><g ${W}><circle cx="-10" cy="-8" r="1.5"/><circle cx="-12" cy="4" r="1.5"/><circle cx="-4" cy="12" r="1.5"/><circle cx="11" cy="7" r="1.5"/><circle cx="8" cy="-10" r="1.5"/></g>`,
    candles: `<path d="M-14 -4H-10V8H-14ZM-7 -6H-3V8H-7ZM3 -6H7V8H3ZM10 -4H14V8H10Z" ${W}/><path d="M-12 -14C-9 -9 -10 -6 -12 -6S-15 -9 -12 -14ZM-5 -17C-2 -12 -3 -8 -5 -8S-8 -12 -5 -17ZM5 -17C8 -12 7 -8 5 -8S2 -12 5 -17ZM12 -14C15 -9 14 -6 12 -6S9 -9 12 -14Z" fill="#ffe14d"/><path d="M-18 8Q0 15 18 8V14Q0 21 -18 14Z" fill="#17a35a"/><g fill="#ffd23f"><circle cx="-11" cy="13.5" r="2"/><circle cy="15.5" r="2"/><circle cx="11" cy="13.5" r="2"/></g>`,
    spark: `<path d="M0 -19C2 -6 6 -2 19 0 6 2 2 6 0 19-2 6-6 2-19 0-6-2-2-6 0-19Z" ${W}/><path d="M12 -16C13 -11 14 -10 18 -9 14 -8 13 -7 12 -2 11 -7 10 -8 6 -9 10 -10 11 -11 12 -16Z" fill="#a8f7ff"/>`,
    think: `<path d="M-15 2C-21 2-21-8-15-8-15-16-5-17-3-12 1-18 11-16 11-9 18-9 19 1 12 2 12 7 4 9 0 5-4 9-13 8-15 2Z" ${W}/><circle cx="-10" cy="13" r="3.2" ${W}/><circle cx="-15" cy="18" r="2" ${W}/><path d="M-3 -6 0 -2 3 -6" fill="none" stroke="#ff2d9c" stroke-width="2.5" stroke-linecap="round"/>`,
    ball: `<circle r="16" fill="#e6e9f2" stroke="#fff" stroke-width="2"/><path d="M-11 -6 -3 -1 -7 7M3 -13 1 -3 10 1M-2 6 6 9 4 15M8 -9 13 -6" fill="none" stroke="#8d98b8" stroke-width="2" stroke-linecap="round"/><path d="M-9 -11C-5 -14 0 -15 4 -14" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`,
    scroll: `<path d="M-14 -16H12C16 -16 16 -9 12 -9H10V16H-12C-16 16-16 9-12 9H-14Z" fill="#fff6dc" stroke="#fff" stroke-width="1.5"/><path d="M-8 -9H5M-8 -3H5M-8 3H2" stroke="#a3552a" stroke-width="2.4" stroke-linecap="round"/>`,
    moon: `<path d="M6 -17A17 17 0 1 0 15 9 13 13 0 1 1 6 -17Z" fill="#fff3a8" stroke="#fff" stroke-width="1.5"/><path d="M8 -12H16L8 -4H16" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`,
    bow: `<path d="M0 0-18-11V11ZM0 0 18-11V11Z" fill="#ff2d9c" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><circle r="5" ${W}/>`,
    book: `<path d="M0 -12C-6 -16-13 -16-18 -13V15C-13 12-6 12 0 16 6 12 13 12 18 15V-13C13 -16 6 -16 0 -12Z" ${W}/><path d="M0 -12V16" stroke="#8d3bff" stroke-width="2"/><path d="M-13 -6C-10 -7-7 -7-4 -6M-13 0C-10 -1-7 -1-4 0M4 -6C7 -7 10 -7 13 -6" stroke="#8d3bff" stroke-width="1.6" stroke-linecap="round"/>`,
    planet: `<path d="M-19.5 7C-25 13 -7 10 5 3 18 -4 26 -14 17 -13" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/><circle r="12" fill="#ff8412"/><path d="M-11.300 -4A12 12 0 0 1 8 -9L-10 5A12 12 0 0 1 -11.300 -4Z" fill="#ffd23f"/><path d="M-19.500 7C-20 11 -7 10 5 3 13 -1.500 20 -8 19.500 -11.500" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/><circle cx="-13" cy="-13" r="1.600" fill="#fff"/><circle cx="13" cy="14" r="1.600" fill="#fff"/><circle cx="-3" cy="-19" r="1.200" fill="#fff"/>`,
    camera: `<path d="M-19 -6Q-19 -10 -15 -10H-9L-6 -15.5H6L9 -10H15Q19 -10 19 -6V11Q19 15 15 15H-15Q-19 15 -19 11Z" ${W}/><circle cy="2.500" r="9.500" fill="#1b0c40"/><circle cy="2.500" r="6" fill="#22e1ff"/><circle cx="-2.500" cy="0" r="2" ${W}/><circle cx="14" cy="-5" r="2" fill="#ff2d9c"/>`,
    frame: `<path ${LN} stroke-width="2.600" d="M-9 -13 0 -20 9 -13"/><path d="M-16 -13H16V19H-16Z" ${W}/><path d="M-11.500 -8.500H11.500V14.500H-11.500Z" fill="#1b0c40"/><path d="M-8.500 14.500C-8.500 7 8.500 7 8.500 14.500Z" fill="#ff2d9c"/><path d="M-6.500 -5 0 -6.500 6.500 -5V7L0 8.500 -6.500 7Z" fill="#dfe6f8"/><circle cx="-2.600" cy="0.500" r="1.500" fill="#1b0c40"/><circle cx="2.600" cy="0.500" r="1.500" fill="#1b0c40"/>`,
    flake: `<g ${LN} stroke-width="3">${[0, 60, 120, 180, 240, 300].map(a => `<g transform="rotate(${a})">${flakeArm}</g>`).join('')}</g>`
  };
  const pt = (r, a) => `${(50 + r * Math.sin(a)).toFixed(2)} ${(50 - r * Math.cos(a)).toFixed(2)}`;
  const zig = (n, a, b) => 'M' + Array.from({ length: n * 2 }, (_, i) => pt(i % 2 ? b : a, Math.PI * i / n)).join('L') + 'Z';
  const lobes = (n, r, k) => 'M' + pt(r, 0) + Array.from({ length: n }, (_, i) => `A${k} ${k} 0 0 1 ${pt(r, 2 * Math.PI * (i + 1) / n)}`).join('') + 'Z';
  const cogs = n => 'M' + Array.from({ length: n }, (_, i) => [[41, -.5], [48.5, -.3], [48.5, .3], [41, .5]].map(([r, o]) => pt(r, 2 * Math.PI * (i + o * .95) / n)).join('L')).join('L') + 'Z';
  const SHAPE = { round: 'M50 3A47 47 0 1 1 49.990 3Z', hex: zig(4, 49, 45.300), burst: zig(18, 49.5, 43.5), star: zig(10, 51.5, 41), flower: lobes(12, 44.5, 12), gear: cogs(14) };
  const DEFS = () => {
    const g = (id, cs, at, x) => `<${x || 'linearGradient'} id="${id}" ${at}>${cs.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</${x || 'linearGradient'}>`;
    return Object.entries(METAL).map(([k, c]) => k === 'holo'
      ? g('splm-holo', c.map((x, i) => [i / 4, x]), 'x1="0" y1="0" x2="1" y2="1"') + g('spln-holo', c.map((x, i) => [i / 4, x]).reverse().map(([o, x]) => [1 - o, x]), 'x1="0" y1="0" x2="1" y2="1"')
      : g('splm-' + k, [[0, c[0]], [.28, c[1]], [.5, c[2]], [.62, c[3]], [.8, c[1]], [1, c[4]]], 'x1=".1" y1="0" x2=".9" y2="1"') + g('spln-' + k, [[0, c[4]], [.4, c[1]], [.7, c[0]], [1, c[2]]], 'x1=".1" y1="0" x2=".9" y2="1"')).join('')
      + Object.entries(INK).map(([k, c]) => g('sple-' + k, [[0, c[0]], [.45, c[1]], [1, c[2]]], 'cx=".42" cy=".28" r=".8"', 'radialGradient')).join('')
      + g('spl-gl', [[0, '#ffffffb0'], [1, '#ffffff00']], 'x1="0" y1="0" x2="0" y2="1"') + g('spl-no', [[0, '#4a3488'], [1, '#22124c']], 'x1="0" y1="0" x2="0" y2="1"');
  };
  const BULB = Array.from({ length: 16 }, (_, i) => pt(37.200, Math.PI * i / 8).split(' '));
  const FINE = Array.from({ length: 24 }, (_, i) => `M50 50L${pt(32, Math.PI * i / 12)}`).join('');
  const svg = (cls, s) => `<svg class="${cls}" viewBox="0 0 100 128" focusable="false">${s}</svg>`;
  // One medal. h: earned or not.
  function disc(id, h) {
    const [shape, metal, ink, pic] = ART[id] || ['round', 'silver', 'pink'], c = INK[ink], g = String(BY[id][1]);
    const tails = (a, b, x) => `<path d="M30 74 14 116 28 112 36 124 52 82Z" fill="${a}"/><path d="M36.5 77 22 113.5 28 112 31 116.5 45 80Z" fill="${x}" opacity=".85"/><path d="M70 74 86 116 72 112 64 124 48 82Z" fill="${b}"/><path d="M63.5 77 78 113.5 72 112 69 116.5 55 80Z" fill="${x}" opacity=".85"/>`;
    if (!h) return `<span class="spl-md off" aria-hidden="true">${svg('b', `${tails('#2b1a5c', '#251552', '#38246f')}<path d="${SHAPE[shape]}" fill="url(#spl-no)" stroke="#5a429c" stroke-width="1.5"/><circle cx="50" cy="50" r="32.5" fill="#1a0c3e" stroke="#4a3488" stroke-width="2"/><text class="q" x="49" y="63" font-size="36" fill="#8a78c4">?</text>`)}<i class="gl"><i></i></i></span>`;
    const face = pic ? `<g transform="translate(50 50)${pic === 'tick' ? '' : ' scale(1.080)'}">${PIC[pic]}</g>` : (() => { const s = g.length > 2 ? 24 : g.length > 1 ? 34 : 42; return `<text class="q" x="49" y="${50 + s * .36}" font-size="${s}" fill="#fff" stroke="${c[2]}" stroke-width="5" paint-order="stroke" stroke-linejoin="round">${esc(g)}</text>`; })();
    const lit = n => BULB.filter((_, i) => i % 2 === n).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.600" fill="#fff6b0" opacity=".45"/><circle cx="${x}" cy="${y}" r="2.300" fill="#fff"/>`).join('');
    const seed = Object.keys(ART).indexOf(id);
    return `<span class="spl-md on ${metal}" aria-hidden="true" style="--c:${c[1]};--c0:${c[0]};--d:-${(seed * 1.370 % 5).toFixed(2)}s"><i class="ry"></i>${svg('b', `${tails(c[1], c[2], metal === 'holo' ? '#ffe27a' : METAL[metal][1])}<path d="${SHAPE[shape]}" fill="url(#splm-${metal})" stroke="#0006" stroke-width=".8"/><circle cx="50" cy="50" r="41" fill="url(#spln-${metal})"/><circle cx="50" cy="50" r="37.200" fill="none" stroke="${c[2]}" stroke-width="6.400"/>${BULB.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.100" fill="${c[0]}" opacity=".75"/>`).join('')}<circle cx="50" cy="50" r="33.200" fill="url(#splm-${metal})"/><circle cx="50" cy="50" r="31" fill="url(#sple-${ink})"/><path d="${FINE}" stroke="#fff" stroke-width=".7" opacity=".16"/><g class="ic">${face}</g><path d="M22 43A29 29 0 0 1 78 43Q50 31 22 43Z" fill="url(#spl-gl)"/>`)}${svg('l1', lit(0))}${svg('l2', lit(1))}<i class="gl"><i></i></i><i class="sp s1"></i><i class="sp s2"></i><i class="sp s3"></i></span>`;
  }
  // Medals that are off the screen stand still, to spare the battery.
  const seen0 = typeof IntersectionObserver === 'function' ? new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('go', e.isIntersecting)), { rootMargin: '40px' }) : null;
  const wakeUp = root => root.querySelectorAll('.spl-md').forEach(m => seen0 ? seen0.observe(m) : m.classList.add('go'));

  // Tap a medal: it comes forward, spins once and can be tilted with a finger.
  let box = null, off = null;
  function show(id, h) {
    const m = BY[id];
    if (!box) {
      box = document.createElement('dialog'); box.className = 'spl-box';
      const shut = () => { if (box.close) box.close(); else { box.removeAttribute('open'); box.style.cssText = 'display:none'; } if (off) { const f = off; off = null; f(); } };
      box.addEventListener('click', e => { if (e.target === box || e.target.closest('.spl-x')) shut(); });
      box.addEventListener('close', () => { if (off) { const f = off; off = null; f(); } }); box._shut = shut;
      const st = () => box.querySelector('.spl-st');
      box.addEventListener('pointermove', e => { const s = st(); if (!s || calm()) return; const r = s.getBoundingClientRect(), f = (v, n) => Math.max(-1, Math.min(1, v / n)) * 32; s.style.transform = `rotateY(${f(e.clientX - r.left - r.width / 2, 150)}deg) rotateX(${-f(e.clientY - r.top - r.height / 2, 150)}deg)`; });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => box.addEventListener(ev, () => { const s = st(); if (s) s.style.transform = ''; }));
      document.body.appendChild(box);
    }
    const name = h ? L(m[2], m[4]) : L('Not earned yet', 'Inte tilldelad än');
    box.setAttribute('aria-label', name);
    box.innerHTML = `<div class="spl-bx"><div class="spl-sg"><div class="spl-st">${disc(id, h)}</div></div><h4>${esc(name)}</h4><p>${esc(h ? L(m[3], m[5]) : L(m[6], m[7]))}</p>${h ? `<small>${esc(L('Awarded', 'Tilldelad'))} ${esc(nice(h))}</small>` : ''}<button type="button" class="spl-x">${esc(L('Close', 'Stäng'))}</button></div>`;
    box.querySelector('.spl-md').classList.add('go');
    if (!box.showModal) { box.setAttribute('open', ''); box.style.cssText = 'position:fixed;inset:0;z-index:99;display:grid;place-content:center;max-width:none;background:#08021aea'; }      // an older browser: the same card, without the extras
    else if (!box.open) box.showModal();
    if (!off && window.SPBack) off = SPBack.open(() => { off = null; box._shut(); });
    box.querySelector('.spl-x').focus({ preventScroll: true });
    if (h) { if (window.SPSound) SPSound.play('medal'); if (!calm()) setTimeout(() => { if (box.open) confetti(box.querySelector('.spl-md'), box); }, 550); }
  }
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const nice = k => { const [y, m, d] = String(k).split('-').map(Number), n = new Date(y, m - 1, d); return isNaN(n) ? '' : n.toLocaleDateString(SV ? 'sv-SE' : 'en-AU', { day: 'numeric', month: 'long', year: 'numeric' }); };

  // ---- Medals and streaks
  function award(id, d) {
    const own = !d; d = d || load();
    if (!BY[id] || d.b[id]) return false;
    d.b[id] = today();
    if (own) save(d);
    const m = BY[id];
    pop(L('New medal from the Institute', 'Ny utmärkelse från Institutet'), L(m[2], m[4]), L(m[3], m[5]), m[0]);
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
    if (kind === 'catch') { if (info.score >= 50) award('catch50'); if (info.score >= 150) award('catch150'); if (info.score >= 280) award('space'); }
    if (kind === 'shell') { if (info.run >= 5) award('shell5'); if (info.run >= 10) award('shell10'); }
    if (kind === 'quiz' && info.score >= 8) award('quiz8');
    if (['round', 'fly', 'shell', 'quiz'].every(k => load().played.includes(k) || k === 'fly' && load().played.includes('catch'))) award('allround');       // one of the two is enough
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
  // Several things often change at once (three medals for one round). The shelf is only drawn again when all of them are in.
  let due = false;
  function changed() {
    if (due) return; due = true;
    const f = () => { due = false; fill(document); shelves.forEach(draw); try { window.dispatchEvent(new CustomEvent('sp-loyal')); } catch (e) {} };
    if (window.requestAnimationFrame && !document.hidden) requestAnimationFrame(f); else setTimeout(f, 30);
  }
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
    if (r.streak) return L('A new round is waiting. It can wait.', 'En ny runda väntar. Den kan vänta.');      // nobody is asked to keep a streak going
    return L('A new round is waiting. Same for everyone, every day.', 'En ny runda väntar. Samma för alla, varje dag.');
  }
  const OPEN = 'sp-loyal-open';
  const isOpen = () => { try { return localStorage.getItem(OPEN) === '1'; } catch (e) { return false; } };
  function medal(m, h, cls) {
    return `<button type="button" class="spl-m${h ? '' : ' no'}${cls || ''}" data-m="${m[0]}" aria-label="${esc(h ? L(m[2], m[4]) : L('Not yet', 'Inte än') + '. ' + L(m[6], m[7]))}">${disc(m[0], h)}${esc(h ? L(m[2], m[4]) : L('Not yet', 'Inte än'))}</button>`;
  }
  function draw(el) {
    const at = el.contains && el.contains(document.activeElement) ? document.activeElement.dataset.m || 'more' : '';      // whoever was reading a medal keeps their place
    const d = load(), all = shown(d), got = all.filter(m => d.b[m[0]]).length, open = isOpen(), kn = typeof d.kn === 'number' ? Math.max(0, Math.min(2, d.kn)) : 1;
    // Most recent first: by date, and among the same day the one awarded last.
    const recent = Object.keys(d.b).filter(id => BY[id]).map((id, i) => [id, d.b[id], i]).sort((x, y) => y[1] < x[1] ? -1 : y[1] > x[1] ? 1 : y[2] - x[2]).slice(0, 3);
    const sum = ['round', 'care', 'visit'].map(k => `<span><b>${live(d.s[k], d)}</b> ${esc(L(['Round', 'Care', 'Visits'][['round', 'care', 'visit'].indexOf(k)], ['Runda', 'Vård', 'Besök'][['round', 'care', 'visit'].indexOf(k)]))}</span>`).join('');
    const rows = KINDS.filter(k => k === 'visit' || k === 'round' || k === 'care' || (d.s[k] && d.s[k].best)).map(k => {
      const st = d.s[k]; return `<tr><th scope="row">${esc(L(NAME[k][0], NAME[k][1]))}${gone(k === 'catch' ? 'space' : k === 'fly' ? 'f-out' : '') ? esc(L(' (retired)', ' (i pension)')) : ''}</th><td><b>${live(st, d)}</b> · ${esc(L('best', 'bäst'))} ${st ? st.best : 0}</td></tr>`;
    }).join('');
    el.innerHTML = `<div class="spl-top"><div class="spl-sum" aria-label="${esc(L('Days in a row', 'Dagar i rad'))}">${sum}</div><span class="spl-n">${esc(L(`${got} of ${all.length} medals`, `${got} av ${all.length} utmärkelser`))}</span></div>
<p class="spl-rl">${esc(L('Most recent', 'Senast'))}</p>
<div class="spl-g spl-recent">${recent.length ? recent.map(r => medal(BY[r[0]], r[1])).join('') : `<p class="spl-none">${esc(L('No medals yet. Walk today\'s round to earn your first.', 'Inga utmärkelser än. Gå dagens runda för att få din första.'))}</p>`}</div>
<div class="spl-more${open ? ' open' : ''}"><div class="spl-in">
<p class="spl-rl">${esc(L('Days in a row', 'Dagar i rad'))}</p>
<table>${rows}</table>
<p class="spl-k"><b aria-hidden="true">${'●'.repeat(kn)}${'○'.repeat(2 - kn)}</b><span>${esc(L(`Klämdagar: ${kn} of 2. A klämdag is a day squeezed between two days off, and one of them forgives a day you miss. You earn one for every seven visits.`, `Klämdagar: ${kn} av 2. En klämdag förlåter en dag du missar. Du får en ny för var sjunde besök.`))}</span></p>
<p class="spl-rl">${esc(L('The Swedish year', 'Det svenska året'))}</p>
<div class="spl-g">${YEAR.map(id => medal(BY[id], d.b[id])).join('')}</div>
<p class="spl-rl">${esc(L('Every other medal', 'Alla andra utmärkelser'))}</p>
<div class="spl-g">${all.filter(m => !YEAR.includes(m[0]) && !gone(m[0])).map(m => medal(m, d.b[m[0]])).join('')}</div>
${all.some(m => gone(m[0])) ? `<p class="spl-rl">${esc(L('Retired. The game has gone home. The medal is yours.', 'I pension. Spelet har gått hem. Utmärkelsen är din.'))}</p><div class="spl-g">${all.filter(m => gone(m[0])).map(m => medal(m, 1)).join('')}</div>` : ''}
</div></div>
<p class="spl-say">${esc(L('Tap a medal to read what it is for. Medals stay on this device.', 'Tryck på en utmärkelse för att läsa vad den gäller. Utmärkelserna stannar på den här enheten.'))}</p>
<button type="button" class="spl-tg" aria-expanded="${open}">${esc(open ? L('Show less', 'Visa mindre') : L(`Show all ${all.length} medals and streaks`, `Visa alla ${all.length} utmärkelser och sviter`))}<span aria-hidden="true">${open ? '▲' : '▼'}</span></button>`;
    wakeUp(el);
    el.querySelectorAll('[data-m]').forEach(b => b.addEventListener('click', () => {
      show(b.dataset.m, d.b[b.dataset.m]);
    }));
    el.querySelector('.spl-tg').addEventListener('click', () => {
      const o = !isOpen(), all = shown(load()); try { localStorage.setItem(OPEN, o ? '1' : '0'); } catch (e) {}
      const mo = el.querySelector('.spl-more'), tg = el.querySelector('.spl-tg');
      mo.classList.toggle('open', o); tg.setAttribute('aria-expanded', String(o));
      tg.innerHTML = `${esc(o ? L('Show less', 'Visa mindre') : L(`Show all ${all.length} medals and streaks`, `Visa alla ${all.length} utmärkelser och sviter`))}<span aria-hidden="true">${o ? '▲' : '▼'}</span>`;
      if (!o) el.scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' });
    });
    if (at) { const b = el.querySelector(at === 'more' ? '.spl-tg' : `[data-m="${at}"]`); if (b) b.focus({ preventScroll: true }); }
  }
  function shelf(el) { if (!el) return; css(); el.classList.add('spl'); shelves.add(el); draw(el); }
  window.addEventListener('storage', e => { if (e.key === KEY) changed(); });
  window.SPLoyal = { init, mark, award, hold, done, shelf, fill, line, roundToday, roundLine, _all: M };
})();
