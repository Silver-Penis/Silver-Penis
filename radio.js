/* Radio Tuppen. One station with the band's own songs, on the air day and night. Everybody hears the same thing at the same second.
   There is no broadcaster. The running order is worked out from the clock (find), the same on every phone, and each phone fetches the songs itself.
   So it costs nothing and cannot go off the air. What has been heard once is kept on the phone ('sp-air') and is not fetched again: then the station works without the internet too.
   The order: a round is every song once and one word each about Rikko, Sinret, the box and Tuppen. The next round is dealt again. A new song starts a new era in the order, and what was before it stays as it was.
   One thing is heard at a time: whatever starts last, a film, a song or the radio, stops the others. The rooster's own tune ('sp-tune') only
   borrows the air for a moment, and then the radio carries on, where the station is by then. So it does after a pause, a lost signal and a phone that has slept.
   A song picked by hand is not the station. It plays from the start, and afterwards the station comes back.
   Shared by the website, the app and the radio's own page. Use: SPRadio.mount(element, {sv, base: 'media/', big, link})  draws the station, with a switch. SPRadio.toggle()
   SPRadio.songs(element, [[file, title, length], ...], {sv, base})  draws the songs as a list to pick from. The rooster walks along the line.
   Only the round play button starts a song. The line never does: it moves the song that is picked, and a finger that scrolls past it moves nothing.
   SPRadio.deck(element, {sv, base})  draws the Institute's tape recorder. The reels turn when something is heard.
   SPRadio.hush()  everything quiet, before a film starts. Window event 'sp-quiet' (detail: the player that has just started) tells a page with films in it to stop them.
   SPRadio.soft(true|false)  plays quietly behind a game, where the phone allows it.
   SPRadio.sound(false|true)  the speaker button at the top of the page (sound.js). Off: the station or the song rests. On again: it carries on, if that button was what stopped it.
   The podcast, Mystery or Myth?, has eight parts of a quarter of an hour. From CAST a part comes after every third song, and sometimes after five, in the order of the story.
   A NEW SONG: 1. a line at the end of ALL with the time it joins, an hour or more from now. 2. where it begins and ends in CUE. 3. how loud it is in LUFS. 4. the .mp3 (160 kbit/s) and the .jpg in media/.
   Never change or remove a line that is there: everybody's order would jump. To take a song off the air, give it a fifth value, the time it leaves. tests/radio-test.js looks at all of this. */
