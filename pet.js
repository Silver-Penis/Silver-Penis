/* Tuppen, the Institute's care programme. One rooster per visitor, kept in this browser.
   Shared by the website and the app (same storage key, same origin).
   Use: SPPet.mount(element, {sv: true|false, img: 'media/rooster.png', where: 'browser'|'phone', big, hat, tag})
   big: draw him large, as a button that can be tapped (the taps are counted in 'sp.pecks'); hat puts a Christmas hat on him; tag is a line under him.
   Feed him once and water him once, and once a day he puts something he has found in front of you. He keeps a list.
   Since 24 Dec 2026 he also has: shine (a sponge goes round him, and he crows at 100), treats he has opinions about and one he craves each day, a frisbee, Institute
   paragraphs to read to him, and since 26 Dec a small scene for every care button (search for 'Small scenes'), sleep at night and a tea towel, a greeting and a logbook for your time away, a temperament, a standing with you
   that grows a little each day and never goes down, a file of facts that opens up with it, and a wardrobe. None of it changes the care grade. */
(function () {
  const KEY = 'sp-pet';
  const RATE = { food: 2, water: 2.4 };        // points lost per hour. One meal and one bowl of water a day is enough, so a daily visitor gets top marks
  const WEEK = 168;                             // the care grade looks at the last seven days
  const CAP_H = 24 * 21;                        // never count more than three weeks away
  const clamp = v => Math.max(0, Math.min(100, v));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const SHINE = 2;                              // chrome lost per hour: he starts to rust after about a day and is fully rusty after two. Shine is for looks: it never counts towards the care grade
  const GLEAM = 95;                             // from here he gleams, and then the job is done: the bar goes all the way to 100
  // Bond: grows a little every day you look after him, at most 10 points a day, and never goes down.
  const LV = [0, 6, 16, 30, 50, 75, 105, 140, 185, 240], DAYCAP = 10;
  const level = b => { let i = 0; while (i + 1 < LV.length && b >= LV[i + 1]) i++; return i; };
  // Five temperaments. fav: favourite treat, no: the one he will not have, act: favourite pastime.
  const PERS = { byr: { fav: 'knacke', no: 'kanel', act: 'polish' }, poet: { fav: 'lingon', no: 'kottbulle', act: 'read' }, diva: { fav: 'kanel', no: 'sill', act: 'polish' }, filo: { fav: 'salmiak', no: 'lingon', act: 'read' }, sport: { fav: 'kottbulle', no: 'salmiak', act: 'play' } };
  const TREATS = ['kottbulle', 'sill', 'kanel', 'knacke', 'salmiak', 'lingon'];
  const TICON = { kottbulle: '🧆', sill: '🐟', kanel: '🥐', knacke: '🍘', salmiak: '🍬', lingon: '🍒' };
  // What he can wear, and the bond level that unlocks it. The Christmas hat comes with the season.
  const WEAR = [['box', 1], ['bow', 2], ['beret', 4], ['shades', 6], ['crown', 8]];
  // Worldwide and Swedish ranking (Firebase project silver-penis-tuppen, free plan). The sign-in is in scores.js.
  const FB = { project: 'silver-penis-tuppen' };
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
      if (typeof s.shine === 'number') s.shine = clamp(s.shine - SHINE * h);
      s.t = now;
    }
    // Added in the deeper care programme. A keeper from before starts with some bond already, from the care they gave.
    if (typeof s.shine !== 'number') s.shine = 75;
    if (typeof s.bond !== 'number') s.bond = Math.min(75, 3 * Math.round((s.good || 0) / 24));
    if (!PERS[s.pers]) s.pers = pick(Object.keys(PERS));
    if (!s.ac) s.ac = {};
    if (!s.kn) s.kn = {};
    return s;
  }
  function save(s) { s.t = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }

  const buff = (s, n) => { const v = clamp((s.shine || 0) + n); s.shine = v < GLEAM ? v : 100; };
  // What a button does to him. However hungry he was, one meal and one bowl of water always last him a whole day.
  function give(s, a) {
    if (a === 'feed') s.food = clamp(Math.max(80, s.food + 50));
    if (a === 'water') s.water = clamp(Math.max(85, s.water + 60));
    if (a === 'treat') s.food = clamp(s.food + 6);
    if (a === 'polish') buff(s, 15);
    s.mood = clamp(s.mood + ({ feed: 2, water: 2, love: 12, hate: -15, treat: 4, polish: 3, play: 6, read: 4, tuck: 4 }[a] || 0));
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

  // ---- The deeper care programme: his day and night, his standing with you, his tastes.
  const ymd = n => `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`;
  const nightKey = () => ymd(new Date(Date.now() - 12 * 36e5));   // a night belongs to the evening it started
  const hour = () => { const n = new Date(); return n.getHours() + n.getMinutes() / 60; };
  const isNight = () => { const h = hour(); return h >= 22 || h < 6.5; };
  const bedtime = () => { const h = hour(); return h >= 20 || h < 6.5; };
  // Bond points for something done today, once per kind of thing, up to DAYCAP a day. Returns the new level when there is one.
  function earn(s, why, n) {
    const d = ymd(new Date());
    if (!s.bd || s.bd.d !== d) s.bd = { d, n: 0, w: [] };
    if (s.bd.w.includes(why) || s.bd.n >= DAYCAP) return 0;
    const add = Math.min(n, DAYCAP - s.bd.n), was = level(s.bond);
    s.bd.w.push(why); s.bd.n += add; s.bond += add;
    return level(s.bond) > was ? level(s.bond) : 0;
  }
  // What he wants today: the same all day, often his favourite, never the one he will not eat.
  function craving(s) {
    let h = 7; for (const c of ymd(new Date()) + s.pers) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    const p = PERS[s.pers]; if (h % 5 < 2) return p.fav;
    const ok = TREATS.filter(x => x !== p.no); return ok[(h >>> 3) % ok.length];
  }
  // Today's wish: usually a treat (the craving), now and then something to do with him.
  const ACTS = ['polish', 'play', 'read'];
  function wish(s) {
    let h = 11; for (const c of ymd(new Date()) + s.pers + 'w') h = (h * 33 + c.charCodeAt(0)) >>> 0;
    return h % 7 < 2 ? ['act', h % 3 === 0 ? PERS[s.pers].act : ACTS[(h >>> 4) % 3]] : ['treat', craving(s)];
  }
  const taste = (s, id) => id === PERS[s.pers].fav ? 'fav' : id === PERS[s.pers].no ? 'no' : 'ok';
  // A few lines from his logbook for the hours you were away (the last day of them). Kept as [time, list, index] so it reads in either language.
  function diary(from, to, hungry) {
    const span = to - from; if (!(span >= 3 * 36e5)) return null;
    const start = Math.max(from, to - 864e5), n = span > 10 * 36e5 ? 3 : 2, used = new Set(), i = [];
    for (let k = 0; k < n; k++) {
      const at = new Date(start + (to - start) * (k + 0.5 + (Math.random() - 0.5) * 0.6) / n), h = at.getHours();
      const list = h >= 22 || h < 6 ? 'logNight' : hungry && k === n - 1 ? 'logHungry' : 'log', len = T.en[list].length;
      let x = 0; for (let tries = 0; tries < 20; tries++) { x = Math.floor(Math.random() * len); if (!used.has(list + x)) break; }
      used.add(list + x); i.push([String(h).padStart(2, '0') + ':' + String(at.getMinutes()).padStart(2, '0'), list, x]);
    }
    return { i, more: Math.max(0, Math.floor(span / 864e5) - 1) };
  }

  const T = {
    en: {
      kick: 'Tuppen is in your care', title: 'Visit Tuppen',
      day: n => `Day ${n} in your care`,
      food: 'Food', water: 'Water', mood: 'Mood', st: 'State',
      bFeed: 'Feed', bWater: 'Water', bLove: 'Love', bHate: 'Sulk',
      aFeed: 'Feed Tuppen', aWater: 'Give Tuppen water', aLove: 'Show Tuppen love', aHate: 'Sulk at Tuppen',
      states: { meh: 'Very unimpressed', angry: 'Angry', thirsty: 'Thirsty', hungry: 'Hungry', happy: 'Happy, for a rooster', content: 'Content', tolerant: 'Tolerating you', asleep: 'Asleep', dull: 'Rusty' },
      lines: {
        meh: 'No food, no water. He is not dead. He is unimpressed.',
        angry: 'He is angry. He has been through a lot.',
        thirsty: 'He keeps looking at the empty bowl, then at you.',
        hungry: 'He is pecking at nothing. It is a message.',
        happy: 'He is happy, for a rooster. He will not say so.',
        content: 'He is content. Please do not make a fuss.',
        tolerant: 'He is tolerating you.',
        asleep: 'He is asleep. He sleeps like a rooster: badly, and on one leg.',
        dull: 'He has gone rusty. He blames the weather.'
      },
      feed: ['He eats. He does not say thank you.', 'He eats it in a dignified way.'],
      full: 'He is full. He eats it anyway, to make a point.',
      feedHat: ['He eats. The bowl is on his head now. Please do not mention it.', 'He wears the bowl. He says it was always a hat.'],
      feedKick: ['He eats, and sends the bowl back to the kitchen.', 'He is finished. The bowl has left the building.'],
      drink: ['He drinks. Some of it.', 'He drinks, then looks at you for a long time.'],
      wet: 'He has had enough water. He looks at the bowl.',
      gargle: ['He gargles. It is almost the national anthem.', 'He gargles something from 1967.'],
      splash: ['He shakes himself dry. Now you are wet.', 'It was a drink. He took it as a bath.'],
      love: ['He allows it.', 'His comb goes slightly pinker.', 'He leans in. Barely.'],
      loveAngry: 'He is still angry. But he noticed.',
      hug: ['A hug. He waits for it to be over. He does not leave.', 'He is hugged. He looks straight ahead, like a lamp post.'],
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
      fk: 'Found by Tuppen', fWait: 'He has found something for you. Food and water first.', fNew: 'He puts something down in front of you.', fNewZ: 'He puts something down in front of you, in his sleep.', fToday: 'Today he brought you',
      fNone: 'He has nothing more to give you today. He will look again tomorrow.', fAgain: 'You already had one. Now there are two.',
      fAll: n => `See everything he has found (${n})`, fLess: 'Put it all away', fMiss: 'Not found yet', fSeason: 'Only at a certain time of year', fOn: d => `Found ${d}`,
      shine: 'Shine',
      bTreat: 'Treat', bPolish: 'Polish', bPlay: 'Play', bRead: 'Read', bTuck: 'Tuck in',
      aTreat: 'Give Tuppen a treat', aPolish: 'Polish Tuppen', aPlay: 'Play with Tuppen: throw him the frisbee', aRead: 'Read to Tuppen', aTuck: 'Tuck in Tuppen for the night',
      trayH: 'Pick a treat. He has opinions.', crave: n => `Today he seems to want: ${n}.`,
      treats: { kottbulle: 'Meatball', sill: 'Pickled herring', kanel: 'Cinnamon bun', knacke: 'Crispbread', salmiak: 'Salty liquorice', lingon: 'Lingonberries' },
      tFav: n => `${n}. His favourite. He does a small, dignified dance.`,
      tCrave: 'It was exactly what he wanted. He looks at you differently now. For a moment.',
      tOk: ['He eats it. He would like to see the menu.', 'Acceptable. He has had worse, in 1967.', 'He eats it slowly, so you know it was not his idea.'],
      tNo: ['He eats it out of principle. The principle is unclear.', 'He eats it. He would like it noted that he did not enjoy it.', 'He looks at it for a long time. Then at you. Then he eats it, as a warning.'],
      tMany: 'Enough treats for today. He is a rooster, not a bakery.',
      rub: 'The sponge goes round. Rub along if you like. Gently. He is chrome, not a car.',
      pol: ['He gleams a little more.', 'You can see yourself in his chest. He can see you too.', 'He stands very still, as if this happens to him every day.'],
      polFull: 'Kuckeliku! He is gleaming. Passing ships could steer by him.',
      polAgain: 'He is already gleaming. Any more and he will be visible from space.',
      play: {
        chase: ['He chases it. He catches it. He does not know what to do now.', 'He runs after it with great dignity, then forgets why.'],
        ignore: ['He watches it sail past. He has seen plates before.', 'He looks at the frisbee, then at you. Neither of you moves.'],
        sit: ['He sits on it. It is his now.', 'He sits on the frisbee as if it were an egg. Do not ask.'],
        peck: ['He pecks it twice. It is now a slightly different frisbee.', 'He pecks it once, to show it who is in charge.'],
        back: ['He brings it back. The Institute is shaken.', 'He brings it back and drops it at your feet. This has never happened before.']
      },
      bull: ['§ 3. A box shall be worn facing forward, unless facing backward.', '§ 7. Roosters may not be opened.', '§ 11. Fika is at ten. Fika is also at three. Fika is a state of mind.', '§ 14. Foil must be folded, never scrunched. Scrunching is reported.', '§ 19. Volunteers shall not tap the rooster more than necessary. Nobody knows how much is necessary.', '§ 22. Pianos must be kept at least one rooster away from the public.', '§ 26. The queue is the queue.', '§ 31. Silence in the reading room. This includes the rooster.', '§ 40. The Institute thanks you for reading paragraph 40.', '§ 52. Lagom is the correct amount. The correct amount is lagom.', '§ 61. Any feather found on the premises belongs to the rooster, even if it does not.', '§ 77. This paragraph has been removed for your safety.'],
      readR: {
        nod: ['He nods slowly. He agrees with all of it.', 'He nods once. He has read it before.'],
        sleep: ['He is asleep by the second word.', 'His eyes close. He says he is resting them.'],
        argue: ['He disagrees. He has written to them.', 'He turns away. He will be appealing.'],
        keen: ['He listens to every word. He would like it read again, slower.', 'He leans in. Paragraphs are his favourite thing.']
      },
      tuck: ['You put the tea towel over him. He says nothing. He is asleep in seconds.', 'You tuck him in. He pretends to be annoyed. He is asleep before he finishes.'],
      tuckZ: ['You put the tea towel over him. He does not wake up. He smiles, or it is just the beak.', 'You put the tea towel over him, quietly. He mutters something and turns over.'],
      tuckAgain: ['You put the tea towel back. He closes one eye. The other one is watching you.', 'Tucked in, again. He has made a note of the time.'],
      tuckRead: ['You read him one paragraph and put the tea towel over him. He is asleep before the full stop.', 'You read one paragraph, quietly, and put the tea towel over him. One eyelid moves. He heard it.'],
      tuckMoose: 'He counts sheep. The third one was a moose. He counts it anyway.', tuckRoo: 'He counts sheep. The third one was a kangaroo. He has questions, but not tonight.',
      tucked: 'He is already tucked in. Please lower your voice.',
      woke: 'He wakes up. It is the middle of the night. He will remember this.',
      wokeT: ['He wakes up. The tea towel falls off. He looks at it, and then at you.', 'He is awake, and the tea towel is on the floor. He will need tucking in again.'],
      sleepFeed: ['He eats without opening his eyes. In the morning he will deny it.', 'He eats in his sleep. It is not clear who is in charge.'],
      sleepDrink: ['He drinks in his sleep. He does it with dignity.', 'He drinks without waking up. The Institute is taking notes.'],
      sleepTap: ['Shh.', 'He clucks in his sleep. It sounds like your name.', 'He mutters something about paragraph 14.'],
      loveLo: ['He steps back. He does not know you yet.', 'He allows it, from a distance.'],
      loveHi: ['He rests his head on your hand for one second. Then denies it.', 'He makes a small sound. It is not a cluck. The Institute has no word for it.', 'He leans in. Not barely. Properly.'],
      tooMuch: { love: 'That is enough love for one minute. He has a reputation.', hate: 'He is now sulking back at you. It is very effective.', feed: 'He has stopped eating to watch you press the button.', water: 'He is not a pond.', play: 'He is tired of the frisbee. He wants to discuss your intentions.', read: 'He has heard enough paragraphs for now.' },
      gFirst: 'This is Tuppen. He is in your care now. He did not ask for this, and neither did you.',
      gAgain: ['Oh. You again.', 'He had only just stopped thinking about you.', 'Back already. He will allow it.'],
      gLo: ['He looks up. He looks down again.', 'He notices you. He makes a note.'],
      gMid: ['He walks over to you. Slowly, so it does not look like hurrying.', 'He was waiting by the door. He says he was not.'],
      gHi: ['He runs to you. He stops just before, as if it was an accident.', 'He has kept your place warm. He sat on it all day.', 'He crows once, quietly, for you only.'],
      gLong: n => `${n} days. He counted. He will not mention it.`,
      gSulk: 'He has not forgotten yesterday. He has forgiven it, slightly.',
      gTuck: 'He slept well. He has folded the tea towel. Badly.',
      gMorn: 'Kuckeliku. He has been up since four. Waiting. Not for you.',
      gMile: { 7: 'One week in your care. He knows your footsteps now. He hides when he hears them.', 30: 'One month. The Institute has opened a small file on you.', 100: 'Day 100. He has prepared nothing. He wanted you to know he thought about it.', 365: 'One year. He will not say it, so the Institute will: thank you.' },
      logT: 'While you were away',
      log: ['Looked at a wall. The wall looked back.', 'Walked to the window. Walked back.', 'Counted the foil boxes. One is missing. It is on your head.', 'Practised crowing. Quietly, so nobody would know.', 'Pecked at a crumb. It was not a crumb.', 'Stood on one leg for no reason.', 'Wrote a complaint. Ate the complaint.', 'Looked for you behind the sofa.', 'Listened to the radio. Disagreed with it.', 'Had a long think. Nothing came of it.', 'Sat in your spot, to keep it warm.', 'Watched a pigeon. Did not approve.', 'Sorted his finds by colour, then by fear.', 'Waited by the door. Briefly. Then for longer.'],
      logHungry: ['Looked at the empty bowl. The bowl looked back.', 'Thought about eating the Allen key. Did not.'],
      logNight: ['Slept. Dreamed of a very large crispbread.', 'Woke in the night. Checked the box was still there. Slept.', 'Clucked in his sleep.'],
      logMore: n => `And ${n} more ${n === 1 ? 'day' : 'days'}. The Institute has the rest on file.`,
      bondT: 'Your standing', lv: ['Stranger', 'Acquaintance', 'Tolerated', 'Regular', 'Colleague', 'Trusted', 'Confidant', 'Friend of the rooster', 'Almost family', 'Fellow rooster'],
      next: n => `Next: ${n}`, top: 'The highest standing there is.',
      grow: 'Your standing grows a little every day you look after him. It never goes down.',
      lvUp: n => `The Institute has stamped your file. New standing: ${n}.`,
      newFact: 'A new fact has been added to his file.', newWear: w => `Something new in his wardrobe: ${w}.`,
      file: 'His file', fileClose: 'Close his file',
      persT: 'Temperament', persWait: n => `Being assessed. Ready when you are ${n}.`,
      pers: { byr: ['The Bureaucrat.', 'Likes order, stamps and a clean surface. Has opinions about margins.'], poet: ['The Poet.', 'Stares out of windows. Believes every paragraph is a poem, if read slowly.'], diva: ['The Diva.', 'Knows exactly how he looks. Would like you to know too.'], filo: ['The Philosopher.', 'Has been thinking about one question since 1967. Will not say which.'], sport: ['The Athlete.', 'Always moving. Mostly in circles. Calls it training.'] },
      favT: 'Favourite treat', noT: 'Would rather not eat', actT: 'Favourite pastime', unknown: 'Not known yet. Try things.',
      acts: { polish: 'Being polished', play: 'The frisbee', read: 'Being read to' },
      actFound: 'He clearly enjoys this. It has been noted in his file.',
      factsT: 'Known facts', factsNone: 'Nothing yet. He is a private rooster.',
      facts: ['He has a middle name. It is also Tuppen.', 'He is afraid of the dishwasher. He respects it.', 'He was in Borlänge in 1967. He does not talk about Borlänge.', 'He sleeps on one leg. Always the left. The right one is for emergencies.', 'He can count to eleven. He sees no reason to go further.', 'He has never once been on time. He has never once been late.', 'He keeps one of your hairs in his collection. It is labelled.', 'When you are gone he sits facing the door. When you come back he turns around, quickly.', 'He would wear the box for you. He has thought about it.'],
      wardT: 'Wardrobe', wNone: 'Nothing', wLock: n => `At ${n}`,
      wear: { box: 'A foil box', bow: 'A bow tie', beret: 'A beret', shades: 'Sunglasses', crown: 'A crown', santa: 'A Christmas hat' },
      wearOn: ['He wears it as if he had always worn it.', 'He looks at his reflection. He approves, quietly.'],
      wearOff: 'He is himself again. He always was.',
      radio: 'He is listening to the radio. He moves his head. He is not dancing.',
      wishH: { polish: 'He keeps looking at the sponge.', play: 'He keeps looking at the frisbee.', read: 'He keeps looking at the rulebook. He wants a paragraph.', bed: 'He keeps looking at the rulebook. He wants a paragraph when you tuck him in.' },
      wishOk: 'It was what he wanted today.',
      hap: { pigeon: 'A pigeon visits. He does not approve. The pigeon does not care.', letter: 'A letter from the Institute: “Your rooster is in order. Carry on.”', sun: 'A sunbeam finds him. He gleams on purpose.', snow: 'It is snowing. He has never seen snow. He pretends he has.' },
      makeUp: ['He holds out for exactly one second. Then he forgives you. Mostly.', 'He has missed you. He will never say it. He just did.'],
      muse: ['He looks at you as if he is about to say something. He does not.', 'He is thinking about 1967 again.', 'He hums something. It is a Silver Penis song. He denies it.', 'He checks that you are still there. You are. He looks away.'],
      museHi: ['He has decided you can stay.', 'He sits a little closer to you than before. Nobody mentions it.'],
      memH: 'Memories', memT: { first: 'Tuppen came into your care.', lv: n => `Your standing became ${n}.`, gleam: 'You polished him until he gleamed.', wish: 'You gave him exactly what he wanted.', back: 'He brought the frisbee back. Once.', makeup: 'He forgave you after a long time away.' },
      share: 'Show someone', shareText: (n, lv) => `Day ${n} with my Tuppen. My standing with him: ${lv}. He will not say so.`
    },
    sv: {
      kick: 'Tuppen är i din vård', title: 'Besök Tuppen',
      day: n => `Dag ${n} i din vård`,
      food: 'Mat', water: 'Vatten', mood: 'Humör', st: 'Tillstånd',
      bFeed: 'Mata', bWater: 'Vatten', bLove: 'Kärlek', bHate: 'Sura',
      aFeed: 'Mata Tuppen', aWater: 'Ge Tuppen vatten', aLove: 'Visa Tuppen kärlek', aHate: 'Sura på Tuppen',
      states: { meh: 'Mycket oimponerad', angry: 'Arg', thirsty: 'Törstig', hungry: 'Hungrig', happy: 'Lycklig, för att vara en tupp', content: 'Nöjd', tolerant: 'Står ut med dig', asleep: 'Sover', dull: 'Rostig' },
      lines: {
        meh: 'Ingen mat, inget vatten. Han är inte död. Han är oimponerad.',
        angry: 'Han är arg. Han har varit med om mycket.',
        thirsty: 'Han tittar på den tomma skålen, och sedan på dig.',
        hungry: 'Han hackar på ingenting. Det är ett budskap.',
        happy: 'Han är lycklig, för att vara en tupp. Han kommer inte att säga det.',
        content: 'Han är nöjd. Gör ingen stor sak av det.',
        tolerant: 'Han står ut med dig.',
        asleep: 'Han sover. Han sover som en tupp: dåligt, och på ett ben.',
        dull: 'Han har rostat. Han skyller på vädret.'
      },
      feed: ['Han äter. Han säger inte tack.', 'Han äter, med värdighet.'],
      full: 'Han är mätt. Han äter ändå, för att markera.',
      feedHat: ['Han äter. Nu sitter skålen på hans huvud. Nämn det inte.', 'Han har skålen på sig. Han säger att den alltid har varit en hatt.'],
      feedKick: ['Han äter och skickar tillbaka skålen till köket.', 'Han är klar. Skålen har lämnat byggnaden.'],
      drink: ['Han dricker. En del av det.', 'Han dricker, och tittar sedan länge på dig.'],
      wet: 'Han har fått nog med vatten. Han tittar på skålen.',
      gargle: ['Han gurglar. Det är nästan nationalsången.', 'Han gurglar något från 1967.'],
      splash: ['Han skakar sig torr. Nu är det du som är blöt.', 'Det var något att dricka. Han tog det som ett bad.'],
      love: ['Han tillåter det.', 'Kammen blir lite rosare.', 'Han lutar sig närmare. Knappt.'],
      loveAngry: 'Han är fortfarande arg. Men han märkte det.',
      hug: ['En kram. Han väntar på att den ska ta slut. Han går inte.', 'Han blir kramad. Han tittar rakt fram, som en lyktstolpe.'],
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
      fk: 'Tuppens fynd', fWait: 'Han har hittat något åt dig. Mat och vatten först.', fNew: 'Han lägger något framför dig.', fNewZ: 'Han lägger något framför dig, i sömnen.', fToday: 'I dag kom han med',
      fNone: 'Han har inget mer åt dig i dag. Han letar vidare i morgon.', fAgain: 'Du hade redan en. Nu är de två.',
      fAll: n => `Se allt han har hittat (${n})`, fLess: 'Lägg undan alltihop', fMiss: 'Inte hittad än', fSeason: 'Bara en viss tid på året', fOn: d => `Hittad ${d}`,
      shine: 'Glans',
      bTreat: 'Godis', bPolish: 'Putsa', bPlay: 'Leka', bRead: 'Läs', bTuck: 'Bädda',
      aTreat: 'Ge Tuppen godis', aPolish: 'Putsa Tuppen', aPlay: 'Leka med Tuppen: kasta frisbeen till honom', aRead: 'Läs för Tuppen', aTuck: 'Bädda ner Tuppen för natten',
      trayH: 'Välj något gott. Han har åsikter.', crave: n => `I dag verkar han vilja ha: ${n}.`,
      treats: { kottbulle: 'Köttbulle', sill: 'Inlagd sill', kanel: 'Kanelbulle', knacke: 'Knäckebröd', salmiak: 'Salmiak', lingon: 'Lingon' },
      tFav: n => `${n}. Hans favorit. Han gör en liten, värdig dans.`,
      tCrave: 'Det var precis vad han ville ha. Han ser annorlunda på dig nu. En stund.',
      tOk: ['Han äter. Han vill gärna se menyn.', 'Godtagbart. Han har ätit sämre, 1967.', 'Han äter långsamt, så att du förstår att det inte var hans idé.'],
      tNo: ['Han äter det av princip. Principen är oklar.', 'Han äter det. Han vill ha antecknat att han inte tyckte om det.', 'Han tittar länge på det. Sedan på dig. Sedan äter han det, som en varning.'],
      tMany: 'Nog med godis för i dag. Han är en tupp, inte ett konditori.',
      rub: 'Svampen går runt. Gnid med om du vill. Varsamt. Han är krom, inte en bil.',
      pol: ['Han glänser lite mer.', 'Du ser dig själv i hans bröst. Han ser dig också.', 'Han står helt still, som om det här händer honom varje dag.'],
      polFull: 'Kuckeliku! Han skiner. Förbipasserande fartyg kan navigera efter honom.',
      polAgain: 'Han skiner redan. Lite till och han syns från rymden.',
      play: {
        chase: ['Han jagar den. Han fångar den. Han vet inte vad han ska göra nu.', 'Han springer efter den med stor värdighet, och glömmer sedan varför.'],
        ignore: ['Han ser den segla förbi. Han har sett tallrikar förut.', 'Han tittar på frisbeen, sedan på dig. Ingen av er rör sig.'],
        sit: ['Han sätter sig på den. Den är hans nu.', 'Han ruvar på frisbeen som om den vore ett ägg. Fråga inte.'],
        peck: ['Han hackar på den två gånger. Nu är det en lite annorlunda frisbee.', 'Han hackar på den en gång, för att visa vem som bestämmer.'],
        back: ['Han kommer tillbaka med den. Institutet är skakat.', 'Han lägger den vid dina fötter. Det har aldrig hänt förut.']
      },
      bull: ['§ 3. Lådan ska bäras framåt, utom när den bärs bakåt.', '§ 7. Tuppar får inte öppnas.', '§ 11. Fika är klockan tio. Fika är också klockan tre. Fika är ett sinnestillstånd.', '§ 14. Folie ska vikas, aldrig skrynklas. Skrynkling anmäls.', '§ 19. Volontärer får inte trycka på tuppen mer än nödvändigt. Ingen vet hur mycket som är nödvändigt.', '§ 22. Pianon ska hållas minst en tupp från allmänheten.', '§ 26. Kön är kön.', '§ 31. Tystnad i läsesalen. Det gäller även tuppen.', '§ 40. Institutet tackar dig för att du läste paragraf 40.', '§ 52. Lagom är rätt mängd. Rätt mängd är lagom.', '§ 61. Varje fjäder som hittas i lokalerna tillhör tuppen, även om den inte gör det.', '§ 77. Den här paragrafen har tagits bort för din säkerhet.'],
      readR: {
        nod: ['Han nickar långsamt. Han håller med om allt.', 'Han nickar en gång. Han har läst den förut.'],
        sleep: ['Han somnar vid andra ordet.', 'Han blundar. Han säger att han vilar ögonen.'],
        argue: ['Han håller inte med. Han har skrivit till dem.', 'Han vänder sig bort. Han tänker överklaga.'],
        keen: ['Han lyssnar på varje ord. Han vill höra den igen, långsammare.', 'Han lutar sig närmare. Paragrafer är det bästa han vet.']
      },
      tuck: ['Du lägger kökshandduken över honom. Han säger ingenting. Han sover på några sekunder.', 'Du bäddar ner honom. Han låtsas vara irriterad. Han somnar innan han är klar.'],
      tuckZ: ['Du lägger kökshandduken över honom. Han vaknar inte. Han ler, eller så är det bara näbben.', 'Du lägger kökshandduken över honom, tyst. Han mumlar något och vänder på sig.'],
      tuckAgain: ['Du lägger tillbaka kökshandduken. Han blundar med ena ögat. Det andra håller koll på dig.', 'Nedbäddad, igen. Han har antecknat klockslaget.'],
      tuckRead: ['Du läser en paragraf för honom och lägger kökshandduken över honom. Han sover före punkten.', 'Du läser en paragraf, lågt, och lägger kökshandduken över honom. Ena ögonlocket rör sig. Han hörde.'],
      tuckMoose: 'Han räknar får. Det tredje var en älg. Han räknar den ändå.', tuckRoo: 'Han räknar får. Det tredje var en känguru. Han har frågor, men inte i kväll.',
      tucked: 'Han är redan nedbäddad. Sänk rösten, tack.',
      woke: 'Han vaknar. Det är mitt i natten. Det här kommer han att minnas.',
      wokeT: ['Han vaknar. Kökshandduken ramlar av. Han tittar på den, och sedan på dig.', 'Han är vaken, och kökshandduken ligger på golvet. Han behöver bäddas ner igen.'],
      sleepFeed: ['Han äter utan att öppna ögonen. I morgon kommer han att neka.', 'Han äter i sömnen. Det är oklart vem som bestämmer.'],
      sleepDrink: ['Han dricker i sömnen. Han gör det med värdighet.', 'Han dricker utan att vakna. Institutet för anteckningar.'],
      sleepTap: ['Sch.', 'Han kluckar i sömnen. Det låter som ditt namn.', 'Han mumlar något om paragraf 14.'],
      loveLo: ['Han backar. Han känner dig inte än.', 'Han tillåter det, på avstånd.'],
      loveHi: ['Han lägger huvudet i din hand en sekund. Sedan förnekar han det.', 'Han låter lite. Det är inte ett kluck. Institutet har inget ord för det.', 'Han lutar sig närmare. Inte knappt. Ordentligt.'],
      tooMuch: { love: 'Det räcker med kärlek för en minut. Han har ett rykte att tänka på.', hate: 'Nu surar han tillbaka. Det är mycket effektivt.', feed: 'Han har slutat äta för att titta på när du trycker på knappen.', water: 'Han är ingen damm.', play: 'Han är trött på frisbeen. Han vill diskutera dina avsikter.', read: 'Han har hört nog med paragrafer för stunden.' },
      gFirst: 'Det här är Tuppen. Han är i din vård nu. Han bad inte om det, och det gjorde inte du heller.',
      gAgain: ['Jaså. Du igen.', 'Han hade precis slutat tänka på dig.', 'Redan tillbaka. Han tillåter det.'],
      gLo: ['Han tittar upp. Han tittar ner igen.', 'Han lägger märke till dig. Han antecknar det.'],
      gMid: ['Han går fram till dig. Långsamt, så att det inte ser bråttom ut.', 'Han väntade vid dörren. Han säger att han inte gjorde det.'],
      gHi: ['Han springer fram till dig. Han stannar precis innan, som om det var en olyckshändelse.', 'Han har hållit din plats varm. Han satt på den hela dagen.', 'Han gal en gång, tyst, bara för dig.'],
      gLong: n => `${n} dagar. Han räknade. Han tänker inte nämna det.`,
      gSulk: 'Han har inte glömt i går. Han har förlåtit det, lite grann.',
      gTuck: 'Han sov gott. Han har vikt ihop kökshandduken. Dåligt.',
      gMorn: 'Kuckeliku. Han har varit vaken sedan fyra. Väntat. Inte på dig.',
      gMile: { 7: 'En vecka i din vård. Han känner igen dina steg nu. Han gömmer sig när han hör dem.', 30: 'En månad. Institutet har lagt upp en liten akt om dig.', 100: 'Dag 100. Han har inte förberett något. Han ville att du skulle veta att han tänkte på det.', 365: 'Ett år. Han säger det inte, så Institutet gör det: tack.' },
      logT: 'Medan du var borta',
      log: ['Tittade på en vägg. Väggen tittade tillbaka.', 'Gick till fönstret. Gick tillbaka.', 'Räknade folielådorna. En saknas. Den sitter på ditt huvud.', 'Övade på att gala. Tyst, så att ingen skulle märka det.', 'Hackade på en smula. Det var ingen smula.', 'Stod på ett ben utan anledning.', 'Skrev ett klagomål. Åt upp klagomålet.', 'Letade efter dig bakom soffan.', 'Lyssnade på radion. Höll inte med.', 'Funderade länge. Det blev ingenting av det.', 'Satt på din plats, för att hålla den varm.', 'Tittade på en duva. Godkände den inte.', 'Sorterade sina fynd efter färg, sedan efter rädsla.', 'Väntade vid dörren. En kort stund. Sedan längre.'],
      logHungry: ['Tittade på den tomma skålen. Skålen tittade tillbaka.', 'Funderade på att äta insexnyckeln. Gjorde det inte.'],
      logNight: ['Sov. Drömde om ett mycket stort knäckebröd.', 'Vaknade i natten. Kollade att lådan fanns kvar. Sov.', 'Kluckade i sömnen.'],
      logMore: n => `Och ${n} ${n === 1 ? 'dag' : 'dagar'} till. Institutet har resten i akten.`,
      bondT: 'Din ställning', lv: ['Främling', 'Bekant', 'Tolererad', 'Stamgäst', 'Kollega', 'Betrodd', 'Förtrogen', 'Tuppens vän', 'Nästan familj', 'Medtupp'],
      next: n => `Nästa: ${n}`, top: 'Den högsta ställning som finns.',
      grow: 'Din ställning växer lite för varje dag du tar hand om honom. Den sjunker aldrig.',
      lvUp: n => `Institutet har stämplat din akt. Ny ställning: ${n}.`,
      newFact: 'Ett nytt faktum har lagts till i hans akt.', newWear: w => `Något nytt i hans garderob: ${w}.`,
      file: 'Hans akt', fileClose: 'Stäng hans akt',
      persT: 'Temperament', persWait: n => `Bedöms. Klart när du är ${n}.`,
      pers: { byr: ['Byråkraten.', 'Gillar ordning, stämplar och rena ytor. Har åsikter om marginaler.'], poet: ['Poeten.', 'Stirrar ut genom fönster. Anser att varje paragraf är en dikt, om den läses långsamt.'], diva: ['Primadonnan.', 'Vet precis hur han ser ut. Vill att du också ska veta det.'], filo: ['Filosofen.', 'Har funderat på en enda fråga sedan 1967. Säger inte vilken.'], sport: ['Idrottaren.', 'Alltid i rörelse. Mest i cirklar. Kallar det träning.'] },
      favT: 'Favoritgodis', noT: 'Äter helst inte', actT: 'Favoritsysselsättning', unknown: 'Inte känt än. Pröva dig fram.',
      acts: { polish: 'Att bli putsad', play: 'Frisbeen', read: 'Att bli uppläst för' },
      actFound: 'Han gillar det här, det syns. Det har antecknats i hans akt.',
      factsT: 'Kända fakta', factsNone: 'Inget än. Han är en tillbakadragen tupp.',
      facts: ['Han har ett mellannamn. Det är också Tuppen.', 'Han är rädd för diskmaskinen. Han respekterar den.', 'Han var i Borlänge 1967. Han pratar inte om Borlänge.', 'Han sover på ett ben. Alltid det vänstra. Det högra är för nödlägen.', 'Han kan räkna till elva. Han ser ingen anledning att gå längre.', 'Han har aldrig en enda gång kommit i tid. Han har aldrig en enda gång kommit för sent.', 'Han har ett av dina hårstrån i sin samling. Det är märkt.', 'När du är borta sitter han vänd mot dörren. När du kommer tillbaka vänder han sig om, snabbt.', 'Han skulle bära lådan för dig. Han har tänkt på det.'],
      wardT: 'Garderob', wNone: 'Ingenting', wLock: n => `Vid ${n}`,
      wear: { box: 'En folielåda', bow: 'En fluga', beret: 'En basker', shades: 'Solglasögon', crown: 'En krona', santa: 'En tomteluva' },
      wearOn: ['Han bär den som om han alltid hade burit den.', 'Han tittar på sin spegelbild. Han godkänner, tyst.'],
      wearOff: 'Han är sig själv igen. Det var han hela tiden.',
      radio: 'Han lyssnar på radion. Han rör på huvudet. Han dansar inte.',
      wishH: { polish: 'Han tittar hela tiden på svampen.', play: 'Han tittar hela tiden på frisbeen.', read: 'Han tittar hela tiden på regelboken. Han vill höra en paragraf.', bed: 'Han tittar hela tiden på regelboken. Han vill höra en paragraf när du bäddar ner honom.' },
      wishOk: 'Det var vad han ville i dag.',
      hap: { pigeon: 'En duva kommer på besök. Han godkänner den inte. Duvan bryr sig inte.', letter: 'Ett brev från Institutet: ”Er tupp är i ordning. Fortsätt.”', sun: 'En solstråle hittar honom. Han glänser med flit.', snow: 'Det snöar. Han har aldrig sett snö. Han låtsas att han har det.' },
      makeUp: ['Han håller emot i exakt en sekund. Sedan förlåter han dig. Nästan helt.', 'Han har saknat dig. Han kommer aldrig att säga det. Det gjorde han nyss.'],
      muse: ['Han tittar på dig som om han tänkte säga något. Det gör han inte.', 'Han tänker på 1967 igen.', 'Han nynnar på något. Det är en Silver Penis-låt. Han förnekar det.', 'Han kollar att du fortfarande är kvar. Det är du. Han tittar bort.'],
      museHi: ['Han har bestämt att du får stanna.', 'Han sitter lite närmare dig än förut. Ingen nämner det.'],
      memH: 'Minnen', memT: { first: 'Tuppen kom i din vård.', lv: n => `Din ställning blev ${n}.`, gleam: 'Du putsade honom tills han sken.', wish: 'Du gav honom precis vad han ville ha.', back: 'Han kom tillbaka med frisbeen. En gång.', makeup: 'Han förlät dig efter lång bortavaro.' },
      share: 'Visa någon', shareText: (n, lv) => `Dag ${n} med min Tuppen. Min ställning hos honom: ${lv}. Han kommer inte att säga det.`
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
.spp .pet .bod{position:relative;display:block;width:78px;height:78px}
.spp .pet .pose{position:absolute;inset:0;transition:transform .5s;--dull:saturate(1)}
.spp .pet img{display:block;width:100%;height:100%;object-fit:contain;transition:filter .6s;filter:var(--dull)}
.spp.big .pstage{grid-template-columns:minmax(0,1fr);justify-items:center;text-align:center;gap:6px}
.spp.big .pet{all:unset;box-sizing:border-box;position:relative;display:grid;place-items:center;width:min(58vw,230px);aspect-ratio:1;cursor:pointer;touch-action:manipulation;border-radius:50%;background:radial-gradient(circle at 50% 50%,rgb(255 45 156/.42),transparent 66%)}
.spp.big .pet:focus-visible{outline:3px solid #ffd23f;outline-offset:-6px}
.spp.big .pet .bod{width:88%;height:88%}
.spp.big .pet img{filter:var(--dull) drop-shadow(0 10px 20px rgb(0 0 0/.5))}
.spp.big .pet.peck{animation:spp-peck .32s ease}
.spp.big .ln{min-height:1.5em;max-width:34ch;margin:0 auto}
.spp .tag{color:#c9bfe6;font-size:15px;margin:2px auto 6px;max-width:32ch}
.spp .w{position:absolute;pointer-events:none;overflow:visible}
.spp .w-santa{width:32%;left:52%;top:-6%;rotate:14deg}
.spp .w-box{width:27%;left:55%;top:-11%;rotate:8deg}
.spp .w-bow{width:15%;left:66%;top:39%}
.spp .w-beret{width:31%;left:55%;top:0;rotate:-10deg}
.spp .w-shades{width:16%;left:60%;top:20%}
.spp .w-crown{width:20%;left:60%;top:-6%;rotate:6deg}
.spp .lid{position:absolute;width:6%;left:68.25%;top:18.5%;overflow:visible;pointer-events:none}
.spp .lid>*{display:none}
.spp .bod[data-face="shut"] .l-shut,.spp .bod[data-face="joy"] .l-joy,.spp .bod[data-face="brow"] .l-brow{display:inline}
.spp .towel{position:absolute;left:16%;right:14%;bottom:9%;height:36%;border-radius:45% 45% 14% 14%;background:repeating-linear-gradient(0deg,transparent 0 7px,rgb(224 32 63/.55) 7px 11px),repeating-linear-gradient(90deg,#fff 0 7px,#e0203f 7px 11px);box-shadow:0 4px 10px rgb(0 0 0/.35);display:none}
.spp[data-s="asleep"] .towel.on,.spp .towel.off{display:block}
.spp .towel.laid{animation:spp-laid .65s cubic-bezier(.3,1.3,.5,1)}
.spp .towel.off{animation:spp-off .85s ease-in forwards}
@keyframes spp-laid{from{transform:translateY(-120%) rotate(9deg);opacity:0}}
@keyframes spp-off{22%{transform:translateY(-8%) rotate(5deg);opacity:1}100%{transform:translate(-46%,70%) rotate(-42deg);opacity:0}}
.spp .want{position:absolute;left:3%;top:3%;min-width:36px;height:36px;padding:0 7px;border-radius:18px;background:#f3eefe;color:#ff2d9c;display:grid;place-items:center;font-size:19px;line-height:1;box-shadow:0 3px 10px rgb(0 0 0/.4);animation:spp-want 2.6s ease-in-out infinite;pointer-events:none;z-index:1}
.spp .want:empty{display:none}
.spp .want::after{content:'';position:absolute;right:-5px;bottom:-4px;width:9px;height:9px;border-radius:50%;background:#f3eefe}
.spp:not(.big) .want{min-width:24px;height:24px;font-size:13px;left:-6px;top:-6px;padding:0 4px}
.spp .zz{position:absolute;left:64%;top:8%;font:italic 900 17px Montserrat,sans-serif;color:#22e1ff;display:none;pointer-events:none}
.spp[data-s="asleep"] .zz{display:block}
.spp .zz i{position:absolute;font-style:normal;opacity:0;animation:spp-z 3s linear infinite}
.spp .zz i:nth-child(2){animation-delay:1s}.spp .zz i:nth-child(3){animation-delay:2s}
.spp .toy{position:absolute;left:0;top:0;width:28%;aspect-ratio:60/28;opacity:0;pointer-events:none;z-index:4}
.spp .toy svg,.spp .cloth svg{display:block;width:100%;height:100%;overflow:visible}
.spp .toy .spin{transform-box:fill-box;transform-origin:center;animation:spp-spin .3s linear infinite paused}
.spp.whirl .toy .spin{animation-play-state:running}
.spp .think{transition:opacity .15s}.spp.fly .think{opacity:0}
.spp .think svg{display:block;width:1.5em;height:.8em}
@keyframes spp-spin{0%,100%{transform:scaleX(1)}50%{transform:scaleX(-1)}}
.spp .fx b.tw{animation:spp-tw 1s ease-out forwards;font-size:16px;color:#fff;text-shadow:0 0 8px #bff4ff}
.spp .fx b.em{left:74%;top:4%;font-size:22px}
.spp.rubbing .pet{touch-action:none;cursor:grab}
.spp .fx b.sud{border-radius:50%;background:radial-gradient(circle at 32% 28%,#fff 0 14%,rgb(255 255 255/.5) 22%,rgb(190 240 255/.35) 60%,rgb(255 255 255/.85));animation:spp-sud 1.1s ease-out forwards}
@keyframes spp-sud{0%{opacity:0;transform:translate(-50%,-50%) scale(.3)}20%{opacity:1}100%{opacity:0;transform:translate(calc(-50% + var(--x,0px)),-230%) scale(1.15)}}
.spp .btns.b2{margin-top:8px}
.spp .btns.b2 button{background:#170838;border-style:dashed;border-color:#4a3290}
.spp .btns button[hidden]{display:none}
.spp .btns button[aria-expanded="true"]{border:1px solid #ffd23f}
.spp .tray{margin:10px 0 0;padding:10px;border-radius:14px;background:#0d0424;border:1px solid #3a2470}
.spp .tray p{margin:0 0 8px;font-size:14px;color:#c9bfe6;text-align:left}
.spp .tray div{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
.spp .tray button,.spp .ward button{all:unset;box-sizing:border-box;cursor:pointer;display:grid;justify-items:center;align-content:start;gap:2px;padding:7px 4px;border-radius:12px;background:#22104a;border:1px solid #3a2470;text-align:center}
.spp .tray button span,.spp .ward button span{font-size:24px;line-height:1.15}
.spp .tray button small,.spp .ward button small{font-size:12px;color:#c9bfe6;line-height:1.2}
.spp .tray button.cv{border-color:#ffd23f}
.spp .tray button:focus-visible,.spp .ward button:focus-visible,.spp .bond .fm:focus-visible{outline:3px solid #ffd23f;outline-offset:2px}
.spp .bond{margin:12px 0 0;padding:10px 12px;border-radius:14px;background:#0d0424;border:1px solid #3a2470;text-align:left}
.spp .bond p{margin:0;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:2px 10px;font-size:14px}
.spp .bond p b{color:#ffd23f;font:italic 800 15px Montserrat,sans-serif}
.spp .bond small{color:#c9bfe6;font-size:13px}
.spp .bond i{display:block;height:8px;margin:7px 0 2px;border-radius:6px;background:#22104a;overflow:hidden}
.spp .bond i span{display:block;height:100%;background:linear-gradient(90deg,#ff2d9c,#ffd23f);transition:width .6s}
.spp .bond .fm{all:unset;box-sizing:border-box;cursor:pointer;display:inline-block;padding:8px 0 2px;color:#22e1ff;text-decoration:underline;text-underline-offset:3px;font-size:14.5px}
.spp .file,.spp .lgb{margin:8px 0 0;padding:12px;border-radius:14px;background:#120630;border:1px solid #3a2470;font-size:14px;line-height:1.4;text-align:left}
.spp .lgb{margin-top:12px;background:#0d0424}
.spp .file dl{margin:0;display:grid;gap:7px}
.spp .file dl div{display:grid;grid-template-columns:minmax(0,9.5em) minmax(0,1fr);gap:8px}
.spp .file dt{color:#c9bfe6}.spp .file dd{margin:0}
.spp .fh{margin:12px 0 5px;font:italic 800 12.5px Montserrat,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#ffd23f}
.spp .lgb .fh{margin-top:0}
.spp .file ul.facts{margin:0;padding-left:18px;display:grid;gap:3px}
.spp .file .dim{color:#c9bfe6;font-size:13px;margin:8px 0 0}
.spp .ward{display:grid;grid-template-columns:repeat(auto-fill,minmax(76px,1fr));gap:6px}
.spp .ward button[aria-pressed="true"]{border-color:#22e1ff;background:#1b2a5e}
.spp .ward button:disabled{opacity:.45;cursor:default}
.spp ul.lg{list-style:none;margin:0;padding:0;display:grid;gap:4px}
.spp ul.lg time{color:#22e1ff;font-variant-numeric:tabular-nums;margin-right:6px}
@media(max-width:380px){.spp .file dl div{grid-template-columns:minmax(0,1fr);gap:0}}
@keyframes spp-z{0%{opacity:0;transform:translate(0,0) scale(.6)}20%{opacity:1}100%{opacity:0;transform:translate(22px,-40px) scale(1.3)}}
@keyframes spp-want{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
@keyframes spp-breathe{0%,100%{scale:1 1}50%{scale:1.02 .97}}
@keyframes spp-tw{0%{opacity:0;transform:translate(-50%,-50%) scale(.2) rotate(0)}30%{opacity:1}100%{opacity:0;transform:translate(-50%,-50%) scale(1.3) rotate(90deg)}}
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
.spp[data-s="happy"] .pet img{filter:var(--dull) drop-shadow(0 0 10px #ff2d9c)}
.spp[data-s="happy"] .pose{animation:spp-bob 1.8s ease-in-out infinite}
.spp[data-s="content"] .pet img{filter:var(--dull) drop-shadow(0 0 6px #22e1ff)}
.spp[data-s="angry"] .pet img{filter:sepia(1) saturate(5) hue-rotate(-30deg) drop-shadow(0 0 8px #ff2b2b)}
.spp[data-s="angry"] .pose{animation:spp-shake .5s linear infinite}
.spp[data-s="angry"] .pet{background:radial-gradient(closest-side,#7a1f1f 0%,#3a0f22 58%,transparent 100%)}
.spp[data-s="hungry"] .pose,.spp[data-s="thirsty"] .pose{transform:rotate(10deg) translateY(4px)}
.spp[data-s="meh"] .pet img{filter:grayscale(1) brightness(.8)}
.spp[data-s="meh"] .pose{transform:rotate(-14deg) translateY(6px)}
.spp[data-s="tolerant"] .pose{transform:scaleX(-1)}
.spp[data-s="asleep"] .pet{background:radial-gradient(closest-side,#24367a 0%,#111a4a 58%,transparent 100%)}
.spp[data-s="asleep"] .pose{transform:rotate(-5deg) translateY(4%);animation:spp-breathe 3.2s ease-in-out infinite}
@keyframes spp-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
@keyframes spp-shake{0%,100%{transform:translateX(0)}25%{transform:translateX(-2px) rotate(-3deg)}75%{transform:translateX(2px) rotate(3deg)}}
@keyframes spp-up{from{opacity:1;transform:translate(-50%,0)}to{opacity:0;transform:translate(-50%,-46px)}}
@media(prefers-reduced-motion:reduce){.spp .pose,.spp .want,.spp.big .pet.peck,.spp.big .pet.toot,.spp .fi.new .it>span:first-child{animation:none!important}.spp .zz i{animation:none!important;opacity:1}.spp .zz i+i{display:none}}
@media(max-width:380px){.spp:not(.big) .pstage{grid-template-columns:80px minmax(0,1fr)}.spp:not(.big) .pet{width:80px;height:80px}.spp:not(.big) .pet .bod{width:64px;height:64px}}
.spp,.spp button{-webkit-tap-highlight-color:transparent}
.spp .pet:focus:not(:focus-visible),.spp button:focus:not(:focus-visible){outline:none}
.spp .hd .k{margin:0 0 2px}.spp .hd .d{margin:0}
.spp .stage{position:relative;display:grid;justify-items:center;margin:0;padding-top:32px}
.spp.big .hd .k{display:none}.spp.big .hd .t{margin:0}
.spp.big .pet{width:min(50vw,206px)}
.spp:not(.big) .stage{justify-items:start}
.spp .chip{position:absolute;width:1px;height:1px;margin:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.spp .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.spp .say{position:relative;margin:12px 0 0;padding:9px 12px;border-radius:14px;background:#22104a;border:1px solid #3a2470;min-height:calc(2.7em + 20px);display:grid;place-items:center;text-align:center;font-size:15px;line-height:1.35;color:#f3eefe}
.spp .say::before{content:'';position:absolute;left:50%;top:-8px;width:13px;height:13px;background:#22104a;border-left:1px solid #3a2470;border-top:1px solid #3a2470;transform:translateX(-50%) rotate(45deg)}
.spp .say.new{animation:spp-say .35s ease-out}
.spp .meters{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px 16px;margin:12px 0 10px}
.spp .meters[hidden],.spp .tray[hidden]{display:none}
.spp .m{position:relative;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:3px 6px;align-items:end;font-size:13px;line-height:1.2}
.spp .m em{font-style:normal;color:#c9bfe6;font-variant-numeric:tabular-nums}
.spp .m i{grid-column:1/-1;display:block;height:8px;border-radius:6px;background:#0d0424;border:1px solid #3a2470;overflow:hidden}
.spp .m i span{display:block;height:100%;border-radius:6px;transition:width .5s}
.spp .m .dl{position:absolute;right:30px;top:0;font:italic 800 13px/1.2 Montserrat,sans-serif;color:#ffd23f;text-shadow:0 1px 3px #000;animation:spp-dl 1.2s ease-out forwards;pointer-events:none}
.spp .tray{margin:12px 0 10px}
.spp .tray button{padding:5px 3px}.spp .tray button span{font-size:21px}
.spp .btns{gap:7px}
.spp .btns button{min-height:52px;font-size:13.5px;padding:5px 2px;border-radius:13px}
.spp .btns.b2{margin-top:7px}
.spp .btns button:active{transform:translateY(2px) scale(.97)}
.spp .tick{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;gap:8px;width:100%;margin:10px 0 0;padding:7px 10px;border-radius:12px;background:#0d0424;border:1px dashed #ffd23f77;font-size:13.5px;line-height:1.3;white-space:nowrap}
.spp .tick[hidden]{display:none}
.spp .tick>b{flex:none;font:italic 800 11px Montserrat,sans-serif;text-transform:uppercase;letter-spacing:.05em;color:#ffd23f}
.spp .tick>span{flex:1;overflow:hidden;-webkit-mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent);mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent)}
.spp .tick i{display:inline-block;font-style:normal;padding-left:100%;animation:spp-tick var(--d,24s) linear infinite}
.spp .tick time{color:#22e1ff;margin-right:5px;font-variant-numeric:tabular-nums}
.spp .tick em{font-style:normal;color:#8f84b3;margin:0 8px}
.spp .tick:focus-visible{outline:3px solid #ffd23f}
.spp .think{position:absolute;left:84%;top:-21%;min-width:2.15em;height:1.8em;padding:0 .4em;display:grid;place-items:center;border-radius:50%;background:#fff;color:#ff2d9c;box-shadow:0 0 0 2px #c9bfe6,0 5px 14px rgb(0 0 0/.45);font-size:clamp(17px,5vw,23px);line-height:1;animation:spp-want 2.6s ease-in-out infinite;pointer-events:none;z-index:2}
.spp .think:empty{display:none}
.spp .think::before,.spp .think::after{content:'';position:absolute;border-radius:50%;background:#fff;box-shadow:0 0 0 2px #c9bfe6}
.spp .think::before{width:.42em;height:.42em;left:.05em;bottom:-.42em}
.spp .think::after{width:.24em;height:.24em;left:-.32em;bottom:-.8em}
.spp[data-s="tolerant"] .think{left:auto;right:84%}
.spp[data-s="tolerant"] .think::before{left:auto;right:.05em}.spp[data-s="tolerant"] .think::after{left:auto;right:-.32em}
.spp:not(.big) .think{font-size:13px}
.spp .rust,.spp .rusp,.spp .gleam{position:absolute;inset:0;pointer-events:none;-webkit-mask:var(--m) center/contain no-repeat;mask:var(--m) center/contain no-repeat}
.spp .rust{background:linear-gradient(160deg,#c46d2c,#7a3b12 55%,#a5551f);mix-blend-mode:multiply;opacity:var(--rust,0);transition:opacity 1.2s}
.spp .rusp{background:radial-gradient(circle at 30% 62%,#3f1a06 0 5%,transparent 6.5%),radial-gradient(circle at 63% 50%,#4d2208 0 4%,transparent 5.5%),radial-gradient(circle at 46% 78%,#3f1a06 0 5.5%,transparent 7%),radial-gradient(circle at 22% 38%,#4d2208 0 3%,transparent 4.5%),radial-gradient(circle at 70% 72%,#3f1a06 0 3.5%,transparent 5%),radial-gradient(circle at 40% 50%,#5b280a 0 2.5%,transparent 4%),radial-gradient(circle at 74% 33%,#4d2208 0 2%,transparent 3.5%),radial-gradient(circle at 55% 64%,#5b280a 0 2.2%,transparent 3.5%);mix-blend-mode:multiply;opacity:var(--spots,0);transition:opacity 1.2s}
.spp .gleam{overflow:hidden;opacity:var(--gleam,0);transition:opacity 1.2s}
.spp .gleam::before{content:'';position:absolute;inset:0 -100%;background:linear-gradient(105deg,transparent 42%,rgb(255 255 255/.95) 50%,transparent 58%);transform:translateX(-45%)}
.spp .shiny .gleam::before{animation:spp-gleam 5.5s ease-in-out infinite}
.spp .cloth{position:absolute;left:0;top:0;width:27%;aspect-ratio:64/46;pointer-events:none;opacity:0;transition:opacity .18s;z-index:3}
.spp.rubbing .cloth{opacity:1}
.spp .hap{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.spp .hap b{position:absolute;left:0;top:0;font-style:normal;font-size:28px;line-height:1}
.spp .hap b.sun{inset:-10% -10% auto auto;width:70%;height:90%;background:radial-gradient(circle at 80% 15%,rgb(255 230 140/.75),rgb(255 210 63/.25) 40%,transparent 70%)}
.spp .bond .bl{display:flex;flex-wrap:wrap;gap:4px 18px}
@keyframes spp-gleam{0%{transform:translateX(-45%)}42%,100%{transform:translateX(45%)}}
@keyframes spp-tick{to{transform:translateX(-100%)}}
@keyframes spp-say{from{transform:scale(.97);opacity:.5}to{transform:none;opacity:1}}
@keyframes spp-dl{from{opacity:1;transform:none}to{opacity:0;transform:translateY(-8px)}}
@media(prefers-reduced-motion:reduce){.spp .think,.spp .gleam::before,.spp .say.new{animation:none!important}.spp .tick i{animation:none;padding-left:0}}
.spp .sc{position:absolute;inset:0;pointer-events:none;z-index:4}
.spp .pz,.spp .bit{position:absolute;left:0;top:0;opacity:0;pointer-events:none;font-style:normal;line-height:1}
.spp .pz svg{display:block;width:100%;height:100%;overflow:visible}
.spp .pz .fill{transform-box:fill-box;transform-origin:50% 100%}
.spp .pz .pg{transform-box:view-box;transform-origin:50% 50%;opacity:0}
.spp .bit{width:6px;height:6px;margin:-3px;border-radius:50%}
.spp .bit.grain{width:7px;height:5px;background:#ffd23f}.spp .bit.crumb{width:6px;height:5px;border-radius:2px;background:#d99a4e}
.spp .bit.sug{border-radius:1px;background:#fff}.spp .bit.coal{border-radius:1px;background:#8f84b3}.spp .bit.berry{background:#ff3d62}
.spp .bit.drop{width:7px;height:9px;border-radius:50% 50% 50% 50%/65% 65% 40% 40%;background:#7fe9ff}
.spp .bit.rain{width:2px;height:10px;border-radius:2px;background:#8fd8ff}
.spp .bit.hrt{width:auto;height:auto;margin:-10px;background:none;color:#ff2d9c;font-size:21px;text-shadow:0 0 6px rgb(13 4 36/.6)}.spp .bit.hrt.sm{font-size:12px;margin:-6px}
.spp .strm{display:block;height:100%;overflow:hidden;border-radius:9px}.spp .strm b{display:block;height:100%;border-radius:9px;background:linear-gradient(90deg,#22b5d8,#9af2ff 45%,#22c8ec);transform:translateY(-101%)}
.spp .blsh{display:block;height:100%;border-radius:50%;background:radial-gradient(circle,rgb(255 70 170/.85),rgb(255 45 156/.4) 35%,transparent 68%)}
.spp .flsh{display:block;height:100%;border-radius:50%;background:radial-gradient(circle,#fff,rgb(190 200 255/.5) 35%,transparent 68%)}
.spp .towel.wait{display:none!important}
.spp .fx b.cnt{font:italic 900 24px Montserrat,sans-serif;color:#22e1ff;text-shadow:0 2px 6px rgb(0 0 0/.6)}
@media(max-width:360px){.spp .btns button{font-size:12.5px}.spp .say{font-size:14.5px}}`;
  const HAT = '<svg class="w w-santa" viewBox="0 0 24 22" aria-hidden="true"><path d="M3 17 C6 7 12 2 20 4 L17 16 Z" fill="#e0203f"/><rect x="1" y="15" width="18" height="5" rx="2.5" fill="#fff"/><circle cx="20.5" cy="4.5" r="3" fill="#fff"/></svg>';

  const ICON = {
    feed: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13h16a8 8 0 0 1-16 0z" fill="#ffd23f"/><circle cx="9" cy="10" r="1.4" fill="#ffd23f"/><circle cx="13" cy="9" r="1.4" fill="#ffd23f"/><circle cx="16" cy="11" r="1.4" fill="#ffd23f"/></svg>',
    water: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z" fill="#22e1ff"/></svg>',
    love: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill="#ff2d9c"/></svg>',
    hate: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 14.5a3.9 3.9 0 0 1-.3-7.8A5.4 5.4 0 0 1 17 6.2a4.2 4.2 0 0 1 .3 8.3z" fill="#b9a7e6"/><path d="M6.5 19.2q1.8-2.4 3.7 0t3.7 0 3.7 0" fill="none" stroke="#b9a7e6" stroke-width="2" stroke-linecap="round"/></svg>'
  };
  const COL = { food: '#ffd23f', water: '#22e1ff', shine: '#e8ecff', mood: '#ff2d9c' };

  // ---- Worldwide ranking. Each browser signs in anonymously (SPScores.signIn, the same number as on the scoreboards) and keeps one record:
  // its care percentage and hours of care. Nothing else is sent.
  const RK = 'sp-pet-rank', EVERY = 20 * 6e4;
  const jget = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  const jset = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  function rankCache() { const c = jget(RK); return c && typeof c.x === 'number' ? c : null; }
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
    if (!g || busy || navigator.onLine === false || !window.SPScores || !SPScores.signIn) return;
    const c = jget(RK);
    if (c && c.p === g.p && Date.now() - c.at < EVERY) return;
    busy = true;
    try {
      const a = await SPScores.signIn();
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
  // The same, but with a sponge to blame.
  const RUBFART = {
    en: ['That was the sponge.', 'That was the sponge. The sponge denies it.', 'You pressed there on purpose.', 'That spot was sensitive. It has been noted.', 'He looks straight ahead. So does the sponge.', 'Please keep polishing. He had nothing to do with it.'],
    sv: ['Det var svampen.', 'Det var svampen. Svampen nekar.', 'Du tryckte där med flit.', 'Det stället var känsligt. Det har antecknats.', 'Han tittar rakt fram. Det gör svampen också.', 'Fortsätt putsa, tack. Han hade inget med saken att göra.']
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

  // Things he can wear, drawn over his picture.
  const WSVG = {
    santa: HAT,
    box: '<svg class="w w-box" viewBox="0 0 30 26" aria-hidden="true"><path d="M2 8 15 3 28 8 15 12Z" fill="#f1f3f9"/><path d="M2 8 15 12 15 24 2 20Z" fill="#c9ccdb"/><path d="M15 12 28 8 28 20 15 24Z" fill="#a4a8bd"/><path d="M2 8 15 3 28 8 28 20 15 24 2 20Z M2 8 15 12 28 8 M15 12V24" fill="none" stroke="#2a2440" stroke-width="1.1" stroke-linejoin="round"/><path d="M5 13l5 2M19 16l6-2M18 6l4 1" stroke="#fff" stroke-width=".9" opacity=".8"/></svg>',
    bow: '<svg class="w w-bow" viewBox="0 0 24 14" aria-hidden="true"><path d="M12 7 2 1V13ZM12 7 22 1V13Z" fill="#ff2d9c" stroke="#3a1030" stroke-linejoin="round"/><circle cx="12" cy="7" r="2.6" fill="#ff7fc4" stroke="#3a1030"/></svg>',
    beret: '<svg class="w w-beret" viewBox="0 0 30 16" aria-hidden="true"><ellipse cx="15" cy="10" rx="14" ry="5.5" fill="#2b2140" stroke="#0d0618"/><path d="M14 5q1-4 3-3" stroke="#0d0618" stroke-width="1.6" fill="none"/></svg>',
    shades: '<svg class="w w-shades" viewBox="0 0 30 12" aria-hidden="true"><path d="M0 4H16" stroke="#111" stroke-width="1.8"/><path d="M14 2h14v4a7 5.5 0 0 1-14 0z" fill="#111" stroke="#555" stroke-width=".8"/><path d="M18 4l5-1" stroke="#fff" stroke-opacity=".55" stroke-width="1.2"/></svg>',
    crown: '<svg class="w w-crown" viewBox="0 0 26 18" aria-hidden="true"><path d="M2 16V5l6 5 5-8 5 8 6-5v11Z" fill="#ffd23f" stroke="#7a5200" stroke-width="1.2" stroke-linejoin="round"/><circle cx="13" cy="12" r="1.8" fill="#ff2d9c"/></svg>'
  };
  const WICON = { '': '🐓', santa: '🎄', box: '📦', bow: '🎀', beret: '🎨', shades: '🕶️', crown: '👑' };
  // His eye: closed (asleep or blinking), pleased, or under a cross eyebrow.
  const LID = '<svg class="lid" viewBox="0 0 24 30" aria-hidden="true"><g class="l-shut"><circle cx="12" cy="18" r="8.5" fill="#dfe2ec"/><path d="M5 18q7 6 14 0" stroke="#1a1030" stroke-width="2.4" fill="none" stroke-linecap="round"/></g><g class="l-joy"><circle cx="12" cy="18" r="8.5" fill="#dfe2ec"/><path d="M5 21q7-8 14 0" stroke="#1a1030" stroke-width="2.4" fill="none" stroke-linecap="round"/></g><path class="l-brow" d="M3 5 21 11" stroke="#1a1030" stroke-width="2.8" stroke-linecap="round"/></svg>';
  const DISC = '<svg viewBox="0 0 60 28" aria-hidden="true"><path d="M2 12v4c0 6 12 10.5 28 10.5S58 22 58 16v-4z" fill="#e08a00" stroke="#1a0626" stroke-width="2.4" stroke-linejoin="round"/><ellipse cx="30" cy="12" rx="28" ry="10.5" fill="#ffd23f" stroke="#1a0626" stroke-width="2.4"/><ellipse cx="30" cy="11.5" rx="18.5" ry="6.3" fill="none" stroke="#e08a00" stroke-width="1.8"/><g class="spin"><ellipse cx="21" cy="11.5" rx="6" ry="2.9" fill="#ff2d9c"/><ellipse cx="38" cy="11.5" rx="4.5" ry="2.2" fill="#fff"/></g></svg>';
  const SPONGE = '<svg viewBox="0 0 64 46" aria-hidden="true"><rect x="3" y="4" width="58" height="34" rx="9" fill="#ffd84d" stroke="#1a0626" stroke-width="2.6"/><path d="M4.3 16V13a8 8 0 0 1 8-7.7h39.4a8 8 0 0 1 8 7.7v3z" fill="#2fc98b"/><path d="M4.3 16h55.4" stroke="#1a0626" stroke-width="1.8"/><g fill="#e0a91c"><ellipse cx="14" cy="24" rx="3.4" ry="2.6"/><ellipse cx="27" cy="29" rx="2.6" ry="2"/><ellipse cx="38" cy="22.5" rx="3" ry="2.2"/><ellipse cx="51" cy="27" rx="3.2" ry="2.5"/><circle cx="20" cy="33" r="1.5"/><circle cx="45" cy="33" r="1.6"/></g><g fill="#fff" stroke="#9fdcf0" stroke-width="1.1"><circle cx="10" cy="38" r="5"/><circle cx="19" cy="40" r="4"/><circle cx="28" cy="38.5" r="5.2"/><circle cx="38" cy="40.3" r="4"/><circle cx="47" cy="38.5" r="5"/><circle cx="56" cy="37.5" r="4"/></g></svg>';
  // What the small scenes are played with. The same thick outline as the sponge and the frisbee.
  const LN = 'stroke="#1a0626" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"', V = (w, h, s) => `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${s}</svg>`;
  const BOWL = fill => V(72, 34, `<ellipse cx="36" cy="9" rx="31" ry="7" fill="#4a4560" ${LN}/><g class="fill">${fill}</g><path d="M5 9c0 4 14 7 31 7s31-3 31-7l3.5 17c0 4-15 6.5-34.5 6.5S1.5 30 1.5 26z" fill="#d5d9e6" ${LN}/><path d="M7 14.5 5 26M66 14.5l1.5 9" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><text x="36" y="27.5" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="900" font-size="8.5" letter-spacing=".6" fill="#ff2d9c">TUPPEN</text>`);
  const PAGE = 'M46 8c8-5 26-6 42-3v46c-16-3-34-2-42 3z';
  const PIC = {
    food: BOWL('<ellipse cx="36" cy="9" rx="25" ry="7.5" fill="#ffd23f"/><g fill="#e08a00"><circle cx="24" cy="7" r="2"/><circle cx="34" cy="4.5" r="2"/><circle cx="45" cy="7" r="2"/><circle cx="38" cy="9" r="2"/><circle cx="28" cy="10" r="1.7"/><circle cx="52" cy="9.5" r="1.7"/></g>'),
    water: BOWL('<ellipse cx="36" cy="9.5" rx="27" ry="5.2" fill="#22e1ff"/><path d="M20 8.5q6-3 13-2.5" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round"/>'),
    jug: V(60, 60, `<path d="M44 20c12-3 13 20-1 21" fill="none" stroke="#1a0626" stroke-width="8"/><path d="M44 20c12-3 13 20-1 21" fill="none" stroke="#3f74e0" stroke-width="3.6"/><path d="M8 9l8 5h28l-1 11c5 6 6 12 6 18 0 9-8 13-19 13S11 52 11 43c0-7 2-12 6-18z" fill="#4b86f5" ${LN}/><path d="M16 14h28" stroke="#1a0626" stroke-width="2.4"/><path d="M12 40h36.5" stroke="#ffd23f" stroke-width="5"/><path d="M30 25v28" stroke="#ffd23f" stroke-width="5" opacity="0"/><path d="M19 28c-3 4-4 7-4 10" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/>`),
    duck: V(56, 56, `<path d="M9 33c-5-5-6-10-4-13 6 6 12 7 19 6C18 20 18 6 29 4c10-1 15 8 11 17 9 3 12 11 9 19-2 7-10 10-22 10S11 45 9 33z" fill="#ffd23f" ${LN}/><path d="M20 12 5 13.5q-2 3 1 4.5l14 1z" fill="#ff8a2a" ${LN} transform="translate(0 0)"/><circle cx="27" cy="12" r="2.4" fill="#1a0626"/><path d="M27 33c6 6 13 5 17-1" fill="none" stroke="#e08a00" stroke-width="3" stroke-linecap="round"/>`),
    mitten: V(44, 58, `<path d="M9 17h25l1 22c0 11-5 17-13 17S9 50 9 39z" fill="#e0203f" ${LN}/><path d="M9.5 24C3 24 1 30 3 35c1.5 4 5 5 7 3z" fill="#e0203f" ${LN}/><path d="M6 3h31v14H6z" fill="#fff" ${LN}/><path d="M12 5v10M18.5 5v10M25 5v10M31 5v10" stroke="#c9bfe6" stroke-width="2"/><path d="M12 25l3.3-3.5 3.3 3.5 3.3-3.5 3.3 3.5 3.3-3.5 3 3.2M12 45l3.3-3.5 3.3 3.5 3.3-3.5 3.3 3.5 3.3-3.5 2 2.2" fill="none" stroke="#fff" stroke-width="2"/><path d="M22 29l4.5 5.5L22 40l-4.5-5.5z" fill="#fff"/>`),
    cloud: V(80, 46, `<path d="M18 41a13 13 0 0 1-2-26A20 20 0 0 1 53 11a15 15 0 0 1 10 30z" fill="#6a5a94" ${LN}/><path d="M17 20a9 9 0 0 0-6 8M31 9a13 13 0 0 0-8 6" fill="none" stroke="#b9a7e6" stroke-width="3" stroke-linecap="round"/><path d="M27 24l8 3M53 24l-8 3" stroke="#1a0626" stroke-width="3" stroke-linecap="round"/><circle cx="33" cy="30" r="2" fill="#1a0626"/><circle cx="47" cy="30" r="2" fill="#1a0626"/><path d="M35 37q5-4 10 0" fill="none" stroke="#1a0626" stroke-width="2.4" stroke-linecap="round"/>`),
    bolt: V(20, 34, '<path d="M12 1 2 19h6L5 33 18 13h-7z" fill="#ffd23f" stroke="#1a0626" stroke-width="2" stroke-linejoin="round"/>'),
    notes: V(40, 48, `<rect x="3" y="6" width="34" height="39" rx="3" fill="#fff6d8" ${LN}/><path d="M9 2v8M16.5 2v8M24 2v8M31 2v8" stroke="#8f84b3" stroke-width="2.6" stroke-linecap="round"/><path d="M8 17h24M8 24h24M8 31h24M8 38h15" stroke="#22b5d8" stroke-width="1.3" opacity=".7"/><path d="M9 16l3-3 3 4 3-5 4 5 3-3 5 2M9 23l4-3 3 3 4-4 3 4 6-3M9 30l3-2 4 2 3-3" fill="none" stroke="#1a0626" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`),
    pen: V(14, 44, `<path d="M3 3h8v30l-4 9-4-9z" fill="#ff2d9c" stroke="#1a0626" stroke-width="2" stroke-linejoin="round"/><path d="M3.5 33h7L7 41z" fill="#fff0c8" stroke="#1a0626" stroke-width="1.5" stroke-linejoin="round"/><path d="M3 9h8" stroke="#1a0626" stroke-width="2"/>`),
    book: V(92, 60, `<path d="M2 8c16-3 36-1 44 4 8-5 28-7 44-4v48c-16-3-36-2-44 3-8-5-28-6-44-3z" fill="#b8123a" ${LN}/><path d="M4 5c16-3 34-2 42 3v46c-8-5-26-6-42-3z" fill="#fffaf0" stroke="#1a0626" stroke-width="1.6"/><path d="${PAGE}" fill="#fffaf0" stroke="#1a0626" stroke-width="1.6"/><g stroke="#b7accf" stroke-width="2" stroke-linecap="round"><path d="M22 14.5l17 2.5M10 22l29 2.5M10 29l29 2.5M10 36l29 2.5M10 43l20 1.5M53 17l28-2.5M53 24.5l28-2.5M53 32l28-2.5M53 39.5l28-2.5M53 46.5l15-1.5"/></g><text x="10" y="18.5" font-family="Montserrat,sans-serif" font-weight="900" font-size="13" fill="#ff2d9c">§</text>${['', 2, 3, 4].map(n => `<g class="pg pg${n}"><path d="${PAGE}" fill="#fff" stroke="#1a0626" stroke-width="1.6"/><path d="M53 17l28-2.5M53 24.5l28-2.5M53 32l28-2.5M53 39.5l28-2.5" stroke="#b7accf" stroke-width="2" stroke-linecap="round"/></g>`).join('')}`),
    specs: V(40, 16, '<path d="M1 5h16" stroke="#1a0626" stroke-width="2.2" stroke-linecap="round"/><circle cx="21" cy="8" r="6.5" fill="#dff6ff" fill-opacity=".38" stroke="#1a0626" stroke-width="2.4"/><circle cx="34.5" cy="8" r="4.3" fill="#dff6ff" fill-opacity=".38" stroke="#1a0626" stroke-width="2.2"/><path d="M27.5 7h3" stroke="#1a0626" stroke-width="2.2"/><path d="M18 6.5l3-2.5" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/>'),
    kottbulle: V(40, 40, `<circle cx="20" cy="20" r="17" fill="#8a4a1e" ${LN}/><path d="M9 15c4-6 9-7 13-6" stroke="#c98a55" stroke-width="3.4" fill="none" stroke-linecap="round"/><g fill="#5d2d0e"><circle cx="15" cy="23" r="2.2"/><circle cx="26" cy="17" r="2"/><circle cx="24" cy="29" r="2.4"/><circle cx="31" cy="24" r="1.6"/></g>`),
    sill: V(56, 28, `<path d="M42 14 54 4c1 6 1 14 0 20z" fill="#7fa9c9" ${LN}/><path d="M2 14C9 4 22 2 32 6c5 2 9 5 13 8-4 3-8 6-13 8-10 4-23 2-30-8z" fill="#bcd9ea" ${LN}/><path d="M6 11.5C14 5 24 5 32 8.5c4 2 7 3.5 10 5.5H4z" fill="#5b87ad"/><circle cx="11" cy="12.5" r="2.3" fill="#fff" stroke="#1a0626" stroke-width="1.5"/><path d="M18 9q3 5 0 10M25 10q2 4 0 8M31 11q2 3 0 6" fill="none" stroke="#1a0626" stroke-width="1.3" opacity=".55"/>`),
    kanel: V(44, 44, `<circle cx="22" cy="22" r="19" fill="#e2a052" ${LN}/><path d="M22 22c3-3 7 0 5.5 4-2 5-10 5-12.5-1-3-7 3-14 11-13 9 1 13 11 8 19" fill="none" stroke="#8a4a10" stroke-width="3" stroke-linecap="round"/><g fill="#fff"><rect x="11" y="10" width="3.4" height="3.4" rx=".8"/><rect x="29" y="8" width="3.2" height="3.2" rx=".8"/><rect x="33" y="19" width="3.4" height="3.4" rx=".8"/><rect x="8" y="24" width="3.2" height="3.2" rx=".8"/><rect x="21" y="34" width="3.4" height="3.4" rx=".8"/><rect x="20" y="15.5" width="3" height="3" rx=".8"/></g>`),
    knacke: V(44, 44, `<circle cx="22" cy="22" r="19.5" fill="#d9a55c" ${LN}/><circle cx="22" cy="22" r="4.5" fill="#170838" stroke="#1a0626" stroke-width="2"/><g fill="#a86f2c"><circle cx="12" cy="14" r="1.8"/><circle cx="20" cy="9" r="1.8"/><circle cx="29" cy="11" r="1.8"/><circle cx="35" cy="18" r="1.8"/><circle cx="8" cy="22" r="1.8"/><circle cx="12" cy="31" r="1.8"/><circle cx="21" cy="35" r="1.8"/><circle cx="30" cy="33" r="1.8"/><circle cx="35" cy="26" r="1.8"/><circle cx="15" cy="22" r="1.6"/><circle cx="29" cy="22" r="1.6"/></g>`),
    salmiak: V(40, 40, '<path d="M20 2 37 20 20 38 3 20z" fill="#2a2238" stroke="#0a0412" stroke-width="2.4" stroke-linejoin="round"/><path d="M20 8 31.5 20 20 32 8.5 20z" fill="none" stroke="#8f84b3" stroke-width="1.8" stroke-linejoin="round"/><path d="M9 17l8-9" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/>'),
    lingon: V(40, 40, `<circle cx="20" cy="22" r="15" fill="#d3143c" ${LN}/><path d="M11 18c2-4 5-6 8-6" stroke="#ff8fa5" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M20 9c-3-7-10-6-12-4 3 5 8 6 12 4zM20 9c2-6 8-7 11-5-2 5-7 7-11 5z" fill="#37a35a" stroke="#1a0626" stroke-width="1.8" stroke-linejoin="round"/>`),
    sheep: V(48, 40, `<path d="M17 28v9M23 29v9M32 29v9M37 27v9" stroke="#8f84b3" stroke-width="3.4" stroke-linecap="round"/><path d="M16 29a7 7 0 0 1-3-12 8 8 0 0 1 11-9 8 8 0 0 1 13 2 7 7 0 0 1 6 11 7 7 0 0 1-7 9 8 8 0 0 1-10 1 8 8 0 0 1-10-2z" fill="#fff" ${LN}/><path d="M3 17c0-5 4-7 8-6s5 5 4 9-4 6-7 5-5-4-5-8z" fill="#b9a7e6" ${LN}/><path d="M13 11l5-3" stroke="#b9a7e6" stroke-width="3.2" stroke-linecap="round"/><path d="M5.5 17h3" stroke="#1a0626" stroke-width="2" stroke-linecap="round"/>`),
    moose: V(48, 40, `<path d="M20 25v13M26 26v12M37 25v13M41 23v14" stroke="#1a0626" stroke-width="4.4" stroke-linecap="round"/><path d="M20 25v12M26 26v11M37 25v12M41 23v13" stroke="#6b4426" stroke-width="2" stroke-linecap="round"/><path d="M17 15c4-6 9-4 13-3 6 1 13 1 14 7 1 7-5 9-12 9-8 0-14-1-16-6z" fill="#7a4e2c" ${LN}/><path d="M18 14c-4-2-7-1-9 2L3 23c-1 3 2 5 5 4l6-2c4-1 6-3 7-6z" fill="#7a4e2c" ${LN}/><path d="M12 14C5 15 1 10 2 3c2 3 3 3 4 0 1 4 3 4 4 1 1 3 2 5 3 9zM15 13c-1-5 1-10 7-12-1 3 0 4 3 2-1 4 0 4 2 4-2 4-6 6-11 7z" fill="#ffd98a" stroke="#1a0626" stroke-width="1.8" stroke-linejoin="round"/><circle cx="11" cy="18.5" r="1.4" fill="#1a0626"/><path d="M11 26v5" stroke="#1a0626" stroke-width="2.6" stroke-linecap="round"/>`),
    roo: V(48, 40, `<path d="M29 29c7 6 13 6 17 2" fill="none" stroke="#1a0626" stroke-width="6.6" stroke-linecap="round"/><path d="M29 29c7 6 13 6 17 2" fill="none" stroke="#c9803f" stroke-width="2.8" stroke-linecap="round"/><path d="M26 34H14" stroke="#1a0626" stroke-width="5" stroke-linecap="round"/><path d="M18 12c6 1 9 5 11 9 4 7 2 14-5 14s-11-5-10-12c.5-4 1-7 0-9z" fill="#c9803f" ${LN}/><path d="M17 21c-1 4-1 9 3 11 3-2 3-8 0-11z" fill="#f0c896"/><path d="M19 13c1-4-1-7-4-8L14 1l-3 4c-3 1-6 4-8 7 0 3 3 4 6 3 4 1 8 1 10-2z" fill="#c9803f" ${LN}/><path d="M15 21l-5 3" stroke="#1a0626" stroke-width="3.4" stroke-linecap="round"/><circle cx="10" cy="8.5" r="1.4" fill="#1a0626"/>`)
  };
  const ICON2 = {
    treat: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="7" fill="#ffb05c"/><path d="M12 7.5a4.5 4.5 0 1 0 4.5 4.5 2.6 2.6 0 1 0-2.6 2.6" stroke="#8a4a10" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>',
    polish: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z" fill="#e8ecff"/></svg>',
    play: DISC,
    read: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h9l4 4v14H6z" fill="#f3eefe"/><path d="M9 10h7M9 13h7M9 16h5" stroke="#6b5aa0" stroke-width="1.5"/></svg>',
    tuck: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 3a8.5 8.5 0 1 0 6 13A7 7 0 0 1 15 3z" fill="#ffd23f"/></svg>'
  };
  const RM = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } })();

  function mount(el, opt) {
    if (!el) return;
    opt = opt || {};
    const t = T[opt.sv ? 'sv' : 'en'];
    if (!document.getElementById('spp-css')) { const st = document.createElement('style'); st.id = 'spp-css'; st.textContent = CSS; document.head.appendChild(st); }
    // How long since he last saw anyone, read before this visit is written down.
    const raw = jget(KEY), firstEver = !raw, gap = raw && typeof raw.t === 'number' ? Date.now() - raw.t : 0;
    let s = load();
    const newDay = s.vd !== ymd(new Date());
    el.classList.add('spp'); el.classList.toggle('big', !!opt.big);
    const src = opt.img || 'media/rooster.png';
    const inner = `<span class="bod" data-r="bod"><span class="pose" data-r="pose"><img src="${src}" alt="" draggable="false">${LID}<span class="rust"></span><span class="rusp"></span><span class="gleam"></span><span data-r="wear"></span><span class="towel" data-r="towel"></span></span><span class="sc" data-r="bon" aria-hidden="true"></span><span class="think" data-r="want" aria-hidden="true"></span></span><span class="zz" aria-hidden="true"><i>z</i><i>z</i><i>z</i></span><span class="toy" data-r="toy">${DISC}</span><span class="cloth" data-r="cloth" aria-hidden="true">${SPONGE}</span><span class="sc" data-r="sc" aria-hidden="true"></span><span class="fx" data-r="fx"></span>`;
    const B = (a, ic, lab, aria, x) => `<button type="button" data-a="${a}" aria-label="${aria}"${x || ''}>${ic}<span>${lab}</span></button>`;
    el.innerHTML = `<div class="hd"><p class="k">${t.kick}</p><h2 class="t">${t.title}</h2><p class="d" data-r="day"></p></div>
<div class="stage">${opt.big ? `<button type="button" class="pet" data-r="pet" aria-label="${t.tap}">${inner}</button>` : `<div class="pet" data-r="pet">${inner}</div>`}<p class="chip" data-r="st"></p><span class="hap" data-r="hap" aria-hidden="true"></span></div>
<button type="button" class="tick" data-r="log" hidden></button>
<p class="say" data-r="ln" aria-live="polite"></p>
<div class="meters" data-r="meters">${['food', 'water', 'shine', 'mood'].map(k => `<div class="m" data-r="${k}m"><span aria-hidden="true">${t[k]}</span><em data-r="${k}n" aria-hidden="true"></em><i role="meter" aria-label="${t[k]}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span data-r="${k}" style="background:${COL[k]}"></span></i></div>`).join('')}</div>
<div class="tray" data-r="tray" hidden></div>
<div class="btns">${B('feed', ICON.feed, t.bFeed, t.aFeed)}${B('water', ICON.water, t.bWater, t.aWater)}${B('love', ICON.love, t.bLove, t.aLove)}${B('hate', ICON.hate, t.bHate, t.aHate)}</div>
<div class="btns b2">${B('treat', ICON2.treat, t.bTreat, t.aTreat, ' aria-expanded="false"')}${B('polish', ICON2.polish, t.bPolish, t.aPolish)}${B('play', ICON2.play, t.bPlay, t.aPlay)}${B('read', ICON2.read, t.bRead, t.aRead)}${B('tuck', ICON2.tuck, t.bTuck, t.aTuck)}</div>
<div class="bond" data-r="bond"></div>
<div class="file" data-r="file" hidden></div>
<div class="fi" data-r="fi"></div>
<div class="gr" data-r="gr"></div>
<p class="spl-streak" data-streak="care" hidden></p>
<div class="rk" data-r="rk" aria-live="polite" hidden></div>
<p class="f">${opt.tag ? opt.tag + ' ' : ''}${t.fine(t[opt.where === 'phone' ? 'phone' : 'browser'])}</p>`;
    const r = n => el.querySelector(`[data-r="${n}"]`);
    const snd = n => { if (window.SPSound) SPSound.play(n); };
    let said = null, saidAt = 0, wokeAt = 0, openTray = false, openFile = false, blinkT = 0, busy = 0, makeUp = !firstEver && gap >= 2 * 864e5, fell = '';
    const prev = {};
    r('pose').style.setProperty('--m', `url("${new URL(src, location.href).href}")`);
    const today = () => ymd(new Date()), wishOpen = () => s.cv !== today();
    // Medals from the Institute for the deeper care (shown on the medal shelf).
    const medal = id => { if (window.SPLoyal && SPLoyal.award) SPLoyal.award(id); };
    const MEM = { gleam: 'shine', wish: 'wish', back: 'ball', makeup: 'makeup' };
    function medals() {   // anything already done earns its medal, also for keepers from before the medals
      (s.mem || []).forEach(m => { if (MEM[m[1]]) medal(MEM[m[1]]); });
      if ((s.mem || []).length >= 10) medal('mem10');
      if (s.kn && s.kn.fav) medal('fav'); if (s.ac && s.ac.read) medal('read'); if (s.tuck) medal('tuck'); if (s.wear) medal('dress');
      const L = level(s.bond); if (L >= 5) medal('lv5'); if (L >= 9) medal('lv9');
    }
    function remember(key, arg) { if (MEM[key]) medal(MEM[key]); if (key === 'lv' && arg >= 5) medal('lv5'); if (key === 'lv' && arg >= 9) medal('lv9'); s.mem = s.mem || []; if (key !== 'lv' && s.mem.some(x => x[1] === key)) return; s.mem.push([today(), key, arg]); if (s.mem.length >= 10) medal('mem10'); if (s.mem.length > 40) s.mem.shift(); }
    // Asleep at night by himself, or from eight if he has been tucked in. Once woken he stays up for three minutes after the last thing you did together.
    const asleep = () => Date.now() - wokeAt > 3 * 6e4 && (isNight() || (s.tuck === nightKey() && bedtime()));
    // Waking him: the tea towel falls off, so he is not tucked in any more, and can be tucked in again.
    function wake() {
      wokeAt = Date.now(); if (s.tuck !== nightKey()) return false;
      delete s.tuck; fell = nightKey(); if (!RM) { const w = r('towel'); w.classList.remove('off'); void w.offsetWidth; w.classList.add('off'); setTimeout(() => w.classList.remove('off'), 850); }
      return true;
    }
    function vstate() {
      const k = state(s);
      // Sleep comes before hunger and thirst: he dreams about those. When he is cross he stays up, unless he has been tucked in. Nobody stays cross under a tea towel.
      if (asleep() && (s.tuck === nightKey() || (k !== 'meh' && k !== 'angry'))) return 'asleep';
      if (k === 'meh' || k === 'angry' || k === 'thirsty' || k === 'hungry') return k;
      return s.shine < 25 ? 'dull' : k;
    }
    // No Christmas hat in Visit Tuppen since 24 Dec (Chris asked); opt.hat is no longer used here.
    const wearing = () => { const w = s.wear || ''; if (w === 'santa') return ''; const x = WEAR.find(v => v[0] === w); return x && level(s.bond) >= x[1] ? w : ''; };
    function say(line, ms) { said = line; saidAt = Date.now(); const e = r('ln'); e.classList.remove('new'); void e.offsetWidth; e.classList.add('new'); draw(); clearTimeout(el._spp); el._spp = setTimeout(() => { said = null; draw(); }, ms || 5500); }

    // While the sponge is at work the shine you see climbs with it (cap), although the whole polish is already saved.
    let cap = null;
    const seen = () => cap == null ? s.shine : Math.min(s.shine, cap);
    const plus = (x, n) => { if (n < 3) return; const d = document.createElement('b'); d.className = 'dl'; d.textContent = '+' + n; r(x + 'm').appendChild(d); setTimeout(() => d.remove(), 1300); };
    function draw() {
      const k = vstate(), L = level(s.bond), sh = seen();
      el.dataset.s = k;
      r('st').innerHTML = `<span class="sr">${t.st}: </span>${t.states[k]}`;
      const w0 = wish(s), calm = k === 'content' || k === 'happy' || k === 'tolerant' || k === 'dull';
      r('ln').textContent = said || (calm && wishOpen() ? (w0[0] === 'treat' ? t.crave(TICON[w0[1]] + ' ' + t.treats[w0[1]]) : t.wishH[w0[1] === 'read' && bedtime() ? 'bed' : w0[1]]) : t.lines[k]);
      ['food', 'water', 'shine', 'mood'].forEach(x => {
        const v = Math.round(x === 'shine' ? sh : s[x]); r(x).style.width = v + '%'; r(x + 'n').textContent = v; r(x).parentNode.setAttribute('aria-valuenow', v);
        if (prev[x] != null && !(x === 'shine' && cap != null)) plus(x, v - prev[x]);
        prev[x] = v;
      });
      const n = Math.floor((Date.now() - (s.born || Date.now())) / 864e5) + 1;
      r('day').textContent = t.day(n);
      const g = grade(s);
      if (g && g.g === 'A' && window.SPLoyal) SPLoyal.award('cA');
      r('gr').innerHTML = g ? `<b aria-hidden="true">${g.g}</b><p>${t.grade}: ${g.g}. ${t.gl[g.g]}<small>${t.gp(g.p)}</small></p>` : `<p><small>${t.gnew}</small></p>`;
      // How he looks: shine, eyes, what he wears, what he wants.
      // Shine: rust creeps in below 65 and spots below 40; above 70 a gleam runs over him.
      const rust = Math.max(0, Math.min(1, (65 - sh) / 65)), P0 = r('pose').style;
      P0.setProperty('--rust', (0.85 * rust).toFixed(2)); P0.setProperty('--spots', Math.max(0, Math.min(1, (40 - sh) / 40)).toFixed(2));
      P0.setProperty('--gleam', Math.max(0, Math.min(0.9, (sh - 70) / 30)).toFixed(2)); r('pose').classList.toggle('shiny', sh > 70);
      P0.setProperty('--dull', `saturate(${(1 - 0.5 * rust).toFixed(2)}) brightness(${(1 - 0.12 * rust).toFixed(2)})`);
      if (!blinkT) r('bod').dataset.face = k === 'asleep' || k === 'meh' ? 'shut' : k === 'angry' ? 'brow' : k === 'happy' ? 'joy' : '';
      const w = wearing(); if (r('wear').dataset.w !== w) { r('wear').innerHTML = w ? WSVG[w] : ''; r('wear').dataset.w = w; }
      r('towel').classList.toggle('on', s.tuck === nightKey());
      const think = k === 'asleep' ? (s.water < 40 ? '💧' : s.food < 40 ? '🌾' : '') : s.water < 40 ? '💧' : s.food < 40 ? '🌾' : s.shine < 35 ? '🧽' : wishOpen() ? (w0[0] === 'treat' ? TICON[w0[1]] : { polish: '🧽', play: 'DISC', read: '📜' }[w0[1]]) : L >= 4 && k === 'happy' ? '♥' : '';
      if (r('want').dataset.v !== think) { r('want').dataset.v = think; if (think === 'DISC') r('want').innerHTML = DISC; else r('want').textContent = think; }
      const night = bedtime();
      el.querySelector('[data-a="read"]').hidden = night; el.querySelector('[data-a="tuck"]').hidden = !night;
      drawBond();
    }
    function drawBond() {
      const L = level(s.bond), nx = LV[L + 1], pc = nx ? Math.round(100 * (s.bond - LV[L]) / (nx - LV[L])) : 100, e = r('bond');
      const html = `<p><span>${t.bondT}: <b>${t.lv[L]}</b></span><small>${nx ? t.next(t.lv[L + 1]) : t.top}</small></p><i role="meter" aria-label="${t.bondT}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pc}"><span style="width:${pc}%"></span></i><span class="bl"><button type="button" class="fm" data-x="file" aria-expanded="${openFile}">${openFile ? t.fileClose : t.file}</button>${window.SPShare ? `<button type="button" class="fm" data-x="share">${t.share}</button>` : ''}</span>`;
      if (e._h !== html) { const f = document.activeElement && document.activeElement.dataset && document.activeElement.dataset.x === 'file'; e.innerHTML = html; e._h = html; if (f) e.querySelector('[data-x="file"]').focus({ preventScroll: true }); }
    }
    const esc = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const logHtml = d => `<ul class="lg">${d.i.filter(x => t[x[1]] && t[x[1]][x[2]]).map(x => `<li><time>${x[0]}</time>${esc(t[x[1]][x[2]])}</li>`).join('')}${d.more ? `<li>${esc(t.logMore(d.more))}</li>` : ''}</ul>`;
    function drawFile() {
      const e = r('file'); e.hidden = !openFile; if (!openFile) return;
      const L = level(s.bond), P = PERS[s.pers], tn = id => `${TICON[id]} ${t.treats[id]}`, row = (h, v) => `<div><dt>${h}</dt><dd>${v}</dd></div>`;
      const facts = t.facts.slice(0, L), cur = wearing();
      const wl = [['', 0]].concat(WEAR);
      e.innerHTML = `<dl>${row(t.persT, L >= 2 ? `<b>${t.pers[s.pers][0]}</b> ${t.pers[s.pers][1]}` : t.persWait(t.lv[2]))}${row(t.favT, s.kn.fav ? tn(P.fav) : t.unknown)}${row(t.noT, s.kn.no ? tn(P.no) : t.unknown)}${row(t.actT, s.kn.act ? t.acts[P.act] : t.unknown)}</dl>
<p class="fh">${t.factsT}</p>${facts.length ? `<ul class="facts">${facts.map(x => `<li>${x}</li>`).join('')}</ul>` : `<p class="dim">${t.factsNone}</p>`}
<p class="fh">${t.wardT}</p><div class="ward">${wl.map(([id, lv]) => { const ok = L >= lv; return `<button type="button" data-w="${id}" aria-pressed="${cur === id}"${ok ? '' : ' disabled'}><span aria-hidden="true">${ok ? WICON[id] : '🔒'}</span><small>${ok ? (id ? t.wear[id] : t.wNone) : t.wLock(t.lv[lv])}</small></button>`; }).join('')}</div>
${(s.mem || []).length ? `<p class="fh">${t.memH}</p><ul class="lg">${s.mem.slice().reverse().map(x => `<li><time>${esc(x[0].slice(5).split('-').reverse().join('/'))}</time>${esc(x[1] === 'lv' ? t.memT.lv(t.lv[x[2]] || '') : t.memT[x[1]] || '')}</li>`).join('')}</ul>` : ''}
${s.diary ? `<p class="fh" id="${el.id || 'spp'}-log">${t.logT}</p>${logHtml(s.diary)}` : ''}<p class="dim">${t.grow}</p>`;
    }
    function drawTray() {
      const e = r('tray'); e.hidden = !openTray; r('meters').hidden = openTray; el.querySelector('[data-a="treat"]').setAttribute('aria-expanded', String(openTray)); if (!openTray) return;
      const w = wish(s), done = !wishOpen() || w[0] !== 'treat', cv = w[1];
      e.innerHTML = `<p>${t.trayH}${done ? '' : ' ' + t.crave(TICON[cv] + ' ' + t.treats[cv])}</p><div>${TREATS.map(id => `<button type="button" data-t="${id}"${!done && id === cv ? ' class="cv"' : ''}><span aria-hidden="true">${TICON[id]}</span><small>${t.treats[id]}</small></button>`).join('')}</div>`;
    }
    // The logbook for your time away runs as a one-line ticker under him; tap it for the whole page in his file.
    function drawLog(d) {
      const e = r('log'); if (!d) { e.hidden = true; return; }
      const items = d.i.filter(x => t[x[1]] && t[x[1]][x[2]]).map(x => `<time>${x[0]}</time>${esc(t[x[1]][x[2]])}`).concat(d.more ? [esc(t.logMore(d.more))] : []);
      const len = items.join('').replace(/<[^>]+>/g, '').length;
      e.innerHTML = `<b>${t.logT}</b><span><i style="--d:${Math.max(12, Math.round(len / 5.5))}s">${items.join(' <em aria-hidden="true">·</em> ')}</i></span>`;
      e.setAttribute('aria-label', t.logT + '. ' + t.file); e.hidden = false;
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
    function maybeFind(ms) {
      if (s.food < 50 || s.water < 50) return;
      const f = findToday(); if (!f) return;
      setTimeout(() => { say(asleep() ? t.fNewZ : t.fNew, 6000); drawFinds(true); snd('gift'); try { window.dispatchEvent(new CustomEvent('sp-loyal')); } catch (e) {} }, ms || 700);
    }

    // ---- Movement. All of it is skipped when the visitor has asked for less motion.
    const KF = {
      hop: [[{ transform: 'none' }, { transform: 'translateY(-14%)' }, { transform: 'none' }, { transform: 'translateY(-5%)' }, { transform: 'none' }], 650],
      dance: [[{ transform: 'none' }, { transform: 'rotate(-8deg) translateY(-4%)' }, { transform: 'rotate(8deg)' }, { transform: 'rotate(-8deg) translateY(-4%)' }, { transform: 'rotate(6deg)' }, { transform: 'none' }], 1100],
      shudder: [[{ transform: 'none' }, { transform: 'translateX(-3%) scaleY(.96)' }, { transform: 'translateX(3%)' }, { transform: 'translateX(-2%)' }, { transform: 'none' }], 500],
      fluff: [[{ transform: 'none' }, { transform: 'scale(1.08,.93)' }, { transform: 'scale(.97,1.04)' }, { transform: 'none' }], 650],
      peck: [[{ transform: 'none' }, { transform: 'rotate(-14deg) translateY(4%)' }, { transform: 'none' }, { transform: 'rotate(-12deg) translateY(4%)', offset: .7 }, { transform: 'none' }], 700],
      look: [[{ transform: 'none' }, { transform: 'scaleX(-1)', offset: .15 }, { transform: 'scaleX(-1)', offset: .8 }, { transform: 'none' }], 1700],
      run: [[{ transform: 'none' }, { transform: 'translateX(22%) translateY(-6%)', offset: .25 }, { transform: 'translateX(30%)', offset: .45 }, { transform: 'scaleX(-1) translateX(-10%)', offset: .7 }, { transform: 'none' }], 1500],
      squat: [[{ transform: 'none' }, { transform: 'translateY(9%) scale(1.04,.92)', offset: .3 }, { transform: 'translateY(9%) scale(1.04,.92)', offset: .85 }, { transform: 'none' }], 1800],
      lean: [[{ transform: 'none' }, { transform: 'rotate(7deg) translateX(4%)', offset: .3 }, { transform: 'rotate(7deg) translateX(4%)', offset: .8 }, { transform: 'none' }], 1600]
    };
    function anim(n) { if (RM || !KF[n]) return; try { animA = r('bod').animate(KF[n][0], { duration: KF[n][1], easing: 'ease-in-out' }); } catch (e) {} }
    function pop(ch, cls, x, y) { const b = document.createElement('b'); b.textContent = ch; if (cls) b.className = cls; if (x != null) { b.style.left = x + '%'; b.style.top = y + '%'; } r('fx').appendChild(b); setTimeout(() => b.remove(), 1500); }
    const emote = ch => pop(ch, 'em');
    function sparkle(n) { for (let i = 0; i < n; i++) setTimeout(() => pop('✦', 'tw', 25 + Math.random() * 55, 15 + Math.random() * 60), i * 120); }
    function puff() { const b = document.createElement('i'); b.className = 'puff'; b.innerHTML = '<u></u><u></u><u></u>'; r('fx').appendChild(b); setTimeout(() => b.remove(), 1700); }
    function face(f, ms) { const b = r('bod'); clearTimeout(blinkT); blinkT = setTimeout(() => { blinkT = 0; draw(); }, ms); b.dataset.face = f; }
    function blink() { const b = r('bod'); if (blinkT || b.dataset.face) return; face('shut', 140); }
    // Which way he faces: 1 to the right, -1 to the left. The frisbee, the sponge and the crow are all drawn for a rooster facing right, and turned around when he is.
    const facing = () => el.dataset.s === 'tolerant' ? -1 : 1;
    // Keyframes that say when, in milliseconds: [ms, x, y, turn, size, opacity]. x and y are the middle of the thing, as a part of his stage; past 0 and 1 is beside him.
    function route(e, steps, d, box) {
      const W = box || pet.clientWidth, w = e.offsetWidth, h = e.offsetHeight, end = steps[steps.length - 1][0];
      return steps.map(([ms, x, y, rot, sc, op]) => ({ offset: ms / end, transform: `translate(${((d < 0 ? 1 - x : x) * W - w / 2).toFixed(1)}px,${(y * W - h / 2).toFixed(1)}px) rotate(${(rot || 0) * d}deg) scale(${sc == null ? 1 : sc})`, opacity: op == null ? 1 : op }));
    }
    // The same for him: [ms, x, y, turn, width, height], where x and y are parts of the stage too, so that he can meet the frisbee in the air.
    let bodA = null;
    function move(steps, d, eased) {
      if (RM || !r('bod').animate) return;
      const W = pet.clientWidth, end = steps[steps.length - 1][0]; if (bodA) bodA.cancel();
      bodA = r('bod').animate(steps.map(([ms, x, y, rot, sx, sy], i) => ({ offset: ms / end, transform: `translate(${((x || 0) * W * d).toFixed(1)}px,${((y || 0) * W).toFixed(1)}px) rotate(${(rot || 0) * d}deg) scale(${sx || 1},${sy || 1})`, easing: eased ? EASE[steps[i][6]] || 'ease-in-out' : 'linear' })), { duration: end, easing: 'linear' });
    }
    // The frisbee: over his head in a long curve, then whatever he decides. His thought waits until it has landed, so nothing is in its way.
    // Returns how long to wait before saying what he did.
    const FLY = [[0, -.42, .62, -16, .8, 0], [70, -.36, .55, -16, .84], [450, .1, .16, -10], [800, .5, -.07, 0], [1100, .86, -.06, 8]];
    const TOSS = {
      chase: { toy: [[1350, .965, .165, 6], [1650, .93, .285, 0], [1900, .93, .235, -6], [2100, .93, .285, 0], [2900, .93, .285, 0], [3150, .93, .285, 0, 1, 0]], bod: [[0], [550], [750, -.05, .02, -4, 1.03, .95], [1000, -.03, .03, -6, 1.05, .92], [1350, .035, -.12, 6, .97, 1.05], [1650, 0, 0, 0, 1.03, .96], [1900, 0, -.05], [2100], [3150]], still: 1350, say: 1700 },
      ignore: { toy: [[1450, 1.12, .3, 14], [1750, 1.16, .86, 4], [1850, 1.17, .82, -8], [1980, 1.18, .87, 0], [2900, 1.18, .87, 0], [3150, 1.18, .87, 0, 1, 0]], look: 1700, still: 1900, say: 1900 },
      sit: { toy: [[1300, .92, .3, 12], [1550, .56, .88, 0], [2900, .56, .88, 0], [3150, .56, .88, 0, 1, 0]], bod: [[0], [1200], [1350, 0, .02, 0, 1.04, .94], [1550, 0, -.13, 0, .97, 1.04], [1800, 0, .035, 0, 1.06, .9], [2100, 0, .02, -3, 1.04, .94], [2400, 0, .03, 3, 1.05, .92], [2850, 0, .03, 0, 1.05, .92], [3150]], say: 1850 },
      peck: { toy: [[1350, 1, .4, 12], [1550, .98, .87, 0], [1800, .98, .87, 0], [1860, 1, .85, 10], [1960, .98, .87, 0], [2200, .98, .87, 0], [2260, 1.02, .84, -10], [2380, 1, .87, 0], [2950, 1, .87, 0], [3200, 1, .87, 0, 1, 0]], bod: [[0], [1600], [1830, .03, .06, 40], [2000, 0, 0, 8], [2230, .03, .06, 40], [2500], [3200]], say: 1950 },
      back: { toy: [[1350, .965, .165, 6], [1650, .93, .285, 0], [2050, .93, .285, 0], [2350, .55, .72, -8, 1.5], [2500, .5, .86, 0, 1.9], [2590, .5, .82, 4, 1.9], [2700, .5, .86, 0, 1.9], [3500, .5, .86, 0, 1.9], [3750, .5, .86, 0, 1.9, 0]], bod: [[0], [550], [1000, -.03, .03, -6, 1.05, .92], [1350, .035, -.12, 6, .97, 1.05], [1650, 0, 0, 0, 1.03, .96], [2050], [2250, 0, .03, 10], [2500], [3750]], still: 1350, say: 2550 }
    };
    let toyA = null, flyT = 0, whirlT = 0;
    function toss(o) {
      const e = r('toy'), d = facing(), g = TOSS[o]; if (!e.animate) return 0;
      if (toyA) toyA.cancel(); clearTimeout(flyT); clearTimeout(whirlT); el.classList.add('fly');
      if (RM) { const transform = route(e, [[1, .93, .87]], d)[0].transform; toyA = e.animate([{ transform, opacity: 0 }, { transform, opacity: 1, offset: .1 }, { transform, opacity: 1, offset: .9 }, { transform, opacity: 0 }], 2400); flyT = setTimeout(() => el.classList.remove('fly'), 2400); return 600; }
      const steps = FLY.concat(g.toy), end = steps[steps.length - 1][0];
      toyA = e.animate(route(e, steps, d), { duration: end, easing: 'linear' }); flyT = setTimeout(() => el.classList.remove('fly'), end);
      el.classList.add('whirl'); whirlT = setTimeout(() => el.classList.remove('whirl'), g.still || 1550);   // it stops turning when it is caught or lands
      if (g.bod) move(g.bod, d); const later = (f, ms) => { if (tossed) tossed.T.push(setTimeout(f, ms)); }; if (g.look) later(() => anim('look'), g.look);
      snd('whoosh'); later(() => { if (window.SPSound) SPSound.play('whoosh', d); }, 750); later(() => snd(o === 'peck' ? 'tap' : 'pop'), o === 'peck' ? 1830 : 1400);
      return g.say;
    }

    const pet = r('pet');
    // ---- Small scenes. Every care button has a few, and which one it is decides what he says. A scene owns its things, timers and movements, so the next button can always sweep it away.
    // q.at(ms, f), q.snd(ms, name, x), q.bod(steps), q.prop(picture, width, shape, steps, {on, turn, move, still}), q.bits(ms, kind, how many, x, y, {...}).
    // Steps are written as for the frisbee, with one thing more at the end: i, o or l for how it moves on from there (slow start, slow stop, even).
    let sc = null, crowTill = 0, tossed = null, animA = null;
    const EASE = { i: 'ease-in', o: 'ease-out', l: 'linear' };
    function endScene() {
      if (!sc) return; const q = sc; sc = null; q.T.forEach(clearTimeout); q.A.forEach(a => a.cancel()); q.N.forEach(n => n.remove());
      el.classList.remove('fly'); r('towel').classList.remove('wait'); clearTimeout(blinkT); blinkT = 0; draw(); levelUp(q.lv);
    }
    // Everything else he was in the middle of stops, but a crow is always finished.
    function hush(polishing) {
      endScene();
      if (toyA) { toyA.cancel(); toyA = null; } clearTimeout(flyT); clearTimeout(whirlT); el.classList.remove('fly', 'whirl');
      if (tossed) { const x = tossed; tossed = null; x.T.forEach(clearTimeout); levelUp(x.lv); }
      if (!polishing && job) { polished(); away(); }
      if (animA) { animA.cancel(); animA = null; } if (bodA && Date.now() >= crowTill) { bodA.cancel(); bodA = null; }
    }
    function scene(ms, lv) {
      hush(); const w = Math.max(0, crowTill - Date.now()), d = facing(), q = sc = { T: [], A: [], N: [], lv, d }, W = pet.clientWidth;
      busy = Date.now() + w + ms + 1500; el.classList.add('fly');
      q.at = (t, f) => { q.T.push(setTimeout(f, w + t)); return q; };
      q.snd = (t, n, x) => q.at(t, () => { if (window.SPSound) SPSound.play(n, x); });
      q.say = (t, line, n) => q.at(t, () => say(line, n));
      q.face = (t, f, n) => q.at(t, () => face(f, n));
      q.bod = steps => q.at(0, () => move(steps, d, true));
      q.prop = (pic, size, shape, steps, o) => {
        o = o || {}; const e = document.createElement('i'), box = r(o.on || 'sc'); if (RM && o.move) return e;
        e.className = 'pz'; e.style.width = size * 100 + '%'; e.style.aspectRatio = shape; e.innerHTML = pic; if (o.turn && d < 0) e.firstElementChild.style.transform = 'scaleX(-1)';
        box.appendChild(e); q.N.push(e); if (!e.animate) return e;
        if (RM) { const transform = route(e, [[1].concat(o.still || steps[steps.length >> 1].slice(1))], d, box.clientWidth)[0].transform; q.A.push(e.animate([{ transform, opacity: 0 }, { transform, opacity: 1, offset: .1 }, { transform, opacity: 1, offset: .9 }, { transform, opacity: 0 }], { duration: ms, delay: w })); return e; }
        q.A.push(e.animate(route(e, steps, d, box.clientWidth).map((k, i) => Object.assign(k, { easing: EASE[steps[i][6]] || 'ease-in-out' })), { duration: steps[steps.length - 1][0], delay: w })); return e;
      };
      // Part of a thing that changes while it is there: the food in the bowl, a page that turns.
      q.part = (e, css, frames, t, dur) => { const n = e.querySelector(css); if (n && n.animate && !RM) q.A.push(n.animate(frames, { duration: dur, delay: w + t, fill: n._on ? 'forwards' : 'both', easing: 'ease-in-out' })); if (n) n._on = 1; };
      // Crumbs, drops, sugar and hearts: thrown up from a point, and down again. o: {vx sideways, sp spread, up, g gravity, w how wide it starts, ms, gap between them, ch a letter}
      q.bits = (t, cls, n, x, y, o) => { if (RM) return q; o = o || {}; return q.at(t, () => {
        for (let i = 0; i < n; i++) {
          const b = document.createElement('i'), R = Math.random, x0 = ((d < 0 ? 1 - x : x) + (R() - .5) * (o.w || 0)) * W, vx = ((o.vx || 0) * d + (R() - .5) * (o.sp == null ? .6 : o.sp)) * W, up = (o.up == null ? .35 : o.up) * W * (.6 + R() * .8), g = (o.g == null ? .7 : o.g) * W, turn = cls === 'rain' ? 0 : (R() - .5) * 500 * (o.ch ? .1 : 1);
          b.className = 'bit ' + cls; if (o.ch) b.textContent = o.ch; r('sc').appendChild(b); q.N.push(b); if (!b.animate) return;
          b.animate([0, .06, .25, .45, .65, .85, 1].map(p => ({ offset: p, transform: `translate(${(x0 + vx * p).toFixed(1)}px,${(y * W - up * p + g * p * p).toFixed(1)}px) rotate(${(turn * p).toFixed(0)}deg)`, opacity: p && p < 1 ? 1 : 0 })), { duration: (o.ms || 700) * (.8 + R() * .4), delay: i * (o.gap || 0) }).onfinish = () => b.remove();
        }
      }); };
      q.at(ms, endScene); return q;
    }
    // Things he does in many of them. A peck in the bowl, a look at you, a shiver.
    const DOWN = t => [t, .1, .09, 44, 1.02, .98], HALF = t => [t, .07, .05, 26], STARE = (t, n) => [t, 0, .02, 0, n || 1.3, n || 1.3];
    const SHIVER = (t, n, a) => Array.from({ length: n }, (x, i) => [t + i * 60, 0, 0, (i % 2 ? 1 : -1) * (a || 5)]).concat([[t + n * 60]]);
    // The bowl slides in, stands in front of him, and goes again.
    const BOWLAT = [.99, .87];
    const bowlIn = [[0, 1.36, .87, 0, 1, 0, 'o'], [90, 1.28, .87, 3, 1, 1, 'o'], [300, .95, .87, -4], [420, 1.0, .87, 2], [520, ...BOWLAT]], bowlOut = t => [[t, ...BOWLAT], [t + 90, .96, .87, -3, 1, 1, 'i'], [t + 380, 1.34, .87, 4, 1, 0]];
    const grains = (q, b) => { q.snd(180, 'clank', .5).snd(520, 'grain').bits(480, 'grain', 14, .99, -.02, { up: 0, g: .84, sp: .06, w: .2, ms: 420, gap: 32 }); q.part(b, '.fill', [{ transform: 'scale(.3,0)' }, { transform: 'none' }], 700, 420); };

    function feedScene(o, line, lv, eyes) {
      const eat = [[0], [250, -.02, 0, -4], [520], [900, -.02, 0, -6], DOWN(1020), HALF(1150), DOWN(1270), HALF(1400), DOWN(1520), HALF(1640), DOWN(1750)], up = [[1950, 0, 0, -4, .98, 1.03], [2080, 0, .01, 0, 1.04, .95], [2220, 0, 0, 0, .98, 1.03], [2360, 0, .01, 0, 1.03, .96], [2500]];
      const pecks = q => { [1020, 1270, 1520, 1750].forEach((t, i) => q.snd(t, 'peck', i).bits(t, 'grain', 4, .99, .78, { up: .4, sp: .7, ms: 520 })); };
      let q, b;
      if (o === 'hat') {
        q = scene(3500, lv); b = q.prop(PIC.food, .36, 72 / 34, bowlIn.concat([[1750, ...BOWLAT], [1900, 1.08, .3, -70, 1, 1, 'l'], [2050, .84, -.1, -140, 1, 1, 'i'], [2200, .655, .1, -180], [2290, .655, .07, -174], [2380, .655, .1, -180], [2950, .655, .1, -180, 1, 1, 'i'], [3150, .98, .3, -260, 1, 1, 'i'], [3300, 1.16, .84, -350, 1, 1, 'o'], [3400, 1.22, .76, -365], [3500, 1.3, .86, -360, 1, 0]]), { still: BOWLAT });
        grains(q, b); pecks(q); q.bod(eat.concat([[1900, -.01, -.02, -14, 1, 1.03], [2200, 0, .035, 0, 1.06, .9], [2330, 0, -.01], [2430], [2900], [3020, 0, .02, 12], [3200, 0, 0, -4], [3500]]));
        q.part(b, '.fill', [{ transform: 'none' }, { transform: 'scale(.5,0)' }], 1050, 650); q.snd(1800, 'whoosh', q.d).snd(2200, 'clank', 1).snd(3300, 'clank', .7).face(2230, 'shut', 260).face(2500, 'brow', 700).say(2230, line, 6000);
        return 3500;
      }
      if (o === 'kick') {
        q = scene(2950, lv); b = q.prop(PIC.food, .36, 72 / 34, bowlIn.concat([[2150, ...BOWLAT, 0, 1, 1, 'l'], [2300, 1.14, .5, 120, .95, 1, 'l'], [2480, 1.36, .2, 330, .8, 0]]), { still: BOWLAT });
        grains(q, b); pecks(q); q.bod(eat.concat([[1900], [2050, -.05, .02, -14, 1.03, .96, 'i'], [2150, .06, -.05, 12, .98, 1.03, 'o'], [2350, 0, .02, 0, 1.03, .96], [2500], [2950]]));
        q.part(b, '.fill', [{ transform: 'none' }, { transform: 'scale(.5,0)' }], 1050, 650); q.snd(2150, 'clank', 1).snd(2720, 'clank', .25).say(2200, line, 6000).face(2720, 'joy', 600);
        return 2950;
      }
      if (o === 'full') {   // pushes it away, thinks, and eats it all in one go
        q = scene(3300, lv); b = q.prop(PIC.food, .36, 72 / 34, bowlIn.concat([[900, ...BOWLAT], [1250, 1.18, .87, 3], [1900, 1.18, .87, 0], [2100, ...BOWLAT], [2700, ...BOWLAT], [3000, 1.34, .87, 4, 1, 0]]), { still: BOWLAT });
        grains(q, b); q.bod([[0], [800], [950, .02, .05, 20], [1250, .14, .06, 22], [1500], [1600], [1850], [1980, .14, .06, 22], [2100, -.02, .02, 8], DOWN(2230), DOWN(2430), [2560, 0, 0, -10, .96, 1.05], [2700, 0, .02, 0, 1.12, .97], [2950, 0, .02, 0, 1.1, .98], [3300]]);
        q.part(b, '.fill', [{ transform: 'none' }, { transform: 'scale(.5,0)' }], 2230, 180); q.snd(1000, 'slide').snd(1950, 'slide').snd(2230, 'peck', 0).snd(2330, 'peck', 2).snd(2580, 'gulp').bits(2230, 'grain', 9, .99, .78, { up: .5, sp: .9 }).face(1400, 'brow', 500).say(1300, line, 6000);
        return 3300;
      }
      if (o === 'stare') {  // he stops in the middle of it
        q = scene(3100, lv); b = q.prop(PIC.food, .36, 72 / 34, bowlIn.concat(bowlOut(2700)), { still: BOWLAT });
        grains(q, b); q.bod([[0], [900], DOWN(1020), HALF(1150), DOWN(1270), [1400, .1, .09, 40], [1750, .1, .09, 40], [2150, 0, .02, 0, 1.24, 1.24], [2800, 0, .02, 0, 1.28, 1.28], [3100]]);
        q.snd(1020, 'peck', 0).snd(1270, 'peck', 1).snd(2150, 'cluck').bits(1020, 'grain', 4, .99, .78, { up: .4 }).face(1400, 'brow', 1650).say(1450, line, 6000);
        return 3100;
      }
      if (o === 'sleep') {
        q = scene(3300, lv); b = q.prop(PIC.food, .36, 72 / 34, bowlIn.concat(bowlOut(2900)), { still: BOWLAT });
        grains(q, b); q.bod([[0], [900], DOWN(1500), [1750, .09, .08, 38], DOWN(1950), [2200, .09, .08, 38], DOWN(2400), [3100], [3300]]); q.snd(1500, 'peck', 0).snd(1950, 'peck', 1).snd(2400, 'snore').bits(1500, 'grain', 3, .99, .78, { up: .3 }).bits(1950, 'grain', 3, .99, .78, { up: .3 });
        q.part(b, '.fill', [{ transform: 'none' }, { transform: 'scale(.6,.3)' }], 1500, 900); q.say(700, line, 6000);
        return 3300;
      }
      q = scene(2700, lv); b = q.prop(PIC.food, .36, 72 / 34, bowlIn.concat(bowlOut(2250)), { still: BOWLAT });
      grains(q, b); pecks(q); q.bod(eat.concat(up, [[2700]])); q.part(b, '.fill', [{ transform: 'none' }, { transform: 'scale(.5,0)' }], 1050, 750); q.say(1000, line, 6000).face(1900, 'shut', 600);
      return 2700;
    }

    function waterScene(o, line, lv) {
      const ms = { sip: 2700, stare: 3400, gargle: 3500, splash: 3300, wet: 2900, duck: 3200, sleep: 3400 }[o] || 2700, q = scene(ms, lv), out = bowlOut(ms - 420);
      const b = q.prop(PIC.water, .36, 72 / 34, bowlIn.concat(out), { still: BOWLAT }), nod = [[0], [250, -.02, 0, -4], [1000, -.02, 0, -6]];
      q.snd(180, 'clank', .5);
      // A jug from above, for a bowl that is empty.
      if (o !== 'wet' && o !== 'duck') {
        q.prop(PIC.jug, .3, 1, [[0, 1.2, -.1, 20, .7, 0, 'o'], [420, 1.13, .02, 0], [560, 1.13, .02, -52], [980, 1.13, .02, -58], [1100, 1.13, .02, 0, 1, 1, 'i'], [1300, 1.2, -.14, 10, .8, 0]], { turn: true, move: true });
        const s = q.prop('<span class="strm"><b></b></span>', .045, .06, [[0, .965, .45, 0, 1, 1], [1300, .965, .45, 0, 1, 1]], { move: true }); q.part(s, 'b', [{ transform: 'translateY(-101%)' }, { transform: 'none', offset: .25 }, { transform: 'none', offset: .75 }, { transform: 'translateY(101%)' }], 560, 640);
        q.part(b, '.fill', [{ transform: 'scale(.3,0)' }, { transform: 'none' }], 680, 480); q.snd(580, 'pour').bits(720, 'drop', 7, .965, .8, { up: .3, sp: .6, ms: 460, gap: 60 });
      }
      const sip = nod.concat([DOWN(1200), [1340, .1, .1, 46], DOWN(1450)]), drip = t => q.bits(t, 'drop', 4, .98, .76, { up: .35, sp: .6, ms: 480 });
      const back = (t, n) => [[t, -.03, -.02, -26, 1, 1.03], ...Array.from({ length: n }, (x, i) => [[t + 130 + i * 230, -.03, .0, -24, 1.04, .97], [t + 240 + i * 230, -.03, -.02, -27, 1, 1.03]]).flat()];
      if (o === 'sip' || o === 'stare') {
        q.bod(sip.concat(back(1680, 2), o === 'stare' ? [[2350], STARE(2650), STARE(3100, 1.33), [3400]] : [[2400], [2700]])); q.snd(1200, 'peck', 3).snd(1450, 'peck', 3).snd(1800, 'gulp').snd(2030, 'gulp').face(1650, 'shut', 600).say(o === 'stare' ? 2450 : 1300, line, 6000); drip(1200); drip(1450);
        if (o === 'stare') q.face(2400, 'brow', 900).bits(2900, 'drop', 1, .86, .34, { up: 0, sp: 0, g: .5, ms: 500 }).snd(3250, 'drip');
      } else if (o === 'gargle') {
        q.bod(sip.concat([[1650, -.04, -.02, -30, 1, 1.03]], Array.from({ length: 14 }, (x, i) => [1730 + i * 80, -.04, -.02 + (i % 2) * .008, -30 + (i % 2 ? 2.5 : -2.5), 1, 1.03]), [[2900, -.03, 0, -24, 1.05, .96], [3050], [3500]]));
        q.snd(1200, 'peck', 3).snd(1700, 'gargle').snd(2900, 'gulp').face(1650, 'shut', 1350).say(1800, line, 6000); drip(1200);
        for (let i = 0; i < 7; i++) q.at(1750 + i * 150, () => suds(q.d < 0 ? .34 : .66, .05, 1)); [0, 1, 2].forEach(i => q.at(1850 + i * 320, () => { if (!RM) pop('♪', 'tw', q.d < 0 ? 22 - i * 9 : 78 + i * 9, -2 + (i % 2) * 8); }));
      } else if (o === 'splash') {
        q.bod(nod.concat([[1180, .1, .12, 52, 1.04, .95], [1400, .1, .1, 48], [1600, 0, 0, -6]], SHIVER(1700, 13, 9), [[2650, 0, .02, 0, 1.05, .94], [2800], [3300]]));
        q.snd(1180, 'splash').snd(1700, 'shake').bits(1180, 'drop', 16, .97, .74, { up: .95, sp: 1.3, g: 1, ms: 800 }).face(1180, 'shut', 420).face(1700, 'shut', 800).say(2450, line, 6000).face(2600, 'joy', 650);
        [0, 1, 2, 3].forEach(i => q.bits(1720 + i * 190, 'drop', 7, .52, .4, { up: .45, sp: 2.1, g: .75, w: .5, ms: 620 }));
        [.2, .62, .84].forEach((x, i) => q.prop('<svg viewBox="0 0 20 26" aria-hidden="true"><path d="M10 1c5 8 8 12 8 16a8 8 0 0 1-16 0c0-4 3-8 8-16z" fill="#8fe9ff" fill-opacity=".75" stroke="#fff" stroke-opacity=".7"/><ellipse cx="7" cy="17" rx="2" ry="3.4" fill="#fff" fill-opacity=".85"/></svg>', .1, 20 / 26, [[1700 + i * 170, x, .2 + i * .12, 0, .2, 0], [1780 + i * 170, x, .2 + i * .12, 0, 1.25], [2200 + i * 120, x, .24 + i * .12, 0, 1, 1, 'i'], [3250, x, .92, 0, .9, 0]], { move: true }));
      } else if (o === 'wet') {      // he looks at it, and it answers
        q.bod([[0], [700], [1000, .06, .05, 24], [1500, .06, .05, 24], [1580, .02, -.02, 6], [1900, .06, .05, 24], [2300], [2900]]); q.snd(1480, 'blub').say(900, line, 6000).face(1520, 'brow', 700); q.at(1480, () => suds(q.d < 0 ? .02 : .98, .72, 1));
      } else if (o === 'duck') {
        const bob = (t, n) => Array.from({ length: n }, (x, i) => [t + i * 260, .985, .7 + (i % 2) * .02, i % 2 ? 6 : -6]);
        q.prop(PIC.duck, .23, 1, [[0, 1.35, .7, 0, 1, 0, 'o'], [90, 1.27, .7, 4, 1, 1, 'o'], [300, .945, .7, -10], [420, .995, .7, 6], ...bob(520, 4), [1420, .985, .72, 0], [1480, .985, .78, 0, .9], [1620, .985, .69, 0, 1.06], [1900, .985, .72, 0], [1960, .985, .78, 0, .9], [2100, .985, .69, 0, 1.06], ...bob(2200, 3), [2780, .985, .7], [2870, .955, .7, -4, 1, 1, 'i'], [3160, 1.33, .7, 5, 1, 0]], { turn: true, still: [.985, .7] });
        q.bod([[0], [900], [1150, .02, .02, 12], [1350, .02, .02, 12], [1480, .07, .0, 32], [1650, 0, 0, -4], [1830, 0, 0, 4], [1960, .07, .0, 32], [2120], STARE(2500, 1.2), STARE(2850, 1.2), [3200]]); q.snd(1480, 'duck').snd(1960, 'duck').face(2350, 'brow', 800).say(1650, line, 6000);
      } else {                        // asleep: he breathes out, and the water notices
        q.bod([[0], [1200], [1700, .1, .1, 46], [2700, .1, .1, 46], [3200], [3400]]); q.snd(1850, 'gargle').say(800, line, 6000); for (let i = 0; i < 6; i++) q.at(1850 + i * 160, () => suds(q.d < 0 ? .02 : .98, .74, 1));
      }
      return ms;
    }

    // A mitten, knitted somewhere north of Borlänge. It comes from above, or from both sides.
    function loveScene(o, line, lv, hearts) {
      const ms = { pat: 2300, blush: 2600, lean: 2600, dodge: 2700, reach: 2900, deny: 3000, coo: 2700, hug: 2900, angry: 2300, enough: 2500 }[o] || 2300, q = scene(ms, lv);
      const M = (steps, x) => q.prop(PIC.mitten, .3, 44 / 58, steps, Object.assign({ turn: true, still: [.9, .0, 34] }, x)), IN = [[0, 1.2, -.34, 40, .9, 0, 'o'], [280, .93, -.1, 34]], hi = [.92, -.09, 36], lo = [.88, -.02, 32], OUT = t => [[t, .93, -.1, 34, 1, 1, 'i'], [t + 280, 1.2, -.34, 40, .9, 0]];
      const pats = ts => ts.flatMap(t => [[t - 110, ...hi], [t, ...lo], [t + 130, ...hi]]), squash = ts => ts.flatMap(t => [[t - 70], [t + 20, 0, .035, 2, 1.06, .9], [t + 150, 0, -.01, 0, .99, 1.02]]);
      const pat = (t, n) => q.snd(t, 'pat', n).bits(t, 'hrt', 2, .7, .06, { ch: '♥', up: .32, g: .05, sp: .5, ms: 1000 });
      q.snd(300, 'love');
      if (o === 'pat' || o === 'blush' || o === 'coo') {
        const ts = o === 'pat' ? [420, 760, 1100, 1440] : [420, 780]; M(IN.concat(pats(ts), OUT(ts[ts.length - 1] + 220))); ts.forEach(pat); q.face(400, 'shut', ts[ts.length - 1] - 200);
        if (o === 'pat') q.bod([[0]].concat(squash(ts), [[1800], [2300]])).say(700, line);
        if (o === 'blush') { q.bod([[0]].concat(squash(ts), [[1150], [1350, 0, .01, -2, 1.03, .98], [2200, 0, .01, -2, 1.03, .98], [2600]])).say(1100, line).face(1250, 'joy', 1100); q.prop('<span class="blsh"></span>', .5, 1, [[900, .68, .14, 0, .3, 0], [1300, .68, .14, 0, 1], [1600, .68, .14, 0, .85], [1900, .68, .14, 0, 1.05], [2550, .68, .14, 0, .6, 0]], { on: 'bon', still: [.68, .14] }); }
        if (o === 'coo') { q.bod([[0]].concat(squash(ts), [[1200, 0, .02, 4, 1.05, .95], [1450, -.01, -.02, -8, .98, 1.04], [1900, -.01, -.02, -8, .98, 1.04], [2150], [2700]])).snd(1400, 'coo').say(1500, line, 6500).face(1350, 'joy', 1000); q.at(1450, () => { if (!RM) pop('♪', 'tw', q.d < 0 ? 4 : 96, 14); }); }
      } else if (o === 'lean') {      // it strokes him from the comb and down the back of his neck
        const L = hearts ? 13 : 6; M([[0, 1.0, -.34, 30, .9, 0, 'o'], [320, .74, -.06, 14], [420, .72, -.05, 12], [820, .5, .2, -18], [960, .58, .02, 0], [1120, .72, -.05, 12], [1520, .5, .2, -18], [1660, .58, .02, 0], [1820, .72, -.05, 12, 1, 1, 'i'], [2150, .98, -.34, 26, .9, 0]], { still: [.72, -.05, 12] });
        q.bod([[0], [400, 0, .01], [820, -.03, .015, -L, 1.02, .97], [1120, 0, 0, -L / 2], [1520, -.03, .015, -L, 1.02, .97], [2000, -.02, .01, -L * .7], [2300], [2600]]).snd(430, 'rub').snd(1130, 'rub').face(500, 'shut', 1500).say(900, line).bits(800, 'hrt', hearts ? 4 : 1, .6, .05, { ch: '♥', up: .35, g: .05, ms: 1100, gap: 120 }).bits(1500, 'hrt', hearts ? 4 : 2, .6, .05, { ch: '♥', up: .35, g: .05, ms: 1100, gap: 120 });
      } else if (o === 'dodge' || o === 'reach') {
        const air = [[420, .94, .0, 34], [540, .92, -.1, 36], [760, .94, .0, 34], [880, .92, -.1, 36]], far = o === 'reach';
        M(IN.concat(air, far ? [[1300, .92, -.1, 36], [1650, .74, .06, 56], [1780, .7, .13, 58], [1900, .74, .05, 56], [2050, .7, .13, 58], [2200, .76, .02, 54, 1, 1, 'i'], [2550, 1.2, -.34, 40, .9, 0]] : [[1500, .92, -.1, 36], [1620, .93, -.12, 28], [1740, .92, -.1, 40], [1900, .93, -.12, 34, 1, 1, 'i'], [2250, 1.2, -.34, 40, .9, 0]]));
        q.bod([[0], [200], [380, -.17, .01, -9, 1.02, .98, 'o'], [1200, -.17, .01, -9], ...(far ? [[1780, -.15, .03, -5, 1.03, .95], [1900, -.15, .01, -6], [2050, -.15, .03, -5, 1.03, .95], [2250, -.15, .01, -6]] : [[2100, -.17, .01, -9]]), [ms - 250], [ms]]).snd(230, 'cluck').snd(420, 'whiff').snd(760, 'whiff').face(300, 'brow', 1100).say(500, line); if (far) { q.snd(1780, 'pat', 1).snd(2050, 'pat', 2).face(1700, 'shut', 600).bits(2050, 'hrt', 1, .5, .08, { ch: '♥', up: .3, g: .05, ms: 1000 }); }
      } else if (o === 'deny') {      // one second on your hand, and then nothing has happened
        M([[0, 1.36, .72, 118, .9, 0, 'o'], [420, 1.0, .47, 112], [620, .95, .47, 112], [700, .95, .5, 112], [1750, .95, .5, 112], [1850, 1.0, .5, 116], [2100, 1.02, .5, 116, 1, 1, 'i'], [2400, 1.36, .72, 118, .9, 0]], { still: [.95, .5, 112] });
        q.bod([[0], [450], [700, .03, .05, 17, 1.02, .98], [1700, .03, .055, 18, 1.02, .98], [1800, -.08, -.03, -10, .97, 1.05], [1950, -.05, 0, 0, -1, 1], [2650, -.05, 0, 0, -1, 1], [2800], [3000]]).face(650, 'shut', 1080).face(1800, 'brow', 1000).snd(1800, 'cluck').say(1000, line, 6500).bits(900, 'hrt', 3, .7, .08, { ch: '♥', up: .35, g: .05, ms: 1000, gap: 230 });
      } else if (o === 'hug') {
        const squeeze = (x, y, rot, s) => q.prop(PIC.mitten, .32, 44 / 58, [[0, .5 + s * .95, y, rot, 1, 0, 'o'], [380, .5 + s * .6, y, rot], [520, .5 + s * x, y, rot], [640, .5 + s * (x - .02), y, rot], [1500, .5 + s * (x - .03), y, rot], [1650, .5 + s * .6, y, rot, 1, 1, 'i'], [2000, .5 + s * .95, y, rot, 1, 0]], { still: [.5 + s * x, y, rot] });
        squeeze(.38, .56, -90, -1); const m2 = squeeze(.36, .6, 90, 1); if (m2.firstElementChild) m2.firstElementChild.style.transform = 'scaleX(-1)';
        q.bod([[0], [450], [560, 0, .0, 0, .9, 1.05], [700, 0, 0, 0, .86, 1.08], [1000, 0, 0, 2, .85, 1.09], [1300, 0, 0, -2, .85, 1.09], [1500, 0, 0, 0, .86, 1.08], [1640, 0, .02, 0, 1.1, .9], [1780, 0, -.01, 0, .97, 1.03], [1900], STARE(2250, 1.15), STARE(2650, 1.15), [2900]]).snd(540, 'duck').snd(1600, 'boing').face(560, 'shut', 950).face(2000, 'brow', 700).say(1000, line, 6500).bits(600, 'hrt', 9, .55, .1, { ch: '♥', up: .6, g: .25, sp: .9, ms: 1100, gap: 90 });
      } else if (o === 'angry') {
        M(IN.concat(pats([520]), OUT(700))); q.bod([[0]].concat(squash([520]), SHIVER(720, 7, 4), [[1350, -.03, 0, -4], [1800, -.03, 0, -4], [2300]])).snd(520, 'pat', 0).snd(760, 'cluck').say(800, line).bits(1300, 'hrt sm', 1, .66, .08, { ch: '♥', up: .35, g: .1, sp: .1, ms: 1100 });
      } else {                        // he has a reputation
        M(IN.concat(pats([460]), [[820, .93, -.08, 34], [900, 1.0, -.16, 20, 1, 1, 'o'], [1000, 1.05, -.2, 60], [1300, 1.05, -.2, 46, 1, 1, 'i'], [1650, 1.36, -.36, 60, .9, 0]])); q.bod([[0]].concat(squash([460]), [[760, -.02, .01, -12], [890, .06, -.05, 14, 1, 1.03], [1050], STARE(1500, 1.18), STARE(2100, 1.18), [2500]])).snd(460, 'pat', 0).snd(890, 'tap').snd(930, 'cluck').face(700, 'brow', 1600).say(1000, line);
      }
      return ms;
    }

    // You sulk at him. The weather comes along.
    function sulkScene(o, line) {
      const ms = { note: 3000, turn: 3100, stare: 2900, back: 3200 }[o], q = scene(ms, 0), gone = ms - 450;
      const c = q.prop(PIC.cloud, .52, 80 / 46, [[0, .2, -.16, 0, .4, 0, 'o'], [450, .68, -.04, 0], [900, .71, -.05, 0], [1400, .67, -.04, 0], ...(o === 'back' ? [[1900, .7, -.05, 0, 1, 1, 'i'], [2500, .5, .35, 0, 1.9, 1, 'i'], [2900, .5, .5, 0, 2.6, 0]] : [[gone - 200, .7, -.05, 0, 1, 1, 'i'], [gone + 250, 1.1, -.18, 0, .5, 0]])], { still: [.68, -.04] });
      const zap = t => { q.prop(PIC.bolt, .2, 20 / 34, [[t, .7, .16, 0, .6, 0], [t + 30, .7, .2], [t + 190, .7, .2], [t + 300, .7, .22, 0, 1, 0]], { move: true }); q.prop('<span class="flsh"></span>', 1.5, 1, [[t, .5, .45, 0, 1, 0], [t + 50, .5, .45, 0, 1, .55], [t + 420, .5, .45, 0, 1, 0]], { move: true }); q.snd(t + 40, 'thunder'); };
      for (let t = 420; t < (o === 'back' ? 1800 : gone - 250); t += 150) q.bits(t, 'rain', 2, .68, .06, { up: 0, g: .3, sp: 0, w: .38, ms: 330 });
      q.snd(60, 'hate').snd(420, 'rain', (gone - 600) / 1000); if (!c) return ms;
      if (o === 'note') {             // he will remember this
        q.prop(PIC.notes, .26, 40 / 48, [[500, 1.08, 1.05, 10, .8, 0, 'o'], [800, 1.0, .62, 6], [ms - 700, 1.0, .62, 6, 1, 1, 'i'], [ms - 400, 1.08, 1.05, 14, .8, 0]], { still: [1.0, .62, 6] });
        const n = 14, scr = Array.from({ length: n }, (x, i) => [1000 + i * 90, .985 + (i % 2) * .07, .5 + Math.floor(i / 5) * .055, 18 + (i % 2) * 8]); q.prop(PIC.pen, .1, 14 / 44, [[600, 1.2, .3, 40, 1, 0], [850, 1.0, .48, 22]].concat(scr, [[ms - 700, 1.05, .6, 20, 1, 1, 'i'], [ms - 480, 1.2, .3, 40, 1, 0]]), { still: [1.02, .5, 20] });
        q.bod([[0], ...SHIVER(200, 5, 3), [800], [950, 0, .02, 10], ...scr.filter((x, i) => i % 2).map(([t], i) => [t, 0, .02, i % 2 ? 9 : 12]), [2400, 0, 0, 0], [ms]]).snd(1000, 'scribble').snd(1500, 'scribble').snd(2000, 'stamp').face(300, 'brow', 2400).say(700, line);
      } else if (o === 'stare') {
        zap(900); q.bod([[0], [250, 0, 0, 4], [900], [950, 0, -.05, -6, .95, 1.06], [1100, 0, .02, 0, 1.05, .94], [1250], STARE(1750, 1.34), STARE(2350, 1.4), [2700], [ms]]).face(200, 'brow', 600).face(1200, 'brow', 1450).say(1550, line).snd(1750, 'slowcluck');
      } else {                        // he turns his back on you, slowly
        q.bod([[0], ...SHIVER(200, 5, 3), [700], [1050, 0, 0, 0, .7, 1], [1250, 0, 0, 0, -.3, 1], [1550, 0, 0, 0, -1, 1], [1750, 0, .02, 0, -1.02, .97], [1900, 0, 0, 0, -1, 1], [ms - 500, 0, 0, 0, -1, 1], [ms - 350, 0, 0, 0, -.2, 1.02], [ms - 200, 0, 0, 0, 1, 1], [ms]]).face(200, 'brow', ms - 500).say(o === 'back' ? 1500 : 900, line).snd(1650, 'cluck'); if (o === 'back') zap(1500);
      }
      return ms;
    }

    // Every treat has a way of its own into him. Then he has an opinion. how: ok, fav, crave, no, many (he sends it back).
    function treatScene(id, how, line, lv) {
      const pic = PIC[id], big = { knacke: .28, kanel: .25, sill: .3, lingon: .24, kottbulle: .19, salmiak: .18 }[id], SH = id === 'sill' ? 56 / 28 : 1, crumb = { kottbulle: 'crumb', sill: 'drop', kanel: 'sug', knacke: 'crumb', salmiak: 'coal', lingon: 'berry' }[id], after = { ok: 900, fav: 1900, crave: 1300, no: 1100 }[how] || 0, BEAK = [.87, .3];
      const P = (q, steps, x) => q.prop(pic, big, SH, steps, Object.assign({ still: [1.0, .78], turn: true }, x)), IN = [[0, 1.4, .3, -120, .8, 0, 'l'], [60, 1.34, .16, -90, .85, 1, 'o'], [300, 1.08, -.06, -30, 1, 1, 'i']];
      let q, T, bod, bites = [];
      if (how === 'many') {
        q = scene(2300, lv); P(q, IN.concat([[540, .82, .06, 0, 1, 1, 'l'], [760, 1.2, -.2, 200, .9, 1, 'l'], [950, 1.45, .1, 380, .7, 0]])); q.bod([[0], [300, -.02, .04, -6, 1.05, .92], [520, .01, -.1, 6, .96, 1.06], [650, .02, -.06, 12], [850, 0, .03, 0, 1.05, .93], [1000], STARE(1450, 1.15), STARE(1900, 1.15), [2300]]); q.snd(60, 'whoosh', q.d).snd(530, 'boing').face(900, 'brow', 1300).say(800, line, 6000); return 2300;
      }
      if (how === 'no') {             // looks at it. Then at you. Then eats it, as a warning.
        T = 2150; q = scene(T + after, lv); P(q, IN.concat([[560, 1.02, .8, 40, 1, 1, 'o'], [680, 1.01, .74, 48, 1, 1, 'i'], [800, 1.0, .8, 45], [T - 100, 1.0, .8, 45], [T, .96, .7, 45, .3, 0]]), { still: [1.0, .8] });
        bod = [[0], [750], [1000, .05, .05, 22], [1450, .05, .05, 22], STARE(1700, 1.16), STARE(1950, 1.16), DOWN(T - 60), DOWN(T + 40), [T + 200, -.02, -.01, -12]].concat(SHIVER(T + 320, 7, 7), [[T + after]]); q.bod(bod);
        q.snd(60, 'whoosh', q.d).snd(560, 'pat', 0).snd(T - 60, 'peck', 0).snd(T + 200, 'gulp').snd(T + 330, 'shake').bits(T, crumb, 5, .97, .74, { up: .4 }).face(900, 'brow', 1150).face(T + 100, 'shut', 700).say(1500, line, 7000); return T + after;
      }
      if (id === 'kottbulle') {       // it rolls away from him
        T = 1500; q = scene(T + after, lv); P(q, [[0, .1, .1, -90, 1, 0, 'i'], [80, .2, .2, 0, 1, 1, 'i'], [300, .72, .86, 200, 1, 1, 'o'], [430, .86, .68, 300, 1, 1, 'i'], [560, 1.0, .86, 400, 1, 1, 'o'], [660, 1.08, .78, 460, 1, 1, 'i'], [760, 1.14, .86, 540, 1, 1, 'o'], [960, 1.2, .86, 620], [1080, 1.19, .86, 610], [1130, 1.12, .7, 610], [1300, 1.02, -.08, 700, 1, 1, 'i'], [1480, .9, .24, 800, .8], [1500, .9, .26, 800, .3, 0]], { still: [1.1, .86] });
        bod = [[0], [300, -.02, -.05, -8], [450, 0, .02, 10], [560, .04, -.05, 14], [700, .08, .02, 14], [840, .13, -.04, 16], [1000, .2, .09, 40], [1100, .22, .1, 46], [1200, .1, 0, -10], [1350, .02, -.02, -22, 1, 1.04], [1500, .01, -.02, -24, 1, 1.05]];
        q.snd(300, 'pat', 0).snd(560, 'pat', 1).snd(760, 'pat', 2).snd(1100, 'peck', 0).snd(1500, 'pop').snd(1640, 'gulp'); bites = [];
      } else if (id === 'sill') {     // slippery
        T = 1700; q = scene(T + after, lv); P(q, IN.concat([[520, ...BEAK, 0], [600, .87, .3, 14, 1, 1, 'l'], [680, .87, .3, -14, 1, 1, 'l'], [760, .87, .3, 14, 1, 1, 'l'], [840, .87, .3, -10, 1, 1, 'o'], [1020, .98, -.08, 160, 1, 1, 'i'], [1220, ...BEAK, 360], [1290, .87, .3, 374, 1, 1, 'l'], [1360, .87, .3, 346, 1, 1, 'l'], [1430, .86, .26, 320], [T - 60, .84, .24, 290, .7], [T, .82, .26, 290, .2, 0]]));
        bod = [[0], [350, -.02, .04, -6, 1.04, .93], [520, .01, -.08, 4, .97, 1.05], [640, 0, .01, 5], [720, 0, 0, -5], [800, 0, 0, 5], [900, 0, .03, 8, 1.05, .93], [1020, 0, .02, -14], [1200, .01, -.07, -4, .97, 1.05], [1320, 0, .02, 4], [1430, -.02, 0, -20], [T, -.03, -.01, -28, 1, 1.05]];
        q.snd(520, 'slap').snd(680, 'slap').snd(840, 'boing').snd(1220, 'slap').snd(1450, 'slurp').snd(T + 120, 'gulp').bits(560, 'drop', 5, .9, .3, { up: .4 }).bits(840, 'drop', 5, .9, .3, { up: .5 }).bits(1240, 'drop', 4, .9, .3, { up: .4 });
      } else if (id === 'lingon') {   // one berry at a time
        T = 1650; q = scene(T + after, lv); [0, 1, 2].forEach(i => { const t = i * 420; P(q, [[t, 1.4, .4, 0, .5, 0, 'o'], [t + 60, 1.32, .26, 0, .55, 1, 'o'], [t + 260, 1.1, -.04 - i * .05, 90, .6, 1, 'i'], [t + 500, .86, .24, 180, .55], [t + 530, .84, .26, 180, .2, 0]], { move: i > 0 }); q.snd(t + 40, 'whoosh', q.d).snd(t + 510, 'catch', 2 + i * 2).bits(t + 510, 'berry', 3, .88, .28, { up: .3, ms: 500 }); });
        bod = [[0], ...[0, 1, 2].flatMap(i => [[300 + i * 420, -.01, .03, -10, 1.04, .94], [500 + i * 420, .01, -.05 - i * .025, -14, .98, 1.05], [600 + i * 420, 0, .02, 0, 1.03, .96]]), [T]]; q.snd(T + 60, 'gulp');
      } else {                        // in the beak, and then bite by bite
        T = 1750; const three = [760, 1120, 1480]; q = scene(T + after, lv);
        P(q, IN.concat([[520, .93, .3, 0], [740, .93, .3, 0], [760, .92, .3, -8, .82], [1100, .92, .3, 0, .82], [1120, .9, .3, 8, .58], [1460, .9, .3, 0, .58], [1480, .88, .3, -8, .32], [T - 40, .86, .29, 0, .3], [T, .84, .28, 0, .1, 0]]));
        bod = [[0], [350, -.02, .04, -6, 1.04, .93], [520, .01, -.09, 4, .97, 1.05], [660, 0, .02, 0, 1.04, .95], ...three.flatMap(t => [[t - 60, 0, -.01, -6, .99, 1.03], [t, 0, .02, 5, 1.04, .95], [t + 110, 0, 0, -1], [t + 200, 0, .01, 2, 1.02, .98]]), [T]];
        q.snd(520, 'pop'); three.forEach((t, i) => q.snd(t, id === 'knacke' ? 'crunch' : 'munch', i).bits(t, crumb, id === 'knacke' ? 9 : 6, .93, .32, { up: .32, sp: .8, ms: 650 })); q.snd(T + 100, 'gulp'); q.face(700, 'shut', 380);
        if (id === 'kanel') q.bits(560, 'sug', 6, .95, .3, { up: .1, sp: .5, ms: 700 });
        if (id === 'salmiak') { if (how === 'ok') bod = bod.concat([[T + 120, 0, 0, 0, .95, 1.06], ...SHIVER(T + 200, 6, 4)]); [0, 1].forEach(i => q.at(T + 160 + i * 220, () => { if (!RM) { pop('💨', 'tw', q.d < 0 ? 12 : 88, 6); pop('💨', 'tw', q.d < 0 ? 62 : 38, 6); } })); q.snd(T + 160, 'steam'); }
      }
      if (!q) return 0;
      if (how === 'fav') { bod = bod.concat([[T + 250], ...[0, 1, 2, 3, 4, 5].map(i => [T + 380 + i * 190, (i % 2 ? .05 : -.05), i % 2 ? -.05 : -.02, i % 2 ? 10 : -10, 1, 1]), [T + 1560, 0, .03, 26, 1.02, .97], [T + 1720, 0, .03, 26, 1.02, .97], [T + after]]); q.face(T + 200, 'joy', 1700).snd(T + 250, 'jig').bits(T + 300, 'hrt', 6, .55, .08, { ch: '♥', up: .5, g: .15, sp: 1.1, ms: 1100, gap: 170 }); q.at(T + 300, () => { sparkle(5); if (!RM) [0, 1, 2].forEach(i => setTimeout(() => pop('♪', 'tw', 6 + i * 44, 4 + (i % 2) * 8), i * 260)); }); }
      else if (how === 'crave') { bod = bod.concat([[T + 150, 0, .03, 0, 1.05, .93], [T + 330, 0, -.13, 0, .97, 1.05], [T + 500, 0, .02, 0, 1.04, .95], STARE(T + 800, 1.16), STARE(T + 1080, 1.16), [T + after]]); q.face(T + 150, 'joy', 1150).snd(T + 250, 'love').bits(T + 250, 'hrt', 4, .6, .08, { ch: '♥', up: .5, g: .15, ms: 1000, gap: 110 }); }
      else bod = bod.concat([[T + (id === 'salmiak' ? 640 : 180), 0, 0, -8, .98, 1.03], [T + (id === 'salmiak' ? 720 : 340), 0, .015, 0, 1.03, .97], [T + after]]);
      q.bod(bod); q.say(T, line, 7000); return T + after;
    }

    // The rulebook comes out, and so do his glasses. The paragraph stays long enough to be read; then he has read it too.
    function readScene(o, line, lv, para) {
      const X = 2600, ms = { nod: X + 1300, sleep: X + 2000, argue: X + 1500, keen: X + 1500, enough: 1900 }[o], q = scene(ms, lv), at = [1.0, .56];
      const leave = o === 'argue' ? [[X + 450, ...at, 0], [X + 500, 1.06, .5, 20, 1, 1, 'l'], [X + 850, 1.42, .1, 240, .7, 0]] : o === 'enough' ? [[620, ...at, 0], [760, 1.06, .54, 12, 1, 1, 'l'], [1050, 1.42, .4, 80, .8, 0]] : o === 'sleep' ? [[X + 420, ...at, 0, 1, 1, 'i'], [X + 700, 1.02, 1.05, 8, .8, 0]] : [[ms - 420, ...at, 0, 1, 1, 'i'], [ms - 60, 1.0, 1.05, 6, .8, 0]];
      const b = q.prop(PIC.book, .5, 92 / 60, [[0, 1.0, 1.02, -8, .7, 0, 'o'], [280, 1.0, .53, 3], [400, ...at, 0], ...leave], { still: at });
      const flip = t => { q.part(b, '.pg', [{ transform: 'scaleX(1)', opacity: 1 }, { transform: 'scaleX(-1)', opacity: 1, offset: .92 }, { transform: 'scaleX(-1)', opacity: 0 }], t, 320); q.snd(t, 'page'); };
      if (o === 'enough') { q.bod([[0], [500, 0, 0, 4], [640, -.03, 0, -10], [760, .08, 0, 18], [950], [1300, -.03, 0, 0, -1, 1], [1650, -.03, 0, 0, -1, 1], [1800], [1900]]).snd(0, 'paper').snd(760, 'pat', 0).face(400, 'brow', 1400).say(800, line, 6000); return ms; }
      q.snd(0, 'paper').say(0, para, X + 400);
      if (wearing() !== 'shades') q.prop(PIC.specs, .27, 40 / 16, [[250, .72, -.5, -20, 1, 0, 'i'], [300, .72, -.4, -16, 1, 1, 'i'], [560, .735, .235, 4], [640, .735, .2, 0], [720, .735, .23, 3], [X + 100, .735, .23, 3], ...(o === 'sleep' ? [[X + 700, .83, .3, 24], [ms - 200, .83, .3, 24], [ms, .83, .3, 24, 1, 0]] : [[ms - 350, .735, .23, 3, 1, 1, 'i'], [ms - 100, .72, -.4, -16, 1, 0]])], { on: 'bon', still: [.735, .23, 3], turn: true });
      q.snd(560, 'tap'); [1150, 1900].forEach(flip);
      // His head follows the lines, and goes back to the start of the next one.
      const bod = [[0], [300, 0, 0, -3], [560, 0, .015, 2, 1.02, .97], [700, .01, .01, 4]]; for (let i = 0; i < 4; i++) bod.push([800 + i * 440, 0, .01, 2, 1, 1, 'l'], [1160 + i * 440, .025, .015, 8]);
      const mark = (t, txt, col) => { q.prop(`<svg viewBox="0 0 60 30" aria-hidden="true"><rect x="2" y="2" width="56" height="26" rx="5" fill="#fff" fill-opacity=".88" stroke="${col}" stroke-width="3.4"/><text x="30" y="22" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="900" font-size="19" fill="${col}">${txt}</text></svg>`, .28, 2, [[t - 160, 1.0, .5, -14, 2.4, 0, 'i'], [t, 1.0, .55, -12], [t + 90, 1.0, .55, -12, 1.06], ...(o === 'argue' ? [[X + 450, 1.0, .55, -12], [X + 500, 1.06, .49, 8, 1, 1, 'l'], [X + 850, 1.42, .09, 228, .7, 0]] : [[ms - 420, 1.0, .55, -12, 1, 1, 'i'], [ms - 60, 1.0, 1.04, -6, .8, 0]])], { still: [1.0, .55, -12] }); q.snd(t, 'stamp'); };
      if (o === 'nod') { q.bod(bod.concat([[X, 0, 0, 0], [X + 180, .01, .03, 16], [X + 340, 0, 0, -3], [X + 520, .01, .03, 16], [X + 700], [ms]])); mark(X + 540, 'OK', '#0a8f52'); }
      if (o === 'argue') { q.bod(bod.concat([[X, 0, 0, -6], [X + 150, .01, .02, 10], [X + 300, -.03, 0, -14], [X + 470, .09, .0, 24], [X + 640], [X + 850, -.02, 0, 0, -1, 1], [ms - 250, -.02, 0, 0, -1, 1], [ms - 80], [ms]])); mark(X + 160, 'NEJ', '#d3143c'); q.snd(X + 470, 'pat', 0).snd(X + 500, 'whoosh', q.d).snd(X + 900, 'cluck').face(X - 100, 'brow', 1500); }
      if (o === 'keen') { q.bod(bod.concat([[X, .02, .01, 8], [X + 250, .07, .03, 17, 1.03, .98], [X + 500, .065, .03, 15], [X + 750, .07, .03, 18, 1.03, .98], [X + 1000, .065, .03, 15], [X + 1250], [ms]])); [0, 1, 2].forEach(i => { q.part(b, `.pg${i + 2}`, [{ transform: 'scaleX(1)', opacity: 1 }, { transform: 'scaleX(-1)', opacity: 1, offset: .92 }, { transform: 'scaleX(-1)', opacity: 0 }], X + 250 + i * 240, 220); q.snd(X + 250 + i * 240, 'page'); }); q.face(X + 100, 'joy', 1300); q.at(X + 200, () => sparkle(4)); }
      if (o === 'sleep') {
        q.bod(bod.concat([[X, 0, .01, 2], [X + 500, .02, .05, 22], [X + 620, .01, .03, 12], [X + 800, .02, .05, 24], [X + 1650, .02, .055, 25], [X + 1720, 0, -.03, -8, .97, 1.05], [X + 1850], [ms]]));
        q.prop('<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="#bfefff" fill-opacity=".45" stroke="#fff" stroke-width="1.6"/><path d="M9 15q3-6 9-7" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>', .3, 1, [[X + 700, .98, .52, 0, .1, 0], [X + 800, .985, .52, 0, .2], [X + 1050, 1.0, .53, 0, .75], [X + 1250, .99, .525, 0, .5], [X + 1600, 1.01, .54, 0, 1.1], [X + 1650, 1.01, .54, 0, 1.4, 0]], { still: [1.0, .53] });
        q.face(X + 100, 'shut', 1580).snd(X + 750, 'snore').snd(X + 1640, 'pop').snd(X + 1720, 'cluck');
      }
      q.say(X, line, 6000); return ms;
    }

    // Good night. He counts what jumps over him. third: sheep, moose or roo.
    function tuckScene(sleeping, third, line, lv, story) {
      const y = sleeping ? 0 : 500, t0 = y + 700, ms = t0 + 2500, q = scene(ms, lv);
      if (!RM) { const w = r('towel'); w.classList.remove('off', 'laid'); w.classList.add('wait'); q.at(y, () => { w.classList.remove('wait'); w.classList.add('laid'); q.snd(0, 'flap'); }); setTimeout(() => w.classList.remove('laid'), y + 750); }
      if (!sleeping) q.snd(60, 'yawn');
      q.bod((sleeping ? [[0]] : [[0], [180, -.01, -.02, -13, .98, 1.05], [420, -.01, -.025, -16, .97, 1.07], [620, 0, .01, 0, 1.04, .95]]).concat([[y + 380, 0, .03, 0, 1.05, .93], [t0 - 80], ...[0, 1, 2].flatMap(i => [[t0 + 380 + i * 720], [t0 + 560 + i * 720, 0, .015, 1, 1.025, .97]]), [ms]]));
      ['sheep', 'sheep', third].forEach((n, i) => {
        const t = t0 + i * 720, s = n === 'sheep' ? .25 : .34; q.prop(PIC[n], s, 48 / 40, [[t, 1.36, .78, 14, 1, 0, 'o'], [t + 80, 1.26, .62, 16, 1, 1, 'o'], [t + 430, .62, -.12, 0, 1, 1, 'i'], [t + 860, -.24, .62, -16, 1, 1, 'i'], [t + 950, -.36, .8, -14, 1, 0]], { turn: true, move: i < 2, still: [.98, .8] });
        q.at(t + 380, () => { if (!RM) pop(String(i + 1), 'cnt', q.d < 0 ? 78 : 22, 0); }); q.snd(t + 60, n === 'sheep' ? 'baa' : n === 'moose' ? 'moose' : 'boing').snd(t + 400, 'step', .5 - i * .2);
      });
      if (!story) q.snd(t0 + 2100, 'snore'); q.say(story || !sleeping ? 300 : 0, line, 7500); return ms;
    }

    // ---- Polishing. Press Polish and a sponge goes round him, squeaking, and is gone again. A finger (or the mouse) on him while it is there takes the sponge over and polishes a little more.
    const sponge = r('cloth');
    let job = null, spA = null, hand = 0, held = false, rubLast = null, rubDist = 0, rubbed = false, gas = 1 + Math.floor(Math.random() * 3), gasAt = 0;
    const rubbing = () => el.classList.contains('rubbing'), away = () => { el.classList.remove('rubbing'); held = false; rubLast = null; };
    const suds = (x, y, n) => { if (RM) return; for (let i = 0; i < n; i++) { const b = document.createElement('b'), z = 7 + Math.random() * 11; b.className = 'sud'; b.style.cssText = `left:${100 * x + (Math.random() - .5) * 16}%;top:${100 * y + (Math.random() - .5) * 10}%;width:${z}px;height:${z}px;--x:${((Math.random() - .5) * 34).toFixed(0)}px`; r('fx').appendChild(b); setTimeout(() => b.remove(), 1150); } };
    // Chest, neck, comb, back, tail (where it is ticklish), belly, legs, and up again.
    const ROUND = [[0, .62, .66], [280, .8, .5], [560, .56, .4], [840, .74, .14], [1120, .46, .46], [1400, .2, .26], [1680, .27, .62], [1960, .54, .74], [2240, .74, .62], [2500, .6, .42]], SHORT = [[0, .5, .66], [260, .78, .5], [520, .54, .4], [780, .72, .18]];
    const FAR = 1.12;                                        // out of reach, beside him
    function toot() {
      gasAt = Date.now(); snd('fart'); if (navigator.vibrate) navigator.vibrate([30, 20, 45, 20, 60]);
      pet.classList.remove('peck', 'toot'); void pet.offsetWidth; pet.classList.add('toot'); puff(); face('joy', 1100);
      say(pick((Math.random() < .7 ? RUBFART : FART)[opt.sv ? 'sv' : 'en']), 5000);
    }
    // path: where the sponge goes. o: {from, gain: the shine it adds, full: he will gleam, extra: more to say then, lv: a new standing to tell him about}
    function scrub(path, o) {
      if (job) { job.T.forEach(clearTimeout); o.lv = o.lv || job.o.lv; o.extra = job.o.extra + o.extra; if (job.gas) gas = 1; }
      const T = [], d = facing(), at = (ms, f) => T.push(setTimeout(f, ms)); job = { T, o };
      let steps = path.map((p, i) => [p[0], p[1], p[2], i % 2 ? 14 : -14]);
      if (--gas <= 0 && Date.now() - gasAt > 4000) {        // at the tail, or halfway: the sponge jumps clear, waits, and comes back
        gas = 2 + Math.floor(Math.random() * 3); job.gas = true; const i = Math.min(6, path.length - 2), t0 = steps[i][0], wait = 950;
        steps = steps.slice(0, i + 1).concat([[t0 + 200, FAR, .3, 24], [t0 + 340, FAR, .36, 8], [t0 + 500, FAR, .31, 18], [t0 + 700, FAR, .35, 10]], steps.slice(i + 1).map(p => [p[0] + wait, p[1], p[2], p[3]]));
        at(t0, () => { job.gas = false; toot(); });
      }
      const end = steps[steps.length - 1][0], jump = p => p[1] === FAR;
      busy = Date.now() + end + 2500; hand = 0; held = false; rubLast = null; rubDist = 0;
      if (spA) spA.cancel(); spA = null;
      if (o.gain) { cap = o.from; draw(); plus('shine', Math.round(o.gain)); }
      const ks = route(sponge, RM ? [[0, .62, .55], [end, .62, .55]] : steps, d); ks.forEach(k => delete k.opacity);
      sponge.style.transform = ks[ks.length - 1].transform; el.classList.add('rubbing'); if (!watching) watch();
      if (sponge.animate) spA = sponge.animate(ks, { duration: end, easing: 'linear' });
      const wig = steps.filter(p => !jump(p)).map((p, i) => [p[0], 0, 0, i % 2 ? 2.4 : -2.4, i % 2 ? 1.015 : 1, 1]); wig[0] = [0]; wig.push([end + 150]); move(wig, d); face('shut', end);
      steps.forEach((p, i) => { if (jump(p)) return; at(p[0], () => {
        if (i && o.gain) { cap = o.from + o.gain * i / (steps.length - 1); draw(); }
        if (!spA) return;                                    // somebody has taken the sponge: it squeaks where they rub
        if (i < steps.length - 1) { if (window.SPSound) SPSound.play('squeak', i % 2); } suds(d < 0 ? 1 - p[1] : p[1], p[2], 2);
      }); });
      at(end, polished);
    }
    // It stays a moment after the finger is lifted, for the next stroke, and never longer.
    let watching = false;
    function watch() { if (!rubbing()) { watching = false; return; } watching = true; if (!job && (held ? Date.now() - hand > 1500 : Date.now() > hand)) away(); setTimeout(watch, 200); }
    // The sponge has been all the way round. At 100 he has to tell everybody.
    function polished() {
      if (!job) return; const o = job.o; job.T.forEach(clearTimeout); job = null; cap = null; spA = null; if (!held && Date.now() > hand) away();
      if (o.full) { away(); crow(o.extra); } else { sparkle(2); draw(); }
      if (o.lv) setTimeout(() => levelUp(o.lv), o.full ? 1500 : 0);
    }
    function crow(extra) {
      const d = facing(); remember('gleam'); save(s); crowTill = Date.now() + 1650; busy = Date.now() + 2500; clearTimeout(blinkT); blinkT = 0;
      face('shut', 1450); move([[0], [140, 0, .02, 7, 1.02, .96], [330, -.01, -.05, -15, 1, 1.05], [480, -.01, -.045, -13, 1, 1.03], [640, -.01, -.055, -17, 1, 1.06], [860, -.012, -.05, -15, 1.01, 1.05], [1100, -.012, -.06, -18, 1.01, 1.07], [1380, -.01, -.05, -16, 1, 1.05], [1650]], d);
      setTimeout(() => snd('crow'), 160); sparkle(8); if (!RM) [0, 1, 2].forEach(i => setTimeout(() => pop('♪', 'tw', d < 0 ? 4 - i * 7 : 96 + i * 7, 14 - i * 5), 350 + i * 260));
      say(t.polFull + (extra || ''), 7000);
    }
    const put = (x, y) => { const b = pet.getBoundingClientRect(); if (spA) { spA.cancel(); spA = null; } sponge.style.transform = `translate(${(x - b.left - sponge.offsetWidth / 2).toFixed(1)}px,${(y - b.top - sponge.offsetHeight / 2).toFixed(1)}px) rotate(${rubDist > 35 ? 10 : -10}deg)`; };
    function rubStep(e) {
      hand = Date.now() + 1100;
      if (!rubLast) { rubLast = [e.clientX, e.clientY]; return; }
      rubDist += Math.hypot(e.clientX - rubLast[0], e.clientY - rubLast[1]); rubLast = [e.clientX, e.clientY];
      if (rubDist < 70) return;
      rubDist = 0; rubbed = true; busy = Date.now() + 2500; const was = s.shine, b = pet.getBoundingClientRect();
      if (was < 100) { buff(s, 5); save(s); plus('shine', Math.round(s.shine - was)); if (cap != null) cap += 5; }
      suds((e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height, 2); if (window.SPSound) SPSound.play('squeak', rubSide ^= 1);
      if (was < 100 && s.shine >= 100) { if (job) { job.o.full = true; polished(); } else { away(); crow(''); } return; }
      if (Math.random() < .05 && Date.now() - gasAt > 5000) toot();
      draw();
    }
    let rubSide = 0;
    pet.addEventListener('pointerdown', e => { rubbed = false; if (!rubbing()) return; held = true; hand = Date.now() + 1100; rubLast = [e.clientX, e.clientY]; put(e.clientX, e.clientY); try { pet.setPointerCapture(e.pointerId); } catch (x) {} });
    pet.addEventListener('pointermove', e => { if (rubbing() && (held || e.pointerType === 'mouse')) { put(e.clientX, e.clientY); rubStep(e); } });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => pet.addEventListener(n, () => { held = false; rubLast = null; }));

    // ---- What a button does.
    const recent = {};
    const spam = (a, n) => { const now = Date.now(); recent[a] = (recent[a] || []).filter(x => now - x < 6e4); recent[a].push(now); return recent[a].length > n; };
    function levelUp(L) {
      if (!L) return;
      remember('lv', L); save(s);
      setTimeout(() => { const wn = WEAR.find(w => w[1] === L); say(t.lvUp(t.lv[L]) + ' ' + (wn ? t.newWear(t.wear[wn[0]]) : t.newFact), 9000); snd('stamp'); setTimeout(() => snd('medal'), 260); ['♥', '✦', '♥', '✦', '♥'].forEach((c, i) => setTimeout(() => pop(c, 'tw', 15 + i * 17, 12 + (i % 2) * 18), i * 110)); anim('hop'); drawFile(); }, 1500);
    }
    // Doing what he wished for today counts once, and he says so.
    function wished(a) { const w = wish(s); if (w[0] !== 'act' || w[1] !== a || !wishOpen()) return [0, '']; s.cv = today(); remember('wish'); return [earn(s, 'crave', 3), ' ' + t.wishOk]; }
    function liked(a) { s.ac[a] = (s.ac[a] || 0) + 1; const fav = PERS[s.pers].act === a; if (fav) s.mood = clamp(s.mood + 4); if (fav && !s.kn.act && s.ac[a] >= 3) { s.kn.act = 1; return ' ' + t.actFound; } return ''; }
    let lastOf = {};
    const fresh = (a, w) => { delete w[lastOf[a]]; return lastOf[a] = wpick(w); };
    const wpick = w => { let x = Math.random() * Object.values(w).reduce((a, b) => a + b, 0); for (const k in w) if ((x -= w[k]) < 0) return k; return Object.keys(w)[0]; };
    function act(a) {
      s = load();
      const sleeping = asleep(), L = level(s.bond), P = PERS[s.pers];
      let lv = 0, line = '', ms;
      if (openTray && a !== 'treat') { openTray = false; drawTray(); }   // any other button puts the treats away and does its own job
      if (a === 'treat') { openTray = !openTray; openFile = false; drawTray(); drawFile(); draw(); if (openTray) { const c = r('tray').querySelector('.cv') || r('tray').querySelector('button'); if (c) c.focus({ preventScroll: true }); } return; }
      if (a === 'tuck') {
        if (s.tuck === nightKey()) { say(t.tucked); return; }
        // Read is put away in the evening, so on a day when that is what he wants, he gets his paragraph at bedtime.
        const story = w => w[0] === 'act' && w[1] === 'read' && wishOpen(), wd = story(wish(s)) ? wished('read') : null; if (wd) medal('read');
        line = wd ? t.tuckRead[sleeping ? 1 : 0] + wd[1] : fell === nightKey() ? pick(t.tuckAgain) : pick(sleeping ? t.tuckZ : t.tuck);
        const n = wpick({ sheep: 2, moose: 2, roo: 1.4 }); if (!wd && n !== 'sheep' && (n === 'roo' || Math.random() < .7)) line = n === 'moose' ? t.tuckMoose : t.tuckRoo;
        s.tuck = nightKey(); wokeAt = 0; give(s, 'tuck'); medal('tuck'); lv = earn(s, 'tuck', 2) || (wd ? wd[0] : 0); save(s); if (wd) snd('paper');
        draw(); tuckScene(sleeping, n, line, lv, !!wd); return;
      }
      if (sleeping && a !== 'feed' && a !== 'water') { hush(); const had = wake(); s.mood = clamp(s.mood - 1); save(s); draw(); move([[0], [90, 0, .03, 0, 1.06, .9], [260, 0, -.12, -5, .95, 1.07], [430, 0, .02, 3, 1.06, .92], [520, 0, 0, -6], [600, 0, 0, 6], [680, 0, 0, -4], [800]], facing(), true); pop('!', 'cnt'); snd('cluck'); say(had ? pick(t.wokeT) : t.woke, 7000); return; }
      if (!sleeping) wokeAt = Date.now();
      if (a === 'feed' || a === 'water' || a === 'love' || a === 'hate') {
        // What he does, and the line that goes with it. Never the same twice in a row.
        const say1 = (list, names) => { const o = fresh(a, Object.fromEntries(names.map(n => [n, 1]))); return [o, list[names.indexOf(o)]]; };
        const two = x => [x, a === 'feed' ? { eat: pick(t.feed), full: t.full, hat: pick(t.feedHat), kick: pick(t.feedKick) }[x] : { sip: t.drink[0], wet: t.wet, stare: t.drink[1], gargle: pick(t.gargle), splash: pick(t.splash) }[x]];
        const far = a === 'love' && L <= 1 && Math.random() < .5, close = a === 'love' && L >= 4 && Math.random() < .45;
        let [o, words] = spam(a, a === 'hate' ? 2 : 4) ? [{ feed: 'stare', water: 'duck', love: 'enough', hate: 'back' }[a], t.tooMuch[a]]
          : a === 'feed' ? sleeping ? ['sleep', pick(t.sleepFeed)] : s.food > 92 ? two(fresh(a, { full: 2, hat: 1, kick: 1 })) : two(fresh(a, { eat: 3, hat: 2, kick: 2 }))
          : a === 'water' ? sleeping ? ['sleep', pick(t.sleepDrink)] : s.water > 92 ? two(fresh(a, { wet: 2, gargle: 1, splash: 1 })) : two(fresh(a, { sip: 2, stare: 2, gargle: 2, splash: 2 }))
          : a === 'hate' ? say1(t.hate, ['note', 'turn', 'stare'])
          : s.mood < 25 ? ['angry', t.loveAngry] : far ? say1(t.loveLo, ['dodge', 'reach']) : close ? say1(t.loveHi, ['deny', 'coo', 'lean']) : L >= 2 && Math.random() < .28 ? ['hug', pick(t.hug)] : say1(t.love, ['pat', 'blush', 'lean']);
        if (a === 'love' && makeUp) { makeUp = false; o = 'hug'; words = pick(t.makeUp); remember('makeup'); }
        give(s, a); if (a === 'hate') s.sulk = Date.now();
        lv = earn(s, a, a === 'love' ? 1 : a === 'hate' ? 0 : 2); save(s); draw();
        if ((a === 'feed' || a === 'water') && window.SPLoyal) SPLoyal.mark('care');
        const ms = a === 'feed' ? feedScene(o, words, lv) : a === 'water' ? waterScene(o, words, lv) : a === 'love' ? loveScene(o, words, lv, close) : sulkScene(o, words);
        if (a === 'feed' || a === 'water') maybeFind(ms + 300); return;
      }
      if (a === 'polish') {
        if (Math.round(s.shine) >= 100) { if (job) return; hush(true); sparkle(3); say(t.polAgain); scrub(SHORT, { extra: '', lv: 0 }); return; }   // only when the bar says 100
        hush(true); const from = seen(); give(s, 'polish'); const wd = wished('polish'), extra = liked('polish') + wd[1], full = s.shine >= 100;
        lv = earn(s, 'polish', 1) || wd[0]; save(s);
        const first = s.ac.polish <= 2 || Math.random() < .2;
        say((first ? t.rub : pick(t.pol)) + (full ? '' : extra), 7000);
        scrub(ROUND, { from, gain: s.shine - from, full, extra: full ? extra : '', lv }); return;
      }
      if (a === 'play') {
        hush(); if (spam('play', 5)) { anim('look'); say(t.tooMuch.play); return; }
        give(s, 'play'); const wd = wished('play'), extra = liked('play') + wd[1]; lv = earn(s, 'play', 1) || wd[0];
        const fav = P.act === 'play', o = wpick({ chase: fav ? 5 : 3, ignore: fav ? 0.6 : s.mood < 40 ? 4 : 2, sit: 2, peck: 2, back: L >= 5 ? 1.3 : 0.35 });
        if (o === 'back') remember('back'); save(s);
        draw(); busy = Date.now() + 4000; tossed = { T: [], lv }; const late = toss(o);
        tossed.T.push(setTimeout(() => { tossed.lv = 0; if (o === 'back') { snd('egg'); emote('!'); } say(pick(t.play[o]) + extra, 6500); levelUp(lv); }, late)); return;
      }
      if (a === 'read') {
        if (spam('read', 4)) { draw(); readScene('enough', t.tooMuch.read, 0); return; }
        give(s, 'read'); medal('read'); const wd = wished('read'), extra = liked('read') + wd[1]; lv = earn(s, 'read', 1) || wd[0]; save(s);
        const i = Math.floor(Math.random() * t.bull.length);
        const o = wpick({ byr: { nod: 4, argue: 3, keen: 1, sleep: 1 }, poet: { keen: 4, nod: 2, sleep: 1, argue: 1 }, diva: { argue: 3, sleep: 2, nod: 2, keen: 1 }, filo: { keen: 3, argue: 3, nod: 2, sleep: 1 }, sport: { sleep: 4, nod: 2, argue: 1, keen: 1 } }[s.pers]);
        draw(); readScene(o, pick(t.readR[o]) + extra, lv, '“' + t.bull[i] + '”'); return;
      }
    }
    function treat(id) {
      s = load(); const d = ymd(new Date());
      if (!s.tq || s.tq.d !== d) s.tq = { d, n: 0 };
      if (s.tq.n >= 3) { openTray = false; drawTray(); draw(); treatScene(id, 'many', t.tMany, 0); return; }
      if (asleep()) wake(); else wokeAt = Date.now();
      s.tq.n++; give(s, 'treat');
      const w = wish(s), k = taste(s, id), crave = w[0] === 'treat' && w[1] === id && s.cv !== d;
      let line, lv = 0;
      if (k === 'fav') { s.mood = clamp(s.mood + 6); s.kn.fav = 1; medal('fav'); line = t.tFav(t.treats[id]); }
      else if (k === 'no') { s.kn.no = 1; line = pick(t.tNo); }
      else line = pick(t.tOk);
      if (crave) { s.cv = d; remember('wish'); if (k !== 'fav') line = t.tCrave; lv = earn(s, 'crave', 3); }
      save(s); openTray = false; drawTray(); draw(); treatScene(id, k === 'fav' || k === 'no' ? k : crave ? 'crave' : 'ok', line, lv);
    }
    el.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b || !el.contains(b)) return;
      if (b.dataset.a) { act(b.dataset.a); return; }
      if (b.dataset.t) { treat(b.dataset.t); return; }
      if (b.dataset.x === 'file') { openFile = !openFile; openTray = false; drawTray(); drawFile(); draw(); return; }
      if (b.dataset.x === 'share') { const n = Math.floor((Date.now() - (s.born || Date.now())) / 864e5) + 1; SPShare.send(t.shareText(n, t.lv[level(s.bond)]), SPShare.link('app/', !!opt.sv), { sv: !!opt.sv, btn: b }); return; }
      if (b === r('log')) { openFile = true; openTray = false; drawTray(); drawFile(); draw(); const h = r('file').querySelectorAll('.fh'); const lg = h[h.length - 1]; if (lg) lg.scrollIntoView({ block: 'center', behavior: RM ? 'auto' : 'smooth' }); return; }
      if (b.dataset.w !== undefined) {
        s = load(); const was = wearing(); s.wear = b.dataset.w; save(s);
        if (s.wear !== was) { if (s.wear) medal('dress'); snd(s.wear ? 'ding' : 'tap'); anim('fluff'); say(s.wear ? pick(t.wearOn) : t.wearOff); }
        drawFile(); const nb = r('file').querySelector(`[data-w="${s.wear}"]`); if (nb) nb.focus({ preventScroll: true });
      }
    });
    if (opt.big) pet.addEventListener('click', () => {
      if (rubbed) { rubbed = false; return; }
      if (rubbing()) return;
      if (asleep()) { anim('fluff'); say(pick(t.sleepTap)); return; }
      wokeAt = Date.now();
      const x = tapped(!!opt.sv); let line = x.fart ? x.line : x;
      pet.classList.remove('peck', 'toot'); void pet.offsetWidth; pet.classList.add(x.fart ? 'toot' : 'peck');
      if (x.fart) puff();
      if (!line && window.SPRadio && SPRadio.on && Math.random() < 0.3) line = t.radio;
      if (line) say(line);
    });

    // ---- Arriving: a greeting that depends on how long you were gone, the time of day and how well he knows you.
    function greeting() {
      if (firstEver) return t.gFirst;
      if (gap < 20 * 6e4) return null;
      const days = Math.floor((Date.now() - (s.born || Date.now())) / 864e5) + 1;
      if (newDay && t.gMile[days]) return t.gMile[days];
      if (gap >= 3 * 864e5) return t.gLong(Math.floor(gap / 864e5));
      if (asleep()) return null;
      if (!newDay) return pick(t.gAgain);
      const h = hour(), L = level(s.bond);
      if (s.tuck === nightKey() && h < 11) return t.gTuck;
      if (s.sulk && Date.now() - s.sulk < 36 * 36e5) return t.gSulk;
      if (h >= 5 && h < 9.5) return t.gMorn;
      return pick(L >= 6 ? t.gHi : L >= 3 ? t.gMid : t.gLo);
    }
    const hello = greeting(), log = !firstEver && raw ? diary(raw.t, Date.now(), s.food < 25 || s.water < 25) : null;
    if (firstEver) remember('first');
    setTimeout(medals, 1200);
    // Now and then something happens on its own when you arrive, at most once a day.
    let hap = null;
    if (!firstEver && gap >= 20 * 6e4 && s.hap !== today() && !asleep() && Math.random() < 0.45) {
      const mo = new Date().getMonth() + 1; hap = pick(['pigeon', 'letter', 'sun'].concat(mo === 12 || mo <= 2 ? ['snow', 'snow'] : []));
      s.hap = today(); if (hap === 'sun') buff(s, 6);
    }
    if (log) s.diary = log;
    const lv0 = newDay ? earn(s, 'visit', 1) : 0;
    s.vd = ymd(new Date()); save(s);
    draw(); drawFinds(); showRank(); drawLog(log);
    if (hello) {
      said = hello; draw(); clearTimeout(el._spp); el._spp = setTimeout(() => { said = null; draw(); }, 8000);
      if (!asleep()) setTimeout(() => { anim(level(s.bond) >= 6 ? 'hop' : 'fluff'); if (hello === t.gMorn) snd('crow'); }, 500);
    }
    levelUp(lv0);
    if (hap) setTimeout(() => happen(hap), hello ? 6500 : 1500);
    function happen(h) {
      const L0 = r('hap'), wd = L0.clientWidth, ht = L0.clientHeight, add = (ch, cls) => { const b = document.createElement('b'); b.textContent = ch; if (cls) b.className = cls; L0.appendChild(b); return b; };
      say(t.hap[h], 7000);
      if (RM || !L0.animate) return;
      if (h === 'pigeon') { const b = add('🐦'); b.style.top = (ht - 34) + 'px'; b.animate([{ transform: `translateX(-40px) scaleX(-1)` }, { transform: `translateX(${wd * 0.22}px) translateY(-8px) scaleX(-1)`, offset: .3 }, { transform: `translateX(${wd * 0.28}px) scaleX(-1)`, offset: .55 }, { transform: `translateX(${wd * 0.28}px) scaleX(1)`, offset: .62 }, { transform: `translateX(-40px) scaleX(1)` }], { duration: 5200, easing: 'linear' }).onfinish = () => b.remove(); setTimeout(() => anim('look'), 1400); }
      if (h === 'letter') { const b = add('✉️'); b.style.left = '22%'; b.animate([{ transform: 'translateY(-40px) rotate(-30deg)', opacity: 0 }, { transform: `translateY(${ht * 0.72}px) rotate(8deg)`, opacity: 1, offset: .5 }, { transform: `translateY(${ht * 0.72}px) rotate(0)`, opacity: 1, offset: .9 }, { opacity: 0 }], { duration: 4500, easing: 'ease-out' }).onfinish = () => b.remove(); snd('paper'); }
      if (h === 'sun') { const b = add('', 'sun'); b.animate([{ opacity: 0 }, { opacity: 1, offset: .3 }, { opacity: 1, offset: .7 }, { opacity: 0 }], { duration: 4000 }).onfinish = () => b.remove(); sparkle(4); snd('chime'); }
      if (h === 'snow') for (let i = 0; i < 16; i++) { const b = add('❄'); b.style.left = (Math.random() * 95) + '%'; b.style.fontSize = (10 + Math.random() * 10) + 'px'; b.animate([{ transform: 'translateY(-20px)', opacity: 0 }, { opacity: .9, offset: .15 }, { transform: `translateY(${ht + 10}px) translateX(${(Math.random() - .5) * 40}px)`, opacity: .6 }], { duration: 3500 + Math.random() * 2500, delay: i * 220, easing: 'linear' }).onfinish = () => b.remove(); }
    }
    addEventListener('sp-newday', () => { s = load(); save(s); draw(); drawFinds(); });
    const sync = () => window.SPPetNoRank ? Promise.resolve() : syncRank(grade(s), s.total).then(showRank, () => {});
    sync();
    // Little things he does by himself while you watch: blinking, pecking, looking about, a glint when he is polished.
    (function idle() {
      setTimeout(idle, 3500 + Math.random() * 6500);
      if (document.hidden || Date.now() < busy || !el.offsetParent || el.closest('.still')) return;      // nobody is looking
      const k = vstate(); if (k === 'asleep') return;
      blink();
      const x = Math.random();
      if (!said && Date.now() - saidAt > 25000 && x < 0.08) { saidAt = Date.now(); say(pick(level(s.bond) >= 3 && Math.random() < 0.5 ? t.museHi : t.muse), 6000); anim('look'); return; }
      if (window.SPRadio && SPRadio.on && x < 0.5) anim('dance');
      else if (s.shine > 85 && x < 0.3) sparkle(1);
      else if (x < 0.55) anim(k === 'angry' ? 'shudder' : pick(['peck', 'look', 'fluff', 'peck', L2()]));
    })();
    function L2() { return level(s.bond) >= 3 ? 'hop' : 'peck'; }
    // Keep him ticking while the page is open, and catch up when it comes back.
    setInterval(() => { s = load(); save(s); draw(); sync(); }, 60000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) { s = load(); save(s); draw(); sync(); } });
  }
  window.SPPet = { mount, _finds: F, _load: load, _save: save, _give: give, _grade: grade, _find: findToday, _tap: tapped, _earn: earn, _level: level, _craving: craving, _wish: wish, _taste: taste, _diary: diary, _pers: PERS, _treats: TREATS, _wear: WEAR };
})();
