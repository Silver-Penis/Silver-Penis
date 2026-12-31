/* Rikko, Sinret, the box and Tuppen: the four of them, on the website and in the app.
   SPBand.hero(el, o)      the band on a stage, instead of a still picture. Tap one of them.
   SPBand.talk(el, o)      what Rikko and Sinret said today. One short talk a day, the same for everyone. The box and Tuppen are also there.
   SPBand.files(el, o)     the Institute's four files. Some words have been taken out; tap one and the Institute gives an answer. Tap again and it gives another.
   SPBand.practice(el, o)  band practice: guitar, keys and box, played in time. Tuppen joins when he feels like it.
   SPBand.notes(el, keys, o)  a line from each of them under every song in a list made by SPRadio.songs
   o = {sv, base: where img/band/ is, roo: the rooster's picture}
   The facts here come from the band's lore record (lore.md, with the band's film files). New lore goes there first. The mysteries are never solved.
   In a file, [[one|two|three]] is a word that has been taken out, and the answers the Institute gives.
   In a talk, r and s are Rikko and Sinret speaking, b is the box (it never speaks), t is Tuppen (he never speaks either). */
(function () {
  const T = {
    en: {
      tKick: 'Overheard at the Institute', tH: 'Rikko and Sinret, today', tOld: n => n === 1 ? 'Rikko and Sinret, yesterday' : `Rikko and Sinret, ${n} days ago`, tPrev: 'The day before', tNow: 'Back to today', tShow: 'Show someone', tFine: 'A new conversation every day. They have been having them since 1967.', tFiles: 'Read their files',
      who: { r: 'Rikko', s: 'Sinret', b: 'The box', t: 'Tuppen' },
      talks: [
        [['r', 'I have written a song about a gate.'], ['s', 'Is it finished?'], ['r', 'It is closed.'], ['b', 'The box says nothing. It is thought to agree.']],
        [['s', 'I left the gap in the song today.'], ['r', 'I heard it.'], ['s', 'Was it good?'], ['r', 'It was very quiet.'], ['t', 'Tuppen has crowed in the gap. That will be the single.']],
        [['r', 'A postcard came.'], ['s', 'What does it say?'], ['r', '“Not yet.”'], ['s', 'It said that last year.'], ['r', 'Last year it was underlined.'], ['b', 'The box is facing the letterbox.']],
        [['s', 'Did you move the box?'], ['r', 'No. Did you?'], ['s', 'No.'], ['b', 'The box is forty centimetres further to the left than yesterday.'], ['t', 'Tuppen walks round it once, the long way.']],
        [['r', 'What is the weather in Adelaide?'], ['s', 'Forty-one degrees.'], ['r', 'And here?'], ['s', 'Minus eleven.'], ['r', 'So fifteen, on average.'], ['s', 'Lagom.'], ['t', 'Tuppen has put on a scarf and sunglasses.']],
        [['s', 'There is one bun left.'], ['r', 'You take it.'], ['s', 'No, you take it.'], ['r', 'We can halve it.'], ['s', 'And then halve the half.'], ['t', 'Tuppen has solved it. There is no bun.']],
        [['r', 'Put your ear to the box.'], ['s', 'I can hear the sea.'], ['r', 'Which one?'], ['s', 'The one at Semaphore, in Adelaide.'], ['r', 'What time is it there?'], ['s', 'Half past four. The tide is going out.'], ['b', 'The box is slightly damp.']],
        [['s', 'The photographer is here.'], ['r', 'Which of us is it for?'], ['s', 'Both.'], ['t', 'Tuppen is in the middle of the picture. He was only passing.']],
        [['r', 'Which of us started the band?'], ['s', 'You did.'], ['r', 'I thought you did.'], ['s', 'Then who rang us?'], ['b', 'The box has a telephone number. Nobody has ever rung it.']],
        [['s', 'The library called.'], ['r', 'Which library?'], ['s', 'The one in Adelaide. The book is late.'], ['r', 'How late?'], ['s', 'They have stopped saying.'], ['t', 'Tuppen is sitting on the book.']],
        [['r', 'I said good morning to the neighbour.'], ['s', 'What happened?'], ['r', 'We both had to lie down.'], ['b', 'The box was not introduced.']],
        [['s', 'I dreamt I took my box off.'], ['r', 'What was under it?'], ['s', 'A slightly smaller box.'], ['r', 'That is a good dream.'], ['t', 'Tuppen did not dream. He was up.']],
        [['r', 'I have tuned the guitar.'], ['s', 'All of it?'], ['r', 'Five strings.'], ['s', 'And the sixth?'], ['r', 'It is not time.'], ['b', 'The box is looking after the sixth string. It has not said where.']],
        [['s', 'Somebody asked for an autograph.'], ['r', 'Yours or mine?'], ['s', 'They did not say.'], ['r', 'What did you do?'], ['s', 'I wrote both. Small.'], ['t', 'They had meant Tuppen.']],
        [['r', 'We have been asked to explain the band.'], ['s', 'How long do we have?'], ['r', 'Thirty seconds.'], ['s', 'Then there is time for a pause.'], ['b', 'There is a pause. The box is best at it.']],
        [['s', 'The moose is back.'], ['r', 'Which one?'], ['s', 'The large one.'], ['r', 'They are all large.'], ['s', 'This one is reading.'], ['t', 'Tuppen has lent it the rulebook.']],
        [['r', 'How many folds are there in the foil?'], ['s', 'Three hundred and twelve.'], ['r', 'Have you counted?'], ['s', 'No.'], ['b', 'The box has three hundred and twelve folds.']],
        [['s', 'I have bought a third keyboard.'], ['r', 'What is wrong with the first two?'], ['s', 'They have stopped speaking. This one will mediate.'], ['t', 'Tuppen walked across all three. It was the best thing recorded that day.']],
        [['r', 'A magpie has been following me since Norwood.'], ['s', 'Norwood is in Adelaide.'], ['r', 'It has been going on for some time.'], ['b', 'The box has been very useful.']],
        [['s', 'A frog cake has arrived from Adelaide.'], ['r', 'Is it for us?'], ['s', 'It is looking at us.'], ['t', 'Tuppen and the frog cake have been left alone together. It seemed best.']],
        [['r', 'What shall we play tonight?'], ['s', 'The same as last night.'], ['r', 'Nobody came last night.'], ['s', 'Then it is new.'], ['b', 'The box came.']]
      ],
      fKick: 'The Institute’s records', fH: 'The four files', fLede: 'The Institute keeps one file each. Some words have been removed. Tap one and the Institute will tell you what it was. It is not always sure.', fOf: (a, b) => `Page ${a} of ${b}`, fNext: 'Turn the page', fNo: n => `File no. ${n}`, fRed: 'Removed by the Institute. Tap to ask.', fAgain: 'Tap to ask the Institute again.',
      role: { r: 'Rikko Smjorden', s: 'Sinret Fjorddenson', b: 'The box', t: 'Tuppen' },
      sub: { r: 'Tall box. Blue suit. Guitar.', s: 'Wide box. Yellow suit. Keys.', b: 'Lådan. Foil. No suit.', t: 'Chrome rooster. Was not asked.' },
      files: {
        r: [
          ['Early years', 'Born in a ferry terminal, between two departures. Both ferries claim him. He was raised in [[Hudiksvall|Gawler|a lift|Hudiksvall, but indoors]] by people who were [[very tall|mostly out|not asked]].'],
          ['The guitar', 'He bought it at a farm auction outside Falun. He had been bidding on [[a gate|the same gate|a different gate]]. The guitar has five strings. He is saving the sixth.'],
          ['The box', 'It was forty centimetres tall in 1967. It is now forty-one. Nobody has added anything. He tried a round one in 2008 and was back within the hour. A head should know where its corners are.'],
          ['Adelaide', 'A man of his height was seen waiting for the tram to Glenelg in [[1962|1974|1988|a week’s time]]. The tram came. He let it go. He said he only wanted to check.'],
          ['Not settled', 'Every year he gets one postcard. The picture is always the same jetty. There is no sender. This year it said [[“Not yet.”|“Soon.”|“Wrong house.”|“Nice weather.”]] He keeps them in order. He will not say which order.']
        ],
        s: [
          ['Early years', 'The second youngest of [[seven|eleven|one]]. He was counted twice as a child and has been careful ever since.'],
          ['The keys', 'He learned on a church organ in [[Kiruna|Ystad|Hahndorf]] that had one key missing. He still leaves room for it. In every song there is one note that nobody plays. That is him.'],
          ['The box', 'His is wide because [[he likes to hear both sides|the other one was taken|it was on sale|he asked for two]]. It does not fit through the studio door. He was seen going in, sideways, in 1967. Nobody has seen him come out. He is often outside.'],
          ['Adelaide', 'He has a library card for Adelaide. It was issued before he had been there. The book was due back on 12 May 1969. It is [[a tram timetable|a cookbook|a book about eggs|a book about Sinret]].'],
          ['Not settled', 'At twelve minutes past three he stops what he is doing and faces Sweden. In Sweden he [[turns round once|closes his eyes|looks up]]. In Adelaide he looks at the floor. It is the shortest way.']
        ],
        b: [
          ['Origin', 'There is one box. The others are copies. Nobody wrote down which. It was found in [[a rowing boat on Lake Siljan|the left luggage at Stockholm Central|a shed in Port Adelaide|another box]]. It was already the right size.'],
          ['Measurements', 'The inside is slightly larger than the outside. The Institute measured again. It was then [[slightly smaller|the same|lunchtime]]. There are 312 folds in the foil. Nobody has counted. That is simply how many there are.'],
          ['Sound', 'Put your ear to it and you hear the sea. Not any sea. The one at Semaphore, in Adelaide, at about half past four. In [[March|the rain|1969]] you can also hear somebody say [[“hello”|“left a bit”|nothing, but clearly]].'],
          ['Behaviour', 'It has never been seen to move. It has, on two occasions, been somewhere else. It has never said a bad word about anybody.'],
          ['Not settled', 'It is lined with a page from an Adelaide newspaper. The date is [[12 May 1969|next Tuesday|today|torn off]]. The weather is fine. There is a small notice at the bottom about a lost rooster. It was put in before there was one.']
        ],
        t: [
          ['Employment', 'He was not hired. There is no contract. There is a contract, but he is [[sitting on it|part of it|not in it]].'],
          ['Photographs', 'He is in every picture of the band, including [[two from before he hatched|the ones for the passports|the one of the floor]]. The photographer remembers two people.'],
          ['Letters', 'He gets more letters than the band. He has never opened one. Rikko and Sinret answer them, in the evenings. They sign with [[a foot|“Regards”|his name, and feel fine about it]].'],
          ['Adelaide', 'There is a weathervane in the Adelaide Hills that points at him, wherever he is. Since [[breakfast|1977|the last tour]] it has pointed straight down.'],
          ['Not settled', 'He crows at 3:12. There are 312 folds in the foil. Asked about this, he looked at the box. The box has been asked. It [[was busy|looked at him|is still being asked]].']
        ]
      },
      pH: 'Band practice', pKick: 'Game no. 4, let in early', pLede: 'Rikko has five strings. Sinret has five keys. The box is a box. Tap anything: it comes round again, in time. You cannot do it wrong. They have checked.',
      pStart: 'Let them begin', pClear: 'Start over', pBack: 'Bring the song back', pShare: 'Send the song', pStop: 'Stop', pGo: 'Carry on',
      pMsg: { idle: 'They are waiting for you. They are good at it.', first: 'That was a note. They both nodded.', few: 'It is becoming a song. Nobody has said so.', many: 'The Institute is recording this.', full: 'That is every note there is room for. Lagom was some time ago.', roo: 'Tuppen has joined. He was not asked.', roo2: 'He has changed his part. He did not say why.', clear: 'It is quiet again. The box liked it.', back: 'It is back. The box has not commented.', sixth: 'The sixth string. It is not time.', gap: 'That key is missing. He is leaving room for it.', gap2: 'Two bells, one between two keys. Neither is his.', sent: 'Somebody has sent you a song. Press Let them begin.', off: 'The sound is off. They are playing anyway.' },
      pStr: n => `Rikko, string ${n}`, pKey: n => `Sinret, key ${n}`, pBox: ['Knock', 'Lid', 'Foil'], pSix: 'Rikko, the sixth string. Being saved.', pGap: 'Sinret, the key that is missing', pSay: 'This is what I did at band practice with Rikko, Sinret and the box. Tuppen was not asked. Press Let them begin.',
      hero: 'The band. Tap one of them.', heroPic: 'Rikko Smjorden in a blue suit and Sinret Fjorddenson in a yellow suit, both with foil boxes on their heads, either side of a foil box on a stool', wear: ['Bär din', 'låda', '(wear your box)'],
      taps: { r: ['Good day.', 'I am tuned.', 'We are fine.', 'It was a gate.'], s: ['Hello.', 'I agree with Rikko.', 'There is room.', 'Lagom.'], b: ['(nothing)', '(also nothing)', '(the sea, briefly)'], t: ['(looks at you)', '(was only passing)', '(will not explain)'] },
      notes: { 'mind-blast': ['This is where he came from. We did not ask him.', 'We asked the lamp.'], odyssen: ['I was against the clam.', 'I was for it.'], 'tonal-dump': ['It is quite long.', 'It is exactly as long as it is.'], 'midnight-light': ['I had one case left.', 'It was a guitar case.'], 'i-dont-wanna': ['One of us did not want to sing this.', 'We have agreed not to say which.'], 'please-touch': ['Please do not.', 'The title says please.'] }
    },
    sv: {
      tKick: 'Överhört på Institutet', tH: 'Rikko och Sinret, i dag', tOld: n => n === 1 ? 'Rikko och Sinret, i går' : `Rikko och Sinret, för ${n} dagar sedan`, tPrev: 'Dagen innan', tNow: 'Tillbaka till i dag', tShow: 'Visa någon', tFine: 'Ett nytt samtal varje dag. De har hållit på sedan 1967.', tFiles: 'Läs deras akter',
      who: { r: 'Rikko', s: 'Sinret', b: 'Lådan', t: 'Tuppen' },
      talks: [
        [['r', 'Jag har skrivit en låt om en grind.'], ['s', 'Är den klar?'], ['r', 'Den är stängd.'], ['b', 'Lådan säger ingenting. Den tros hålla med.']],
        [['s', 'Jag lämnade luckan i låten i dag.'], ['r', 'Jag hörde den.'], ['s', 'Var den bra?'], ['r', 'Den var väldigt tyst.'], ['t', 'Tuppen har galit i luckan. Det blir singeln.']],
        [['r', 'Det har kommit ett vykort.'], ['s', 'Vad står det?'], ['r', '”Inte än.”'], ['s', 'Det stod det förra året också.'], ['r', 'Förra året var det understruket.'], ['b', 'Lådan är vänd mot brevinkastet.']],
        [['s', 'Har du flyttat lådan?'], ['r', 'Nej. Har du?'], ['s', 'Nej.'], ['b', 'Lådan står fyrtio centimeter längre till vänster än i går.'], ['t', 'Tuppen går runt den ett varv, långa vägen.']],
        [['r', 'Vad är det för väder i Adelaide?'], ['s', 'Fyrtioen grader.'], ['r', 'Och här?'], ['s', 'Minus elva.'], ['r', 'Femton i snitt, alltså.'], ['s', 'Lagom.'], ['t', 'Tuppen har tagit på sig halsduk och solglasögon.']],
        [['s', 'Det är en bulle kvar.'], ['r', 'Ta den du.'], ['s', 'Nej, ta den du.'], ['r', 'Vi kan dela den.'], ['s', 'Och sedan dela halvan.'], ['t', 'Tuppen har löst det. Det finns ingen bulle.']],
        [['r', 'Lägg örat mot lådan.'], ['s', 'Jag hör havet.'], ['r', 'Vilket?'], ['s', 'Det vid Semaphore, i Adelaide.'], ['r', 'Vad är klockan där?'], ['s', 'Halv fem. Vattnet drar sig tillbaka.'], ['b', 'Lådan är lite fuktig.']],
        [['s', 'Fotografen är här.'], ['r', 'Vilken av oss gäller det?'], ['s', 'Båda.'], ['t', 'Tuppen står mitt i bilden. Han skulle bara förbi.']],
        [['r', 'Vem av oss startade bandet?'], ['s', 'Du.'], ['r', 'Jag trodde att det var du.'], ['s', 'Vem ringde oss då?'], ['b', 'Lådan har ett telefonnummer. Ingen har någonsin ringt det.']],
        [['s', 'Biblioteket ringde.'], ['r', 'Vilket bibliotek?'], ['s', 'Det i Adelaide. Boken är försenad.'], ['r', 'Hur försenad?'], ['s', 'De har slutat säga det.'], ['t', 'Tuppen sitter på boken.']],
        [['r', 'Jag sa god morgon till grannen.'], ['s', 'Vad hände?'], ['r', 'Vi fick lägga oss ner båda två.'], ['b', 'Lådan blev inte presenterad.']],
        [['s', 'Jag drömde att jag tog av mig lådan.'], ['r', 'Vad fanns under den?'], ['s', 'En lite mindre låda.'], ['r', 'Det är en fin dröm.'], ['t', 'Tuppen drömde ingenting. Han var uppe.']],
        [['r', 'Jag har stämt gitarren.'], ['s', 'Hela?'], ['r', 'Fem strängar.'], ['s', 'Och den sjätte?'], ['r', 'Det är inte dags.'], ['b', 'Lådan tar hand om den sjätte strängen. Den har inte sagt var.']],
        [['s', 'Någon ville ha en autograf.'], ['r', 'Din eller min?'], ['s', 'Det sa de inte.'], ['r', 'Vad gjorde du?'], ['s', 'Jag skrev båda. Smått.'], ['t', 'De hade menat Tuppen.']],
        [['r', 'Vi har blivit ombedda att förklara bandet.'], ['s', 'Hur lång tid har vi?'], ['r', 'Trettio sekunder.'], ['s', 'Då hinner vi med en paus.'], ['b', 'Det blir en paus. Lådan är bäst på det.']],
        [['s', 'Älgen är tillbaka.'], ['r', 'Vilken?'], ['s', 'Den stora.'], ['r', 'Alla är stora.'], ['s', 'Den här läser.'], ['t', 'Tuppen har lånat ut regelboken.']],
        [['r', 'Hur många veck är det i folien?'], ['s', 'Trehundratolv.'], ['r', 'Har du räknat?'], ['s', 'Nej.'], ['b', 'Lådan har trehundratolv veck.']],
        [['s', 'Jag har köpt en tredje synt.'], ['r', 'Vad är det för fel på de två första?'], ['s', 'De har slutat prata med varandra. Den här ska medla.'], ['t', 'Tuppen gick över alla tre. Det blev dagens bästa inspelning.']],
        [['r', 'En skata har följt efter mig sedan Norwood.'], ['s', 'Norwood ligger i Adelaide.'], ['r', 'Det har pågått ett tag.'], ['b', 'Lådan har varit till stor nytta.']],
        [['s', 'Det har kommit en grodbakelse från Adelaide.'], ['r', 'Är den till oss?'], ['s', 'Den tittar på oss.'], ['t', 'Tuppen och grodbakelsen har lämnats ensamma. Det kändes bäst så.']],
        [['r', 'Vad ska vi spela i kväll?'], ['s', 'Samma som i går.'], ['r', 'Ingen kom i går.'], ['s', 'Då är det nytt.'], ['b', 'Lådan kom.']]
      ],
      fKick: 'Institutets arkiv', fH: 'De fyra akterna', fLede: 'Institutet har en akt om var och en. Vissa ord har tagits bort. Tryck på ett, så berättar Institutet vad det var. Det är inte alltid säkert.', fOf: (a, b) => `Sida ${a} av ${b}`, fNext: 'Vänd blad', fNo: n => `Akt nr ${n}`, fRed: 'Borttaget av Institutet. Tryck för att fråga.', fAgain: 'Tryck för att fråga Institutet igen.',
      role: { r: 'Rikko Smjorden', s: 'Sinret Fjorddenson', b: 'Lådan', t: 'Tuppen' },
      sub: { r: 'Hög låda. Blå kostym. Gitarr.', s: 'Bred låda. Gul kostym. Klaviatur.', b: 'Folie. Ingen kostym.', t: 'Kromtupp. Blev inte tillfrågad.' },
      files: {
        r: [
          ['De första åren', 'Född i en färjeterminal, mellan två avgångar. Båda färjorna gör anspråk på honom. Han växte upp i [[Hudiksvall|Gawler|en hiss|Hudiksvall, men inomhus]] hos människor som var [[mycket långa|mest ute|inte tillfrågade]].'],
          ['Gitarren', 'Han köpte den på en gårdsauktion utanför Falun. Han hade bjudit på [[en grind|samma grind|en annan grind]]. Gitarren har fem strängar. Den sjätte sparar han.'],
          ['Lådan', 'Den var fyrtio centimeter hög 1967. Nu är den fyrtioen. Ingen har lagt till något. Han provade en rund 2008 och var tillbaka inom en timme. Ett huvud bör veta var dess hörn finns.'],
          ['Adelaide', 'En man av hans längd sågs vänta på spårvagnen till Glenelg [[1962|1974|1988|om en vecka]]. Spårvagnen kom. Han lät den gå. Han sa att han bara ville kontrollera.'],
          ['Ej utrett', 'Varje år får han ett vykort. Bilden är alltid samma brygga. Det finns ingen avsändare. I år stod det [[”Inte än.”|”Snart.”|”Fel hus.”|”Fint väder.”]] Han sparar dem i ordning. Han säger inte vilken ordning.']
        ],
        s: [
          ['De första åren', 'Näst yngst av [[sju|elva|en]]. Han räknades två gånger som barn och har varit försiktig sedan dess.'],
          ['Tangenterna', 'Han lärde sig spela på en kyrkorgel i [[Kiruna|Ystad|Hahndorf]] där en tangent saknades. Han lämnar fortfarande plats för den. I varje låt finns en ton som ingen spelar. Det är han.'],
          ['Lådan', 'Hans är bred för att [[han vill höra båda sidor|den andra var upptagen|det var rea|han bad om två]]. Den går inte genom studiodörren. Man såg honom gå in, på tvären, 1967. Ingen har sett honom komma ut. Han är ofta ute.'],
          ['Adelaide', 'Han har ett lånekort i Adelaide. Det utfärdades innan han hade varit där. Boken skulle ha lämnats tillbaka den 12 maj 1969. Det är [[en spårvagnstidtabell|en kokbok|en bok om ägg|en bok om Sinret]].'],
          ['Ej utrett', 'Tolv minuter över tre slutar han med det han håller på med och vänder sig mot Sverige. I Sverige [[snurrar han ett varv|blundar han|tittar han upp]]. I Adelaide tittar han i golvet. Det är närmaste vägen.']
        ],
        b: [
          ['Ursprung', 'Det finns en låda. De andra är kopior. Ingen skrev upp vilken. Den hittades i [[en roddbåt på Siljan|effektförvaringen på Stockholms central|ett skjul i Port Adelaide|en annan låda]]. Den hade redan rätt storlek.'],
          ['Mått', 'Insidan är något större än utsidan. Institutet mätte igen. Då var den [[något mindre|likadan|på lunch]]. Det är 312 veck i folien. Ingen har räknat. Det är bara så många de är.'],
          ['Ljud', 'Lägg örat mot den så hör du havet. Inte vilket hav som helst. Det vid Semaphore, i Adelaide, vid halv fem ungefär. I [[mars|regn|slutet av 1969]] kan man också höra någon säga [[”hej”|”lite åt vänster”|ingenting, men tydligt]].'],
          ['Uppförande', 'Ingen har sett den röra sig. Vid två tillfällen har den varit någon annanstans. Den har aldrig sagt ett ont ord om någon.'],
          ['Ej utrett', 'Den är fodrad med en sida ur en tidning från Adelaide. Datumet är [[den 12 maj 1969|nästa tisdag|i dag|avrivet]]. Vädret är fint. Längst ner finns en liten annons om en försvunnen tupp. Den sattes in innan det fanns någon.']
        ],
        t: [
          ['Anställning', 'Han blev inte anställd. Det finns inget kontrakt. Det finns ett kontrakt, men han [[sitter på det|är en del av det|står inte i det]].'],
          ['Fotografier', 'Han är med på varje bild av bandet, även [[två från innan han kläcktes|passbilderna|den på golvet]]. Fotografen minns två personer.'],
          ['Brev', 'Han får fler brev än bandet. Han har aldrig öppnat ett. Rikko och Sinret svarar på dem, på kvällarna. De undertecknar med [[en fot|”Vänliga hälsningar”|hans namn, och det känns bra]].'],
          ['Adelaide', 'I Adelaide Hills finns en vindflöjel som pekar på honom, var han än är. Sedan [[frukost|1977|förra turnén]] har den pekat rakt ner.'],
          ['Ej utrett', 'Han gal klockan 3:12. Det är 312 veck i folien. När man frågade honom om saken tittade han på lådan. Lådan har tillfrågats. Den [[var upptagen|tittade på honom|tillfrågas fortfarande]].']
        ]
      },
      pH: 'Bandet repar', pKick: 'Spel nr 4, insläppt i förtid', pLede: 'Rikko har fem strängar. Sinret har fem tangenter. Lådan är en låda. Tryck på vad som helst: det kommer tillbaka, i takt. Det går inte att göra fel. De har kontrollerat.',
      pStart: 'Låt dem börja', pClear: 'Börja om', pBack: 'Ta tillbaka låten', pShare: 'Skicka låten', pStop: 'Stoppa', pGo: 'Fortsätt',
      pMsg: { idle: 'De väntar på dig. De är bra på det.', first: 'Det där var en ton. Båda nickade.', few: 'Det börjar bli en låt. Ingen har sagt det högt.', many: 'Institutet spelar in det här.', full: 'Fler toner får inte plats. Lagom var för ett tag sedan.', roo: 'Tuppen är med nu. Han blev inte tillfrågad.', roo2: 'Han har ändrat sin stämma. Han sa inte varför.', clear: 'Det är tyst igen. Lådan tyckte om det.', back: 'Den är tillbaka. Lådan har inte kommenterat det.', sixth: 'Den sjätte strängen. Det är inte dags.', gap: 'Den tangenten saknas. Han lämnar plats för den.', gap2: 'Två klockor, en mellan två tangenter. Ingen är hans.', sent: 'Någon har skickat en låt till dig. Tryck på Låt dem börja.', off: 'Ljudet är av. De spelar ändå.' },
      pStr: n => `Rikko, sträng ${n}`, pKey: n => `Sinret, tangent ${n}`, pBox: ['Knack', 'Lock', 'Folie'], pSix: 'Rikko, den sjätte strängen. Sparas.', pGap: 'Sinret, tangenten som saknas', pSay: 'Det här gjorde jag när jag repade med Rikko, Sinret och lådan. Tuppen blev inte tillfrågad. Tryck på Låt dem börja.',
      hero: 'Bandet. Tryck på någon av dem.', heroPic: 'Rikko Smjorden i blå kostym och Sinret Fjorddenson i gul kostym, båda med folielådor på huvudet, på var sin sida om en folielåda på en pall', wear: ['Bär din', 'låda', ''],
      taps: { r: ['God dag.', 'Jag är stämd.', 'Vi mår bra.', 'Det var en grind.'], s: ['Hej.', 'Jag håller med Rikko.', 'Det finns plats.', 'Lagom.'], b: ['(ingenting)', '(också ingenting)', '(havet, helt kort)'], t: ['(tittar på dig)', '(skulle bara förbi)', '(förklarar sig inte)'] },
      notes: { 'mind-blast': ['Här kommer han ifrån. Vi frågade inte honom.', 'Vi frågade lampan.'], odyssen: ['Jag var emot musslan.', 'Jag var för.'], 'tonal-dump': ['Den är ganska lång.', 'Den är precis så lång som den är.'], 'midnight-light': ['Jag hade ett fall kvar.', 'Han föll inte.'], 'i-dont-wanna': ['En av oss ville inte sjunga den här.', 'Vi har kommit överens om att inte säga vem.'], 'please-touch': ['Rör inte.', 'I titeln står det gärna.'] }
    }
  };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches, ORDER = ['r', 's', 'b', 't'];
  // The days are counted from the first one, by the visitor's own calendar.
  const dayNo = d => { d = d || new Date(); return Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(2026, 11, 26)) / 864e5); };
  const mod = (a, n) => ((a % n) + n) % n;
  const today = d => ORDER[mod(dayNo(d), 4)];                                          // whose turn it is: a new one every day, all four equally often
  const o_ = o => { o = Object.assign({ base: 'img/band/', roo: 'img/rooster.png' }, o); o.t = T[o.sv ? 'sv' : 'en']; css(); return o; };

  // ---- The stage. Bodies and heads are separate pictures, so a head can nod. Only transform and opacity move.
  const NECK = { r: 34, s: 48.6 }, NAME = { r: 'rikko', s: 'sinret' };
  function man(o, w, pose) { const n = NAME[w]; return `<span class="sbd-m sbd-${w}" data-w="${w}"><img class="bd" src="${o.base}${n}-${pose || 'idle'}.webp" alt="" width="280" height="560"><img class="hd" src="${o.base}${n}-head.webp" alt="" width="280" height="560" style="transform-origin:50% ${NECK[w]}%"></span>`; }
  const STOOL = '<svg viewBox="0 0 60 44" aria-hidden="true"><path d="M14 8 8 43M46 8l6 35M11 28h38" stroke="#7a4a35" stroke-width="4" stroke-linecap="round" fill="none"/><rect x="4" y="2" width="52" height="8" rx="3" fill="#b98a55"/></svg>';
  function stage(o, k) {
    return `<div class="sbd-st ${k || ''}" role="img" aria-label="${esc(o.t.heroPic)}"><i class="sun"></i><i class="fl"></i>${man(o, 'r', k === 'pl' ? 'play' : 'idle')}<span class="sbd-b" data-w="b"><img src="${o.base}box.webp" alt="" width="300" height="300">${STOOL}</span>${man(o, 's', k === 'pl' ? 'play' : 'idle')}<span class="sbd-t" data-w="t"><img src="${o.roo}" alt=""></span></div>`;
  }
  const at = (st, w) => st.querySelector(`[data-w="${w}"]`);
  const again = (e, c, ms) => { if (!e || calm()) return; e.classList.remove(c); void e.offsetWidth; e.classList.add(c); clearTimeout(e['_' + c]); e['_' + c] = setTimeout(() => e.classList.remove(c), ms || 900); };
  const pose = (o, st, w, p) => { const b = at(st, w).querySelector('.bd'), u = `${o.base}${NAME[w]}-${p}.webp`; if (!b.src.endsWith(u.split('/').pop())) b.src = u; };
  // Tuppen comes in from the left, on foot. x is where he stops, in per cent of the stage.
  const enter = (st, x) => { const r = at(st, 't'); r.style.transform = `translateX(${x}%)`; r.classList.add('go'); setTimeout(() => r.classList.remove('go'), 2300); };
  const leave = st => { const r = at(st, 't'); r.style.transform = ''; };

  // ---- What they said today
  function talk(el, o) {
    if (!el) return; o = o_(o); const t = o.t, n = t.talks.length; let back = 0, timers = [], seen = false, live = 0;
    el.classList.add('sbd', 'sbd-talk');
    el.innerHTML = `<p class="kick">${t.tKick}</p><h3 class="sbd-h"${o.level ? ` aria-level="${o.level}"` : ''}></h3>${stage(o, 'tk')}<div class="sbd-l"></div><div class="row"><button type="button" class="btn gh" data-p>${t.tPrev}</button><button type="button" class="btn gh" data-n hidden>${t.tNow}</button><button type="button" class="btn gh" data-s>${t.tShow}</button></div><p class="sbd-f">${t.tFine}${o.onFiles ? ` <button type="button" class="sbd-lk" data-f>${t.tFiles}</button>` : ''}</p>`;
    const q = s => el.querySelector(s), st = q('.sbd-st'), list = q('.sbd-l');
    const lines = () => t.talks[mod(dayNo() - back, n)];
    const line = ([w, x]) => w === 'r' || w === 's' ? `<p class="l ${w}"><b>${t.who[w]}</b> <span>${esc(x)}</span></p>` : `<p class="l ${w}"><span>${esc(x)}</span></p>`;
    const act = w => { if (w === 't') { enter(st, 0); if (window.SPSound) SPSound.play('cluck'); } else if (w === 'b') again(at(st, 'b'), 'look', 1400); else again(at(st, w), 'nod', 1000); };
    function show() { timers.forEach(clearTimeout); timers = []; list.querySelectorAll('.l').forEach(p => p.classList.add('on')); if (lines().some(l => l[0] === 't')) enter(st, 0); }
    function run() {
      const my = ++live, L = lines(), ps = [...list.children]; timers.forEach(clearTimeout); timers = []; if (calm()) { show(); return; }
      let at0 = 350; L.forEach((l, i) => { timers.push(setTimeout(() => { if (my !== live) return; ps[i].classList.add('on'); act(l[0]); }, at0)); at0 += 750 + l[1].length * 42 + (L[i + 1] && 'bt'.includes(L[i + 1][0]) ? 500 : 0); });
    }
    function draw() { live++; timers.forEach(clearTimeout); leave(st); q('.sbd-h').textContent = back ? t.tOld(back) : t.tH; list.innerHTML = lines().map(line).join(''); q('[data-n]').hidden = !back; q('[data-p]').hidden = back >= n - 1; if (seen) run(); }
    draw();
    st.addEventListener('click', show); list.addEventListener('click', show);
    q('[data-p]').addEventListener('click', () => { back++; seen = true; draw(); }); q('[data-n]').addEventListener('click', () => { back = 0; draw(); }); if (o.onFiles) q('[data-f]').addEventListener('click', o.onFiles);
    q('[data-s]').addEventListener('click', e => { if (window.SPShare) SPShare.send(lines().map(([w, x]) => w === 'r' || w === 's' ? `${t.who[w]}: ${x}` : x).join('\n'), SPShare.link(o.link || '', !!o.sv), { sv: o.sv, btn: e.currentTarget }); });
    if ('IntersectionObserver' in window) { const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); seen = true; run(); } }, { threshold: 0.6 }); io.observe(st); } else { seen = true; show(); }
    addEventListener('sp-newday', () => { back = 0; draw(); });
  }

  // ---- The four files
  const parts = s => s.split(/(\[\[.*?\]\])/).filter(Boolean).map(x => x.startsWith('[[') ? x.slice(2, -2).split('|') : x);
  function files(el, o) {
    if (!el) return; o = o_(o); const t = o.t; let who = today(), page = 0;
    const face = w => w === 'b' ? `<img src="${o.base}box.webp" alt="">` : w === 't' ? `<img src="${o.roo}" alt="">` : `<span class="bust">${man(o, w)}</span>`;
    el.classList.remove('cast'); el.classList.add('sbd', 'sbd-files');
    el.innerHTML = `${o.head === false ? '' : `<p class="kick">${t.fKick}</p><h3 class="sbd-h">${t.fH}</h3>`}<p class="sbd-lede">${t.fLede}</p><div class="sbd-w">${ORDER.map(w => `<button type="button" class="${w}" data-k="${w}"><span class="f">${face(w)}</span><b>${t.role[w]}</b><small>${t.sub[w]}</small></button>`).join('')}</div><div class="sbd-p" aria-live="polite"></div>`;
    const p = el.querySelector('.sbd-p');
    function draw(turn) {
      const F = t.files[who], [h, x] = F[page];
      el.querySelectorAll('[data-k]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.k === who)));
      p.className = 'sbd-p ' + who + (turn && !calm() ? ' turn' : '');
      p.innerHTML = `<p class="no"><span>${t.fNo(ORDER.indexOf(who) + 1)}</span><span>${t.fOf(page + 1, F.length)}</span></p><h4>${t.role[who]}<small>${h}</small></h4><p class="tx"></p><button type="button" class="nx">${t.fNext}</button>`;
      const tx = p.querySelector('.tx');
      parts(x).forEach(y => {
        if (typeof y === 'string') { tx.appendChild(document.createTextNode(y)); return; }
        const b = document.createElement('span'); let i = -1; b.setAttribute('role', 'button'); b.tabIndex = 0; b.className = 'sbd-red'; b.textContent = y.reduce((a, c) => c.length > a.length ? c : a, '').replace(/./g, '█').slice(0, 9); b.setAttribute('aria-label', t.fRed); b.dataset.nosnd = '';
        b.addEventListener('click', () => { i = (i + 1) % y.length; b.textContent = y[i]; b.classList.add('on'); b.setAttribute('aria-label', y[i] + '. ' + t.fAgain); if (window.SPSound) SPSound.play('stamp'); });
        b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); b.click(); } });
        tx.appendChild(b);
      });
    }
    el.querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => { who = b.dataset.k; page = 0; draw(true); if (who === 't' && window.SPSound) SPSound.play('cluck'); again(b.querySelector('.f'), 'hop', 500); }));
    p.addEventListener('click', e => { if (!e.target.closest('.nx')) return; page = (page + 1) % t.files[who].length; draw(true); if (window.SPSound) SPSound.play('paper'); const n = p.querySelector('.nx'); if (n) n.focus({ preventScroll: true }); });
    draw();
  }

  // ---- Their instruments. Plucked strings, an early synthesiser and a box, made in the browser.
  let ac = null, out = null; const strings = {};
  const loud = () => !window.SPSound || SPSound.on;
  function wake() {
    if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; try { ac = new A(); } catch (e) { return null; } out = bus(ac); }
    if (ac.state !== 'running') ac.resume().catch(() => {}); return ac;
  }
  function bus(c) { const g = c.createGain(), k = c.createDynamicsCompressor(); g.gain.value = 0.5; k.threshold.value = -16; k.ratio.value = 5; g.connect(k); k.connect(c.destination); return g; }
  const RN = [220, 261.63, 293.66, 329.63, 392], SN = [440, 523.25, 587.33, 659.26, 783.99];
  function string(c, f) {
    const key = f + '/' + c.sampleRate; if (strings[key]) return strings[key]; const sr = c.sampleRate, N = Math.round(sr / f), n = Math.floor(sr * 1.4), b = c.createBuffer(1, n, sr), y = b.getChannelData(0); let s = 7;
    const rnd = () => (s = s * 16807 % 2147483647) / 2147483647 * 2 - 1; for (let i = 0; i < N; i++) y[i] = rnd(); for (let i = N; i < n; i++) y[i] = 0.4985 * (y[i - N] + y[i - N - 1 < 0 ? 0 : i - N - 1]);
    for (let i = 0; i < n; i++) y[i] = Math.tanh(y[i] * 3.2) * Math.min(1, (n - i) / (sr * 0.2)); return (strings[key] = b);
  }
  const env = (c, d, t, v, len, a) => { const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + (a || 0.004)); g.gain.exponentialRampToValueAtTime(0.0001, t + len); g.connect(d); return g; };
  function hiss(c, d, t, len, v, f, type) { const n = Math.floor(c.sampleRate * len), b = c.createBuffer(1, n, c.sampleRate), y = b.getChannelData(0); for (let i = 0; i < n; i++) y[i] = (Math.random() * 2 - 1) * (type === 'foil' ? (Math.random() < 0.12 ? 1 : 0.12) : 1); const s = c.createBufferSource(), q = c.createBiquadFilter(); s.buffer = b; q.type = type === 'foil' ? 'highpass' : 'bandpass'; q.frequency.value = f; s.connect(q); q.connect(env(c, d, t, v, len, 0.002)); s.start(t); }
  function voice(w, i, t, c, d) {
    c = c || ac; d = d || out; if (!c) return; t = t || c.currentTime;
    if (w === 'r') { const s = c.createBufferSource(), q = c.createBiquadFilter(), g = c.createGain(); s.buffer = string(c, RN[i]); q.type = 'lowpass'; q.frequency.value = 3800; g.gain.value = 0.42; s.connect(q); q.connect(g); g.connect(d); s.start(t); }
    else if (w === 's') { const q = c.createBiquadFilter(), g = env(c, d, t, 0.3, 0.42, 0.008); q.type = 'lowpass'; q.Q.value = 7; q.frequency.setValueAtTime(3400, t); q.frequency.exponentialRampToValueAtTime(600, t + 0.35); q.connect(g); [['sawtooth', 1], ['square', 0.5]].forEach(([k, m], j) => { const v = c.createOscillator(); v.type = k; v.frequency.setValueAtTime(SN[i] * m * 0.985, t); v.frequency.linearRampToValueAtTime(SN[i] * m, t + 0.03); v.detune.value = j ? 7 : -6; v.connect(q); v.start(t); v.stop(t + 0.45); }); }
    else if (i === 0) { const v = c.createOscillator(); v.type = 'triangle'; v.frequency.setValueAtTime(210, t); v.frequency.exponentialRampToValueAtTime(82, t + 0.12); v.connect(env(c, d, t, 1.1, 0.2)); v.start(t); v.stop(t + 0.22); hiss(c, d, t, 0.05, 0.9, 900); }
    else if (i === 1) { hiss(c, d, t, 0.14, 1.1, 1900); const v = c.createOscillator(); v.type = 'triangle'; v.frequency.setValueAtTime(420, t); v.frequency.exponentialRampToValueAtTime(240, t + 0.09); v.connect(env(c, d, t, 0.4, 0.11)); v.start(t); v.stop(t + 0.13); }
    else hiss(c, d, t, 0.13, 1.2, 3600, 'foil');
  }

  // Two bells for the key that is missing. The second is the golden ratio higher than the first: 8.33 half-steps, so it lies between two keys on every keyboard there is.
  // They ring from RING, which is midnight in Melbourne on Friday 1 January 2027, everywhere at once. Until then the key is as it always was.
  const PHI = (1 + Math.sqrt(5)) / 2, BELLS = [523.25, 523.25 * PHI], RING = Date.UTC(2026, 11, 31, 13);
  function bells(c, d, t) {
    c = c || ac; d = d || out; if (!c) return; t = t || c.currentTime + 0.05;
    BELLS.forEach((f, i) => [[1, 0.42, 2.6], [2, 0.16, 1.7], [3, 0.07, 1], [4.2, 0.05, 0.6], [5.4, 0.03, 0.35]].forEach(([m, v, len]) => { const o = c.createOscillator(), at0 = t + i * 0.9; o.type = 'sine'; o.frequency.value = f * m; o.connect(env(c, d, at0, v, len, 0.003)); o.start(at0); o.stop(at0 + len + 0.05); }));
  }

  // ---- Band practice. Two bars, sixteen steps, one note per step for each of them.
  const STEPS = 16, STEP = 60 / 104 / 2, NONE = () => new Array(STEPS).fill(-1);
  const pack = g => g.r.map((r, i) => ((r + 1) * 6 + g.s[i] + 1).toString(36) + (g.b[i] + 1)).join('');
  function unpack(s) { if (typeof s !== 'string' || !/^([0-9a-z][0-3]){16}$/.test(s)) return null; const g = { r: NONE(), s: NONE(), b: NONE() }; for (let i = 0; i < STEPS; i++) { const n = parseInt(s[i * 2], 36); if (n > 35) return null; g.r[i] = Math.floor(n / 6) - 1; g.s[i] = n % 6 - 1; g.b[i] = +s[i * 2 + 1] - 1; } return g; }
  const OWN = { r: [0, -1, 0, 2, -1, 3, -1, -1, 0, -1, 0, 2, -1, 1, -1, -1], s: [-1, -1, -1, -1, 2, -1, 3, -1, -1, -1, -1, -1, 4, 3, 2, -1], b: [0, 2, 2, 2, 1, 2, 0, 2, 0, 2, 2, 0, 1, 2, 2, 2] };
  function practice(el, o) {
    if (!el) return; o = o_(o); const t = o.t, sent = unpack(o.song); let g = sent || { r: NONE(), s: NONE(), b: NONE() }, on = false, tick = 0, step = 0, next = 0, loops = 0, roo = -1, timer = 0, raf = 0, queue = [], skip = {}, mine = false, lost = null, lostAt = 0, bell = 0;       // lost: the song that Start over took away, until a new one has begun
    el.classList.add('sbd', 'sbd-prac');
    const dead = (w, l) => `<button type="button" class="pad ${w} no" data-x="${w}" aria-label="${esc(l)}"></button>`, pad = (w, i, l, x) => `<button type="button" class="pad ${w}" data-w2="${w}" data-i="${i}" data-nosnd aria-label="${esc(l)}">${x || ''}</button>`;
    const row = (w, h) => `<div class="pr ${w}"><b aria-hidden="true">${t.who[w]}</b><div>${h}</div></div>`;
    el.innerHTML = `<p class="kick">${t.pKick}</p><h3 class="sbd-h">${t.pH}</h3><p>${t.pLede}</p>${stage(o, 'pl')}<div class="dots" aria-hidden="true">${'<i></i>'.repeat(STEPS)}</div>`
      + row('r', [0, 1, 2, 3, 4].map(i => pad('r', i, t.pStr(i + 1))).join('') + dead('r', t.pSix)) + row('s', [0, 1, 2].map(i => pad('s', i, t.pKey(i + 1))).join('') + dead('s', t.pGap) + [3, 4].map(i => pad('s', i, t.pKey(i + 1))).join('')) + row('b', [0, 1, 2].map(i => pad('b', i, t.who.b + ', ' + t.pBox[i], t.pBox[i])).join(''))
      + `<p class="msg" role="status">${sent ? t.pMsg.sent : t.pMsg.idle}</p><div class="row"><button type="button" class="btn" data-a="go" data-nosnd>${t.pStart}</button><button type="button" class="btn gh" data-a="clear" hidden>${t.pClear}</button><button type="button" class="btn gh" data-a="share" hidden>${t.pShare}</button></div>`;
    const q = s => el.querySelector(s), st = q('.sbd-st'), dots = [...el.querySelectorAll('.dots i')], msg = m => { q('.msg').textContent = t.pMsg[m]; };
    const count = () => ['r', 's', 'b'].reduce((a, w) => a + g[w].filter(x => x >= 0).length, 0);
    const paint = () => { dots.forEach((d, i) => { d.className = (g.r[i] >= 0 ? 'r ' : '') + (g.s[i] >= 0 ? 's ' : '') + (g.b[i] >= 0 ? 'b ' : '') + (roo === i ? 't' : ''); }); const n = count(); const c = q('[data-a=clear]'), w = !n && lost ? t.pBack : t.pClear; if (n) lost = null; c.hidden = !n && !lost; if (c.textContent !== w) c.textContent = w; q('[data-a=share]').hidden = !n; q('[data-a=go]').textContent = on ? t.pStop : n && !sent ? t.pGo : t.pStart; };
    const hit = (w, i) => { again(at(st, w), w === 'b' ? 'knock' : 'play', 260); const p = q(`[data-w2="${w}"][data-i="${i}"]`); if (p) again(p, 'lit', 180); };
    // The notes are ordered a little ahead of time from the sound card's own clock, and the picture follows the same clock.
    const clock = () => ac ? ac.currentTime : performance.now() / 1000;
    function plan() {
      while (next < clock() + 0.14) {
        const i = step, at0 = next; ['r', 's', 'b'].forEach(w => { const n = g[w][i]; if (n < 0) return; if (skip[w] === i) { delete skip[w]; return; } if (loud()) voice(w, n, at0); queue.push([at0, w, n]); });
        if (i === roo) queue.push([at0, 't', 0]); queue.push([at0, 'x', i]);
        step = (step + 1) % STEPS; next += STEP; if (!step) { loops++; invite(); }
      }
    }
    // Tuppen comes when there is something to come to. After that he is in the band, and now and then he changes his mind.
    function invite() { if (roo < 0 ? loops >= 2 && count() >= 6 : loops % 4 === 0) { const was = roo; let n; do n = Math.floor(Math.random() * STEPS); while (n === roo); roo = n; if (was < 0) enter(st, 0); msg(was < 0 ? 'roo' : 'roo2'); paint(); } }
    function look() { if (!on) return; const c = clock(); while (queue.length && queue[0][0] <= c) { const [, w, n] = queue.shift(); if (w === 'x') { dots.forEach((d, i) => d.classList.toggle('now', i === n)); } else if (w === 't') { again(at(st, 't'), 'peck', 300); if (window.SPSound) SPSound.play(loops % 4 === 3 ? 'crow' : 'cluck'); } else hit(w, n); } raf = requestAnimationFrame(look); }
    function start(from) { if (on) return; wake(); on = true; if (window.SPRadio) { mine = true; SPRadio.hush(); mine = false; } step = from || 0; next = clock() + 0.06; queue = []; skip = {}; loops = 0; plan(); timer = setInterval(plan, 40); raf = requestAnimationFrame(look); if (!loud()) msg('off'); paint(); }
    function stop() { if (!on) return; on = false; clearInterval(timer); cancelAnimationFrame(raf); dots.forEach(d => d.classList.remove('now')); paint(); }
    function tap(w, i) {
      wake(); if (loud()) voice(w, i); hit(w, i); const was = count();
      if (!on) { start(0); g[w][0] = i; skip[w] = 0; queue = queue.filter(x => x[1] === 'x'); }        // the first note is the beginning
      else { const k = Math.round((clock() - (next - STEP)) / STEP), s = mod(step - 1 + k, STEPS); g[w][s] = i; if (k >= 0 && clock() < next + (k - 1) * STEP) skip[w] = s; }
      const n = count(); if (n !== was) { if (n === 1) msg('first'); else if (n === 6) msg('few'); else if (n === 16) msg('many'); else if (n === STEPS * 3) msg('full'); } if (!loud()) msg('off'); paint();
    }
    const due = () => { if (Date.now() >= RING) q('[data-x="s"]').setAttribute('data-nosnd', ''); }; due(); ['pointerdown', 'keydown'].forEach(k => el.addEventListener(k, due, true));       // the bells instead of the ordinary button sound, also in an app that was open when the time came
    el.addEventListener('pointerdown', e => { const p = e.target.closest('[data-w2]'); if (p && e.button === 0) { p._down = Date.now(); tap(p.dataset.w2, +p.dataset.i); } });
    el.addEventListener('click', e => {
      const p = e.target.closest('[data-w2]'); if (p) { if (Date.now() - (p._down || 0) > 1500) tap(p.dataset.w2, +p.dataset.i); p._down = 0; return; }   // the keyboard, and screen readers
      const x = e.target.closest('[data-x]'); if (x) {
        msg(x.dataset.x === 'r' ? 'sixth' : 'gap'); again(at(st, x.dataset.x), 'nod', 900); if (!x.hasAttribute('data-nosnd') || !loud() || Date.now() < bell || !wake()) return;       // with the sound off there is nothing to say about a bell
        bell = Date.now() + 2800; bells(); setTimeout(() => { if (q('.msg').textContent === t.pMsg.gap) msg('gap2'); }, 1900); return;
      }
      const a = e.target.closest('[data-a]'); if (!a) return;
      if (a.dataset.a === 'go') { if (on) stop(); else { if (!count()) { g = { r: OWN.r.slice(), s: OWN.s.slice(), b: OWN.b.slice() }; msg('many'); } start(0); } }
      else if (a.dataset.a === 'clear' && lost) { if (Date.now() - lostAt < 400) return; const l = lost; lost = null; g = l.g; roo = l.roo; if (roo >= 0) enter(st, 0); msg('back'); paint(); if (l.on) start(0); }        // the same button brings it back. A second tap that comes at once is only a double tap
      else if (a.dataset.a === 'clear') { const l = { g, roo, on }; stop(); g = { r: NONE(), s: NONE(), b: NONE() }; roo = -1; leave(st); lost = l; lostAt = Date.now(); msg('clear'); paint(); }
      else if (window.SPShare) SPShare.send(t.pSay, SPShare.link('app/?go=practice&song=' + pack(g), !!o.sv), { sv: o.sv, btn: a });
    });
    document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); }); addEventListener('sp-quiet', () => { if (!mine) stop(); });
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { if (es.every(e => !e.isIntersecting)) stop(); }).observe(el);
    paint(); return { stop, get _g() { return g; }, get on() { return on; } };
  }

  // ---- The band on the front of the website
  function hero(el, o) {
    if (!el) return; o = o_(o); const t = o.t, w = t.wear, said = { r: 0, s: 0, b: 0, t: 0 }; const old = el.querySelector('img.duo'); if (old) old.remove();
    const d = document.createElement('div'); d.className = 'sbd sbd-hero';
    d.innerHTML = `${stage(o, 'he')}<p class="wear" aria-hidden="true"><span>${w[0]}</span><b>${w[1]}${w[2] ? `<small>${w[2]}</small>` : ''}</b></p>${ORDER.map(k => `<button type="button" class="hb ${k}" data-h="${k}" data-nosnd aria-label="${esc(t.role[k])}"></button>`).join('')}<p class="nm a" aria-hidden="true">${t.role.r}</p><p class="nm z" aria-hidden="true">${t.role.s}</p><p class="say" role="status"></p>`;
    el.prepend(d); const st = d.querySelector('.sbd-st'), say = d.querySelector('.say'); let hide = 0;
    d.querySelectorAll('[data-h]').forEach(b => b.addEventListener('click', () => {
      const k = b.dataset.h, L = t.taps[k]; say.textContent = L[said[k]++ % L.length]; say.className = 'say on ' + k; clearTimeout(hide); hide = setTimeout(() => say.classList.remove('on'), 2600);
      if (k === 't') { if (window.SPSound) SPSound.play('cluck'); again(at(st, 't'), 'peck', 300); return; }
      if (k === 'b') again(at(st, 'b'), 'knock', 300); else { again(at(st, k), 'nod', 1000); pose(o, st, k, 'wave'); clearTimeout(b._w); b._w = setTimeout(() => pose(o, st, k, 'idle'), 1600); }
      if (loud() && wake()) { const c = ac.currentTime + 0.02, R = k === 'b' ? [0, 2, 0] : k === 'r' ? [0, 2, 3] : [4, 2, 3]; R.forEach((n, i) => voice(k, n, c + i * 0.14)); }
    }));
    // Every so often Tuppen crosses the stage. He is on his way somewhere.
    if (calm()) enter(st, 0); else { let x = 0; const go = () => { if (!document.hidden && !st.closest('.still')) { x = (x + 1) % 3; if (x) enter(st, x === 1 ? 0 : 27); else leave(st); } }; setTimeout(go, 1800); setInterval(go, 7000); }
  }

  function notes(el, keys, o) { if (!el) return; o = o_(o); const t = o.t; [...el.children].forEach((r, i) => { const n = t.notes[keys[i]], d = r.querySelector('.nm'); if (!n || !d) return; const p = document.createElement('p'); p.className = 'sbd-n'; p.innerHTML = `<b class="r">Rikko:</b> ${esc(n[0])} <b class="s">Sinret:</b> ${esc(n[1])}`; d.after(p); }); }

  const CSS = `
.sbd [hidden]{display:none!important}
.sbd-st{position:relative;overflow:hidden;aspect-ratio:16/9;border-radius:14px;background:#f2e6cf;isolation:isolate;margin:0 0 12px}
.sbd-st .sun{position:absolute;left:50%;bottom:-14%;width:50%;aspect-ratio:1;translate:-50% 0;border-radius:50%;background:repeating-conic-gradient(#d8452f 0 9deg,#c03a28 9deg 18deg)}
.sbd-st .fl{position:absolute;left:0;right:0;bottom:0;height:15%;background:#a9d0c0}
.sbd-m{position:absolute;bottom:2.500%;height:95%;aspect-ratio:1/2;translate:-50% 0;filter:drop-shadow(5px 5px 0 rgb(29 21 48/.2))}
.sbd-m img{position:absolute;inset:0;width:100%;height:100%;max-width:none}
.sbd-r{left:23%}.sbd-s{left:77%}
.sbd-b{position:absolute;left:50%;bottom:7%;width:15%;translate:-50% 0;display:block;transform-origin:50% 100%}
.sbd-b img,.sbd-b svg{display:block;width:100%;height:auto;max-width:none}.sbd-b svg{margin-top:-9%;width:96%;margin-left:2%}
.sbd-t{position:absolute;left:0;right:0;bottom:1%;height:39%;transform:translateX(-78%);transition:transform 2.2s linear}
.sbd-t img{position:absolute;left:50%;bottom:0;height:100%;width:auto;max-width:none;translate:-50% 0}
.sbd-t.go img{animation:sbd-bob .28s ease-in-out infinite alternate}
@keyframes sbd-bob{to{transform:translateY(-7%) rotate(2deg)}}
.sbd-m .hd{animation:sbd-br 4.6s ease-in-out infinite alternate}.sbd-s .hd{animation-delay:-2.100s}
@keyframes sbd-br{from{transform:rotate(-1deg)}to{transform:rotate(1.400deg)}}
.sbd-m.nod .hd{animation:sbd-nod 1s ease-in-out}
@keyframes sbd-nod{0%,100%{transform:none}25%{transform:rotate(6deg) translateY(1.500%)}55%{transform:rotate(-3deg)}78%{transform:rotate(3deg)}}
.sbd-m.play .hd{animation:sbd-hit .26s ease-out}
@keyframes sbd-hit{0%{transform:rotate(5deg) translateY(1.500%)}100%{transform:none}}
.sbd-b.knock img{animation:sbd-kn .26s ease-out}
@keyframes sbd-kn{0%{transform:scale(1.100,.86) translateY(6%)}60%{transform:scale(.97,1.040)}100%{transform:none}}
.sbd-b.look img{animation:sbd-lk 1.4s ease-in-out}
@keyframes sbd-lk{0%,100%{transform:none}35%,70%{transform:rotate(-5deg) translateX(-3%)}}
.sbd-t.peck img{animation:sbd-pk .3s ease-out}
@keyframes sbd-pk{0%,100%{transform:none}40%{transform:rotate(20deg) translateY(4%)}}
.sbd .kick{font:italic 800 13px Montserrat,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#ff5cb2;margin:0 0 6px;text-align:left}.legend .sbd .kick{color:#c41a6d}
.sbd-talk .sbd-st{cursor:pointer}
.sbd-h{margin-bottom:.5em}
.sbd-l{display:grid;gap:7px;margin:0 0 14px;font-size:17px;line-height:1.35}
.sbd-l .l{margin:0;opacity:0;transform:translateY(6px);transition:opacity .3s,transform .3s;max-width:88%}
.sbd-l .l.on{opacity:1;transform:none}
.sbd-l .r,.sbd-l .s{padding:8px 13px 9px;border-radius:15px;color:#fff;width:fit-content}
.sbd-l .r{background:#1f5fa8;border-bottom-left-radius:3px}.sbd-l .s{background:#f3c431;color:#1d1530;border-bottom-right-radius:3px;justify-self:end}
.sbd-l b{display:block;font:italic 800 12px Montserrat,sans-serif;opacity:.85}
.sbd-l .b,.sbd-l .t{justify-self:center;text-align:center;font-style:italic;color:var(--soft,#c9bfe6);max-width:34ch;padding:2px 0}
.sbd-l .t{color:#ff8cc8}
.sbd-f{font-size:14px;color:var(--soft,#c9bfe6);margin:12px 0 0}.sbd-lk{background:none;border:0;padding:5px 0;margin:-5px 0;color:var(--cyan,#22e1ff);font:inherit;text-decoration:underline;text-underline-offset:3px;cursor:pointer}
.sbd .row{display:flex;flex-wrap:wrap;gap:10px}
.sbd-talk .btn,.sbd-prac .btn{min-height:44px;padding:8px 18px;font-size:15px}
.sbd-lede{margin-bottom:14px}
.sbd-files{container-type:inline-size}
.sbd-w{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:0 0 12px}
@media(max-width:620px){.sbd-w{grid-template-columns:repeat(2,minmax(0,1fr))}}
.sbd-w button{display:flex;flex-direction:column;align-items:center;text-align:center;gap:1px;padding:0 4px 10px;border:3px solid;border-radius:14px;overflow:hidden;background:#fff8ea;color:#1d1530;cursor:pointer;font:inherit}
.sbd-w .f{display:block;position:relative;align-self:stretch;height:104px;margin:0 -4px 8px;overflow:hidden;background:#f2e6cf}
.sbd-w .f>img{position:absolute;left:50%;bottom:7px;height:84px;width:auto;translate:-50% 0;max-width:none}
.sbd-w .bust{position:absolute;left:50%;top:6px;width:130px;height:260px;translate:-50% 0}.sbd-w .bust .sbd-m{inset:0;height:100%;translate:none;filter:none}
.sbd-w .s .bust{top:-38px}
.sbd-w b{font:italic 900 13px/1.150 Montserrat,sans-serif;font-size:clamp(11px,2.800cqi,15px);overflow-wrap:anywhere}@media(max-width:620px){.sbd-w b{font-size:15px}}.sbd-w small{font-size:13px;line-height:1.250;color:#4d4260}
.sbd-w .r{border-color:#1f5fa8}.sbd-w .r b{color:#1f5fa8}.sbd-w .s{border-color:#c79a00}.sbd-w .s b{color:#8a6a00}.sbd-w .b{border-color:#8d8fa6}.sbd-w .b b{color:#55576c}.sbd-w .t{border-color:#e0217f}.sbd-w .t b{color:#c41a6d}
.sbd-w button[aria-pressed=true]{outline:3px solid #ffd23f;outline-offset:1px}
.sbd-w .r .f{background:#cfdff2}.sbd-w .s .f{background:#fbe9ad}.sbd-w .b .f{background:#dcdde8}.sbd-w .t .f{background:#ffd0e8}
.sbd-w .f.hop>*{animation:sbd-hop .45s ease-out}
@keyframes sbd-hop{40%{transform:translateY(-9px)}}
.sbd-p{background:#efe0bd;color:#1d1530;border-radius:4px 14px 14px 14px;padding:14px 16px 16px;border-top:8px solid #1f5fa8;box-shadow:0 8px 20px rgb(0 0 0/.25);min-height:252px;display:flex;flex-direction:column}
.sbd-p.s{border-color:#e0b01c}.sbd-p.b{border-color:#9a9cb3}.sbd-p.t{border-color:#ff2d9c}
.sbd-p.turn{animation:sbd-turn .35s ease-out}@keyframes sbd-turn{from{transform:perspective(900px) rotateY(-14deg);opacity:.3}}
.sbd-p .no{display:flex;justify-content:space-between;font-size:14px;font-weight:700;color:#6b5a34;margin:0 0 6px}
.sbd-p h4{margin:0 0 8px;font:italic 900 20px/1.150 Montserrat,sans-serif}.sbd-p h4 small{display:block;font:500 15px Jost,sans-serif;color:#6b5a34;margin-top:2px}
.sbd-p .tx{margin:0 0 14px;font-size:17px;line-height:1.6}
.sbd-p .sbd-red{-webkit-box-decoration-break:clone;box-decoration-break:clone;padding:3px 5px;margin:0 1px;border-radius:2px;background:#1d1530;color:#1d1530;cursor:pointer;line-height:1.3}
.sbd-p .sbd-red.on{background:#fff6d8;color:#a3134f;font-weight:700;box-shadow:0 0 0 1px #c9a95a}
.sbd-p .nx{align-self:flex-end;margin-top:auto;min-height:44px;padding:8px 18px;border-radius:999px;border:2px solid #1d1530;background:transparent;color:#1d1530;font:italic 800 15px Montserrat,sans-serif;cursor:pointer}
.sbd-prac .dots{display:grid;grid-template-columns:repeat(16,1fr);gap:3px;margin:0 0 12px}
.sbd-prac .dots i{height:12px;border-radius:3px;background:var(--bg3,#22104a);position:relative;overflow:hidden}
.sbd-prac .dots i.b{background:#9a9cb3}.sbd-prac .dots i.r{background:#4c8fe0}.sbd-prac .dots i.s{background:#f3c431}.sbd-prac .dots i.r.s{background:linear-gradient(#4c8fe0 50%,#f3c431 50%)}
.sbd-prac .dots i.t{box-shadow:inset 0 -4px 0 #ff2d9c}.sbd-prac .dots i.now::after{content:"";position:absolute;inset:0;background:#ffffffb0}
.sbd-prac .pr{display:grid;grid-template-columns:52px minmax(0,1fr);align-items:center;gap:6px;margin-bottom:8px}
.sbd-prac .pr>b{font:italic 800 13px Montserrat,sans-serif}.sbd-prac .pr>div{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px}.sbd-prac .pr.b>div{grid-template-columns:repeat(3,minmax(0,1fr))}
.sbd-prac .pad{height:52px;border-radius:10px;border:0;cursor:pointer;touch-action:manipulation;-webkit-user-select:none;user-select:none;font:italic 800 14px Montserrat,sans-serif;color:#1d1530;padding:0;-webkit-tap-highlight-color:transparent}
.sbd-prac .pad.r{background:linear-gradient(90deg,transparent calc(50% - 1.500px),#f2e6cf 0 calc(50% + 1.500px),transparent 0),linear-gradient(#2f79cc,#1f5fa8);box-shadow:0 4px 0 #123c6e}
.sbd-prac .pad.s{background:linear-gradient(#fff,#efe9dc);box-shadow:0 4px 0 #c79a00}
.sbd-prac .pad.b{background:linear-gradient(115deg,#8d8fa6,#f4f5fb 22%,#b7b9c9 42%,#fff 56%,#9a9cb3 78%,#e8e9f2);box-shadow:0 4px 0 #5b5d75}
.sbd-prac .pad.no{background:none;box-shadow:none;border:2px dashed #4c6fa3}.sbd-prac .pad.s.no{border-color:#a88a2c}
.sbd-prac .pad:active,.sbd-prac .pad.lit{transform:translateY(3px) scale(.97);filter:brightness(1.250)}.sbd-prac .pad.lit{outline:3px solid #22e1ff}
.sbd-prac .msg{min-height:2.900em;margin:10px 0 8px;font-weight:500}
.sbd-hero{position:relative}
.sbd-hero .sbd-st{margin:0;border-radius:18px;border:3px solid #0d0424;box-shadow:0 0 50px rgb(255 45 156/.45)}
.sbd-hero .wear{position:absolute;top:7%;left:37.500%;margin:0;display:flex;gap:.3em;align-items:flex-start;font:700 clamp(17px,4.6vw,38px)/1 Jost,sans-serif;text-transform:uppercase;color:#1d1f26;pointer-events:none;white-space:nowrap}
.sbd-hero .wear b{font-weight:700;color:#d8452f}.sbd-hero .wear small{display:block;margin-top:.35em;font:500 clamp(10px,2vw,15px)/1 Jost,sans-serif;text-transform:none;color:#1d1f26;width:0}
.sbd-hero .nm{position:absolute;bottom:1.500%;margin:0;translate:-50% 0;padding:2px 7px;background:#1d1f26;color:#fbf6ea;font:700 clamp(9px,2.300vw,15px)/1.350 Jost,sans-serif;text-transform:uppercase;pointer-events:none;white-space:nowrap}.sbd-hero .nm.a{left:23%}.sbd-hero .nm.z{left:77%}
.sbd-hero .hb{position:absolute;background:none;border:0;padding:0;cursor:pointer;bottom:3%;height:88%;width:27%;-webkit-tap-highlight-color:transparent}.sbd-hero .hb.r{left:9.500%}.sbd-hero .hb.s{left:63.500%;height:70%!important}.sbd-hero .hb.b{left:42%;width:16%!important;height:42%!important;bottom:22%!important}.sbd-hero .hb.t{left:39%;width:22%!important;height:22%!important;bottom:0!important}
.sbd-hero .say{position:absolute;margin:0;padding:6px 13px;border-radius:14px;background:#fff;color:#1d1530;font-weight:500;font-size:clamp(14px,2.400vw,18px);line-height:1.3;opacity:0;transition:opacity .2s;pointer-events:none;white-space:nowrap;z-index:3;box-shadow:0 3px 0 #1d153033}
.sbd-hero .say.on{opacity:1}.sbd-hero .say.r{left:36%;top:24%}.sbd-hero .say.s{right:36%;top:36%}.sbd-hero .say.b,.sbd-hero .say.t{left:50%;translate:-50% 0;top:30%;font-style:italic}
.sbd-n{margin:0 0 3px!important;font-size:14px;line-height:1.35;color:var(--soft,#c9bfe6)}.sbd-n b{font-weight:700}.sbd-n .r{color:#8fbcf5}.sbd-n .s{color:#ffd23f}
@media(max-width:359px){.sbd-w b{font-size:13px}}
@media(prefers-reduced-motion:reduce){.sbd-t{transition:none}}`;
  function css() { if (!document.getElementById('sbd-css')) { const s = document.createElement('style'); s.id = 'sbd-css'; s.textContent = CSS; document.head.appendChild(s); } }

  window.SPBand = { talk, files, practice, hero, notes, today, dayNo, _T: T, _pack: pack, _unpack: unpack, _parts: parts, _voice: voice, _bus: bus, _bells: bells, _two: BELLS, _ring: RING };
})();