(function () {
  // [file in media/, title, length, when it joins (the same as the cinema's 'from'), when it leaves]
  const ALL = [['midnight-light', 'The Midnight Light', '2:56'], ['tonal-dump', 'Tonal Dump', '5:17'], ['i-dont-wanna', "I Don't Wanna Sing This Song", '3:23'], ['please-touch', 'Please Touch My', '1:53'],
    ['mind-blast', 'Mind Blast', '3:37', '2026-12-24T08:05:00Z'], ['odyssen', 'Odyssén', '4:41'], ['spliffers-delight', 'Spliffers Delight', '1:06'],
    ['your-breath', 'Your Breath', '2:30'],
    ['end-credits', 'End Credits', '2:31'],
    ['stayed-awake', 'I Stayed Awake', '2:34'],
    ['drunken-dream', 'A Drunken Dream', '4:24'],
    ['two-states', 'Two States', '5:21'],
    ['halogen-tempo', 'Halogen Tempo', '5:42'],
    ['big-beats', 'Big Ass Beats', '3:36', '', '2026-12-30T06:15:00Z'],
    ['gorilla', 'Gorilla With Guitars', '5:44'],
    ['up-in-the-air', 'Up in the Air', '4:04'],
    ['stand-tall', 'Stand Tall', '6:31', '2026-12-27T01:00:00Z'],
    ['blue-vw', 'Blue VW', '5:03', '2026-12-27T01:00:00Z'],
    ['life-play-along', 'Life, Play Along', '3:21', '2026-12-27T01:00:00Z'],
    ['why-do-we-dance', 'Why Do We Dance', '1:37', '2026-12-27T01:00:00Z'],
    ['killer-verse', 'Killer Verse', '1:41', '2026-12-27T01:00:00Z'],
    ['fake-plastic', 'My Fake Plastic Vagina (Missing the 80s)', '3:05', '2026-12-27T01:00:00Z'],
    ['ivan-ortiz', 'Ivan Ortiz (Added Violin Mix)', '2:19', '2026-12-27T01:00:00Z'],
    ['bo-peep', 'Bo Peep', '4:41', '2026-12-27T01:00:00Z'],
    ['fingered-bomb', 'Fingered Bomb Salute', '4:57', '2026-12-27T01:00:00Z'],
    ['mind-slop', 'Mind Slop', '33:45', '2026-12-27T00:05:00Z'],
    ['tap-tap', 'Tap Tap', '5:45', '2026-12-29T04:30:00Z'],
    ['hard-jam', 'Hard Jam', '1:42', '2026-12-29T04:30:00Z'],
    ['long-shadows', 'The Long Shadows of Dawn', '6:27', '2026-12-29T04:30:00Z'],
    ['i-hide', 'I Hide', '4:13', '2026-12-29T04:30:00Z'],
    ['voiceless-ghosts', 'Voiceless Ghosts', '6:41', '2026-12-29T04:30:00Z'],
    ['falling-pianos', 'Falling Pianos', '5:51', '2026-12-29T04:30:00Z'],
    ['grimey-rap', 'Grimey Rap', '4:15', '2026-12-29T04:30:00Z'],
    ['chugga-chugga', 'Chugga Chugga', '6:29', '2026-12-29T04:30:00Z'],
    ['inspired-by-nobody', 'Inspired by Nobody', '7:15', '2026-12-29T04:30:00Z'],
    ['substation-two', 'Substation Two', '4:06', '2026-12-29T04:30:00Z'],
    ['slow-jam', 'Slow Jam', '6:48', '2026-12-29T04:30:00Z'],
    ['deep-alien', 'Deep Alien', '8:23', '2026-12-29T04:30:00Z'],
    ['delayed-symmetry', 'Delayed Symmetry', '9:23', '2026-12-29T04:30:00Z'],
    ['floating-point', 'Floating Point', '6:45', '2026-12-29T04:30:00Z'],
    ['childrens-toys', "Children's Toys (Less Drums)", '4:38', '2026-12-29T04:30:00Z'],
    ['aural-sax', 'Aural Sax During a Golden Shower', '6:59', '2026-12-30T06:15:00Z'],
    ['bottom-ii', 'I Feel My Bottom in the Shower II', '1:25', '2026-12-30T06:15:00Z'],
    ['boring-song', 'Such a Boring Song', '5:46', '2026-12-30T06:15:00Z'],
    ['mental-second', 'Mental the 2nd', '3:07', '2026-12-30T06:15:00Z'],
    ['downward-dog', 'Downward Facing Dog', '3:16', '2026-12-30T06:15:00Z'],
    ['big-beats-heavenly', 'Big Ass Beats (heavenly remaster)', '4:31', '2026-12-30T06:15:00Z']];
  // The second where the song begins, and the second where it has faded so far that the next one may start.
  const CUE = { 'midnight-light': [0, 173.9], 'tonal-dump': [0, 314.9], 'i-dont-wanna': [0, 201.8], 'please-touch': [0, 112.1], 'mind-blast': [0, 214.3], odyssen: [0.2, 275.1], 'spliffers-delight': [0.1, 64.8],
    'your-breath': [0, 149.5], 'end-credits': [0, 150.3], 'stayed-awake': [0, 153.6], 'drunken-dream': [0, 262.6], 'two-states': [0, 320.4], 'halogen-tempo': [0, 340.9], 'big-beats': [0, 214.3], 'gorilla': [0, 342.4], 'up-in-the-air': [0, 242.8],
    'stand-tall': [0, 389.4], 'blue-vw': [0, 302.3], 'life-play-along': [0, 198.8], 'why-do-we-dance': [0, 94.9], 'killer-verse': [0, 100.3], 'fake-plastic': [0, 184.7], 'ivan-ortiz': [0, 135.4], 'bo-peep': [0, 280.4], 'fingered-bomb': [0, 294.0], 'mind-slop': [0, 2021.6],
    'tap-tap': [0, 342.5], 'hard-jam': [0, 101.2], 'long-shadows': [0, 383.3], 'i-hide': [0, 250.4], 'voiceless-ghosts': [0, 400.2], 'falling-pianos': [0, 350.7], 'grimey-rap': [0, 252.3], 'chugga-chugga': [0, 388.9], 'inspired-by-nobody': [0, 433.4], 'substation-two': [0, 245.3], 'slow-jam': [0, 406.4], 'deep-alien': [0, 501.4], 'delayed-symmetry': [0, 555.0], 'floating-point': [4, 402.6], 'childrens-toys': [0, 275.5],
    'aural-sax': [0, 418.4], 'bottom-ii': [0, 84.9], 'boring-song': [9, 340.5], 'mental-second': [0, 181], 'downward-dog': [0, 194.3], 'big-beats-heavenly': [0, 268.8] };
  // How loud each master is, measured in LUFS. On the air they are evened out to the quietest one, so nobody has to reach for the volume between songs. A song without a number gets the usual one.
  const LUFS = { 'midnight-light': -10.3, 'tonal-dump': -10, 'i-dont-wanna': -9.9, 'please-touch': -9.8, 'mind-blast': -10.8, odyssen: -13.1, 'spliffers-delight': -14,
    'your-breath': -13.0, 'end-credits': -13.0, 'stayed-awake': -13.0, 'drunken-dream': -13.0, 'two-states': -13.0, 'halogen-tempo': -13.1, 'big-beats': -13.0, 'gorilla': -13.0, 'up-in-the-air': -13.0,
    'stand-tall': -13.5, 'blue-vw': -13.4, 'life-play-along': -13.5, 'why-do-we-dance': -13.5, 'killer-verse': -13.4, 'fake-plastic': -13.4, 'ivan-ortiz': -13.5, 'bo-peep': -13.4, 'fingered-bomb': -13.5, 'mind-slop': -13.9,
    'tap-tap': -13.4, 'hard-jam': -13.5, 'long-shadows': -13.5, 'i-hide': -13.5, 'voiceless-ghosts': -13.5, 'falling-pianos': -13.5, 'grimey-rap': -13.4, 'chugga-chugga': -13.5, 'inspired-by-nobody': -13.4, 'substation-two': -13.5, 'slow-jam': -13.5, 'deep-alien': -13.5, 'delayed-symmetry': -13.5, 'floating-point': -13.4, 'childrens-toys': -13.4,
    'aural-sax': -13.5, 'bottom-ii': -13.4, 'boring-song': -13.5, 'mental-second': -13.4, 'downward-dog': -13.4, 'big-beats-heavenly': -13.5 };
  // A word about each of the four, read by the Institute: twelve seconds each, media/air/<name>.mp3. All four have equally many, and each round has one from each.
  const WORD = 12, WORDS = {
    r: [['r1', 'Rikko is tuning his guitar. It has five strings. He is saving the sixth.', 'Rikko stämmer sin gitarr. Den har fem strängar. Han sparar den sjätte.'], ['r2', 'Rikko has written a song about a gate. It is closed.', 'Rikko har skrivit en låt om en grind. Den är stängd.'],
      ['r3', 'The Glenelg tram has arrived. Rikko let it go. He only wanted to check.', 'Spårvagnen till Glenelg har kommit. Rikko lät den åka. Han ville bara kontrollera.'], ['r4', 'Rikko has received a postcard. It is the same jetty. It says: not yet.', 'Rikko har fått ett vykort. Det är samma brygga. Det står: inte än.'],
      ['r5', 'Rikko’s box used to be forty centimetres tall. Now it is forty-one. We continue with music.', 'Rikkos låda var fyrtio centimeter hög. Nu är den fyrtioen. Vi fortsätter med musik.']],
    s: [['s1', 'Now comes the note that nobody plays. Go ahead, Sinret. Thank you.', 'Nu kommer tonen som ingen spelar. Varsågod, Sinret. Tack.'], ['s2', 'Sinret has a library book from Adelaide. It was due in 1969. He is on page four.', 'Sinret har en lånebok från Adelaide. Den skulle ha lämnats 1969. Han är på sidan fyra.'],
      ['s3', 'Sinret’s two keyboards are not speaking to each other. The third one mediates.', 'Sinrets två klaviaturer talar inte med varandra. Den tredje medlar.'], ['s4', 'Sinret went into this studio in 1967. He has not come out. He is also outside.', 'Sinret gick in i den här studion 1967. Han har inte kommit ut. Han är också utanför.'],
      ['s5', 'Sinret agrees with the last song. He agrees with the next one too.', 'Sinret håller med om den förra låten. Han håller med om nästa också.']],
    b: [['b1', 'The box has the microphone. Thank you.', 'Lådan har mikrofonen. Tack.'], ['b2', 'The box has stood still all day. It is not standing where it stood.', 'Lådan har stått stilla hela dagen. Den står inte där den stod.'],
      ['b3', 'At the third tone, the box will be a box. That is correct.', 'Vid tredje tonen är lådan en låda. Det stämmer.'], ['b4', 'The box has a telephone number. Nobody has rung it. Nobody is ringing now.', 'Lådan har ett telefonnummer. Ingen har ringt det. Nu ringer ingen.'],
      ['b5', 'There are 312 folds in the foil. Nobody has counted.', 'Det är 312 veck i folien. Ingen har räknat.']],
    t: [['t1', 'Tuppen is holding up a sign. This is radio.', 'Tuppen håller upp en skylt. Det här är radio.'], ['t2', 'The rooster has been asked not to sit on the tape. He has been asked again.', 'Tuppen har ombetts att inte sitta på bandet. Han har ombetts igen.'],
      ['t3', 'Tuppen is not in this programme. That was him.', 'Tuppen är inte med i det här programmet. Det var han.'], ['t4', 'The weather. The weathervane in the Adelaide Hills is pointing straight down. More weather tomorrow.', 'Vädret. Vindflöjeln i Adelaide Hills pekar rakt ner. Mer väder i morgon.'],
      ['t5', 'Some post has arrived for you. No. It is for the rooster.', 'Det har kommit post till dig. Nej. Den är till tuppen.']]
  };
  // THE SHOW. From this time there is somebody talking after every song: advertisements, news, callers, bulletins, and a word about the next song. Before it the order is as it always was.
  // media/air/<name>.mp3, and what is said in media/air/words.json: {name: [English, Swedish]}. All of one kind are equally long, and every one of a kind is heard once before any is heard again.
  //   a advertisements, n news and sport, h the Institute talks, p callers and letters, g traffic, weather, lost property and small ads (dealt by chance), j the station's name, sung. l-<song>-1 and -2 come right before that song.
  const SHOW = '2026-12-27T00:00:00Z', TALK = { a: 36, n: 16, h: 20, p: 14, g: 25, j: 10 }, LONG = { a: 17000, n: 14000, h: 10000, p: 14500, g: 16000, j: 7500, l: 7500 }, LINKED = ['midnight-light', 'tonal-dump', 'i-dont-wanna', 'please-touch', 'mind-blast', 'odyssen', 'spliffers-delight', 'your-breath', 'end-credits', 'stayed-awake', 'drunken-dream', 'two-states', 'halogen-tempo', 'big-beats', 'gorilla', 'up-in-the-air', 'mind-slop'];
  const PLAN = 'agahanagapan', WV = 7;      // what follows a song when it is not a word about one of the four, dealt again each round. WV: raise it when words.json is changed
  // THE PODCAST. From this time there is a part of Mystery or Myth? after every third song, and once or so a round after five. e1 to e8.mp3 in media/air/, a quarter of an hour each; e1 to e8.json has the words in both languages, and when.
  // Between the other songs one voice leaves something behind (o-<song>-1 and -2, over the last chord), and another takes it along into the next song (l-<song>-N). Sometimes there is something in between. m: notices that keep the story going.
  const CAST = '2026-12-29T04:30:00Z', PODS = [['Luggage', 'Bagage'], ['One of the Boxes', 'En av lådorna'], ['Overdue', 'Försenad'], ['Kiosk', 'Kiosk'], ['Dennis and the Light', 'Dennis och ljuset'], ['Other Ferry', 'Den andra färjan'], ['Window Four', 'Fönster fyra'], ['Not Yet', 'Inte än']];
  const POD = 900000, NOTES = 12, ANY = 8, LEAVE = 6500, NOTE = 14000, WEAVE = 'am.np.ahm.ga.', LINKED2 = ['stand-tall', 'blue-vw', 'life-play-along', 'why-do-we-dance', 'killer-verse', 'fake-plastic', 'ivan-ortiz', 'bo-peep', 'fingered-bomb', 'tap-tap', 'hard-jam', 'long-shadows', 'i-hide', 'voiceless-ghosts', 'falling-pianos', 'grimey-rap', 'chugga-chugga', 'inspired-by-nobody', 'substation-two', 'slow-jam', 'deep-alien', 'delayed-symmetry', 'floating-point', 'childrens-toys', 'aural-sax', 'bottom-ii', 'boring-song', 'mental-second', 'downward-dog', 'big-beats-heavenly'], LEFT = [...LINKED, ...LINKED2];
  const links = f => LINKED.includes(f) ? 3 : LINKED2.includes(f) ? 2 : 0;          // how many ways into a song there are. A song without any gets the station's name instead, and o-any-N when it is left
  const even = f => Math.min(1, Math.pow(10, (-13.1 - (f in LUFS ? LUFS[f] : f in CUE || !/^([rsbt]\d|[anhpgjm]\d\d|[lo]-.+|e\d)$/.test(f) ? -10 : -14)) / 20));

  // ---- The running order. Whole milliseconds everywhere, so that every phone counts alike.
  const FIRST = Date.UTC(2026, 11, 27), WHO = ['r', 's', 'b', 't'], num = Object.fromEntries(ALL.map((s, k) => [s[0], k]));
  const time = s => s ? Date.parse(s) : 0, onAir = ms => ALL.filter(s => CUE[s[0]] && time(s[3]) <= ms && !(s[4] && time(s[4]) <= ms)).map(s => s[0]);
  const size = f => Math.round((CUE[f][1] - CUE[f][0]) * 1000), mod = (a, n) => ((a % n) + n) % n;
  function deal(n, seed) {          // 0 to n-1 in an order that looks like chance and is the same everywhere
    let h = Math.imul(seed ^ 0x9e3779b9, 0x85ebca6b) >>> 0; const r = () => { h = (h + 0x6d2b79f5) >>> 0; let x = Math.imul(h ^ (h >>> 15), 1 | h); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
    const a = Array.from({ length: n }, (_, k) => k); for (let k = n - 1; k > 0; k--) { const j = Math.floor(r() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; } return a;
  }
  // Dealt again each round, but what ended one round does not begin the next.
  function round(n, seed, k) {
    const a = deal(n, seed + k), was = deal(n, seed + k - 1).slice(-2), top = Math.max(1, n - 2);
    for (let p = 0; p < 2; p++) { const no = x => p ? x === was[1] : was.includes(x); if (n > 2 && no(a[p])) for (let j = p + 1; j < top; j++) if (!no(a[j])) { [a[p], a[j]] = [a[j], a[p]]; break; } }
    return a;
  }
  const eras = [], made = new Map();
  // What follows the songs in a round of the show: one main thing, and then something short or one more advertisement. Equally many of each kind in every round, so that all rounds are equally long.
  const mains = n => Array.from({ length: Math.max(0, n - 4) }, (_, k) => PLAN[k % PLAN.length]), second = p => p % 4 === 1 ? 'a' : p % 4 === 3 ? 'j' : 'l';
  const often = (n, d) => mains(n).filter(x => x === d).length + Array.from({ length: n }, (_, k) => second(k + 1)).filter(x => x === d).length;
  function era(start, songs, fresh) {
    const n = songs.length, show = start >= time(SHOW); let all = songs.reduce((x, f) => x + size(f), 0) + 4 * WORD * 1000; if (show) { all += mains(n).reduce((x, d) => x + LONG[d], 0); for (let p = 1; p <= n; p++) all += LONG[second(p)]; }
    const cast = start >= time(CAST) && stops(n).length > 0; if (cast) all = songs.reduce((x, f) => x + size(f), 0) + stops(n).length * POD + 4 * WORD * 1000 + weave(n).reduce((x, d) => x + (d === 'm' ? NOTE : LONG[d] || 0), 0) + (n - stops(n).length) * LEAVE + n * LONG.l;
    eras.push({ no: eras.length, start, songs, fresh, all, show, cast });
  }
  // How many songs before each part: threes and a few fives that together are all the songs, so that every round has equally many parts, whatever number of songs there is.
  function stops(n) { for (let e = Math.floor(n / 3); e > 0; e--) { const five = (n - 3 * e) / 2; if (five >= 1 && five % 1 === 0 && five <= e) return Array.from({ length: e }, (_, k) => k < five ? 5 : 3); } return []; }
  const weave = n => Array.from({ length: Math.max(0, n - stops(n).length - 4) }, (_, k) => WEAVE[k % WEAVE.length]).filter(d => d !== '.');
  // A round with the podcast in it.
  function castRound(e, k, list, next, seed, add) {
    const n = list.length, all = stops(n), slow = list.map(f => size(f) > 6e5); let ends = [];
    for (let j = 0; j < 24; j++) { const s = deal(all.length, seed + 61 * k + 17 * j).map(x => all[x]); let at = 0; ends = s.map(x => at += x); if (!s.some((x, i) => x === 5 && slow.slice(ends[i] - 5, ends[i]).some(Boolean))) break; }       // five songs, but not with a very long one among them
    const things = [...WHO, ...weave(n)], gaps = n - all.length, pile = deal(gaps, seed + 97 * k + 11).map(x => things[x] || ''), used = {}, tune = round(TALK.j, seed + 5, k); let part = k * all.length, sung = 0;
    const nth = d => { const m = d === 'm' ? NOTES : TALK[d], x = k * weave(n).filter(y => y === d).length + (used[d] = (used[d] || 0) + 1) - 1; return d + String(round(m, 7000 + e.no * 131 + d.charCodeAt(0) * 1009, Math.floor(x / m))[mod(x, m)] + 1).padStart(2, '0'); };
    list.forEach((f, p) => {
      add('song', f, size(f)); const nx = list[p + 1] || next, ways = links(nx); let way = ways ? mod(k + num[nx], ways === 3 ? 2 : ways) + 1 : 0;
      if (ends.includes(p + 1)) { add('pod', 'e' + (mod(part++, PODS.length) + 1), POD); if (ways !== 3) way = 0; }
      else {
        add('talk', LEFT.includes(f) ? `o-${f}-${mod(k + num[f], 2) + 1}` : `o-any-${mod(k * 3 + p, ANY) + 1}`, LEAVE); const d = pile.shift();
        if (WHO.includes(d)) { const j = WHO.indexOf(d), m = WORDS[d].length; add('word', WORDS[d][round(m, 5000 + j * 1009, Math.floor(k / m))[mod(k, m)]][0], WORD * 1000); } else if (d) add('talk', nth(d), d === 'm' ? NOTE : LONG[d]);
        if (ways === 3 && (!d || k % 2)) way = 3;
      }
      add('talk', way ? `l-${nx}-${way}` : 'j' + String(tune[mod(sung++, TALK.j)] + 1).padStart(2, '0'), LONG.l);
    });
  }
  const order = (e, k) => { const list = round(e.songs.length, 312000 + e.no * 7919, k).map(x => e.songs[x]); return !k && e.fresh.length ? e.fresh.concat(list.filter(f => !e.fresh.includes(f))) : list; };       // a new song is heard first
  function part(e, k) {            // round k of an era: what is played, and when
    const key = e.no + '/' + k; if (made.has(key)) return made.get(key);
    const n = e.songs.length, seed = 312000 + e.no * 7919, out = [], list = order(e, k); let at = e.start + k * e.all;
    const say = deal(4, seed + 41 * k + 5), spot = [1, 2, 3, 4].map(j => Math.max(1, Math.ceil(j * n / 4)));
    const add = (kind, id, ms) => { out.push({ kind, id, start: at, end: at + ms, from: kind === 'song' ? CUE[id][0] : 0 }); at += ms; };
    if (e.cast) { castRound(e, k, list, order(e, k + 1)[0], seed, add); if (made.size > 40) made.clear(); made.set(key, out); return out; }
    // The show: the main things are dealt over the songs that have no word after them. Number n of a kind since the beginning says which one it is.
    const main = e.show ? mains(n) : [], pile = deal(main.length, seed + 97 * k + 11).map(x => main[x]), used = {}, after = e.show ? order(e, k + 1)[0] : '';
    const talk = d => { const m = TALK[d], x = k * often(n, d) + (used[d] = (used[d] || 0) + 1) - 1, c = Math.floor(x / m); add('talk', d + String(round(m, 7000 + e.no * 131 + d.charCodeAt(0) * 1009, c)[mod(x, m)] + 1).padStart(2, '0'), LONG[d]); };
    list.forEach((f, p) => { add('song', f, size(f)); const had = out.length; spot.forEach((s, j) => { if (s !== p + 1) return; const w = WHO[say[j]], m = WORDS[w].length, c = Math.floor(k / m); add('word', WORDS[w][round(m, 5000 + say[j] * 1009, c)[mod(k, m)]][0], WORD * 1000); });
      if (!e.show) return; if (out.length === had) talk(pile.shift()); const d = second(p + 1), nx = list[p + 1] || after; if (d === 'l' && LINKED.includes(nx)) add('talk', `l-${nx}-${mod(k + p, 2) + 1}`, LONG.l); else talk(d === 'l' ? 'j' : d);
    });
    if (made.size > 40) made.clear(); made.set(key, out); return out;
  }
  function within(e, ms) { const p = part(e, Math.floor((ms - e.start) / e.all)); return p.find(x => ms < x.end) || p[p.length - 1]; }
  function real(ms) { let e = eras[0]; for (const x of eras) if (x.start <= ms) e = x; const it = within(e, ms), nx = eras[e.no + 1]; return nx && it.end > nx.start ? Object.assign({}, it, { end: nx.start }) : it; }
  // THE PREMIERE of the film Mind Slop. On the day before it, these places in the order say something else, exactly as long. Only the sound and the words are others: the order and every second of it stay as they are,
  // so the stream at TuneIn keeps in step without being built again. After TILL nothing of it is left. The names must be places that come once between EVE and TILL (tests/radio-test.js looks).
  const EVE = Date.UTC(2026, 11, 31, 3), TILL = Date.UTC(2026, 11, 31, 13), PREMIERE = { a03: 'm91', a21: 'm95', a25: 'm97', m05: 'm96', n13: 'm92', a06: 'm91', m11: 'm96', p05: 'm94', n16: 'm92', g24: 'm93', a05: 'm91', p10: 'm94', a31: 'm95', h09: 'm98' };
  function find(ms) { const it = real(ms), x = it.start >= EVE && it.end <= TILL && PREMIERE[it.id]; return x ? Object.assign({}, it, { id: x }) : it; }
  era(FIRST, onAir(FIRST), []);
  [...new Set([...ALL.flatMap(s => [time(s[3]), time(s[4])]), time(CAST)].filter(x => x > FIRST))].sort((a, b) => a - b).forEach(m => {      // a change waits until what is on the air has finished
    const e = eras[eras.length - 1], now = onAir(m), it = within(e, Math.max(m, e.start)), start = Math.max(e.start, /^l-/.test(it.id) ? within(e, it.end).end : it.end); if (now.length) era(start, now, now.filter(f => !e.songs.includes(f)));
  });

  // ---- What time it is. A phone can be minutes wrong, and then it would hear something else than everybody else. Our own host tells the time with every answer, to the second.
  let skew = 0, shift = 0, askedAt = -1e12, asking = null, drift = Date.now() - performance.now();
  const now = () => Date.now() + skew + shift;
  async function ask() {
    const a = Date.now(), r = await fetch(base + ALL[0][0] + '.jpg', { method: 'HEAD', cache: 'no-store' }), b = Date.now(), d = Date.parse(r.headers.get('date') || ''); if (!d || b - a > 6000) throw 0;
    return { lo: d - b, hi: d + 1000 - a, d, old: (+r.headers.get('age') || 0) * 1000 };
  }
  const near = (x, add) => x.lo + add < 1500 && x.hi + add > -1500;
  function setClock() {
    if (asking || navigator.onLine === false || typeof fetch !== 'function') return asking || Promise.resolve(); askedAt = performance.now();
    return asking = (async () => {
      const x = await ask(); if (near(x, 0) || x.old && near(x, x.old)) { skew = 0; return; }           // the phone's own clock is right, and finer than ours
      // It is wrong. A copy kept along the way may carry the time it was made and its age instead of the time now: a second answer shows which.
      const got = [x]; for (let k = 0; k < 2; k++) { await new Promise(ok => setTimeout(ok, 1300)); got.push(await ask()); }
      const add = got[2].d > x.d ? 0 : 1, lo = Math.max(...got.map(g => g.lo + add * g.old)), hi = Math.min(...got.map(g => g.hi + add * g.old)); skew = Math.round((lo + hi) / 2);
    })().catch(() => {}).then(() => { asking = null; });
  }

  // What is said, to be read along with. Fetched when the radio is drawn.
  let said = {}, asked = 0;
  function words() { if (asked || typeof fetch !== 'function') return; asked = 1; fetch(base + 'air/words.json?v=' + WV).then(r => r.ok ? r.json() : Promise.reject()).then(w => { said = w; cards.forEach(c => { c.it = 0; }); paint(); }).catch(() => { asked = 0; }); }

  // The words of a part of the podcast, to read along with. Fetched when it is on.
  const scripts = {}, last = (l, at) => { let a = 0, b = l.length; while (a < b) { const m = (a + b) >> 1; if (l[m][0] <= at) a = m + 1; else b = m; } return a - 1; };
  function script(id) { if (scripts[id] || typeof fetch !== 'function') return; scripts[id] = {}; fetch(`${base}air/${id}.json?v=${WV}`).then(r => r.ok ? r.json() : Promise.reject()).then(w => { scripts[id] = w; tick(); }).catch(() => { delete scripts[id]; }); }

  // The station's page at TuneIn. The link stands under every station card, on the website, in the app and on the radio's own page. To take it away everywhere: ''.
  // That page has the band's whole name on it, so the Google and itch.io versions must have ''.
  const TUNEIN = 'https://tunein.com/radio/s367463';
  const T = {
    en: { on: 'Tune in', off: 'Turn off', play: 'Play', pause: 'Pause', back: 'Back to live', close: 'Turn off the radio', bar: 'Radio Tuppen', air: 'On the air', tapeB: 'From the tapes', drawB: 'No signal. From the drawer', now: 'Now', next: (s, h) => `Next: ${s}, ${h}`, share: 'Share', sent: s => `Radio Tuppen is playing ${s}. Everybody hears the same second.`, sentW: 'Radio Tuppen is on the air. Everybody hears the same second.', list: 'Coming up', word: w => ({ r: 'A word about Rikko', s: 'A word about Sinret', b: 'A word about the box', t: 'A word about the rooster', a: 'Advertisement', n: 'News and sport', h: 'The Institute speaks', p: 'Somebody is on the line', g: 'Reports from outside', j: 'Radio Tuppen', o: 'Something was left behind', m: 'A notice', e: 'Mystery or Myth?' }[w]), soon: s => `Soon: ${s}`, pod: (n, s) => `Mystery or Myth? ${n}. ${s}`, sentP: s => `Radio Tuppen is sending ${s}. Everybody hears the same second.`,
      line: 'Everybody hears the same second. There is no next button. The rooster has it.', odd: '3:12. The rooster is crowing. Sinret has stopped.', play1: s => `Play ${s}`, pause1: s => `Pause ${s}`, master: 'Restored master', orig: 'Original tape', tape: 'Threading the tape', where: s => `${s}: where in the song`, of: (a, b) => `${a} of ${b}`, wait: 'Tuning in.', err: 'No signal, and nothing in the drawer yet. The station carries on without you.', errS: 'Waiting for a signal.', deck: ['Start the tape recorder', 'Stop the tape recorder'], deckT: 'The tape recorder is from 1967. The rooster sits on the reel. He has been asked not to.', tu: 'Listen on TuneIn', tuT: 'It is the same rooster, a little later.' },
    sv: { on: 'Lyssna', off: 'Stäng av', play: 'Spela', pause: 'Pausa', back: 'Till sändningen', close: 'Stäng av radion', bar: 'Radio Tuppen', air: 'I sändning', tapeB: 'Från banden', drawB: 'Ingen signal. Ur lådan', now: 'Nu', next: (s, h) => `Sedan: ${s}, ${h}`, share: 'Dela', sent: s => `Radio Tuppen spelar ${s}. Alla hör samma sekund.`, sentW: 'Radio Tuppen sänder. Alla hör samma sekund.', list: 'På gång', word: w => ({ r: 'Ett ord om Rikko', s: 'Ett ord om Sinret', b: 'Ett ord om lådan', t: 'Ett ord om tuppen', a: 'Reklam', n: 'Nyheter och sport', h: 'Institutet talar', p: 'Någon på tråden', g: 'Rapporter utifrån', j: 'Radio Tuppen', o: 'Något blev kvar', m: 'Ett meddelande', e: 'Mysterium eller myt?' }[w]), soon: s => `Strax: ${s}`, pod: (n, s) => `Mysterium eller myt? ${n}. ${s}`, sentP: s => `Radio Tuppen sänder ${s}. Alla hör samma sekund.`,
      line: 'Alla hör samma sekund. Det finns ingen nästa-knapp. Tuppen har den.', odd: '3:12. Tuppen gal. Sinret har stannat.', play1: s => `Spela ${s}`, pause1: s => `Pausa ${s}`, master: 'Restaurerad master', orig: 'Originalband', tape: 'Bandet läggs på', where: s => `${s}: var i låten`, of: (a, b) => `${a} av ${b}`, wait: 'Söker in stationen.', err: 'Ingen signal, och inget i lådan än. Stationen fortsätter utan dig.', errS: 'Väntar på signal.', deck: ['Starta bandspelaren', 'Stanna bandspelaren'], deckT: 'Bandspelaren är från 1967. Tuppen sitter på rullen. Han har ombetts att låta bli.', tu: 'Lyssna på TuneIn', tuT: 'Det är samma tupp, lite senare.' }
  };
  const CSS = `
.spa{color:#f3eefe;font-family:Jost,system-ui,sans-serif}
.spa p{margin:0;max-width:none}
.spa .hd{display:flex;align-items:center;gap:12px;margin-bottom:12px}
.spa .hd svg{width:64px;height:auto;flex:none;display:block}
.spa .t{font:italic 900 21px/1.1 Montserrat,sans-serif;color:#fff}
.spa .ch{display:inline-flex;align-items:center;gap:7px;margin-top:5px;font-weight:700;font-size:14px;color:#ff9ccf}
.spa .ch::before{content:'';width:9px;height:9px;border-radius:50%;background:#ff2d9c;animation:spa-air 1.6s ease-in-out infinite alternate}
@keyframes spa-air{from{opacity:.25}}
.spa .nw{display:grid;grid-template-columns:84px minmax(0,1fr);gap:14px;align-items:center;padding:10px;border-radius:14px;background:#0d0424;border:1px solid #3a2470}
.spa .cv,.spb .cv{overflow:hidden;background:radial-gradient(circle at 50% 35%,#4a2a92,#170838 75%)}
.spa .cv{width:84px;height:84px;border-radius:11px}
.spa .cv img,.spb .cv img{display:block;width:100%;height:100%;object-fit:cover}
.spa .cv img.bx,.spb .cv img.bx{object-fit:contain;padding:4%}
.spa .s{font-weight:700;font-size:18px;line-height:1.2;overflow-wrap:break-word}
.spa .s.w{font-weight:500;font-size:16px;line-height:1.3}
.spa .s.w.k{font-size:15px;line-height:1.35;color:#e4dcf7}.spa.big .s.w.k{font-size:17px}
.spa .pt,.spa .cp{display:none}.spa.pod .pt,.spa.pod .cp{display:block}
.spa .pt{font-weight:700;font-size:16px;line-height:1.25;color:#ffd23f}.spa .cp{font-size:14px;line-height:1.3;color:#c9bfe6;min-height:1.3em}
.spa.pod .nw{grid-template-columns:64px minmax(0,1fr);align-items:start}.spa.pod .cv{width:64px;height:64px}.spa.pod .s{min-height:8.4em;margin-top:6px;font-weight:500;font-size:16px;line-height:1.4;color:#f3eefe}
.spa.big.pod .nw{grid-template-columns:minmax(0,1fr)}.spa.big.pod .cv{width:100%;height:auto}.spa.big.pod .s{min-height:7em;font-size:18px}.spa.big .pt{font-size:19px}.spa .pg li.w.p{color:#ffd23f}@media(min-width:400px){.spa.pod .s{min-height:7em}.spa.big.pod .s{min-height:5.6em}}
.spa .ln{position:relative;height:4px;border-radius:2px;margin:9px 0 6px;background:#3a2470;overflow:hidden}
.spa .ln i{position:absolute;inset:0;background:linear-gradient(90deg,#ff2d9c,#ffd23f);transform:scaleX(0);transform-origin:0 50%}
.spa .tm{display:flex;justify-content:space-between;gap:10px;font-size:14px;color:#c9bfe6;font-variant-numeric:tabular-nums}
.spa .nx{margin:10px 2px 0;font-size:15px;line-height:1.35;color:#c9bfe6;overflow-wrap:break-word}
.spa .row{display:flex;flex-wrap:wrap;gap:10px;margin:12px 0 10px}
.spa .row button{all:unset;box-sizing:border-box;cursor:pointer;min-height:46px;padding:9px 18px;border-radius:999px;border:2px solid #22e1ff;background:#22104a;color:#f3eefe;font:italic 800 15px Montserrat,sans-serif;text-align:center}
.spa .row .go{flex:1 1 130px;background:#22e1ff;color:#0d0424}.spa.is .row .go{background:#22104a;color:#f3eefe}
.spa .row button:focus-visible,.spb button:focus-visible{outline:3px solid #ffd23f;outline-offset:2px}
.spa .ft{font-size:14px;line-height:1.4;color:#c9bfe6}
.spa .tu{display:flex;flex-wrap:wrap;align-items:center;column-gap:.6em;margin:2px 0 -10px;font-size:14px;line-height:1.4;color:#c9bfe6}.spa .tu a{padding:12px 0;font-weight:700;font-size:15px;color:#22e1ff;text-underline-offset:3px}.spa .tu span{margin:-7px 0 10px}@media(min-width:400px){.spa .tu span{margin:0}}
.spa .tu a:focus-visible{outline:3px solid #ffd23f;outline-offset:-4px;border-radius:8px}
.spa .eq rect{transform-box:fill-box;transform-origin:50% 100%;transform:scaleY(.25)}
.spa.on .eq rect{animation:spa-eq .7s ease-in-out infinite alternate}
.spa.on .eq rect:nth-child(2n){animation-duration:.52s;animation-delay:-.2s}.spa.on .eq rect:nth-child(3n){animation-duration:.86s;animation-delay:-.4s}
@keyframes spa-eq{to{transform:scaleY(1)}}
.spa .pg{margin:18px 0 0;padding:0;list-style:none}.spa h2.pgh{font:italic 800 17px Montserrat,sans-serif;margin:22px 0 0;color:#fff}
.spa .pg li{display:grid;grid-template-columns:62px minmax(0,1fr);gap:8px;padding:9px 0;border-top:1px solid #3a2470;font-size:16px;line-height:1.3}
.spa .pg li b{font-weight:500;color:#22e1ff;font-variant-numeric:tabular-nums}.spa .pg li.w{color:#c9bfe6}
.spa.big .nw{grid-template-columns:minmax(0,1fr);gap:12px;padding:12px}.spa.big .nw .cv{width:100%;height:auto;aspect-ratio:16/9}.spa.big .cv img.bx,.spa.big .cv img.ro{object-fit:contain}
.spa.big .s{font-size:22px}.spa.big .s.w{font-size:19px}.spa.big .hd svg{width:92px}.spa.big .t{font-size:clamp(23px,7vw,30px)}
.spb{position:fixed;z-index:35;left:0;right:0;margin:0 auto;bottom:calc(var(--tabh,0px) + env(safe-area-inset-bottom,0px));width:100%;max-width:560px;box-sizing:border-box;display:flex;align-items:center;gap:6px;height:54px;padding:5px 8px 5px 10px;background:#22104a;border-top:2px solid #22e1ff;color:#f3eefe;font-family:Jost,system-ui,sans-serif}
.spb[hidden]{display:none}
.spb .cv{width:40px;height:40px;border-radius:8px;flex:none}
.spb .tx{flex:1;min-width:0;line-height:1.2}
.spb b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font:italic 800 11.5px Montserrat,sans-serif;letter-spacing:.05em;text-transform:uppercase;color:#22e1ff}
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
.sps .pc{position:relative;width:76px;height:76px;border-radius:11px;overflow:hidden;background:#0d0424}
.sps .pc img{width:100%;height:100%;object-fit:cover;display:block}
.sps .pl{all:unset;box-sizing:border-box;cursor:pointer;position:absolute;inset:8px;border-radius:50%}
.sps .pc span{position:absolute;inset:0;pointer-events:none;display:grid;place-items:center;background:radial-gradient(circle,rgb(13 4 36/.62) 0 24px,rgb(13 4 36/.18) 25px)}
.sps .pc svg{width:28px;height:28px;fill:#fff}
.sps .pl:hover+span,.sps .is .pc span{background:radial-gradient(circle,#dc1482 0 24px,rgb(13 4 36/.18) 25px)}
.sps .pl:focus-visible{outline:3px solid #ffd23f;outline-offset:0}
.sps p{margin:0;max-width:none}
.sps .nm{font-weight:700;font-size:17px;line-height:1.2}
.sps .ti{display:flex;justify-content:space-between;gap:10px;font-size:14px;color:#c9bfe6;font-variant-numeric:tabular-nums}
.sps .ti span:last-child{flex:none}
.sps .sg.bad .ti span:first-child{color:#ffd23f}
.sps .is .rd{cursor:pointer;touch-action:pan-y pinch-zoom}
.sps input{-webkit-appearance:none;appearance:none;display:block;width:100%;height:32px;margin:0 0 -2px;background:none;pointer-events:none;opacity:.55;transition:opacity .25s}
.sps .is input,.sps input:focus-visible{opacity:1}
.sps input:focus-visible{outline:3px solid #ffd23f;outline-offset:2px;border-radius:8px}
.sps input::-webkit-slider-runnable-track{height:32px;background:linear-gradient(90deg,#ff2d9c,#ffd23f) 0 28px/calc(var(--p,0)*1%) 3px no-repeat,repeating-linear-gradient(90deg,#8f84b3 0 7px,transparent 7px 13px) 0 28px/100% 2px no-repeat}
.sps input::-moz-range-track{height:32px;background:repeating-linear-gradient(90deg,#8f84b3 0 7px,transparent 7px 13px) 0 28px/100% 2px no-repeat}
.sps input::-moz-range-progress{height:32px;background:linear-gradient(90deg,#ff2d9c,#ffd23f) 0 28px/100% 3px no-repeat}
.sps input::-webkit-slider-thumb{-webkit-appearance:none;width:28px;height:28px;border:0;border-radius:0;background:var(--roo) center/contain no-repeat}
.sps input::-moz-range-thumb{width:28px;height:28px;border:0;border-radius:0;background:var(--roo) center/contain no-repeat}
.spb .lv{width:auto;padding:0 12px;border:2px solid #ff2d9c;border-radius:999px;height:36px;font:italic 800 12.5px Montserrat,sans-serif;color:#fff}.spb .lv[hidden]{display:none}
@media(prefers-reduced-motion:reduce){.spa .ch::before{animation:none}.spa.on .eq rect,.spb.tuning b::after{animation:none!important;transform:scaleY(.7)}.spk .rl,.spk.on .vu{animation:none}.spk.on .vu{transform:rotate(4deg)}}`;
  const ICON = { play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z"/></svg>', pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5h4.2v14H6zM13.8 5H18v14h-4.2z"/></svg>', close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.4 5 5 6.4 10.6 12 5 17.6 6.4 19l5.6-5.6 5.6 5.6 1.4-1.4-5.6-5.6L19 6.4 17.6 5 12 10.6z"/></svg>' };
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
  let bar = null, t = T.en, sv = false, base = 'media/', roo = '';
  // open: the radio is on. want: it should be heard (false when somebody has paused it). tuning: it wants to, but nothing is heard yet.
  // mode: 'live' is the station, 'tape' is a song picked by hand, 'drawer' is a kept song while the signal is away.
  let mode = 'live', open = false, want = false, ducked = false, failed = false, tuning = false, soft = false, misses = 0, lostAt = 0, retryT = 0, tuneT = 0, stuckT = 0, changeT = 0, run = 0, picked = ALL[0][0], resumeAt = 0, checked = 0, tries = 0, calm = 0;

  // ---- Two players. While one is heard, the other gets the next song ready, so that there is no hole between them.
  let cur = null, spare = null; const mine = m => !!cur && (m === cur.a || m === spare.a);
  const title = f => ALL[num[f]][1], secs = l => String(l).split(':').reduce((a, x) => a * 60 + (+x || 0), 0), mmss = n => `${Math.floor(n / 60)}:${String(Math.floor(n % 60)).padStart(2, '0')}`;
  const wordOf = id => WORDS[id[0]].find(w => w[0] === id)[sv ? 2 : 1], label = it => it.id[0] === 'l' ? t.soon(title(it.id.slice(2, -2))) : t.word(it.id[0]);
  const podOf = id => t.pod(id[1], PODS[id[1] - 1][sv ? 1 : 0]);
  const name = it => it.kind === 'song' ? title(it.id) : it.kind === 'pod' ? podOf(it.id) : it.kind === 'talk' ? label(it) : wordOf(it.id), lines = it => it.kind === 'talk' && said[it.id] ? said[it.id][sv ? 1 : 0] : name(it);
  const file = it => base + (it.kind === 'song' ? it.id : 'air/' + it.id) + '.mp3';
  const long = () => { const a = cur && cur.a; return a && isFinite(a.duration) && a.duration > 1 ? a.duration : secs(ALL[num[picked]][2]); };
  const level = it => even(it.id) * (soft ? 0.55 : 1), here = () => mode === 'live';
  // A phone that does not let a page set the volume simply gets the change at once.
  function fade(d, to, ms, then) {
    clearInterval(d.f); const a = d.a, from = a.volume == null ? 1 : a.volume, n = document.hidden ? 1 : Math.max(1, Math.round(ms / 25)); let k = 0;        // behind a locked screen the clock ticks once a second: no fading there
    const step = () => { k++; try { a.volume = Math.max(0, Math.min(1, from + (to - from) * k / n)); } catch (e) {} if (k >= n) { clearInterval(d.f); if (then) then(); } };
    if (n === 1) step(); else d.f = setInterval(step, 25);
  }
  const mute = d => { clearInterval(d.f); try { d.a.volume = 0; } catch (e) {} }, loaded = a => { try { return a.buffered.length ? a.buffered.end(a.buffered.length - 1) : 0; } catch (e) { return 0; } };
  const has = (a, x) => { try { for (let k = 0; k < a.buffered.length; k++) if (a.buffered.start(k) <= x && a.buffered.end(k) > x + 0.4) return true; } catch (e) {} return false; };

  // ---- What has been heard is kept on the phone, so it is fetched once. Raise the number when a song's file is changed. Songs that have left the air are thrown out.
  const DRAWER = 'sp-air', AV = 1, box = async () => caches.open(DRAWER), key = it => new URL(file(it) + '?a=' + AV, location.href).href;
  let kept = new Set(), getting = null, whole = false;
  function look() {
    return box().then(async c => { const keys = (await c.keys()).map(r => r.url), on = onAir(now()), ok = new Set([...on.map(id => key({ kind: 'song', id })), ...WHO.flatMap(w => WORDS[w].map(x => key({ kind: 'word', id: x[0] }))), ...Object.entries(TALK).flatMap(([d, m]) => Array.from({ length: m }, (_, k) => key({ kind: 'talk', id: d + String(k + 1).padStart(2, '0') }))), ...LEFT.flatMap(f => [...[1, 2, 3].slice(0, links(f)).map(k => `l-${f}-${k}`), `o-${f}-1`, `o-${f}-2`]).map(id => key({ kind: 'talk', id })), ...Array.from({ length: NOTES }, (_, k) => key({ kind: 'talk', id: 'm' + String(k + 1).padStart(2, '0') })), ...Array.from({ length: ANY }, (_, k) => key({ kind: 'talk', id: `o-any-${k + 1}` })), ...PODS.map((_, k) => key({ kind: 'pod', id: 'e' + (k + 1) }))]); kept = new Set(); for (const u of keys) if (ok.has(u)) kept.add(u); else await c.delete(u); }).catch(() => {});
  }
  function keep(it) {
    const k = key(it); if (kept.has(k)) return Promise.resolve(); if (getting) return getting;
    return getting = box().then(async c => { const r = await fetch(file(it)); if (!r.ok) throw 0; const b = await r.blob(); if (b.size < 2e4) throw 0; await c.put(k, new Response(b, { headers: { 'content-type': 'audio/mpeg' } })); kept.add(k); }).catch(() => {}).then(() => { getting = null; });
  }
  async function load(d, it, at) {
    const no = ++d.n; d.it = it; d.ok = false; let u = file(it), own = false;
    if (kept.has(key(it))) try { const r = await (await box()).match(key(it)); if (r) { u = URL.createObjectURL(await r.blob()); own = true; } } catch (e) {}
    if (!own && whole) try { const r = await fetch(u); if (r.ok) { u = URL.createObjectURL(await r.blob()); own = true; } } catch (e) {}
    if (no !== d.n) { if (own) URL.revokeObjectURL(u); return false; }
    if (d.u) URL.revokeObjectURL(d.u); d.u = own ? u : ''; mute(d); d.a.preload = 'auto'; d.a.src = u; d.a.playbackRate = 1;
    const go = () => { if (no !== d.n) return; const x = at(); if (x > 0.05) try { d.a.currentTime = x; } catch (e) {} };
    if (d.a.readyState > 0) go(); else d.a.addEventListener('loadedmetadata', go, { once: true }); d.ok = true; return true;
  }
  function say(on) {
    clearTimeout(tuneT); clearTimeout(stuckT); if (!on) { tuning = false; return; }
    tuneT = setTimeout(() => { if (open && want && !failed) { tuning = true; paint(); } }, 350);         // no message for a wait nobody notices
    const watch = had => { stuckT = setTimeout(() => { if (!open || !want || failed) return; const n = loaded(cur.a); if (n > had) watch(n); else lost(); }, 25e3); }; watch(loaded(cur.a));        // nothing at all for 25 seconds: that is not a slow line, that is no line
  }

  function build() {
    if (bar) return;
    bar = document.createElement('div'); bar.className = 'spb'; bar.hidden = true; bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', t.bar);
    bar.innerHTML = `<i></i><div class="cv"><img alt=""></div><div class="tx"><b></b><span aria-live="polite"></span></div><button type="button" class="lv" data-b="l" data-nosnd aria-label="${t.back}" hidden>LIVE</button><button type="button" data-b="p" data-nosnd></button><button type="button" data-b="x" data-nosnd aria-label="${t.close}">${ICON.close}</button>`;
    const player = () => { const a = document.createElement('audio'), d = { a, it: null, n: 0, u: '', f: 0, ok: false }; a.preload = 'none'; ['preservesPitch', 'webkitPreservesPitch', 'mozPreservesPitch'].forEach(k => { if (k in a) a[k] = false; }); bar.appendChild(a); listen(d); return d; };
    cur = player(); spare = player(); document.body.appendChild(bar);
    bar.querySelector('[data-b="p"]').addEventListener('click', () => { if (want && !failed) pause(); else { misses = lostAt = 0; again(); } });
    bar.querySelector('[data-b="l"]').addEventListener('click', () => { snd('static', 0.4); live(); });
    bar.querySelector('[data-b="x"]').addEventListener('click', stop);
    addEventListener('online', () => { setClock(); if (!open || !want) return; if (mode === 'drawer') { misses = 0; live(); } else if (failed && Date.now() - lostAt < 6e5) { misses = 0; again(); } });       // back by itself, but not an hour later in the middle of a meeting
    // The rooster's tune comes first.
    addEventListener('sp-tune', e => { if (e.detail) { if (open && want && !failed) { ducked = true; clearTimeout(changeT); changeT = 0; cur.a.pause(); } } else if (ducked) { ducked = false; if (open && want) again(); } });
    document.addEventListener('visibilitychange', () => { if (document.hidden || !open || !want || failed || ducked || !here()) return; steady(true); });
  }
  function listen(d) {
    const a = d.a, me = () => d === cur && d.it && d.ok;
    a.addEventListener('ended', () => { if (!me() || !open || !want) return; if (here()) { if (now() >= d.it.end - 1500) change(); else live(); } else { left[d.it.id] = 0; live(); } });
    a.addEventListener('timeupdate', () => { if (!me()) return; if (misses && !tuning && Date.now() - calm > 6000) misses = lostAt = 0; if (!here()) { if (a.currentTime > 0) resumeAt = a.currentTime; } else steady(); line(); walk(); });
    a.addEventListener('playing', () => { if (!me()) return; if (here() && !settle(d)) return; calm = Date.now(); failed = false; say(false); if (a.volume < level(d.it) - 0.01) fade(d, level(d.it), 450); paint(); place(); });
    a.addEventListener('waiting', () => { if (me()) say(true); });
    // Paused by something else: a film, a headphone that was pulled out, the phone itself.
    a.addEventListener('pause', () => { if (me() && !ducked && !a.ended && !a.error && open && want && !failed) { want = false; clearTimeout(changeT); changeT = 0; say(false); } if (d === cur) paint(); });
    a.addEventListener('play', () => { if (d === cur) paint(); });
    a.addEventListener('error', () => { if (!a.getAttribute('src')) return; if (d === cur && open) lost(); else d.ok = false; });
  }
  // An iPhone only lets a player start by itself later if a finger has started it once. Both get their turn with nothing at the first press.
  // The nothing has the same kind of sound as the songs (44.1 kHz, stereo). With another kind the phone may have to open its loudspeaker twice in a second, and then the sound can break off just after it has begun.
  const NOTHING = 'data:audio/wav;base64,UklGRuwNAABXQVZFZm10IBAAAAABAAIARKwAABCxAgAEABAAZGF0YcgNAAAA' + 'A'.repeat(4703) + '=';
  function unlock() { [cur, spare].forEach(d => { if (d.free) return; d.free = true; d.it = null; d.a.src = NOTHING; try { const p = d.a.play(); if (p) p.catch(() => {}); } catch (e) {} }); }

  // ---- The station
  const spot = it => it.from + (now() - it.start) / 1000;
  async function live() {
    build(); const my = ++run; mode = 'live'; open = want = true; ducked = failed = false; tries = 0; joined = 0; clearTimeout(retryT); clearTimeout(changeT); changeT = 0; unlock(); say(true); paint();
    if (askedAt < performance.now() - 18e5) { const first = askedAt < 0, c = setClock(); if (first) await Promise.race([c, new Promise(ok => setTimeout(ok, 1200))]); if (my !== run || !want) return; }
    let it = find(now()); if (it.end - now() < 900) it = find(it.end);                  // almost over: begin with the next one
    if (navigator.onLine === false && !kept.has(key(it))) { drawer(); return; }
    const same = d => d.ok && d.it && d.it.start === it.start && !d.a.error && d.a.readyState > 0;
    if (same(cur)) { quiet(spare); mute(cur); try { cur.a.currentTime = Math.max(it.from, spot(it) + 0.05); } catch (e) {} }
    else if (same(spare)) { const x = cur; cur = spare; spare = x; quiet(spare); mute(cur); try { cur.a.currentTime = Math.max(it.from, spot(it) + 0.05); } catch (e) {} }
    else { quiet(spare); if (!await load(cur, it, () => Math.max(it.from, spot(it) + (cur.u ? 0.05 : 0.4)))) return; if (my !== run || !want) return; }
    session(); go(cur); paint();
  }
  const quiet = d => { d.n++; d.ok = false; d.it = null; clearInterval(d.f); d.a.pause(); };
  function go(d) { const p = d.a.play(); if (p) p.catch(e => { if (d !== cur || !e || e.name !== 'NotAllowedError') return; want = false; say(false); paint(); }); }       // a file that will not load reports itself through 'error'
  // Right after the start it is moved to the right place, while it is still silent. Then it is let in.
  function settle(d) { const off = spot(d.it) - d.a.currentTime; if (Math.abs(off) < 0.25 || off < 0 && off > -1 && now() < d.it.start + 1000 || tries >= 4 || d.a.volume > 0.01 && tries) return true; tries++; try { d.a.currentTime = Math.max(d.it.from, spot(d.it) + (has(d.a, spot(d.it)) ? 0.06 : 0.3 * tries)); } catch (e) { return true; } return false; }
  // Kept in step. A little behind or ahead: half a per cent faster or slower, which nobody can hear. Far off, after a lost signal or a sleeping phone: straight to where the station is.
  function steady(hard) {
    const d = cur, it = d.it, n = now(); if (!it || !want || ducked) return;
    if (n > it.end + 1200 || n < it.start - 1200) { live(); return; }                  // the phone has slept, or its clock has been put right
    const rest = it.end - n; if (!changeT && rest < 1500) changeT = setTimeout(change, Math.max(0, rest));
    if (n - it.start > 1000 && (n - joined > 12000 || rest < 45000 || kept.has(key(find(it.end))))) ready(find(it.end));
    if (!hard && n - checked < 1500 || d.a.seeking || tuning || d.a.paused) return; checked = n;
    const off = spot(it) - d.a.currentTime; if (Math.abs(off) > 2.5) { if (rest < 3000) return; tries = 0; mute(d); try { d.a.currentTime = spot(it) + 0.1; } catch (e) {} return; }
    const r = Math.abs(off) > 0.12 ? (off > 0 ? 1.005 : 0.995) : Math.abs(off) < 0.04 || (off > 0) !== (d.a.playbackRate > 1) ? 1 : d.a.playbackRate; if (d.a.playbackRate !== r) d.a.playbackRate = r;
  }
  let joined = 0;
  function ready(it) { if (spare.it && spare.it.start === it.start && (spare.ok || spare.busy)) return; if (spare.it && !spare.a.paused) return; const d = spare; d.it = it; d.busy = true; keep(it).then(() => { d.busy = false; if (d !== spare || d.it !== it || !open || !here()) return; load(d, it, () => it.from); }); }
  // From one to the next. The old one is left to ring out by itself.
  function change() {
    clearTimeout(changeT); changeT = 0; if (!open || !want || ducked || !here()) return; const it = find(now() + 60);
    if (!spare.ok || !spare.it || spare.it.start !== it.start || spare.a.readyState < 2 || spare.a.error) { if (cur.it && cur.it.start === it.start) return; live(); return; }
    const old = cur; cur = spare; spare = old; run++; tries = 9; checked = now(); joined = 0; clearInterval(cur.f); try { cur.a.volume = level(it); } catch (e) {}
    const p = cur.a.play(); if (p) p.catch(() => { if (cur.it === it && open && want) { const x = cur; cur = spare; spare = x; live(); } });          // some phones only let the first player go on behind a locked screen
    fade(old, 0, 1400, () => { if (old === spare) quiet(old); }); session(); paint();
  }

  // ---- A song picked by hand. Half-heard songs carry on where they were left.
  function leave() { if (mode !== 'live' && cur && cur.it) left[cur.it.id] = resumeAt > 5 && !cur.a.ended ? resumeAt : 0; }
  async function tape(f, at, how) {
    build(); leave(); const my = ++run, it = { kind: 'song', id: f, from: 0 }; mode = how || 'tape'; picked = f; open = want = true; ducked = failed = false; clearTimeout(retryT); clearTimeout(changeT); changeT = 0; unlock(); resumeAt = at || 0; left[f] = 0; say(true); paint();
    quiet(spare); if (!await load(cur, it, () => resumeAt) || my !== run || !want) return; session(); go(cur); paint();
  }
  const isOn = f => open && !here() && picked === f;
  function pick(f) {
    if (!(f in num)) return;
    if (isOn(f) && !failed) { if (!want) again(); return; }
    tape(f, left[f] || 0);
  }
  // The line under a song. It moves the song that is picked, and says where another one will begin. It starts nothing.
  function jump(o, n) { if (isOn(o.f)) seek(n); else left[o.f] = Math.max(0, Math.min(o.n - 1, n)); walk(); }
  // A finger on the line. The page may still be scrolled from there, so nothing happens until it is a tap (the browser gives no click after a scroll) or is drawn sideways.
  function finger(o) {
    let from = null, drew = false, at = 0; const el = o.r.parentNode, where = e => { const b = el.getBoundingClientRect(); return Math.round(Math.max(0, Math.min(1, (e.clientX - b.left - 14) / (b.width - 28))) * o.r.max); };
    const drop = () => { from = null; if (o.drag != null) { o.drag = null; walk(); } };
    el.addEventListener('pointerdown', e => { drew = false; from = isOn(o.f) && e.isPrimary && !e.button ? e : null; });
    el.addEventListener('pointermove', e => {
      if (!from || e.pointerId !== from.pointerId) return; const x = Math.abs(e.clientX - from.clientX), y = Math.abs(e.clientY - from.clientY);
      if (o.drag == null) { if (x < (e.pointerType === 'mouse' ? 3 : 12) || x < 2 * y) return; try { el.setPointerCapture(e.pointerId); } catch (x) {} }
      o.drag = where(e); walk();
    });
    el.addEventListener('pointerup', () => { const n = o.drag; if (n != null) { drew = true; at = Date.now(); } drop(); if (n != null && isOn(o.f)) jump(o, n); });
    el.addEventListener('pointercancel', drop); el.addEventListener('lostpointercapture', drop);
    el.addEventListener('click', e => { if (drew && Date.now() - at < 400) { drew = false; return; } if (isOn(o.f)) jump(o, where(e)); });
  }
  function seek(n) { if (here() || !cur) return; n = Math.max(0, Math.min(long() - 1, n)); resumeAt = n; if (cur.a.readyState > 0) try { cur.a.currentTime = n; } catch (e) {} walk(); place(); }
  // The signal is away and this song has not been kept. Then one is played that has.
  function drawer() { const all = onAir(now()).filter(f => kept.has(key({ kind: 'song', id: f }))), other = all.filter(f => f !== picked), f = (other.length ? other : all)[Math.floor(Math.random() * (other.length || all.length))]; if (f) tape(f, 0, 'drawer'); else { misses = 9; lost(); } }
  function again() {
    if (here() || !cur || !cur.it) { live(); return; }
    if (cur.a.error || failed) { tape(picked, resumeAt, mode); return; } want = true; ducked = failed = false; say(true); session(); go(cur); fade(cur, level(cur.it), 300); paint();
  }
  // Nothing came, or the phone's sound broke off. A few new tries, from the second one on the other player, then the drawer, and otherwise wait for the signal. The tries are counted until it has been heard for six seconds, so that it cannot stutter for ever.
  function lost() {
    say(false); misses++; clearTimeout(retryT); if (!want) return;
    if (navigator.onLine !== false && misses < 4) { retryT = setTimeout(() => { if (!open || !want) return; if (here() && misses > 1) { const x = cur; cur = spare; spare = x; } again(); }, 700 * misses); if (!here()) failed = true; return; }
    if (here() && misses < 9) { misses = 9; drawer(); return; }
    if (!failed) lostAt = lostAt || Date.now(); failed = true; paint(); retryT = setTimeout(() => { if (open && failed && want && Date.now() - lostAt < 6e5) { misses = 0; mode = mode === 'drawer' ? 'live' : mode; again(); } }, 2e4);
  }
  function halt(then) { clearTimeout(retryT); clearTimeout(changeT); changeT = 0; run++; say(false); quiet(spare); const d = cur; fade(d, 0, 160, () => { if (d === cur && !want) { d.a.pause(); then && then(d); paint(); } }); paint(); }
  function pause() { if (!bar) return; want = ducked = silenced = false; halt(); }
  function stop() {
    if (!bar) return; leave(); open = want = ducked = failed = silenced = false; mode = 'live'; misses = lostAt = 0;
    halt(d => { d.n++; d.ok = false; d.it = null; d.a.removeAttribute('src'); d.a.load(); });
    if (navigator.mediaSession) try { navigator.mediaSession.playbackState = 'none'; } catch (e) {}
    const c = [...cards][0]; if (c) { const b = c.e.querySelector('.go'); if (b && b.offsetParent) b.focus({ preventScroll: true }); }
  }

  // The buttons on a phone's lock screen, a watch or a pair of headphones. The station can be paused, not skipped.
  function session() {
    const m = navigator.mediaSession, it = cur && cur.it; if (!m || !it) return; joined = joined || now(); const at = here();
    const h = (n, f) => { try { m.setActionHandler(n, f); } catch (e) {} };
    h('play', () => again()); h('pause', pause); h('stop', stop); h('nexttrack', at ? null : () => live()); h('previoustrack', at ? null : () => seek(0)); h('seekto', at ? null : e => { if (e && e.seekTime >= 0) seek(e.seekTime); });
    if (window.MediaMetadata) try { m.metadata = new MediaMetadata({ title: name(it), artist: 'Silver Penis', album: 'Radio Tuppen', artwork: [pic(it) ? { src: new URL(base + pic(it) + '.jpg', location.href).href, sizes: '960x540', type: 'image/jpeg' } : { src: new URL(base + '../app/icons/icon-512.png', location.href).href, sizes: '512x512', type: 'image/png' }] }); } catch (e) {}
  }
  // How far it has come, for the line on the lock screen.
  function place() { const m = navigator.mediaSession, it = cur && cur.it; if (!m || !m.setPositionState || !it) return; const all = here() ? (it.end - it.start) / 1000 : long(), p = here() ? (now() - it.start) / 1000 : resumeAt; try { m.setPositionState({ duration: all, playbackRate: 1, position: Math.max(0, Math.min(all, p)) }); } catch (e) {} }

  // ---- What is seen
  const PIC = { r: ['../app/img/band/rikko-mini.webp', 'bx'], s: ['../app/img/band/sinret-mini.webp', 'bx'], b: ['../app/img/band/box.webp', 'bx'], t: ['', 'ro'] };
  const pic = it => it.kind === 'song' ? it.id : it.kind === 'pod' ? 'mystery' : /^[lo]-(?!any)/.test(it.id) ? it.id.slice(2, -2) : '';          // whose picture is shown
  const face = id => id[0] in PIC ? id[0] : WHO[(id.charCodeAt(0) + (parseInt(id.replace(/\D+/g, ''), 10) || 0)) % 4];         // the four take turns in the picture when somebody else talks
  function cover(img, it) { const s = pic(it), p = s ? null : PIC[face(it.id)], [src, c] = s ? [base + s + '.jpg', ''] : [p[0] ? base + p[0] : roo || base + 'rooster.png', p[1]]; if (img.dataset.s !== src) { img.dataset.s = src; img.className = c; img.src = src; } }
  const put = (e, x) => { if (e.textContent !== x) e.textContent = x; }, hm = ms => new Date(ms - skew - shift).toLocaleTimeString(sv ? 'sv-SE' : 'en-AU', { hour: 'numeric', minute: '2-digit' });
  let sthlm = null; try { sthlm = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Stockholm', hour: 'numeric', minute: '2-digit', hour12: false }); } catch (e) {}
  const odd = () => !!sthlm && /^(0?3|15):12$/.test(sthlm.format(now()));                  // he crows at 3:12, Swedish time, twice a day
  let wasOdd = null, tickT = 0;
  // Once a second, but only while somebody is looking. The station goes on by itself.
  function tick() {
    const moved = Date.now() - performance.now(); if (Math.abs(moved - drift) > 1500) { drift = moved; setClock(); }
    const o = odd(); if (o && wasOdd === false && heard() && here()) snd('crow'); wasOdd = o;
    if (!cards.size || document.hidden) return; const n = now(), it = find(n), len = (it.end - it.start) / 1000, at = Math.min(len, (n - it.start) / 1000);
    cards.forEach(c => {
      if (c.it !== it.start) {
        c.it = it.start; cover(c.q('.cv img'), it); const s = c.q('.s'); s.classList.toggle('w', it.kind !== 'song'); s.classList.toggle('k', it.kind === 'talk'); put(s, lines(it)); const pod = it.kind === 'pod'; c.e.classList.toggle('pod', pod); put(c.q('.pt'), pod ? podOf(it.id) : ''); if (pod) script(it.id);
        let x = find(it.end); while (x.kind !== 'song') x = find(x.end); put(c.q('.nx'), t.next(title(x.id), hm(x.start)));
        if (c.big) { const l = c.q('.pg'); l.textContent = ''; let y = find(it.end); for (let k = 0; k < 10; k++) { while (/^[ljo]/.test(y.id) && y.kind === 'talk') y = find(y.end); const li = document.createElement('li'), b = document.createElement('b'), w = document.createElement('span'); if (y.kind !== 'song') li.className = y.kind === 'pod' ? 'w p' : 'w'; b.textContent = hm(y.start); w.textContent = y.kind === 'song' ? title(y.id) : y.kind === 'pod' ? podOf(y.id) : t.word(y.id[0]); li.append(b, w); l.appendChild(li); y = find(y.end); } }
      }
      if (it.kind === 'pod') { const w = scripts[it.id], l = w && w.l, i = l ? last(l, at) : -1, h = w && w.c ? w.c[Math.max(0, last(w.c, at))] : null; put(c.q('.s'), i < 0 || at - l[i][0] > 14 ? '' : l[i][sv ? 2 : 1]); put(c.q('.cp'), h ? h[sv ? 2 : 1] : ''); }
      c.q('.ln i').style.transform = `scaleX(${(at / len).toFixed(4)})`; put(c.q('.tm').firstChild, mmss(at)); put(c.q('.tm').lastChild, mmss(len)); put(c.q('.ft'), failed && open ? t.err : o ? t.odd : t.line);
    });
  }
  const heard = () => open && want && !failed && !ducked && !tuning && !!cur && !cur.a.paused;
  function line() { const d = cur, it = d.it; if (it) bar.querySelector('i').style.transform = `scaleX(${Math.max(0, Math.min(1, here() ? (now() - it.start) / (it.end - it.start) : d.a.currentTime / long()))})`; }
  function paint() {
    const going = open && want && !failed && !ducked, hears = heard(), it = open && cur && cur.it ? cur.it : find(now());
    if (bar) {
      bar.hidden = !open; bar.classList.toggle('tuning', going && tuning); document.documentElement.style.setProperty('--radio', open ? '56px' : '0px');
      const p = bar.querySelector('[data-b="p"]'), ic = going ? 'pause' : 'play', lab = going ? t.pause : here() ? t.back : t.play; if (p.dataset.ic !== ic) { p.dataset.ic = ic; p.innerHTML = ICON[ic]; } p.setAttribute('aria-label', lab);
      bar.querySelector('.lv').hidden = here(); put(bar.querySelector('b'), here() ? t.bar : mode === 'tape' ? t.tapeB : t.drawB);
      put(bar.querySelector('span'), failed ? t.errS : going && tuning ? t.wait : !want && here() ? t.back : name(it)); if (open) cover(bar.querySelector('img'), it);
      if (open && navigator.mediaSession) try { navigator.mediaSession.playbackState = going ? 'playing' : 'paused'; } catch (x) {}
    }
    const st = open && here(); cards.forEach(c => { c.e.classList.toggle('on', hears && here()); c.e.classList.toggle('is', st && want); put(c.q('.go'), st && want ? t.off : open ? t.back : t.on); });
    decks.forEach(d => { d.classList.toggle('on', hears); d.querySelector('button').setAttribute('aria-label', t.deck[going ? 1 : 0]); });
    rows.forEach(o => {
      const is = open && !here() && picked === o.f, on = is && going, lab = on ? t.pause1(o.s) : t.play1(o.s), ic = on ? 'pause' : 'play';
      o.e.classList.toggle('is', is); o.e.classList.toggle('bad', is && failed); if (o.ic !== ic) { o.ic = ic; o.b.setAttribute('aria-label', lab); o.i.innerHTML = ICON[ic]; }
      const m = is && failed ? t.errS : on && tuning ? t.tape : t[o.m]; if (o.k.textContent !== m) o.k.textContent = m;
    });
    walk(); tick();
  }
  // The rooster on each line shows how far the song has come.
  function walk() {
    rows.forEach(o => {
      const is = open && !here() && picked === o.f, n = o.drag != null ? o.drag : is ? resumeAt : left[o.f] || 0, all = is ? long() : o.n, v = Math.round(n);
      if (o.v === v && o.all === all && o.is === is) return; o.v = v; o.all = all; o.is = is;
      o.r.max = Math.floor(all); o.r.value = v; o.r.style.setProperty('--p', (100 * Math.min(1, n / all)).toFixed(2)); o.r.setAttribute('aria-valuetext', t.of(mmss(n), mmss(all)));
      o.t.textContent = is || n ? `${mmss(n)} / ${mmss(all)}` : o.l;
    });
  }
  function set(opt) { opt = opt || {}; sv = !!opt.sv; t = T[sv ? 'sv' : 'en']; base = opt.base || base; if (!document.getElementById('spa-css')) { const s = document.createElement('style'); s.id = 'spa-css'; s.textContent = CSS; document.head.appendChild(s); } return opt; }
  function deck(el, opt) {
    if (!el) return; opt = set(opt);
    el.classList.add('spk'); el.innerHTML = `<div>${DECK(new URL(opt.img || base + 'rooster.png', location.href).href)}<button type="button" data-nosnd aria-label="${t.deck[0]}"></button></div><p>${t.deckT}</p>`;
    el.querySelector('button').addEventListener('click', () => { if (open && want && !failed) pause(); else { misses = lostAt = 0; if (open) again(); else if (rows.length) pick(rows[0].f); else live(); } });
    decks.push(el); paint();
  }
  function songs(el, list, opt) {
    if (!el) return; opt = set(opt);
    el.classList.add('sps'); el.style.setProperty('--roo', `url("${new URL(opt.img || base + 'rooster.png', location.href).href}")`); el.textContent = '';
    list.forEach(([f, name, len, orig]) => {
      if (!(f in num)) { num[f] = ALL.length; ALL.push([f, name, len]); }                 // on the page but not at the station: it can still be picked
      const e = document.createElement('div'); e.className = 'sg';
      e.innerHTML = `<div class="pc"><img alt="" loading="lazy" width="76" height="76"><button type="button" class="pl" data-nosnd></button><span></span></div><div><p class="nm"></p><p class="ti"><span></span><span></span></p><div class="rd"><input type="range" min="0" step="1" value="0"></div></div>`;
      const q = x => e.querySelector(x), o = { f, s: name, l: len, n: secs(len) || 1, e, b: q('.pl'), i: q('.pc span'), k: q('.ti').firstChild, t: q('.ti').lastChild, r: q('input'), m: orig ? 'orig' : 'master' };
      q('img').src = base + f + '.jpg'; q('.nm').textContent = name; o.t.textContent = len; o.r.setAttribute('aria-label', t.where(name));
      o.b.addEventListener('click', () => { if (isOn(f) && want && !failed) pause(); else { misses = lostAt = 0; pick(f); } });
      o.r.addEventListener('input', () => { o.drag = +o.r.value; walk(); }); o.r.addEventListener('change', () => { const n = o.drag != null ? o.drag : +o.r.value; o.drag = null; jump(o, n); }); finger(o);
      rows.push(o); el.appendChild(e);
    });
    paint();
  }
  const toggle = () => { if (open && here() && want) { stop(); return; } misses = lostAt = 0; if (!open) snd('static', 0.5); live(); };
  function mount(el, opt) {
    if (!el) return; opt = set(opt); roo = opt.img || roo; const big = !!opt.big;
    el.classList.add('spa'); if (big) el.classList.add('big');
    el.innerHTML = `<div class="hd">${SET}<div><p class="t">${t.bar}</p><p class="ch">${t.air}</p></div></div><div class="nw"><div class="cv"><img alt=""></div><div><p class="pt"></p><p class="cp"></p><p class="s"></p><div class="ln"><i></i></div><p class="tm"><span></span><span></span></p></div></div><p class="nx"></p><div class="row"><button type="button" class="go" data-nosnd>${t.on}</button><button type="button" class="sh">${t.share}</button></div><p class="ft">${t.line}</p>${TUNEIN ? `<p class="tu"><a href="${TUNEIN}" target="_blank" rel="noopener">${t.tu}</a> <span>${t.tuT}</span></p>` : ''}${big ? `<h2 class="pgh">${t.list}</h2><ol class="pg"></ol>` : ''}`;
    const c = { e: el, big, it: 0, q: s => el.querySelector(s) };
    c.q('.go').addEventListener('click', toggle); c.q('.sh').addEventListener('click', e => { if (!window.SPShare) return; const it = find(now()); SPShare.send(it.kind === 'song' ? t.sent(title(it.id)) : it.kind === 'pod' ? t.sentP(podOf(it.id)) : t.sentW, SPShare.link(opt.link || 'app/?go=radio', sv), { sv, btn: e.currentTarget }); });
    if (TUNEIN) c.q('.tu a').addEventListener('click', () => hush(null));                 // the same rooster twice, a little apart, is one too many
    cards.add(c); if (!tickT) { tickT = setInterval(tick, 1000); document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); }); look(); setTimeout(setClock, 1500); } words(); paint();
  }
  // One thing at a time. The radio is stopped for good when something else starts: it does not come back in the middle of a film.
  function rest() { if (!bar || !open || !(want || ducked)) return; ducked = want = false; clearTimeout(retryT); clearTimeout(changeT); changeT = 0; run++; say(false); quiet(spare); clearInterval(cur.f); cur.a.pause(); paint(); }
  let silenced = false;                                                                 // the speaker button is what made it quiet
  function sound(v) { if (!v) { silenced = open && (want || ducked); rest(); return; } const was = silenced; silenced = false; if (was && open && !want) { misses = lostAt = 0; again(); } }
  function hush(keep) {
    document.querySelectorAll('audio,video').forEach(m => { if (m !== keep && !mine(m)) m.pause(); }); if (!mine(keep)) { silenced = false; rest(); }
    try { window.dispatchEvent(new CustomEvent('sp-quiet', { detail: keep || null })); } catch (e) {}
  }
  document.addEventListener('play', e => hush(e.target), true);
  window.SPRadio = { mount, songs, deck, toggle, hush: () => hush(null), sound, soft(v) { soft = !!v; if (cur && cur.it && open && want) fade(cur, level(cur.it), 500); }, get on() { return open && want && !failed; },
    // For the tests and the try-out page.
    _: { set whole(v) { whole = v; }, ALL, CUE, LUFS, WORDS, WORD, SHOW, TALK, LONG, LINKED, FIRST, CAST, PODS, POD, NOTES, NOTE, ANY, LEAVE, LEFT, links, stops, weave, eras, find, real, EVE, TILL, PREMIERE, part, title, now, setClock, move(ms) { shift += ms; }, get skew() { return skew; }, get kept() { return kept.size; }, get state() { return { mode, open, want, failed, tuning, id: cur && cur.it && cur.it.id, off: cur && cur.it && here() ? spot(cur.it) - cur.a.currentTime : null, rate: cur && cur.a.playbackRate, vol: cur && cur.a.volume, paused: !cur || cur.a.paused, next: spare && spare.ok && spare.it && spare.it.id }; } } };
})();
