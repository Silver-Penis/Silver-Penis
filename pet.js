/* Tuppen, the Institute's care programme. One rooster per visitor, kept in this browser.
   Shared by the website and the app (same storage key, same origin).
   Use: SPPet.mount(element, {sv: true|false, img: 'media/rooster.png', where: 'browser'|'phone', big, hat, tag})
   big: draw him large, as a button that can be tapped (the taps are counted in 'sp.pecks'); hat puts a Christmas hat on him; tag is a line under him.
   Feed him once and water him once, and once a day he puts something he has found in front of you. He keeps a list. */
(function () {
  const KEY = 'sp-pet';
  const RATE = { food: 2, water: 2.4 };        // points lost per hour. One meal and one bowl of water a day is enough, so a daily visitor gets top marks
  const WEEK = 168;                             // the care grade looks at the last seven days
  const CAP_H = 24 * 21;                        // never count more than three weeks away
  const clamp = v => Math.max(0, Math.min(100, v));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  // Worldwide and Swedish ranking (Firebase project silver-penis-tuppen, free plan). The web key is public by design; the database rules do the guarding.
  const FB = { key: 'AIzaSyAuBpc7x3hvJl1ReYZDpoexLVuWEo5ahZo', project: 'silver-penis-tuppen' };
  // A keeper counts as Swedish when the browser is set to Swedish time. Only that yes or no is used, never a location.
  const SE = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone === 'Europe/Stockholm'; } catch (e) { return false; } })();

  function load() {
    let s = null;
    try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
    const now = Date.now();
    if (!s || typeof s.t !== 'number') s = { food: 80, water: 80, mood: 60, t: now, born: now };
    // Work out what happened while nobody was looking.
    const h = Math.min(CAP_H, Math.max(0, (now - s.t) / 36e5));
    if (h > 0) {
      // Care record: hours he was looked after properly (fed, watered, not upset).
      const okStart = s.food >= 25 && s.water >= 25 && s.mood >= 45;
      const okFor = okStart ? Math.min(h, (s.food - 25) / RATE.food, (s.water - 25) / RATE.water) : 0;
      const good = Math.max(0, okFor);
      // The same record for the last seven days only, so an old bad patch is forgotten: a short list of [hours, good hours], newest last.
      // Older visitors start from their lifetime record.
      if (!Array.isArray(s.wk)) { const n = Math.min(WEEK, s.total || 0); s.wk = n ? [[n, n * (s.good || 0) / s.total]] : []; }
      const add = (n, g) => { if (!(n > 0)) return; const l = s.wk[s.wk.length - 1]; if (l && l[0] + n <= 6) { l[0] += n; l[1] += g; } else s.wk.push([n, g]); };
      add(good, good); add(h - good, 0);   // the good hours come first, right after the visit
      for (let over = s.wk.reduce((a, c) => a + c[0], 0) - WEEK; over > 1e-6;) { const f = s.wk[0]; if (f[0] <= over) { over -= f[0]; s.wk.shift(); } else { f[1] *= 1 - over / f[0]; f[0] -= over; over = 0; } }
      s.good = (s.good || 0) + good;
      s.total = (s.total || 0) + h;
      // His mood only suffers for the hours he actually went without.
      const without = (v, r) => Math.max(0, h - Math.max(0, v - 20) / r), dry = without(s.food, RATE.food) + without(s.water, RATE.water);
      s.food = clamp(s.food - RATE.food * h);
      s.water = clamp(s.water - RATE.water * h);
      s.mood = s.mood > 50 ? Math.max(50, s.mood - 2 * h) : Math.min(50, s.mood + 1 * h);
      if (dry) s.mood = clamp(s.mood - 0.5 * dry);
      s.t = now;
    }
    return s;
  }
  function save(s) { s.t = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }

  // What a button does to him. However hungry he was, one meal and one bowl of water always last him a whole day.
  function give(s, a) {
    if (a === 'feed') s.food = clamp(Math.max(80, s.food + 50));
    if (a === 'water') s.water = clamp(Math.max(85, s.water + 60));
    s.mood = clamp(s.mood + { feed: 2, water: 2, love: 12, hate: -15 }[a]);
  }
  function grade(s) {
    if (!s.total || s.total < 1 || !s.wk || !s.wk.length) return null;
    const [n, ok] = s.wk.reduce((a, c) => [a[0] + c[0], a[1] + c[1]], [0, 0]), p = Math.max(0, Math.min(100, Math.round(100 * ok / n)));
    const g = p >= 90 ? 'A' : p >= 75 ? 'B' : p >= 55 ? 'C' : p >= 35 ? 'D' : 'E';
    return { p, g };
  }
  function state(s) {
    if (s.food < 10 && s.water < 10) return 'meh';
    if (s.mood < 25) return 'angry';
    if (s.water < 25) return 'thirsty';
    if (s.food < 25) return 'hungry';
    if (s.mood > 75 && s.food > 50 && s.water > 50) return 'happy';
    if (s.mood >= 45 && s.food > 40 && s.water > 40) return 'content';
    return 'tolerant';
  }

  const T = {
    en: {
      kick: 'Tuppen is in your care', title: 'Visit Tuppen',
      day: n => `Day ${n} in your care`,
      food: 'Food', water: 'Water', mood: 'Mood', st: 'State',
      bFeed: 'Feed', bWater: 'Water', bLove: 'Love', bHate: 'Sulk',
      aFeed: 'Feed Tuppen', aWater: 'Give Tuppen water', aLove: 'Show Tuppen love', aHate: 'Sulk at Tuppen',
      states: { meh: 'Very unimpressed', angry: 'Angry', thirsty: 'Thirsty', hungry: 'Hungry', happy: 'Happy, for a rooster', content: 'Content', tolerant: 'Tolerating you' },
      lines: {
        meh: 'No food, no water. He is not dead. He is unimpressed.',
        angry: 'He is angry. He has been through a lot.',
        thirsty: 'He keeps looking at the empty bowl, then at you.',
        hungry: 'He is pecking at nothing. It is a message.',
        happy: 'He is happy, for a rooster. He will not say so.',
        content: 'He is content. Please do not make a fuss.',
        tolerant: 'He is tolerating you.'
      },
      feed: ['He eats. He does not say thank you.', 'He eats it in a dignified way.'],
      full: 'He is full. He eats it anyway, to make a point.',
      drink: ['He drinks. Some of it.', 'He drinks, then looks at you for a long time.'],
      wet: 'He has had enough water. He looks at the bowl.',
      love: ['He allows it.', 'His comb goes slightly pinker.', 'He leans in. Barely.'],
      loveAngry: 'He is still angry. But he noticed.',
      hate: ['He will remember this.', 'He turns his back on you. Slowly.', 'It knows where you live.'],
      grade: 'Institute care grade',
      gl: { A: 'Exemplary. The rooster will not say so.', B: 'Good. He has noticed.', C: 'Acceptable, by Institute standards.', D: 'Under review.', E: 'The Institute has been informed.' },
      gp: p => `Looked after properly ${p}% of the time this past week`,
      gnew: 'Your grade appears after his first hour in your care.',
      fine: w => `He lives in this ${w}. Every visitor has their own Tuppen. He never dies. He just gets very unimpressed.`,
      phone: 'phone', browser: 'browser',
      rk: x => `Your care beats ${x}% of Tuppen keepers worldwide.`,
      rkFew: n => n < 2 ? 'You are the first Tuppen keeper in the world. The Institute is still counting.' : `You are one of the first ${n} Tuppen keepers in the world. The Institute is still counting.`,
      rkSe: x => `Your care beats ${x}% of Tuppen keepers in Sweden.`,
      rkSeFew: n => `Sweden has only ${n} Tuppen ${n === 1 ? 'keeper' : 'keepers'} so far.`,
      rkSeNone: 'Nobody in Sweden is looking after a Tuppen yet. The Institute is concerned.',
      tap: 'Tuppen the rooster. Tap him.',
      fk: 'Found by Tuppen', fWait: 'He has found something for you. Food and water first.', fNew: 'He puts something down in front of you.', fToday: 'Today he brought you',
      fNone: 'He has nothing more to give you today. He will look again tomorrow.', fAgain: 'You already had one. Now there are two.',
      fAll: n => `See everything he has found (${n})`, fLess: 'Put it all away', fMiss: 'Not found yet', fSeason: 'Only at a certain time of year', fOn: d => `Found ${d}`
    },
    sv: {
      kick: 'Tuppen är i din vård', title: 'Besök Tuppen',
      day: n => `Dag ${n} i din vård`,
      food: 'Mat', water: 'Vatten', mood: 'Humör', st: 'Tillstånd',
      bFeed: 'Mata', bWater: 'Vatten', bLove: 'Kärlek', bHate: 'Sura',
      aFeed: 'Mata Tuppen', aWater: 'Ge Tuppen vatten', aLove: 'Visa Tuppen kärlek', aHate: 'Sura på Tuppen',
      states: { meh: 'Mycket oimponerad', angry: 'Arg', thirsty: 'Törstig', hungry: 'Hungrig', happy: 'Lycklig, för att vara en tupp', content: 'Nöjd', tolerant: 'Står ut med dig' },
      lines: {
        meh: 'Ingen mat, inget vatten. Han är inte död. Han är oimponerad.',
        angry: 'Han är arg. Han har varit med om mycket.',
        thirsty: 'Han tittar på den tomma skålen, och sedan på dig.',
        hungry: 'Han hackar på ingenting. Det är ett budskap.',
        happy: 'Han är lycklig, för att vara en tupp. Han kommer inte att säga det.',
        content: 'Han är nöjd. Gör ingen stor sak av det.',
        tolerant: 'Han står ut med dig.'
      },
      feed: ['Han äter. Han säger inte tack.', 'Han äter, med värdighet.'],
      full: 'Han är mätt. Han äter ändå, för att markera.',
      drink: ['Han dricker. En del av det.', 'Han dricker, och tittar sedan länge på dig.'],
      wet: 'Han har fått nog med vatten. Han tittar på skålen.',
      love: ['Han tillåter det.', 'Kammen blir lite rosare.', 'Han lutar sig närmare. Knappt.'],
      loveAngry: 'Han är fortfarande arg. Men han märkte det.',
      hate: ['Det här kommer han att minnas.', 'Han vänder ryggen åt dig. Långsamt.', 'Den vet var du bor.'],
      grade: 'Institutets vårdbetyg',
      gl: { A: 'Föredömlig. Tuppen kommer inte att säga det.', B: 'Bra. Han har märkt det.', C: 'Godkänd, enligt Institutets normer.', D: 'Under utredning.', E: 'Institutet har underrättats.' },
      gp: p => `Väl omhändertagen ${p} % av tiden den senaste veckan`,
      gnew: 'Ditt betyg visas efter hans första timme i din vård.',
      fine: w => `Han bor i den här ${w}. Varje besökare har sin egen Tuppen. Han dör aldrig. Han blir bara mycket oimponerad.`,
      phone: 'mobilen', browser: 'webbläsaren',
      rk: x => `Din vård slår ${x} % av alla tuppskötare i världen.`,
      rkFew: n => n < 2 ? 'Du är den första tuppskötaren i världen. Institutet räknar fortfarande.' : `Du är en av de första ${n} tuppskötarna i världen. Institutet räknar fortfarande.`,
      rkSe: x => `Din vård slår ${x} % av alla tuppskötare i Sverige.`,
      rkSeFew: n => `Sverige har bara ${n} tuppskötare än så länge.`,
      rkSeNone: 'Ingen i Sverige tar hand om en Tuppen än. Institutet är bekymrat.',
      tap: 'Tuppen. Tryck på honom.',
      fk: 'Tuppens fynd', fWait: 'Han har hittat något åt dig. Mat och vatten först.', fNew: 'Han lägger något framför dig.', fToday: 'I dag kom han med',
      fNone: 'Han har inget mer åt dig i dag. Han letar vidare i morgon.', fAgain: 'Du hade redan en. Nu är de två.',
      fAll: n => `Se allt han har hittat (${n})`, fLess: 'Lägg undan alltihop', fMiss: 'Inte hittad än', fSeason: 'Bara en viss tid på året', fOn: d => `Hittad ${d}`
    }
  };

  // ---- Things Tuppen finds. [id, picture, en name, en line, sv name, sv line, season]
  const F = [
    ['knapp', '🔘', 'A button', 'From a coat nobody owns.', 'En knapp', 'Från en kappa som ingen äger.'],
    ['insex', '🔧', 'An Allen key', 'You already have four.', 'En insexnyckel', 'Du har redan fyra.'],
    ['nummer', '🎫', 'Queue ticket 312', 'They are now serving 41.', 'Nummerlapp 312', 'De är på 41.'],
    ['vante', '🧤', 'One glove, the left', 'The right one is with the Institute.', 'En vante, vänster', 'Den högra finns hos Institutet.'],
    ['knacke', '🍘', 'Half a crispbread', 'He ate the other half. He is not sorry.', 'Ett halvt knäckebröd', 'Han åt den andra halvan. Han ångrar inget.'],
    ['sked', '🥄', 'A teaspoon', 'It is stamped: property of the canteen.', 'En tesked', 'Den är märkt: tillhör matsalen.'],
    ['pant', '🥫', 'A can with a deposit', 'Worth a krona or so. Do not spend it all at once.', 'En pantburk', 'Värd någon krona. Slösa inte bort den.'],
    ['fjader', '🪶', 'A feather', 'Not his. He would like that noted.', 'En fjäder', 'Inte hans. Han vill ha det noterat.'],
    ['tangent', '🎹', 'One piano key', 'F sharp. The piano has not noticed yet.', 'En pianotangent', 'Fiss. Pianot har inte märkt något än.'],
    ['kvitto', '🧾', 'A receipt', 'For one box. Paid in 1967.', 'Ett kvitto', 'På en låda. Betald 1967.'],
    ['ljus', '🕯️', 'A candle end', 'It smells of December.', 'En ljusstump', 'Den luktar december.'],
    ['sten', '🗿', 'A very good stone', 'He carried it himself.', 'En väldigt bra sten', 'Han bar den själv.'],
    ['marke', '📮', 'A postage stamp', 'The King is looking the other way.', 'Ett frimärke', 'Kungen tittar åt andra hållet.'],
    ['kassett', '📼', 'A cassette', 'Marked: mixtape, do not play.', 'Ett kassettband', 'Märkt: blandband, spela ej.'],
    ['karta', '🗺️', 'A map of Borlänge', 'Folded wrong.', 'En karta över Borlänge', 'Felvikt.'],
    ['strumpa', '🧦', 'A sock', 'It was in the shared laundry room. So was an angry note.', 'En strumpa', 'Den låg i tvättstugan. Det gjorde en arg lapp också.'],
    ['nyckel', '🗝️', 'A key', 'To something. He will tell you when it is time.', 'En nyckel', 'Till något. Han säger till när det är dags.'],
    ['kotte', '🌲', 'A pine cone', 'For emergencies.', 'En kotte', 'För nödlägen.'],
    ['klocka', '🔔', 'A small bell', 'It has never been rung. It knows.', 'En liten klocka', 'Den har aldrig ringt. Den vet.'],
    ['kopp', '☕', 'A cup of coffee', 'Still warm. Nobody is missing it.', 'En kopp kaffe', 'Fortfarande varm. Ingen saknar den.'],
    ['dala', '🐴', 'A Dala horse', 'Three legs. Very proud.', 'En dalahäst', 'Tre ben. Mycket stolt.'],
    ['lampa', '💡', 'A light bulb', 'Or an egg. The Institute is looking into it.', 'En glödlampa', 'Eller ett ägg. Det utreds.'],
    ['lingon', '🍒', 'A jar of lingonberries', "From somebody's grandmother. She is fine.", 'En burk lingon', 'Från någons mormor. Hon mår bra.'],
    ['paraply', '☂️', 'A broken umbrella', 'You have a box. You will manage.', 'Ett trasigt paraply', 'Du har låda. Du klarar dig.'],
    ['linjal', '📏', 'A ruler', 'For heads.', 'En linjal', 'För huvuden.'],
    ['biljett', '🚌', 'A bus ticket', 'One way. To here.', 'En bussbiljett', 'Enkel resa. Hit.'],
    ['kantarell', '🍄', 'A chanterelle', 'He will not say where he found it. Nobody ever does.', 'En kantarell', 'Han säger inte var han hittade den. Det gör ingen.'],
    ['magnet', '🧲', 'A magnet', 'It does not work on foil. It keeps trying.', 'En magnet', 'Den biter inte på folie. Den försöker ändå.'],
    ['foto', '🖼️', 'A photograph of you', 'From behind. Do not turn around.', 'Ett foto av dig', 'Bakifrån. Vänd dig inte om.'],
    ['ost', '🧀', 'A cheese slicer', 'It was invented in Norway. We do not discuss it.', 'En osthyvel', 'Den är norsk. Vi pratar inte om det.'],
    ['mos', '🌭', 'A hot dog with mashed potato', 'At half past one in the morning, this is culture.', 'En korv med mos', 'Klockan halv två på natten är det kultur.'],
    ['skylt', '📛', "Volunteer 14's name badge", 'He would like it back. Cheerfully.', 'Volontär 14:s namnskylt', 'Han vill ha tillbaka den. Glatt.'],
    ['snore', '🧵', 'A piece of string', 'Too short to save. Saved.', 'En bit snöre', 'För kort för att spara. Sparad.'],
    ['brev', '✉️', 'A letter from an authority', 'It says thank you. Nobody believes it.', 'Ett brev från en myndighet', 'Det står tack. Ingen tror på det.'],
    ['schack', '♟️', 'A chess piece', 'The other player is still waiting.', 'En schackpjäs', 'Motspelaren väntar fortfarande.'],
    ['kompass', '🧭', 'A compass', 'It points at the fridge.', 'En kompass', 'Den pekar på kylskåpet.'],
    ['folie', '✨', 'A little foil', 'Just in case.', 'Lite folie', 'För säkerhets skull.'],
    ['bult', '🔩', 'A bolt', 'Something, somewhere, is now slightly loose.', 'En bult', 'Någonting, någonstans, sitter nu lite löst.'],
    ['kromagg', '🥚', 'A chrome egg', 'Do not use it as a lamp.', 'Ett kromägg', 'Använd det inte som lampa.'],
    ['tidning', '📰', "Tomorrow's newspaper", 'He has already done the crossword.', 'Morgondagens tidning', 'Han har redan löst korsordet.'],
    // Only at a certain time of year
    ['lussekatt', '🥯', 'A saffron bun', 'Two raisins. He counted them.', 'En lussekatt', 'Två russin. Han räknade dem.', d => d.m === 12 && d.d <= 13],
    ['pepparkaka', '🍪', 'A gingerbread biscuit', 'It broke in three. You may make a wish.', 'En pepparkaka', 'Den gick i tre bitar. Du får önska dig något.', d => d.m === 12 && d.d <= 23],
    ['kula', '🎄', 'A Christmas bauble', 'You can see yourself in it. And him, behind you.', 'En julgranskula', 'Du syns i den. Han också, bakom dig.', d => (d.m === 12 && d.d >= 14) || (d.m === 1 && d.d <= 13)],
    ['snoboll', '⚪', 'A snowball', 'He has been saving it since March.', 'En snöboll', 'Han har sparat den sedan i mars.', d => d.m === 1 || d.m === 2],
    ['semmellock', '🧁', 'The lid of a semla', 'He brought the lid. Only the lid.', 'Locket till en semla', 'Han kom med locket. Bara locket.', (d, E) => near(d, E, -54, -40)],
    ['vaffla', '🧇', 'A waffle', 'Slightly pecked.', 'En våffla', 'Lätt hackad.', d => d.m === 3 && d.d >= 22 && d.d <= 28],
    ['gulfjader', '🐣', 'A yellow feather', 'He does not wish to discuss Easter.', 'En gul fjäder', 'Han vill inte prata om påsken.', (d, E) => near(d, E, -7, 1)],
    ['krans', '🌼', 'A crown of flowers', 'He had it on until you looked.', 'En blomsterkrans', 'Han hade den på sig tills du tittade.', d => d.m === 6 && d.d >= 15 && d.d <= 28],
    ['krafta', '🦞', 'A crayfish', 'It is wearing a bib.', 'En kräfta', 'Den har haklapp.', d => d.m === 8],
    ['bulle', '🥐', 'Half a cinnamon bun', 'The sugar is still on it.', 'En halv kanelbulle', 'Pärlsockret är kvar.', d => d.m === 10 && d.d <= 7],
    ['pumpa', '🎃', 'A small pumpkin', 'It is also wearing a box.', 'En liten pumpa', 'Den har också låda.', d => d.m === 10 && d.d >= 24]
  ];
  const FBY = Object.fromEntries(F.map(f => [f[0], f])), FK = 'sp-finds';
  const near = (d, E, a, b) => { if (!E) return false; const n = Math.round((Date.UTC(d.y, d.m - 1, d.d) - Date.UTC(E.getFullYear(), E.getMonth(), E.getDate())) / 864e5); return n >= a && n <= b; };
  const dayKey = () => { const n = new Date(); return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`; };
  const finds = () => { let v = null; try { v = JSON.parse(localStorage.getItem(FK) || 'null'); } catch (e) {} return v && v.got ? v : { got: {}, last: '', id: '' }; };
  // One a day: something in season first, then something new, then something you already have.
  function findToday() {
    const v = finds(), t = dayKey(); if (v.last === t) return null;
    const n = new Date(), d = { y: n.getFullYear(), m: n.getMonth() + 1, d: n.getDate() }, E = window.SPDays ? SPDays.easter(d.y) : null;
    const inSeason = F.filter(f => f[6] && f[6](d, E) && !v.got[f[0]]), fresh = F.filter(f => !f[6] && !v.got[f[0]]);
    const f = inSeason.length ? pick(inSeason) : fresh.length ? pick(fresh) : pick(F.filter(f => !f[6]));
    const again = !!v.got[f[0]];
    if (!again) v.got[f[0]] = t; v.last = t; v.id = f[0]; v.again = again;
    try { localStorage.setItem(FK, JSON.stringify(v)); } catch (e) {}
    return f;
  }

  const CSS = `
.spp{background:#170838;border:1px solid #3a2470;border-radius:18px;padding:16px;color:#f3eefe;font-family:Jost,system-ui,sans-serif;position:relative}
.spp .k{font:italic 800 13px Montserrat,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#ff2d9c;margin:0 0 4px}
.spp .t{font:italic 900 21px/1.1 Montserrat,sans-serif;margin:0 0 2px;color:#f3eefe}
.spp .d{font-size:13px;color:#c9bfe6;margin:0 0 10px}
.spp .pstage{display:grid;grid-template-columns:96px minmax(0,1fr);gap:14px;align-items:center}
.spp .pet{position:relative;width:96px;height:96px;border-radius:50%;background:radial-gradient(circle at 50% 60%,#2a1a5e,#0d0424 70%);display:grid;place-items:center}
.spp .pet img{width:78px;height:78px;object-fit:contain;transition:filter .4s,transform .4s}
.spp.big .pstage{grid-template-columns:minmax(0,1fr);justify-items:center;text-align:center;gap:6px}
.spp.big .pet{all:unset;box-sizing:border-box;position:relative;display:grid;place-items:center;width:min(58vw,230px);aspect-ratio:1;cursor:pointer;touch-action:manipulation;border-radius:50%;background:radial-gradient(circle at 50% 50%,rgb(255 45 156/.42),transparent 66%)}
.spp.big .pet:focus-visible{outline:3px solid #ffd23f;outline-offset:-6px}
.spp.big .pet img{width:88%;height:88%;filter:drop-shadow(0 10px 20px rgb(0 0 0/.5))}
.spp.big .pet.peck{animation:spp-peck .32s ease}
.spp.big .ln{min-height:1.5em;max-width:34ch;margin:0 auto}
.spp .tag{color:#c9bfe6;font-size:15px;margin:2px auto 6px;max-width:32ch}
.spp .spp-hat{position:absolute;width:28%;left:54%;top:1%;rotate:14deg;pointer-events:none}
.spp .fi{margin:12px 0 0;padding:10px 12px;border-radius:14px;background:#0d0424;border:1px dashed #ffd23f88;font-size:14.5px;line-height:1.35}
.spp .fi .fk{font:italic 800 12.5px Montserrat,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#ffd23f;margin:0 0 4px}
.spp .fi .it{display:grid;grid-template-columns:46px minmax(0,1fr);gap:10px;align-items:center;margin:0}
.spp .fi .it>span:first-child{font-size:32px;line-height:1;text-align:center}
.spp .fi .it b{display:block;font:italic 800 16px Montserrat,sans-serif}
.spp .fi .it small{display:block;font-size:14px;color:#c9bfe6}
.spp .fi.new .it>span:first-child{animation:spp-drop .7s cubic-bezier(.3,1.5,.5,1)}
.spp .fi p{margin:0}
.spp .fi .fm{all:unset;box-sizing:border-box;cursor:pointer;display:inline-block;padding:8px 0 4px;color:#22e1ff;text-decoration:underline;text-underline-offset:3px}
.spp .fi .fm:focus-visible{outline:3px solid #ffd23f;outline-offset:2px;border-radius:4px}
.spp .fi ul{list-style:none;margin:8px 0 0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(52px,1fr));gap:6px}
.spp .fi li button{all:unset;box-sizing:border-box;cursor:pointer;display:grid;place-items:center;width:100%;height:48px;border-radius:12px;background:#22104a;font-size:26px;line-height:1}
.spp .fi li button:focus-visible{outline:3px solid #ffd23f}
.spp .fi li button[aria-pressed="true"]{outline:2px solid #22e1ff}
.spp .fi li.no button{color:#8f84b3;font:italic 900 18px Montserrat,sans-serif;background:#170838}
.spp .fi .fs{min-height:2.7em;margin-top:8px;color:#c9bfe6}
.spp .fi .fs b{color:#fff}
.spp .puff{position:absolute;left:27%;top:66%;width:0;height:0}
.spp .puff u{position:absolute;width:30px;height:30px;margin:-15px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#e6ff8f,#9fd63a 60%,#6fa82055);opacity:0;animation:spp-puff 1.5s ease-out forwards}
.spp .puff u:nth-child(2){--x:-62px;--y:-26px;--z:2.3;animation-delay:.09s}
.spp .puff u:nth-child(3){--x:-40px;--y:20px;--z:1.5;animation-delay:.18s}
.spp[data-s="tolerant"] .puff{left:73%;scale:-1 1}
.spp.big .pet.toot{animation:spp-toot .6s ease}
@keyframes spp-puff{0%{opacity:0;transform:scale(.2)}18%{opacity:.85}100%{opacity:0;transform:translate(var(--x,-52px),var(--y,-4px)) scale(var(--z,1.9))}}
@keyframes spp-toot{0%{transform:none}15%{transform:translateY(3%) scale(1.04,.94)}30%{transform:translate(3%,-6%) rotate(5deg)}45%{transform:translate(1%,-2%) rotate(-3deg)}60%{transform:translate(2%,-3%) rotate(3deg)}100%{transform:none}}
@media(prefers-reduced-motion:reduce){.spp .puff u{animation-name:spp-fade}}
@keyframes spp-fade{0%,60%{opacity:.7}100%{opacity:0}}
@keyframes spp-peck{0%{transform:none}40%{transform:rotate(-14deg) translateY(4%)}100%{transform:none}}
@keyframes spp-drop{0%{transform:translateY(-60px) rotate(-40deg);opacity:0}100%{transform:none;opacity:1}}
.spp .fx{position:absolute;inset:0;pointer-events:none;font-size:18px}
.spp .fx b{position:absolute;left:50%;top:40%;animation:spp-up 1.4s ease-out forwards;font-style:normal}
.spp .st{font:italic 800 16px Montserrat,sans-serif;margin:0 0 4px}
.spp .ln{font-size:15px;color:#c9bfe6;margin:0;min-height:2.6em}
.spp .bars{display:grid;gap:7px;margin:12px 0}
.spp .bar{display:grid;grid-template-columns:62px minmax(0,1fr) 36px;gap:8px;align-items:center;font-size:14px}
.spp .bar i{display:block;height:10px;border-radius:6px;background:#0d0424;overflow:hidden;border:1px solid #3a2470}
.spp .bar i span{display:block;height:100%;border-radius:6px;transition:width .5s}
.spp .bar em{font-style:normal;text-align:right;color:#c9bfe6;font-variant-numeric:tabular-nums}
.spp .btns{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
.spp .btns button{min-height:48px;border-radius:14px;border:1px solid #3a2470;background:#22104a;color:#f3eefe;font:italic 800 14px Montserrat,sans-serif;cursor:pointer;display:grid;place-items:center;gap:2px;padding:6px 4px}
.spp .btns button svg{width:20px;height:20px}
.spp .btns button:active{transform:translateY(2px)}
.spp .f{font-size:13px;color:#c9bfe6;margin:12px 0 0}
.spp .gr{display:flex;align-items:center;gap:12px;margin:12px 0 0;padding:10px 12px;border-radius:14px;background:#0d0424;border:1px solid #3a2470}
.spp .gr b{flex:none;width:42px;height:42px;border-radius:50%;display:grid;place-items:center;font:italic 900 22px Montserrat,sans-serif;background:#ffd23f;color:#1a0626}
.spp .gr p{margin:0;font-size:14px;line-height:1.35}
.spp .gr small{display:block;color:#c9bfe6;font-size:13px}
.spp .rk{margin:8px 0 0;font-size:14px;line-height:1.4;color:#ffd23f;font-style:italic}
.spp .rk span{display:block}
.spp .rk span+span{margin-top:3px;color:#c9bfe6}
.spp .rk[hidden]{display:none}
.spp[data-s="happy"] .pet img{filter:drop-shadow(0 0 10px #ff2d9c);animation:spp-bob 1.8s ease-in-out infinite}
.spp[data-s="content"] .pet img{filter:drop-shadow(0 0 6px #22e1ff)}
.spp[data-s="angry"] .pet img{filter:sepia(1) saturate(5) hue-rotate(-30deg) drop-shadow(0 0 8px #ff2b2b);animation:spp-shake .5s linear infinite}
.spp[data-s="angry"] .pet{background:radial-gradient(circle at 50% 60%,#5e1a1a,#0d0424 70%)}
.spp[data-s="hungry"] .pet img,.spp[data-s="thirsty"] .pet img{transform:rotate(10deg) translateY(4px)}
.spp[data-s="meh"] .pet img{filter:grayscale(1) brightness(.8);transform:rotate(-14deg) translateY(6px)}
.spp[data-s="tolerant"] .pet img{transform:scaleX(-1)}
@keyframes spp-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
@keyframes spp-shake{0%,100%{transform:translateX(0)}25%{transform:translateX(-2px) rotate(-3deg)}75%{transform:translateX(2px) rotate(3deg)}}
@keyframes spp-up{from{opacity:1;transform:translate(-50%,0)}to{opacity:0;transform:translate(-50%,-46px)}}
@media(prefers-reduced-motion:reduce){.spp .pet img,.spp.big .pet.peck,.spp.big .pet.toot,.spp .fi.new .it>span:first-child{animation:none!important}}
@media(max-width:380px){.spp:not(.big) .pstage{grid-template-columns:80px minmax(0,1fr)}.spp:not(.big) .pet{width:80px;height:80px}.spp:not(.big) .pet img{width:64px;height:64px}}`;
  const HAT = '<svg class="spp-hat" viewBox="0 0 24 22" aria-hidden="true"><path d="M3 17 C6 7 12 2 20 4 L17 16 Z" fill="#e0203f"/><rect x="1" y="15" width="18" height="5" rx="2.5" fill="#fff"/><circle cx="20.5" cy="4.5" r="3" fill="#fff"/></svg>';

  const ICON = {
    feed: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13h16a8 8 0 0 1-16 0z" fill="#ffd23f"/><circle cx="9" cy="10" r="1.4" fill="#ffd23f"/><circle cx="13" cy="9" r="1.4" fill="#ffd23f"/><circle cx="16" cy="11" r="1.4" fill="#ffd23f"/></svg>',
    water: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z" fill="#22e1ff"/></svg>',
    love: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill="#ff2d9c"/></svg>',
    hate: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 14.5a3.9 3.9 0 0 1-.3-7.8A5.4 5.4 0 0 1 17 6.2a4.2 4.2 0 0 1 .3 8.3z" fill="#b9a7e6"/><path d="M6.5 19.2q1.8-2.4 3.7 0t3.7 0 3.7 0" fill="none" stroke="#b9a7e6" stroke-width="2" stroke-linecap="round"/></svg>'
  };
  const COL = { food: '#ffd23f', water: '#22e1ff', mood: '#ff2d9c' };

  // ---- Worldwide ranking. Each browser signs in anonymously and keeps one record:
  // its care percentage and hours of care. Nothing else is sent.
  const AK = 'sp-pet-auth', RK = 'sp-pet-rank', EVERY = 20 * 6e4;
  const jget = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  const jset = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  function rankCache() { const c = jget(RK); return c && typeof c.x === 'number' ? c : null; }
  async function token() {
    let a = jget(AK);
    if (a && a.id && a.exp > Date.now() + 6e4) return a;
    let j;
    if (a && a.rt) {
      const res = await fetch('https://securetoken.googleapis.com/v1/token?key=' + FB.key, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(a.rt) });
      if (res.ok) { j = await res.json(); a = { id: j.id_token, rt: j.refresh_token, uid: j.user_id, exp: Date.now() + (+j.expires_in || 3600) * 1e3 }; }
      else a = null;
    }
    if (!a || !a.id) {
      const res = await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=' + FB.key, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{"returnSecureToken":true}' });
      if (!res.ok) throw new Error('auth');
      j = await res.json();
      a = { id: j.idToken, rt: j.refreshToken, uid: j.localId, exp: Date.now() + (+j.expiresIn || 3600) * 1e3 };
    }
    jset(AK, a);
    return a;
  }
  async function count(a, col, below) {
    const q = { from: [{ collectionId: col }] };
    if (below != null) q.where = { fieldFilter: { field: { fieldPath: 'pct' }, op: 'LESS_THAN', value: { integerValue: String(below) } } };
    const res = await fetch(`https://firestore.googleapis.com/v1/projects/${FB.project}/databases/(default)/documents:runAggregationQuery`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + a.id }, body: JSON.stringify({ structuredAggregationQuery: { structuredQuery: q, aggregations: [{ alias: 'n', count: {} }] } }) });
    if (!res.ok) throw new Error('count');
    const j = await res.json();
    return +(((j[0] || {}).result || {}).aggregateFields || {}).n?.integerValue || 0;
  }
  let busy = false;
  async function syncRank(g, hrs) {
    if (!FB.key || !FB.project || !g || busy || !navigator.onLine) return;
    const c = jget(RK);
    if (c && c.p === g.p && Date.now() - c.at < EVERY) return;
    busy = true;
    try {
      const a = await token();
      const body = JSON.stringify({ fields: { pct: { integerValue: String(g.p) }, hrs: { integerValue: String(Math.max(1, Math.min(200000, Math.round(hrs)))) } } });
      const put = col => fetch(`https://firestore.googleapis.com/v1/projects/${FB.project}/databases/(default)/documents/${col}/${a.uid}?updateMask.fieldPaths=pct&updateMask.fieldPaths=hrs`, { method: 'PATCH', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + a.id }, body }).then(r => { if (!r.ok) throw new Error('save'); });
      await Promise.all(SE ? [put('keepers'), put('sweden')] : [put('keepers')]);
      const [n, below, sn, sbelow] = await Promise.all([count(a, 'keepers', null), count(a, 'keepers', g.p), count(a, 'sweden', null), count(a, 'sweden', g.p)]);
      const others = (tot, me) => Math.max(0, tot - (me ? 1 : 0));
      const pc = (b, tot) => tot > 0 ? Math.round(100 * b / tot) : 0;
      jset(RK, { at: Date.now(), p: g.p, n, x: pc(below, others(n, true)), sn, sx: pc(sbelow, others(sn, SE)) });
    } finally { busy = false; }
  }

  // Now and again a tap makes him let one go: two, three or four taps after the last one, never announced.
  const nextFart = () => 2 + Math.floor(Math.random() * 3);
  let toGo = nextFart();
  const FART = {
    en: ['That was the floor.', 'He looks at you, as if it was you.', 'The Institute has opened a window.', 'He denies it.', 'It has been noted in your file.', 'He does not say sorry.', 'That one had been waiting since 1967.', 'He is as surprised as you are. He is not.', 'Please keep your box on.', 'It is a compliment, in Borlänge.', 'He has nothing to add.'],
    sv: ['Det var golvet.', 'Han tittar på dig, som om det var du.', 'Institutet har öppnat ett fönster.', 'Han nekar.', 'Det har antecknats i din akt.', 'Han ber inte om ursäkt.', 'Den hade väntat sedan 1967.', 'Han är lika förvånad som du. Det är han inte.', 'Behåll lådan på.', 'I Borlänge är det en komplimang.', 'Han har inget att tillägga.']
  };
  // Tapping him. Most of the time he says nothing, which is also an answer.
  function tapped(sv) {
    let n = 1; try { n = (JSON.parse(localStorage.getItem('sp.pecks') || '0') || 0) + 1; localStorage.setItem('sp.pecks', JSON.stringify(n)); } catch (e) {}
    if (--toGo <= 0 && n % 10 && n % 25) {   // the counted taps keep their own lines, so he holds it in until the next one
      toGo = nextFart();
      if (window.SPSound) SPSound.play('fart');
      if (navigator.vibrate) navigator.vibrate([30, 20, 45, 20, 60]);
      return { fart: true, line: pick(FART[sv ? 'sv' : 'en']) };
    }
    if (window.SPSound) SPSound.play(n % 25 === 0 ? 'crow' : 'cluck');
    if (navigator.vibrate && n % 5 === 1) navigator.vibrate(18);
    if (n === 100) return sv ? 'Hundra tryck. Institutet vill gärna växla några ord med dig.' : 'One hundred taps. The Institute would like a word.';
    if (n % 10 === 0) return sv ? `Du har tryckt på tuppen ${n} gånger. Han har inte tryckt tillbaka.` : `You have tapped the rooster ${n} times. He has not tapped you back.`;
    return n % 3 === 1 ? pick(sv ? ['Hack.', 'Han har tittat på dig. Det är allt.', 'Tuppen tar inte emot önskemål.', 'Han vill inte prata om det.', 'Den vet var du bor.', 'Hack. Hack.', 'Han var här hela tiden.', 'Vänd dig inte om.', 'Tuppen har noterat ditt tryck.']
      : ['Peck.', 'He has looked at you. That is all.', 'Tuppen does not take requests.', 'He will not discuss it.', 'It knows where you live.', 'Peck. Peck.', 'He was here the whole time.', 'Do not turn around.', 'The rooster has noted your tap.']) : '';
  }

  function mount(el, opt) {
    if (!el) return;
    opt = opt || {};
    const t = T[opt.sv ? 'sv' : 'en'];
    if (!document.getElementById('spp-css')) { const st = document.createElement('style'); st.id = 'spp-css'; st.textContent = CSS; document.head.appendChild(st); }
    let s = load(); save(s);
    el.classList.add('spp'); el.classList.toggle('big', !!opt.big);
    const inner = `<img src="${opt.img || 'media/rooster.png'}" alt="">${opt.hat ? HAT : ''}<span class="fx" data-r="fx"></span>`;
    el.innerHTML = `<p class="k">${t.kick}</p><h2 class="t">${t.title}</h2><p class="d" data-r="day"></p>
<div class="pstage">${opt.big ? `<button type="button" class="pet" data-r="pet" aria-label="${t.tap}">${inner}</button>` : `<div class="pet">${inner}</div>`}
<div>${opt.tag ? `<p class="tag">${opt.tag}</p>` : ''}<p class="st" data-r="st"></p><p class="ln" data-r="ln" aria-live="polite"></p></div></div>
<div class="bars">${['food', 'water', 'mood'].map(k => `<div class="bar"><span aria-hidden="true">${t[k]}</span><i role="meter" aria-label="${t[k]}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span data-r="${k}" style="background:${COL[k]}"></span></i><em data-r="${k}n" aria-hidden="true"></em></div>`).join('')}</div>
<div class="btns"><button type="button" data-a="feed" aria-label="${t.aFeed}">${ICON.feed}<span>${t.bFeed}</span></button><button type="button" data-a="water" aria-label="${t.aWater}">${ICON.water}<span>${t.bWater}</span></button><button type="button" data-a="love" aria-label="${t.aLove}">${ICON.love}<span>${t.bLove}</span></button><button type="button" data-a="hate" aria-label="${t.aHate}">${ICON.hate}<span>${t.bHate}</span></button></div>
<div class="fi" data-r="fi"></div>
<div class="gr" data-r="gr"></div>
<p class="spl-streak" data-streak="care" hidden></p>
<div class="rk" data-r="rk" aria-live="polite" hidden></div>
<p class="f">${t.fine(t[opt.where === 'phone' ? 'phone' : 'browser'])}</p>`;
    const r = n => el.querySelector(`[data-r="${n}"]`);
    let said = null;
    function draw() {
      const k = state(s);
      el.dataset.s = k;
      r('st').textContent = `${t.st}: ${t.states[k]}`;
      r('ln').textContent = said || t.lines[k];
      ['food', 'water', 'mood'].forEach(x => { const v = Math.round(s[x]); r(x).style.width = v + '%'; r(x + 'n').textContent = v; r(x).parentNode.setAttribute('aria-valuenow', v); });
      const n = Math.floor((Date.now() - (s.born || Date.now())) / 864e5) + 1;
      r('day').textContent = t.day(n);
      const g = grade(s);
      if (g && g.g === 'A' && window.SPLoyal) SPLoyal.award('cA');
      r('gr').innerHTML = g ? `<b aria-hidden="true">${g.g}</b><p>${t.grade}: ${g.g}. ${t.gl[g.g]}<small>${t.gp(g.p)}</small></p>` : `<p><small>${t.gnew}</small></p>`;
    }
    function showRank() {
      const c = rankCache(), e = r('rk');
      if (!c || !grade(s)) { e.hidden = true; return; }
      const lines = [c.n < 5 ? t.rkFew(c.n) : t.rk(c.x)];
      if (typeof c.sn === 'number') lines.push(c.sn === 0 ? t.rkSeNone : c.sn < 5 ? t.rkSeFew(c.sn) : t.rkSe(c.sx));
      e.replaceChildren(...lines.map(x => { const sp = document.createElement('span'); sp.textContent = x; return sp; }));
      e.hidden = false;
    }
    // What he has found: today's thing, and the whole collection behind a button.
    const esc = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const nm = f => opt.sv ? [f[4], f[5]] : [f[2], f[3]];
    let openF = false;
    function drawFinds(fresh) {
      const e = r('fi'), v = finds(), f = v.last === dayKey() ? FBY[v.id] : null, n = Object.keys(v.got).filter(k => FBY[k]).length;
      e.classList.toggle('new', !!fresh);
      e.innerHTML = `<p class="fk">${t.fk}</p>${f ? `<p class="it"><span aria-hidden="true">${f[1]}</span><span>${t.fToday}: <b>${esc(nm(f)[0])}</b><small>${esc(v.again ? t.fAgain : nm(f)[1])}</small></span></p>` : `<p>${t.fWait}</p>`}
${n ? `<button type="button" class="fm" aria-expanded="${openF}">${openF ? t.fLess : t.fAll(n + '/' + F.length)}</button>` : ''}${openF ? `<ul>${F.map(x => `<li class="${v.got[x[0]] ? '' : 'no'}"><button type="button" data-f="${x[0]}" aria-pressed="false" aria-label="${esc(v.got[x[0]] ? nm(x)[0] : t.fMiss)}"><span aria-hidden="true">${v.got[x[0]] ? x[1] : '?'}</span></button></li>`).join('')}</ul><p class="fs" aria-live="polite"></p>` : ''}`;
      const m = e.querySelector('.fm');
      if (m) m.addEventListener('click', () => { openF = !openF; drawFinds(); e.querySelector('.fm').focus({ preventScroll: true }); });
      e.querySelectorAll('[data-f]').forEach(b => b.addEventListener('click', () => {
        const x = FBY[b.dataset.f], g = v.got[x[0]];
        e.querySelectorAll('[data-f]').forEach(o => o.setAttribute('aria-pressed', String(o === b)));
        e.querySelector('.fs').innerHTML = g ? `<b>${esc(nm(x)[0])}.</b> ${esc(nm(x)[1])} <small>${esc(t.fOn(g))}</small>` : `<b>${t.fMiss}.</b> ${x[6] ? t.fSeason + '.' : ''}`;
      }));
    }
    function maybeFind() {
      if (s.food < 50 || s.water < 50) return;
      const f = findToday(); if (!f) return;
      setTimeout(() => { said = t.fNew; draw(); drawFinds(true); if (window.SPSound) SPSound.play('gift'); try { window.dispatchEvent(new CustomEvent('sp-loyal')); } catch (e) {} }, 700);
    }
    function pop(ch) { const b = document.createElement('b'); b.textContent = ch; r('fx').appendChild(b); setTimeout(() => b.remove(), 1500); }
    function puff() { const b = document.createElement('i'); b.className = 'puff'; b.innerHTML = '<u></u><u></u><u></u>'; r('fx').appendChild(b); setTimeout(() => b.remove(), 1700); }
    el.querySelectorAll('[data-a]').forEach(b => b.addEventListener('click', () => {
      s = load();
      const a = b.dataset.a;
      said = { feed: () => s.food > 92 ? t.full : pick(t.feed), water: () => s.water > 92 ? t.wet : pick(t.drink), love: () => s.mood < 25 ? t.loveAngry : pick(t.love), hate: () => pick(t.hate) }[a]();
      pop({ feed: '·', water: '💧', love: '♥', hate: '!' }[a]);
      give(s, a); save(s); draw();
      if (window.SPSound) SPSound.play(a);
      if ((a === 'feed' || a === 'water') && window.SPLoyal) SPLoyal.mark('care');
      if (a === 'feed' || a === 'water') maybeFind();
      clearTimeout(el._spp); el._spp = setTimeout(() => { said = null; draw(); }, 5000);
    }));
    if (opt.big) r('pet').addEventListener('click', () => {
      const b = r('pet'), x = tapped(!!opt.sv), line = x.fart ? x.line : x;
      b.classList.remove('peck', 'toot'); void b.offsetWidth; b.classList.add(x.fart ? 'toot' : 'peck');
      if (x.fart) puff();
      if (line) { said = line; draw(); clearTimeout(el._spp); el._spp = setTimeout(() => { said = null; draw(); }, 5000); }
    });
    draw(); drawFinds(); showRank();
    addEventListener('sp-newday', () => { s = load(); save(s); draw(); drawFinds(); });
    const sync = () => syncRank(grade(s), s.total).then(showRank, () => {});
    sync();
    // Keep him ticking while the page is open, and catch up when it comes back.
    setInterval(() => { s = load(); save(s); draw(); sync(); }, 60000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) { s = load(); save(s); draw(); sync(); } });
  }
  window.SPPet = { mount, _finds: F, _load: load, _save: save, _give: give, _grade: grade, _find: findToday, _tap: tapped };
})();
