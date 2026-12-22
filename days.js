/* The Institute's calendar: name days, red days, flag days and the days that matter. Only facts and sums, nothing is drawn here.
   Shared by the website and the app. Checked by tests/days-test.js.
   SPDays.info(date)      { key, wd, d, m, y, week, red, flag, names: [..], days: [{ id, en: [title, line], sv: [title, line] }] }
   SPDays.nameDay(name)   { how: 'exact' | 'spelling' | 'issued', name, m, d }  every name in the world gets one
   SPDays.easter(y), SPDays.midsummer(y), SPDays.week(date), SPDays.ymd(date)
   Name days: the list in force since 2022 (627 names, Institutet för språk och folkminnen), compared day by day in two independent copies. */
(function () {
  const NAMES = [
    '|Svea|Alfred,Alfrida|Rut|Hanna,Hannele|Kasper,Melker,Baltsar|August,Augusta|Erland|Gunnar,Gunder|Sigurd,Sigbritt|Jan,Jannike|Frideborg,Fridolf|Knut|Felix,Felicia|Laura,Lorentz|Hjalmar,Helmer|Anton,Tony|Hilda,Hildur|Henrik,Henry|Fabian,Sebastian|Agnes,Agneta|Vincent,Viktor|Frej,Freja|Erika|Paul,Pål|Bodil,Boel|Göte,Göta|Karl,Karla|Diana|Gunilla,Gunhild|Ivar,Joar',
    'Max,Maximilian||Disa,Hjördis|Ansgar,Anselm|Agata,Agda|Dorotea,Doris|Rikard,Dick|Berta,Bert|Fanny,Franciska|Iris|Yngve,Inge|Evelina,Evy|Agne,Ove|Valentin|Sigfrid|Julia,Julius|Alexandra,Sandra|Frida,Fritiof|Gabriella,Ella|Vivianne|Hilding|Pia|Torsten,Torun|Mattias,Mats|Sigvard,Sivert|Torgny,Torkel|Lage|Maria,Maja|',
    'Albin,Elvira|Ernst,Erna|Gunborg,Gunvor|Adrian,Adriana|Tora,Tove|Ebba,Ebbe|Camilla|Siv,Saga|Torbjörn,Torleif|Edla,Ada|Edvin,Egon|Viktoria,Regina|Greger|Matilda,Maud|Kristoffer,Christel|Herbert,Gilbert|Gertrud|Edvard,Edmund|Josef,Josefina|Joakim,Kim|Bengt|Kennet,Kent|Gerda,Gerd|Gabriel,Rafael||Emanuel|Rudolf,Ralf|Malkolm,Morgan|Jonas,Jens|Holger,Holmfrid|Ester,Noa',
    'Harald,Hervor|Gudmund,Ingemund|Ferdinand,Nanna|Marianne,Marlene|Irene,Irja|Vilhelm,William|Irma,Irmelin|Nadja,Tanja|Otto,Ottilia|Ingvar,Ingvor|Ulf,Ylva|Liv|Artur,Douglas|Tiburtius|Olivia,Oliver|Patrik,Patricia|Elias,Elis|Valdemar,Volmar|Olaus,Ola|Amalia,Amelie|Anneli,Annika|Allan,Glenn|Georg,Göran|Vega|Markus|Teresia,Terese|Engelbrekt|Ture,Tyra|Tyko|Mariana',
    'Valborg|Filip,Filippa|John,Jane|Monika,Mona|Gotthard,Erhard|Marit,Rita|Carina,Carita|Åke|Reidar,Reidun|Esbjörn,Styrbjörn|Märta,Märit|Charlotta,Lotta|Linnea,Linn|Halvard,Halvar|Sofia,Sonja|Ronald,Ronny|Rebecka,Ruben|Erik|Maj,Majken|Karolina,Carola|Konstantin,Conny|Hemming,Henning|Desideria,Desirée|Ivan,Vanja|Urban|Vilhelmina,Vilma|Beda,Blenda|Ingeborg,Borghild|Yvonne,Jeanette|Vera,Veronika|Petronella,Pernilla',
    'Gun,Gunnel|Rutger,Roger|Ingemar,Gudmar|Solbritt,Solveig|Bo|Gustav,Gösta|Robert,Robin|Eivor,Majvor|Börje,Birger|Svante,Boris|Bertil,Berthold|Eskil|Aina,Aino|Håkan,Hakon|Margit,Margot|Axel,Axelina|Torborg,Torvald|Björn,Bjarne|Germund,Görel|Linda|Alf,Alvar|Paulina,Paula|Adolf,Alice||David,Salomon|Rakel,Lea|Selma,Fingal|Leo|Peter,Petra|Elof,Leif',
    'Aron,Mirjam|Rosa,Rosita|Aurora|Ulrika,Ulla|Laila,Ritva|Esaias,Jessika|Klas|Kjell|Jörgen,Örjan|André,Andrea|Eleonora,Ellinor|Herman,Hermine|Joel,Judit|Folke|Ragnhild,Ragnvald|Reinhold,Reine|Bruno|Fredrik,Fritz|Sara|Margareta,Greta|Johanna|Magdalena,Madeleine|Emma,Emmy|Kristina,Kerstin|Jakob|Jesper,Jasmine|Marta|Botvid,Seved|Olof,Olle|Algot|Helena,Elin',
    'Per|Karin,Kajsa|Tage|Arne,Arnold|Ulrik,Alrik|Alfons,Inez|Dennis,Denise|Silvia,Sylvia|Roland|Lars|Susanna|Klara|Kaj|Uno|Stella,Estelle|Brynolf|Verner,Valter|Ellen,Lena|Magnus,Måns|Bernhard,Bernt|Jon,Jonna|Henrietta,Henrika|Signe,Signhild|Bartolomeus|Lovisa,Louise|Östen|Rolf,Raoul|Fatima,Leila|Hans,Hampus|Albert,Albertina|Arvid,Vidar',
    'Samuel,Sam|Justus,Justina|Alfhild,Alva|Gisela|Adela,Heidi|Lilian,Lilly|Kevin,Roy|Alma,Hulda|Anita,Annette|Tord,Turid|Dagny,Helny|Åsa,Åslög|Sture|Ida,Ronja|Sigrid,Siri|Dag,Daga|Hildegard,Magnhild|Orvar|Fredrika|Elise,Lisa|Matteus|Maurits,Moritz|Tekla,Tea|Gerhard,Gert|Tryggve|Enar,Einar|Dagmar,Rigmor|Lennart,Leonard|Mikael,Mikaela|Helge',
    'Ragnar,Ragna|Ludvig,Love|Evald,Osvald|Frans,Frank|Bror|Jenny,Jennifer|Birgitta,Britta|Nils|Ingrid,Inger|Harry,Harriet|Erling,Jarl|Valfrid,Manfred|Berit,Birgit|Stellan|Hedvig,Hillevi|Finn|Antonia,Toini|Lukas|Tore,Tor|Sibylla|Ursula,Yrsa|Marika,Marita|Severin,Sören|Evert,Eilert|Inga,Ingalill|Amanda,Rasmus|Sabina|Simon,Simone|Viola|Elsa,Isabella|Edit,Edgar',
    '|Tobias,Tim|Hubert,Hugo|Sverker|Eugen,Eugenia|Gustav Adolf|Ingegerd,Ingela|Vendela|Teodor,Teodora|Martin,Martina|Mårten|Konrad,Kurt|Kristian,Krister|Emil,Emilia|Leopold|Vibeke,Viveka|Naemi,Naima|Lillemor,Moa|Elisabet,Lisbet|Pontus,Marina|Helga,Olga|Cecilia,Sissela|Klemens|Gudrun,Rune|Katarina,Katja|Linus|Astrid,Asta|Malte|Sune|Andreas,Anders',
    'Oskar,Ossian|Beata,Beatrice|Lydia,Cornelia|Barbara,Barbro|Sven|Nikolaus,Niklas|Angela,Angelika|Virginia|Anna|Malin,Malena|Daniel,Daniela|Alexander,Alexis|Lucia|Sten,Sixten|Gottfrid|Assar|Stig|Abraham|Isak|Israel,Moses|Tomas|Natanael,Jonatan|Adam|Eva||Stefan,Staffan|Johannes,Johan|Benjamin|Natalia,Natalie|Abel,Set|Sylvester'
  ];
  const pad = n => String(n).padStart(2, '0');
  const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const at = (y, m, d) => new Date(y, m - 1, d);
  const plus = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const same = (a, b) => ymd(a) === ymd(b);
  // Easter Day (Gregorian calendar, the anonymous algorithm).
  function easter(y) {
    const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = b >> 2, e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3),
      h = (19 * a + b - d - g + 15) % 30, i = c >> 2, k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114;
    return at(y, Math.floor(n / 31), (n % 31) + 1);
  }
  // The nth given weekday of a month (0 = Sunday); n = -1 is the last one.
  function nth(y, m, wd, n) {
    if (n < 0) { let d = at(y, m + 1, 0); while (d.getDay() !== wd) d = plus(d, -1); return d; }
    let d = at(y, m, 1); while (d.getDay() !== wd) d = plus(d, 1); return plus(d, 7 * (n - 1));
  }
  const from = (y, m, d, wd) => { let x = at(y, m, d); while (x.getDay() !== wd) x = plus(x, 1); return x; };
  const midsummer = y => from(y, 6, 19, 5);                 // Midsummer Eve: the Friday between 19 and 25 June
  // ISO week, the way Swedes count: Monday first, and week 1 is the one with 4 January in it.
  function week(d) {
    const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())), n = t.getUTCDay() || 7;
    t.setUTCDate(t.getUTCDate() + 4 - n);
    return Math.ceil(((t - Date.UTC(t.getUTCFullYear(), 0, 1)) / 864e5 + 1) / 7);
  }

  // Every special day of one year: [date, id, { red, flag }, [en title, en line], [sv title, sv line]]
  const memo = {};
  function year(y) {
    if (memo[y]) return memo[y];
    const E = easter(y), M = midsummer(y), A1 = from(y, 11, 27, 0), R = { red: 1 }, F = { flag: 1 }, RF = { red: 1, flag: 1 };
    const out = [];
    const add = (d, id, k, en, sv) => out.push({ key: ymd(d), id, red: !!(k && k.red), flag: !!(k && k.flag), en, sv });
    // Moving days first, so that they win over fixed ones on the same date.
    add(plus(E, -47), 'semla', 0, ['Fat Tuesday', 'Everyone in Sweden eats a semla: a cream bun with a lid. The lid is loose. The Institute has offered to help.'], ['Fettisdagen', 'Hela landet äter semla. Locket sitter löst. Institutet har erbjudit sin hjälp.']);
    add(plus(E, -3), 'skartorsdag', 0, ['Maundy Thursday', 'Children dress as witches and collect sweets. The real ones fly to Blåkulla. Hold on to your box.'], ['Skärtorsdagen', 'Häxorna flyger till Blåkulla. Håll i lådan.']);
    add(plus(E, -2), 'langfredag', R, ['Good Friday', 'In Swedish it is called Long Friday. It is.'], ['Långfredagen', 'Den är det.']);
    add(plus(E, -1), 'paskafton', 0, ['Easter Eve', 'Eggs, herring, and feathers tied to twigs. The rooster would like a word about the eggs.'], ['Påskafton', 'Ägg, sill och fjädrar i ris. Tuppen vill prata om äggen.']);
    add(E, 'pask', RF, ['Easter Day', 'A chrome egg is not for eating. It is not a lamp either.'], ['Påskdagen', 'Ett kromägg ska inte ätas. Det är inte heller en lampa.']);
    add(plus(E, 1), 'annandagpask', R, ['Easter Monday', 'A red day, for leftovers.'], ['Annandag påsk', 'Röd dag. Rester.']);
    add(plus(E, 39), 'himmelsfard', R, ['Ascension Day', 'It is always a Thursday. Tomorrow is therefore a klämdag, squeezed between two days off. Nobody will answer the phone.'], ['Kristi himmelsfärdsdag', 'I morgon är det klämdag. Ingen kommer att svara i telefon.']);
    add(plus(E, 40), 'klamdag', 0, ['Klämdag', 'A Friday squeezed between a day off and a weekend. Sweden is closed, unofficially.'], ['Klämdag', 'Sverige är stängt, inofficiellt.']);
    add(plus(E, 49), 'pingst', RF, ['Whit Sunday', 'A red day that falls on a Sunday. Nobody noticed.'], ['Pingstdagen', 'En röd dag på en söndag. Ingen märkte något.']);
    add(nth(y, 5, 0, -1), 'morsdag', 0, ["Mother's Day in Sweden", 'Ring her. Take the box off first.'], ['Mors dag', 'Ring henne. Ta av lådan först.']);
    add(M, 'midsommar', 0, ['Midsummer Eve', 'Grown adults hop round a pole, pretending to be small frogs. It is the most important day of the year.'], ['Midsommarafton', 'Vuxna människor är små grodor. Ingen ifrågasätter det.']);
    add(plus(M, 1), 'midsommardagen', RF, ['Midsummer Day', 'Sweden is resting. Please whisper.'], ['Midsommardagen', 'Sverige vilar. Viska, tack.']);
    add(nth(y, 8, 6, 2), 'kraftor', 0, ['Crayfish season', 'People put on bibs and paper hats and sing at shellfish. A box is also allowed.'], ['Kräfttider', 'Haklapp, pappershatt och sång till skaldjur. Låda går också bra.']);
    add(nth(y, 8, 4, 3), 'surstromming', 0, ['Sour herring premiere', 'The first tins of fermented herring are opened today. Outdoors. A box helps.'], ['Surströmmingspremiär', 'Öppna burken utomhus. Låda rekommenderas.']);
    if (y % 4 === 2) add(nth(y, 9, 0, 2), 'val', F, ['Election day in Sweden', 'The rooster is not on the ballot. He has noted this.'], ['Valdag', 'Tuppen står inte på någon valsedel. Han har noterat det.']);
    add(from(y, 10, 31, 6), 'allahelgon', R, ["All Saints' Day", 'Sweden lights candles for the people it misses.'], ['Alla helgons dag', 'Vi tänder ljus för dem vi saknar.']);
    add(nth(y, 11, 0, 2), 'farsdag', 0, ["Father's Day in Sweden", 'He says he does not want anything. He wants a box.'], ['Fars dag', 'Han säger att han inte vill ha något. Han vill ha en låda.']);
    [[['First Sunday of Advent', 'One candle, and a star in every window.'], ['Första advent', 'Ett ljus, och en stjärna i varje fönster.']],
     [['Second Sunday of Advent', 'Two candles. One is shorter. It bothers somebody.'], ['Andra advent', 'Två ljus. Det ena är kortare. Det stör någon.']],
     [['Third Sunday of Advent', 'Three candles. The rooster has blown one out. It has been lit again.'], ['Tredje advent', 'Tre ljus. Tuppen blåste ut ett. Det är tänt igen.']],
     [['Fourth Sunday of Advent', 'Four candles, all different heights. This is correct.'], ['Fjärde advent', 'Fyra ljus, alla olika höga. Så ska det se ut.']]
    ].forEach((x, i) => add(plus(A1, 7 * i), 'advent' + (i + 1), 0, x[0], x[1]));

    add(at(y, 1, 1), 'nyar', RF, ["New Year's Day", 'Very little is open. Your box is still the right size.'], ['Nyårsdagen', 'Nästan ingenting är öppet. Din låda har fortfarande rätt storlek.']);
    add(at(y, 1, 5), 'trettonafton', 0, ['The eve of Epiphany', 'Half of Sweden goes home at lunch and will not explain why.'], ['Trettondagsafton', 'Halva Sverige går hem vid lunch. Ingen frågar.']);
    add(at(y, 1, 6), 'trettondagen', R, ['Epiphany', 'A red day. The box may be worn from morning to night.'], ['Trettondedag jul', 'Röd dag. Lådan får bäras från morgon till kväll.']);
    add(at(y, 1, 13), 'knut', 0, ["St Knut's Day", 'Christmas is danced out of the house today, and the tree goes with it. The box stays.'], ['Tjugondag Knut', 'Julen dansas ut. Granen går med. Lådan stannar.']);
    add(at(y, 1, 28), 'karl', F, ["The King's name day", 'The flags are out. The rooster thinks they are for him.'], ['Konungens namnsdag', 'Det flaggas. Tuppen tror att det är för honom.']);
    add(at(y, 2, 6), 'samer', 0, ['Sámi National Day', 'Lihkku beivviin! That is Northern Sámi for: congratulations on the day.'], ['Samernas nationaldag', 'Lihkku beivviin! Det är nordsamiska och betyder grattis på dagen.']);
    add(at(y, 2, 14), 'hjartan', 0, ["Valentine's Day", "In Swedish it is All Hearts' Day. All of them. Even the rooster's, reportedly."], ['Alla hjärtans dag', 'Allas. Även tuppens, enligt uppgift.']);
    add(at(y, 3, 8), 'kvinno', 0, ["International Women's Day", 'The Institute raises its box.'], ['Internationella kvinnodagen', 'Institutet lyfter på lådan.']);
    add(at(y, 3, 12), 'victorianamn', F, ["The Crown Princess's name day", 'The flags are out again. The rooster has stopped asking.'], ['Kronprinsessans namnsdag', 'Det flaggas igen. Tuppen har slutat fråga.']);
    add(at(y, 3, 20), 'nouruz', 0, ['Nowruz', 'The Persian and Kurdish new year. New year for the second time. The Institute is in favour.'], ['Nouruz', 'Persiskt och kurdiskt nyår. Nytt år för andra gången. Institutet är för.']);
    add(at(y, 3, 25), 'vaffel', 0, ['Waffle Day', "It began as Our Lady's Day, Vårfrudagen. Somebody heard våffeldagen. Nobody has complained."], ['Våffeldagen', 'Det började som Vårfrudagen. Någon hörde fel. Ingen har klagat.']);
    add(at(y, 4, 1), 'april', 0, ['The first of April', 'In Sweden you are not a fool but a herring. Do not believe anything today, including this.'], ['Första april', 'April, april, din dumma sill. Tro inte på något i dag. Inte på det här heller.']);
    add(at(y, 4, 30), 'valborg', F, ['Walpurgis Night', 'Sweden lights large fires and sings to the spring. Keep the foil at a safe distance.'], ['Valborgsmässoafton', 'Eldar tänds och våren sjungs in. Håll folien på säkert avstånd.']);
    add(at(y, 5, 1), 'forstamaj', RF, ['May Day', 'A red day, with marches. The rooster marches in his own.'], ['Första maj', 'Röd dag med demonstrationståg. Tuppen går i ett eget.']);
    add(at(y, 5, 12), 'klackt', 0, ["Tuppen's hatching day", 'On this day in 1969 he hatched, on a synthesiser. He does not want a party. There will be a party.'], ['Tuppens kläckningsdag', 'I dag 1969 kläcktes han, på en synt. Han vill inte ha kalas. Det blir kalas.']);
    add(at(y, 5, 29), 'veteran', F, ['Veterans Day', 'The flags are out, for everyone who has served for peace.'], ['Veterandagen', 'Det flaggas, för alla som har tjänstgjort för fred.']);
    add(at(y, 6, 6), 'spdagen', RF, ['Silver Penis Day', "Declared by the King in 1970. It is also Sweden's National Day, by coincidence."], ['Silver Penis-dagen', 'Utlyst av kungen 1970. Det är även Sveriges nationaldag, av en slump.']);
    add(at(y, 7, 14), 'victoria', F, ["The Crown Princess's birthday", 'There is a concert in Borgholm. The rooster was not asked to sing.'], ['Victoriadagen', 'Kronprinsessan fyller år och det blir konsert i Borgholm. Tuppen fick inte sjunga.']);
    add(at(y, 8, 8), 'silvia', F, ["The Queen's name day", 'The flags are out. The rooster bowed. Nobody saw it.'], ['Drottningens namnsdag', 'Det flaggas. Tuppen bugade. Ingen såg det.']);
    add(at(y, 9, 3), 'dagenh', 0, ['H Day', 'On this day in 1967 all of Sweden moved to the right side of the road, at five in the morning. The band did not notice. They were walking.'], ['Dagen H', 'I dag 1967 gick Sverige över till högertrafik, klockan fem på morgonen. Bandet märkte inget. De gick.']);
    add(at(y, 10, 4), 'bulle', 0, ['Cinnamon Bun Day', 'One bun is lagom. Nobody has one.'], ['Kanelbullens dag', 'En bulle är lagom. Ingen tar en.']);
    add(at(y, 10, 24), 'fn', F, ['United Nations Day', 'The flags are out. All of them.'], ['FN-dagen', 'Det flaggas. För alla.']);
    add(at(y, 10, 31), 'halloween', 0, ['Halloween', 'Somebody in a foil box is at your door. Give it sweets.'], ['Halloween', 'Det står någon med låda på huvudet utanför din dörr. Ge den godis.']);
    add(at(y, 11, 6), 'gustavadolf', F, ['Gustav Adolf Day', 'In Gothenburg they eat a pastry with a king on it. The king has not objected.'], ['Gustav Adolfsdagen', 'I Göteborg äter man en bakelse med en kung på. Kungen har inte protesterat.']);
    add(at(y, 11, 10), 'marten', 0, ["St Martin's Eve", 'In Skåne they eat goose. The rooster is not a goose, and would like that in writing.'], ['Mårtensafton', 'I Skåne äter man gås. Tuppen är inte en gås och vill ha det skriftligt.']);
    add(at(y, 11, 11), 'gal', 0, ['The rooster crows at 3:12', 'He began on this day in 2014. If you are awake then, so is he.'], ['Tuppen gal klockan 3.12', 'Han började den här dagen 2014. Om du är vaken då är han det också.']);
    add(at(y, 11, 30), 'kaldolme', 0, ['Cabbage Roll Day', 'It came from Turkey and became as Swedish as anything. Most good things arrived from somewhere.'], ['Kåldolmens dag', 'Den kom från Turkiet och blev svensk husmanskost. Det mesta som är bra kom någonstans ifrån.']);
    add(at(y, 12, 1), 'julkalender', 0, ['The Christmas calendar begins', 'One short episode a day on television, until Christmas Eve. The whole country is seven years old.'], ['Julkalendern börjar', 'Ett avsnitt om dagen till julafton. Hela landet är sju år.']);
    add(at(y, 12, 9), 'pepparkaka', 0, ['Gingerbread Day', 'Press one in your palm. If it breaks in three you may make a wish. If not, you still have a biscuit.'], ['Pepparkakans dag', 'Går den i tre bitar får du önska dig något. Annars har du en pepparkaka.']);
    add(at(y, 12, 10), 'nobel', F, ['Nobel Day', 'The prizes are handed out in Stockholm. The Institute was not nominated. This is being looked into.'], ['Nobeldagen', 'Priserna delas ut i Stockholm. Institutet var inte nominerat. Det utreds.']);
    add(at(y, 12, 13), 'lucia', 0, ['Lucia', 'People walk in at dawn with burning candles on their heads. And it is the box that gets questioned.'], ['Lucia', 'Folk går omkring med levande ljus på huvudet. Ändå är det lådan som ifrågasätts.']);
    add(at(y, 12, 23), 'uppesittar', F, ['The Evening of Sitting Up', 'Sweden wraps presents, glazes a ham and watches the bingo. Nobody may go to bed.'], ['Uppesittarkväll', 'Klappar slås in, skinkan griljeras och bingon är på. Ingen får gå och lägga sig.']);
    add(at(y, 12, 24), 'julafton', 0, ['Christmas Eve', 'This is the real one in Sweden. At three o\u2019clock the whole country watches Donald Duck. That is not a joke.'], ['Julafton', 'Klockan tre är det Kalle Anka. Prata inte under tiden.']);
    add(at(y, 12, 25), 'juldagen', RF, ['Christmas Day', 'Swedes now say God fortsättning. It means carry on, and they will say it for a week.'], ['Juldagen', 'God fortsättning! Tuppen var redan vaken.']);
    add(at(y, 12, 26), 'annandag', R, ['Boxing Day', "The Institute's favourite day, for obvious reasons."], ['Annandag jul', 'På engelska heter den Boxing Day. Institutet blir rörd varje år.']);
    add(at(y, 12, 31), 'nyarsafton', 0, ["New Year's Eve", 'At midnight an actor reads a poem about bells on television. Then it is next year.'], ['Nyårsafton', 'Ring, klocka, ring. Sedan är det nästa år.']);

    add(nth(y, 3, 0, -1), 'sommartid', 0, ['Summer time begins in Sweden', 'Two o\u2019clock became three o\u2019clock. The rooster has an alibi.'], ['Sommartid', 'Klockan två blev tre. Tuppen har alibi.']);
    add(nth(y, 10, 0, -1), 'vintertid', 0, ['Winter time begins in Sweden', 'Three o\u2019clock became two o\u2019clock. You have been given an hour. Look after it.'], ['Vintertid', 'Klockan tre blev två. Du fick en timme. Var rädd om den.']);
    let v28 = at(y, 7, 1); while (week(v28) !== 28 || v28.getDay() !== 1) v28 = plus(v28, 1);
    add(v28, 'v28', 0, ['Week 28', 'Sweden has gone to its summer house. Leave a message with the rooster.'], ['Vecka 28', 'Sverige är på landet. Lämna ett meddelande hos tuppen.']);
    for (let m = 1; m <= 12; m++) if (at(y, m, 13).getDay() === 5) add(at(y, m, 13), 'fredag13', 0, ['Friday the thirteenth', 'Do not walk under ladders. Or pianos.'], ['Fredagen den trettonde', 'Gå inte under stegar. Eller pianon.']);
    return (memo[y] = out);
  }
  const names = d => (NAMES[d.getMonth()].split('|')[d.getDate() - 1] || '').split(',').filter(Boolean);
  function info(d) {
    const key = ymd(d), days = year(d.getFullYear()).filter(x => x.key === key);
    return { key, wd: d.getDay(), d: d.getDate(), m: d.getMonth() + 1, y: d.getFullYear(), week: week(d), names: names(d), days,
      red: d.getDay() === 0 || days.some(x => x.red), flag: days.some(x => x.flag) };
  }

  // ---- The Name Day Office. First the almanac as it is written, then other spellings (Christoffer, Sarah), then a date from the Institute.
  const fold = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const sound = s => fold(s.toLowerCase()).replace(/ø/g, 'o').replace(/æ/g, 'a').replace(/ch|ck|c(?![eiy])|q/g, 'k').replace(/ph/g, 'f').replace(/th/g, 't').replace(/w/g, 'v').replace(/z/g, 's').replace(/h$/, '').replace(/([a-z])\1+/g, '$1');
  let index = null;
  function build() {
    index = { exact: {}, sound: {} };
    NAMES.forEach((mo, m) => mo.split('|').forEach((x, d) => x.split(',').filter(Boolean).forEach(n => {
      const v = { name: n, m: m + 1, d: d + 1 };
      index.exact[n.toLowerCase()] = v; const k = sound(n); if (!index.sound[k]) index.sound[k] = v;
    })));
  }
  function clean(s) { return String(s || '').normalize('NFC').replace(/[^\p{L}\p{M}' \-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 40); }
  function nameDay(raw) {
    const n = clean(raw); if (!n) return null;
    if (!index) build();
    const tries = [n, n.split(/[ \-]/)[0]].map(x => x.toLowerCase());
    for (const t of tries) if (index.exact[t]) return { how: 'exact', name: n, as: index.exact[t].name, m: index.exact[t].m, d: index.exact[t].d };
    for (const t of tries) { const k = sound(t); if (k.length > 1 && index.sound[k]) return { how: 'spelling', name: n, as: index.sound[k].name, m: index.sound[k].m, d: index.sound[k].d }; }
    let h = 2166136261; for (const c of n.toLowerCase()) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); }
    const d = plus(at(2027, 1, 1), (h >>> 0) % 365);
    return { how: 'issued', name: n, as: n, m: d.getMonth() + 1, d: d.getDate() };
  }
  window.SPDays = { info, nameDay, easter, midsummer, week, ymd, plus, year, _names: NAMES };
})();
